import { describe, expect, it } from "vitest";
import { analyzeRoom } from "@/lib/plan/analysis";
import { decayTimes, roomAcoustics } from "@/lib/plan/acoustics";
import {
  audioRadius,
  cameraCorners,
  inCamera,
  projectionGeometry,
} from "@/lib/plan/geometry";
import {
  addEntity,
  addProjectionPair,
  conflicts,
  createPreset,
  degrees,
  dimensions,
  moveEntity,
  opticalOrigin,
  parseRoom,
  radians,
  removeEntity,
  resizeRoom,
  setParticipants,
  updateParameter,
  validateRoom,
  verticalFov,
  type EntityKind,
  type RoomDocument,
} from "@/lib/plan/model";

function get(doc: RoomDocument, kind: EntityKind) {
  return doc.entities.find((e) => e.kind === kind)!;
}

describe("evaluated planning profiles and shared geometry", () => {
  it("ships all six evaluated families in the 12-seat preset, with no geometry conflicts", () => {
    const doc = createPreset(12),
      results = analyzeRoom(doc);
    expect(
      new Set(
        results.filter((f) => f.status === "evaluated").map((f) => f.section),
      ),
    ).toHaveLength(6);
    expect(conflicts(doc)).toEqual([]);
    expect(JSON.stringify(results)).not.toMatch(/NaN|Infinity|undefined/);
    expect(
      analyzeRoom(createPreset(4)).find((f) => f.section === "projection"),
    ).toMatchObject({ status: "not-evaluated", warnings: [] });
  });
  it("resolves horizontal vs vertical angles, behind-camera points, pitch and yaw", () => {
    const doc = createPreset(8),
      camera = { ...get(doc, "camera"), pitch: 0, yaw: 0 },
      origin = opticalOrigin(camera);
    expect(degrees(verticalFov(camera))).toBeCloseTo(58.7155, 3);
    const corners = cameraCorners(camera, 3);
    expect(corners[1]!.x - corners[0]!.x).toBeCloseTo(6);
    expect(corners[0]!.y - corners[3]!.y).toBeCloseTo(3.375);
    const eye = { x: origin.x, y: origin.y, z: origin.z + 3 };
    expect(inCamera(camera, eye)).toBe(true);
    expect(inCamera({ ...camera, yaw: Math.PI }, eye)).toBe(false);
    expect(inCamera({ ...camera, pitch: radians(65) }, eye)).toBe(false);
    const rotated = moveEntity(doc, camera.id, { yaw: Math.PI });
    expect(
      analyzeRoom(rotated).find((f) => f.section === "camera")?.metrics[0]
        ?.value,
    ).toBe("0 / 8");
  });
  it("ties both throw solutions and photometry to the actual lens and the selected screen plane", () => {
    let doc = addProjectionPair(createPreset(8));
    const projector = get(doc, "projector"),
      screen = get(doc, "screen");
    doc = updateParameter(doc, screen.id, "width", 2);
    const center = opticalOrigin(screen),
      body = dimensions(projector);
    doc = moveEntity(doc, projector.id, {
      x: center.x,
      y: center.y,
      z: center.z + 3 + body.depth / 2,
      yaw: Math.PI,
      pitch: 0,
    });
    const lens = get(doc, "projector"),
      geometry = projectionGeometry(doc, lens)!;
    expect(geometry.supported).toBe(true);
    expect(geometry.distance).toBeCloseTo(3);
    expect(geometry.ratio).toBeCloseTo(1.5);
    const report = analyzeRoom(doc).find((f) => f.section === "projection")!;
    const metrics = Object.fromEntries(
      report.metrics.map((m) => [m.label, m.value]),
    );
    expect(metrics["Jarak pada rasio desain"]).toBe("3 m");
    expect(metrics["Lebar pada jarak aktual"]).toBe("2 m");
    // 3500 lm / (2 × 1.125 m² × 10.7639 ft²/m²), reserve 25%.
    expect(metrics["Luminansi desain"]).toMatch(/^108,39 fL/);
    expect(metrics["Target / kebutuhan nominal"]).toBe("22 fL / 711 lm");
    expect(
      projectionGeometry(moveEntity(doc, lens.id, { x: lens.x - 0.2 }), {
        ...lens,
        x: lens.x - 0.2,
      })?.supported,
    ).toBe(false);
    expect(
      analyzeRoom(moveEntity(doc, lens.id, { pitch: radians(12) })).find(
        (f) => f.section === "projection",
      )?.status,
    ).toBe("not-evaluated");
    expect(
      get(removeEntity(doc, screen.id), "projector").params.targetScreenId,
    ).toBe("");
  });
  it("distinguishes nominal mic radius and speaker footprint at actual ear height", () => {
    const doc = createPreset(8),
      speaker = get(doc, "speaker"),
      mic = get(doc, "tableMic");
    expect(audioRadius(doc, mic)).toBe(1.8);
    expect(audioRadius(doc, speaker)).toBeCloseTo(
      (3 - 0.1 - 1.15) * Math.tan((50 * Math.PI) / 180),
    );
    expect(
      audioRadius({ ...doc, room: { ...doc.room, eyeHeight: 1.5 } }, speaker),
    ).toBeLessThan(audioRadius(doc, speaker));
    expect(
      analyzeRoom(updateParameter(doc, mic.id, "radius", 8)).find(
        (f) => f.section === "microphone",
      )?.metrics[0]?.value,
    ).toBe("8 / 8");
  });
  it("matches room closure, zero and uniform absorption fixtures, evaluates two methods in six bands", () => {
    const doc = createPreset(8),
      response = roomAcoustics(doc)!;
    expect(response.volume).toBe(144);
    expect(response.area).toBe(180);
    expect(decayTimes(144, 180, 36).sabine).toBeCloseTo(0.644, 6);
    expect(decayTimes(144, 180, 36).eyring).toBeCloseTo(0.57722, 4);
    expect(decayTimes(144, 180, 0)).toMatchObject({
      sabine: null,
      eyring: null,
      selected: null,
    });
    expect(decayTimes(144, 180, 75).selected!).toBeLessThan(
      decayTimes(144, 180, 36).selected!,
    );
    expect(response.bands.map((b) => b.hz)).toEqual([
      125, 250, 500, 1000, 2000, 4000,
    ]);
    const empty = roomAcoustics({
      ...doc,
      room: {
        ...doc.room,
        surfaces: { ...doc.room.surfaces, occupied: false },
      },
    })!;
    expect(empty.mean!).toBeGreaterThan(response.mean!);
    const hard = {
      ...doc,
      room: {
        ...doc.room,
        surfaces: {
          ...doc.room.surfaces,
          ceiling: "beton" as const,
          wall: "beton" as const,
          floor: "keramik" as const,
        },
      },
    };
    const treatment = roomAcoustics(hard)!;
    expect(treatment.treatment!).toBeGreaterThan(0);
    expect(
      treatment.bands[2]!.after(treatment.treatment!)!,
    ).toBeLessThanOrEqual(0.600001);
    expect(
      treatment.bands[3]!.after(treatment.treatment!)!,
    ).toBeLessThanOrEqual(0.600001);
    expect(
      analyzeRoom({
        ...doc,
        room: {
          ...doc.room,
          surfaces: { ...doc.room.surfaces, windowArea: 150 },
        },
      }).find((f) => f.section === "acoustics")?.status,
    ).toBe("not-evaluated");
  });
  it("reports useful acoustic decisions without exposing the engineering table", () => {
    const doc = createPreset(8);
    const finish = doc.room.surfaces;
    const outcome = (changes: Partial<typeof finish>) => analyzeRoom({
      ...doc, room: { ...doc.room, surfaces: { ...finish, ...changes } },
    }).find((f) => f.section === "acoustics")!;
    const within = outcome({ targetSeconds: 4 });
    expect(within.assumptions).toContain("sudah sesuai target");
    expect(within.metrics.map((item) => item.label)).toEqual(["Perkiraan dengung", "Target ruang"]);
    const needsPanels = outcome({ wall: "beton", ceiling: "beton", floor: "keramik" });
    expect(needsPanels.assumptions).toContain("panel penyerap setebal 5 cm");
    expect(needsPanels.metrics).toHaveLength(3);
    const response = roomAcoustics(doc)!;
    const targetBetweenBands = response.mean! + 0.0001;
    const split = outcome({ targetSeconds: targetBetweenBands });
    const speechTimes = response.bands.slice(2, 4).map((band) => band.selected!);
    const highest = Math.max(...speechTimes);
    expect(Math.min(...speechTimes)).toBeLessThan(targetBetweenBands);
    expect(highest).toBeGreaterThan(targetBetweenBands);
    expect(split.metrics[0]!.value).toContain(highest.toLocaleString("id-ID", { maximumFractionDigits: 2 }));
    expect(split.metrics).toHaveLength(3);
    const nearlyMet = outcome({ targetSeconds: highest - 0.000001 });
    expect(nearlyMet.metrics[0]!.value).toContain("Sedikit di atas");
    const unreachable = outcome({ targetSeconds: 0.1, windowArea: 84, occupied: false });
    expect(unreachable.warnings.join(" ")).toContain("belum cukup");
    expect(unreachable.metrics).toHaveLength(2);
    const invalid = outcome({ windowArea: 120 });
    expect(invalid.status).toBe("not-evaluated");
    expect(invalid.warnings.join(" ")).toContain("84 m²");
    expect(invalid.metrics).toHaveLength(0);
  });
  it("uses actual seating, fitting and mounting in both directions", () => {
    let doc = createPreset(4);
    const display = get(doc, "display");
    doc = updateParameter(doc, display.id, "diagonalIn", 100);
    const d = get(doc, "display");
    expect(dimensions(d).width).toBeCloseTo(2.2138, 3);
    expect(dimensions(d).height).toBeCloseTo(1.2453, 3);
    const before = analyzeRoom(doc)[0]!;
    doc = updateParameter(doc, d.id, "aspect", "4x3");
    expect(
      analyzeRoom(doc)[0]!.metrics.find((m) => m.label === "Konten")?.value,
    ).toContain("letterbox");
    doc = updateParameter(doc, d.id, "model", "adm");
    doc = updateParameter(doc, d.id, "resolution", 2160);
    expect(analyzeRoom(doc)[0]!.method).toContain("ADM");
    expect(analyzeRoom(doc)[0]!.metrics).not.toEqual(before.metrics);
    doc = moveEntity(doc, d.id, { y: 1.2 });
    expect(
      analyzeRoom(doc)[0]?.metrics.find((m) => m.label === "Bawah / atas panel")
        ?.value,
    ).toBe("0,44 / 1,96 m");
  });
});

