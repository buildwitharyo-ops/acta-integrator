import { describe, expect, it } from "vitest";
import {
  createPreset,
  addEntity,
  setEntityProfile,
  productProfile,
  moveEntity,
  validateRoom,
  setParticipants,
  parseRoom,
  dimensions,
  pitchedEnvelope,
  displayImageSize,
  opticalOrigin,
  verticalFov,
  cameraFrustumAspect,
  radians,
  updateParameter,
  resizeRoom,
  type RoomDocument,
} from "@/lib/plan/model";
import { analyzeRoom } from "@/lib/plan/analysis";
import {
  audioRadius,
  cameraCorners,
  cameraFrame,
  inCamera,
  microphoneGeometry,
} from "@/lib/plan/geometry";
import { DRIVE, TCC, WAF } from "@/lib/plan/products";
import { equipmentCounts, inquiryDraft } from "@/lib/plan/inquiry";

const byId = (d: RoomDocument, id: string) =>
  d.entities.find((e) => e.id === id)!;
const finding = (d: RoomDocument, id: string) =>
  analyzeRoom(d).find((f) => f.entityId === id)!;
const metric = (doc: RoomDocument, id: string, label: string) =>
  finding(doc, id).metrics.find((m) => m.label === label)?.value;

describe("manufacturer benchmark profiles v1", () => {
  it("retains old room files, placement, content settings, mixed model quantities and an explicit model version", () => {
    const original = updateParameter(
      createPreset(4),
      "display-1",
      "contentAspect",
      "4x3",
    );
    expect(parseRoom(JSON.stringify(original))).toEqual(original);
    let doc = setEntityProfile(original, "display-1", WAF);
    expect(byId(doc, "display-1").params.contentAspect).toBe("4x3");
    expect(byId(doc, "display-1").y).toBe(byId(original, "display-1").y);
    doc = addEntity(addEntity(doc, "display", WAF), "display");
    expect(parseRoom(JSON.stringify(doc))).toEqual(doc);
    expect(equipmentCounts(doc).filter((e) => e.kind === "display")).toEqual([
      { kind: "display", count: 1, label: "Display" },
      { kind: "display", profileId: WAF, count: 2, label: "Samsung WA75F" },
    ]);
    expect(inquiryDraft(doc, [])).toContain("2 × Samsung WA75F");
    expect(byId(doc, "display-1").profileVersion).toBe(1);
    expect(doc.methods.products).toBe("manufacturer-geometry-1");
    expect(
      parseRoom(
        JSON.stringify(setEntityProfile(doc, "display-1", "generic-display")),
      ).entities[0],
    ).toEqual(doc.entities[0]);
  });
  it("rejects cross-kind, unknown, changed, downgraded and unsupported-version imported specifications", () => {
    const doc = setEntityProfile(createPreset(4), "display-1", WAF);
    expect(() => setEntityProfile(doc, "display-1", TCC)).toThrow();
    expect(() => addEntity(doc, "chair", DRIVE)).toThrow();
    expect(() => updateParameter(doc, "display-1", "diagonalIn", 65)).toThrow();
    const source = JSON.stringify(doc);
    for (const changed of [
      source.replace('"diagonalIn":75', '"diagonalIn":65'),
      source.replace(WAF, "unverified-model"),
      source.replace('"profileVersion":1', '"profileVersion":9'),
      source.replace(',"products":"manufacturer-geometry-1"', ""),
    ])
      expect(() => parseRoom(changed)).toThrow();
  });
  it.each([
    { mode: "wide", h: 60, v: 34.14, w: 3.4641016151, height: 1.8424026507 },
    { mode: "tele", h: 3.2, v: 1.12, w: 0.1675951752, height: 0.0586449303 },
  ])(
    "renders the published $mode H/V endpoint at 3 m independently of HDMI aspect",
    ({ mode, h, v, w, height }) => {
      let doc = setEntityProfile(createPreset(4), "camera-1", DRIVE);
      doc = moveEntity(doc, "camera-1", { y: 1.15, yaw: 0, pitch: 0 });
      doc = updateParameter(doc, "camera-1", "zoomMode", mode);
      const camera = byId(doc, "camera-1"),
        origin = opticalOrigin(camera);
      expect(camera.params.aspect).toBe(16 / 9);
      expect(camera.params.hFov).toBeCloseTo(radians(h), 9);
      expect(verticalFov(camera)).toBeCloseTo(radians(v), 9);
      expect(cameraFrustumAspect(camera)).toBeCloseTo(w / height, 7);
      expect(cameraFrame(camera, 3).width).toBeCloseTo(w, 8);
      expect(cameraFrame(camera, 3).height).toBeCloseTo(height, 8);
      const corners = cameraCorners(camera, 3);
      expect(corners[1]!.x - corners[0]!.x).toBeCloseTo(w, 8);
      expect(corners[0]!.y - corners[3]!.y).toBeCloseTo(height, 8);
      expect(
        inCamera(camera, {
          x: origin.x + w / 2 - 0.0001,
          y: origin.y,
          z: origin.z + 3,
        }),
      ).toBe(true);
      expect(
        inCamera(camera, {
          x: origin.x + w / 2 + 0.0001,
          y: origin.y,
          z: origin.z + 3,
        }),
      ).toBe(false);
      expect(
        inCamera(camera, {
          x: origin.x,
          y: origin.y + height / 2 + 0.0001,
          z: origin.z + 3,
        }),
      ).toBe(false);
      expect(
        inCamera(camera, { x: origin.x, y: origin.y, z: origin.z - 1 }),
      ).toBe(false);
      expect(
        finding(doc, camera.id).warnings.some((w) => w.includes("2,27°")),
      ).toBe(mode === "tele");
      expect(parseRoom(JSON.stringify(doc))).toEqual(doc);
      const tamper = structuredClone(doc);
      byId(tamper, camera.id).params.hFov = radians(90);
      expect(() => validateRoom(tamper)).toThrow();
      const generic = setEntityProfile(doc, camera.id, "generic-camera");
      expect(productProfile(byId(generic, camera.id))).toBeUndefined();
      expect(byId(generic, camera.id).params.zoomMode).toBeUndefined();
    },
  );
  it.each([
    [45, 0.277892965, 0.077781746],
    [90, 0.173, 0],
  ])("projects the cabinet and lens at %i° pitch", (deg, expectedDepth, expectedLensZ) => {
    const room = setEntityProfile(createPreset(8), "camera-1", DRIVE);
    const tilted = moveEntity(room, "camera-1", { pitch: radians(deg), yaw: 0 });
    const camera = byId(tilted, "camera-1");
    expect(pitchedEnvelope(camera).depth).toBeCloseTo(expectedDepth, 6);
    expect(opticalOrigin(camera).z - camera.z).toBeCloseTo(expectedLensZ, 6);
  });
  it("checks optical working distance separately from geometric camera coverage", () => {
    let doc = setEntityProfile(
      setParticipants(createPreset(4), 1),
      "camera-1",
      DRIVE,
    );
    doc = moveEntity(doc, "camera-1", {
      y: doc.room.eyeHeight,
      pitch: 0,
      yaw: 0,
    });
    const origin = opticalOrigin(byId(doc, "camera-1"));
    doc = moveEntity(doc, "chair-1", { x: origin.x, z: origin.z + 0.8 });
    expect(metric(doc, "camera-1", "Kursi dalam FoV")).toBe("1 / 1");
    expect(metric(doc, "camera-1", "Dalam FoV dan ≥ 1 m")).toBe("0 / 1");
    expect(finding(doc, "camera-1").warnings.join(" ")).toContain(
      "jarak kerja minimum",
    );
  });
  it("uses active pixels for Samsung BDM / native ADM, and the larger enclosure for wall and ceiling geometry", () => {
    let doc = setEntityProfile(createPreset(8), "display-1", WAF);
    const display = byId(doc, "display-1"),
      size = displayImageSize(display);
    expect(dimensions(display)).toEqual({
      width: 1.7165,
      height: 1.0319,
      depth: 0.0877,
    });
    expect(opticalOrigin(display).z).toBeCloseTo(0.0877, 7);
    expect(size.width).toBeCloseTo(1.649664, 9);
    expect(size.height).toBeCloseTo(0.927936, 9);
    expect(metric(doc, display.id, "Jarak acuan panel")).toBe("5,57 m");
    doc = updateParameter(doc, display.id, "model", "adm");
    expect(metric(doc, display.id, "Jarak acuan panel")).toBe("1,48 m");
    doc = updateParameter(doc, display.id, "contentAspect", "4x3");
    expect(metric(doc, display.id, "Gambar aktif")).toBe("1,24 × 0,93 m");
    expect(metric(doc, display.id, "Bawah / atas panel")).toBe("1,03 / 2,07 m");
  });
  it("intersects talker-distance limits at the selected mouth height and reports separate 4m and 5m bands", () => {
    let doc = addEntity(setParticipants(createPreset(8), 3), "ceilingMic", TCC);
    const mic = byId(doc, "ceilingMic-1");
    expect(dimensions(mic)).toEqual({
      width: 0.59,
      height: 0.043,
      depth: 0.59,
    });
    const origin = opticalOrigin(mic);
    expect(origin.y).toBeCloseTo(2.957, 9);
    const geometry = microphoneGeometry(doc, mic)!;
    expect(geometry.idealRadius).toBeCloseTo(3.5934594752, 8);
    expect(audioRadius(doc, mic)).toBeCloseTo(4.6811271079, 8);
    // With the mic near the front, all three test talkers fit inside the 8m room.
    doc = moveEntity(doc, mic.id, { x: 0, z: 1 });
    for (const [i, horizontal] of [3.5, 4.6, 4.8].entries())
      doc = moveEntity(doc, `chair-${i + 1}`, { x: 0, z: 1 + horizontal });
    expect(metric(doc, mic.id, "Pembicara dalam jarak ideal")).toBe(
      "1 / 3 · 0,5–4 m",
    );
    expect(metric(doc, mic.id, "Pembicara dalam batas anjuran")).toBe(
      "2 / 3 · 0,5–5 m",
    );
    const higher = updateParameter(doc, mic.id, "talkerHeight", 1.7);
    expect(higher.room.eyeHeight).toBe(doc.room.eyeHeight);
    expect(
      microphoneGeometry(higher, byId(higher, mic.id))!.maxRadius,
    ).toBeCloseTo(4.8394163904, 8);
    expect(metric(higher, mic.id, "Pembicara dalam batas anjuran")).toBe(
      "3 / 3 · 0,5–5 m",
    );
    const short = resizeRoom(doc, { height: 2.52 });
    expect(finding(short, mic.id).status).toBe("not-evaluated");
    expect(finding(short, mic.id).warnings.join(" ")).toContain("2,5 m");
    expect(audioRadius(short, byId(short, mic.id))).toBe(0);
    const tall = resizeRoom(doc, { height: 6 });
    expect(microphoneGeometry(tall, byId(tall, mic.id))!.idealRadius).toBe(0);
    expect(metric(tall, mic.id, "Pembicara dalam jarak ideal")).toBe(
      "0 / 3 · 0,5–4 m",
    );
  });
});