describe("version and placement safeguards", () => {
  it("retains ceiling anchors and reports oversized objects without discarding seats or devices", () => {
    const doc = createPreset(12),
      small = resizeRoom(doc, { width: 2.5, depth: 3, height: 2.1 });
    expect(validateRoom(small)).toEqual(small);
    expect(get(small, "speaker").y - get(doc, "speaker").y).toBeCloseTo(
      2.1 - 3.3,
    );
    expect(small.entities).toHaveLength(doc.entities.length);
    expect(conflicts(small).length).toBeGreaterThan(0);
  });
  it("ensures drag and numeric placement share constraints, caps, and remaining seats", () => {
    const doc = createPreset(4);
    const moved = moveEntity(doc, "chair-1", { x: 999, z: 999 });
    expect(moved).toEqual(
      moveEntity(doc, "chair-1", {
        x: get(moved, "chair").x,
        z: get(moved, "chair").z,
      }),
    );
    const single = setParticipants(doc, 1);
    expect(() => removeEntity(single, get(single, "chair").id)).toThrow(
      /kursi/,
    );
    expect(() => setParticipants(single, 33)).toThrow();
    const full = {
      ...doc,
      entities: Array.from({ length: 100 }, (_, i) => ({
        ...get(doc, "table"),
        id: "table-" + i,
      })),
    };
    expect(() => addProjectionPair(full)).toThrow();
    expect(() => addEntity(full, "camera")).toThrow();
  });
  it("rejects corrupt, future, remote, invalid and unbounded room files explicitly", () => {
    const doc = createPreset(12),
      source = JSON.stringify(doc);
    for (const invalid of [
      "broken",
      source.replace('"schemaVersion":1', '"schemaVersion":3'),
      source.replace('"catalogVersion":1', '"catalogVersion":2'),
      source.replace('"generic-table"', '"https://example.org/model.glb"'),
      source.replace('"generic-table"', '"generic-chair"'),
      source.replace('"acta-view-1"', '"unknown-v2"'),
      source.replace(
        '"targetScreenId":"screen-1"',
        '"targetScreenId":"chair-1"',
      ),
      JSON.stringify({ ...doc, extra: { url: "https://example.org" } }),
      source.slice(0, -1) +
        ',"nested":' +
        "[".repeat(20) +
        "0" +
        "]".repeat(20) +
        "}",
      " ".repeat(262145),
      source.replace('"width":7.2', '"width":-1'),
    ])
      expect(() => parseRoom(invalid)).toThrow();
    expect(() =>
      validateRoom({ ...doc, entities: [...doc.entities, doc.entities[0]] }),
    ).toThrow();
    expect(() =>
      validateRoom({ ...doc, room: { ...doc.room, height: NaN } }),
    ).toThrow();
    expect(parseRoom(source)).toEqual(doc);
  });
});

describe("scenario controls", () => {
  it.each([4, 8] as const)(
    "fits a projection example beside the display in the %i-person room",
    (n) => {
      const doc = addProjectionPair(createPreset(n));
      expect(conflicts(doc)).toEqual([]);
      expect(projectionGeometry(doc, get(doc, "projector"))?.supported).toBe(
        true,
      );
    },
  );
  it("models partial occupancy independently and preserves optional older occupancy input", () => {
    const doc = createPreset(8),
      room = doc.room;
    const partial = {
      ...doc,
      room: { ...room, surfaces: { ...room.surfaces, occupants: 3 } },
    };
    expect(roomAcoustics(partial)?.people).toBe(3);
    expect(roomAcoustics(doc)?.people).toBe(8);
    expect(setParticipants(partial, 2).room.surfaces.occupants).toBe(2);
    expect(validateRoom(partial)).toEqual(partial);
  });
});

describe("imported mounting and geometry invariants", () => {
  it.each([
    ["display", { yaw: Math.PI / 2 }],
    ["display", { pitch: 0.2 }],
    ["display", { z: 1.5 }],
    ["screen", { z: 0.5 }],
    ["speaker", { y: 0.8 }],
    ["speaker", { pitch: 0 }],
    ["chair", { y: 1.9 }],
    ["table", { pitch: 0.4 }],
    ["speaker", { inverted: true }],
  ] as const)("rejects an impossible %s mount", (kind, patch) => {
    const doc = createPreset(12);
    const id = get(doc, kind).id;
    const changed = {
      ...doc,
      entities: doc.entities.map((e) => (e.id === id ? { ...e, ...patch } : e)),
    };
    expect(() => parseRoom(JSON.stringify(changed))).toThrow(/dudukan|terbalik/);
  });
  it("requires at least one front-side seat for geometric display advice", () => {
    const doc = createPreset(4);
    const changed = {
      ...doc,
      entities: doc.entities.map((e) =>
        e.kind === "chair" ? { ...e, z: -0.5 } : e,
      ),
    };
    expect(validateRoom(changed)).toEqual(changed); // resize conflicts can travel in a room file
    expect(analyzeRoom(changed)[0]).toMatchObject({
      status: "not-evaluated",
      metrics: [],
    });
  });
  it("evaluates inverse-mode photometry against the width at the actual lens position", () => {
    let doc = addProjectionPair(createPreset(8));
    const projector = get(doc, "projector");
    doc = updateParameter(doc, projector.id, "throwRatio", 1);
    const f = analyzeRoom(doc).find((f) => f.section === "projection")!;
    const geometry = projectionGeometry(doc, get(doc, "projector"))!;
    const width = geometry.distance; // image width for TR=1
    const minLumens = Math.ceil(
      (22 * 10.7639 * ((width * width * 9) / 16)) / 0.75,
    );
    expect(
      f.metrics.find((m) => m.label === "Kebutuhan pada rasio desain")?.value,
    ).toBe(new Intl.NumberFormat("id-ID").format(minLumens) + " lm");
  });
});

describe("pitched equipment and lens limits", () => {
  it("detects a chair intersecting the forward corner of a low 45° camera", () => {
    let doc = createPreset(4);
    doc = moveEntity(doc, "camera-1", {
      x: 0,
      y: 0.45,
      yaw: 0,
      pitch: Math.PI / 4,
      z: 0,
    });
    const contact = moveEntity(doc, "chair-1", { x: 0, z: 0.47, yaw: 0 });
    // The chair's near face is 0.21 m from the wall. The tilted camera reaches
    // 0.16/sqrt(2) + 0.16/sqrt(2) = 0.2263 m. The unpitched proxy stops at 0.193 m.
    const collision = (d: RoomDocument) =>
      conflicts(d).some((w) => w.includes("camera-1") && w.includes("chair-1"));
    expect(collision(contact)).toBe(true);
    expect(collision(moveEntity(contact, "chair-1", { z: 0.51 }))).toBe(false);
  });
  it("distinguishes axial geometry from a lens capable of filling the target", () => {
    let doc = addProjectionPair(createPreset(8));
    const projector = get(doc, "projector");
    expect(projectionGeometry(doc, projector)).toMatchObject({
      supported: true,
      withinLensRange: true,
    });
    doc = updateParameter(doc, projector.id, "minRatio", 1.9);
    expect(projectionGeometry(doc, get(doc, "projector"))).toMatchObject({
      supported: true,
      withinLensRange: false,
    });
    expect(
      analyzeRoom(doc)
        .find((f) => f.section === "projection")
        ?.warnings.join(" "),
    ).toContain("di luar rentang lensa");
  });
});
