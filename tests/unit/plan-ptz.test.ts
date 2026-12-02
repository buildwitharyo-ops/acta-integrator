import { describe, expect, it } from "vitest";
import {
  cameraBasis,
  cameraPtz,
  createPreset,
  horizontalFov,
  moveEntity,
  opticalOrigin,
  parseRoom,
  radians,
  setCameraPtz,
  setCameraInverted,
  setEntityProfile,
  updateParameter,
  validateRoom,
  verticalFov,
  type Entity,
  type RoomDocument,
} from "@/lib/plan/model";
import { cameraMountPose } from "@/lib/plan/ptz";
import { DRIVE } from "@/lib/plan/products";
import { cameraCorners, cameraFrame, inCamera } from "@/lib/plan/geometry";
import { analyzeRoom } from "@/lib/plan/analysis";

const id = "camera-1";
const camera = (doc: RoomDocument): Entity =>
  doc.entities.find((e) => e.id === id)!;
const base = moveEntity(setEntityProfile(createPreset(8), id, DRIVE), id, {
  yaw: 0,
  pitch: 0,
});

describe("PTZ head on its installation mount", () => {
  it("points right and up in the operator frame, leaving mount and other entities fixed", () => {
    const moved = setCameraPtz(base, id, {
      pan: Math.PI / 2,
      tilt: Math.PI / 6,
    });
    const e = camera(moved),
      original = camera(base);
    const { axis, right, up } = cameraBasis(e);
    expect([e.x, e.y, e.z, e.yaw, e.pitch]).toEqual([
      original.x,
      original.y,
      original.z,
      0,
      0,
    ]);
    expect(axis.x).toBeCloseTo(-Math.sqrt(3) / 2, 9);
    expect(axis.y).toBeCloseTo(0.5, 9);
    expect(axis.z).toBeCloseTo(0, 9);
    expect(right.z).toBeCloseTo(-1, 9);
    expect(up.y).toBeCloseTo(Math.sqrt(3) / 2, 9);
    const lens = opticalOrigin(e);
    expect(lens.y - e.y).toBeCloseTo(0.055, 9);
    expect(moved.entities.filter((item) => item.id !== id)).toEqual(
      base.entities.filter((item) => item.id !== id),
    );
  });
  it("keeps a valid image basis at straight up and composes the head after mounting tilt", () => {
    const installed = moveEntity(base, id, {
      yaw: radians(90),
      pitch: radians(-20),
    });
    const e = camera(
      setCameraPtz(installed, id, { pan: radians(90), tilt: radians(90) }),
    );
    const { axis, right, up } = cameraBasis(e);
    expect(axis.x).toBeCloseTo(Math.sin(radians(20)), 9);
    expect(axis.y).toBeCloseTo(Math.cos(radians(20)), 9);
    expect(axis.z).toBeCloseTo(0, 9);
    expect(up.z).toBeCloseTo(-1, 9);
    expect(right.x * axis.x + right.y * axis.y + right.z * axis.z).toBeCloseTo(
      0,
      9,
    );
  });
  it("clamps all mechanical stops and rejects corrupted or incompatible saved joint records", () => {
    const steered = setCameraPtz(base, id, { pan: 10, tilt: -10, zoom: 100 });
    const { pan, tilt, zoom } = cameraPtz(camera(steered));
    expect(pan).toBeCloseTo(radians(170));
    expect(tilt).toBeCloseTo(radians(-30));
    expect(zoom).toBe(20);
    expect(parseRoom(JSON.stringify(steered))).toEqual(steered);
    const invalid = structuredClone(steered);
    camera(invalid).ptz!.tilt = radians(-30.2);
    expect(() => validateRoom(invalid)).toThrow();
    expect(() => setCameraPtz(base, id, { pan: NaN })).toThrow();
    expect(() => setCameraPtz(base, "display-1", { zoom: 2 })).toThrow();
    const home = camera(
      setCameraPtz(steered, id, { pan: -10, tilt: 10, zoom: -1 }),
    );
    expect(cameraPtz(home).pan).toBeCloseTo(radians(-170));
    expect(cameraPtz(home).tilt).toBeCloseTo(radians(90));
    expect(cameraPtz(home).zoom).toBe(1);
  });
  it("reads earlier wide/tele files and preserves the head when the inspector changes zoom", () => {
    const saved = updateParameter(base, id, "zoomMode", "tele");
    delete camera(saved).ptz;
    const legacy = parseRoom(JSON.stringify(saved));
    expect(cameraPtz(camera(legacy))).toEqual({ pan: 0, tilt: 0, zoom: 20 });
    const mid = setCameraPtz(legacy, id, { pan: 0.4, zoom: 8 });
    expect(camera(mid).params.zoomMode).toBe("intermediate");
    expect(parseRoom(JSON.stringify(mid))).toEqual(mid);
    const restored = updateParameter(mid, id, "zoomMode", "wide");
    expect(cameraPtz(camera(restored))).toMatchObject({ pan: 0.4, zoom: 1 });
    expect(horizontalFov(camera(restored))).toBeCloseTo(radians(60), 9);
  });
  it("projects the same aimed frame for optics, participant tests and room findings", () => {
    const aimed = setCameraPtz(base, id, { pan: radians(90), zoom: 10.5 });
    const e = camera(aimed),
      lens = opticalOrigin(e);
    const width = 12 / (1 / Math.tan(radians(30)) + 1 / Math.tan(radians(1.6)));
    const height =
      12 / (1 / Math.tan(radians(17.07)) + 1 / Math.tan(radians(0.56)));
    expect(cameraFrame(e, 3).width).toBeCloseTo(width, 9);
    expect(cameraFrame(e, 3).height).toBeCloseTo(height, 9);
    expect(
      cameraCorners(e, 3).every((p) => Math.abs(p.x - lens.x + 3) < 1e-9),
    ).toBe(true);
    expect(
      inCamera(e, {
        x: lens.x - 3,
        y: lens.y,
        z: lens.z + width / 2 - 0.00001,
      }),
    ).toBe(true);
    expect(
      inCamera(e, {
        x: lens.x - 3,
        y: lens.y,
        z: lens.z + width / 2 + 0.00001,
      }),
    ).toBe(false);
    expect(inCamera(e, { x: lens.x, y: lens.y, z: lens.z + 3 })).toBe(false);
    expect(
      analyzeRoom(aimed).find((f) => f.entityId === id)?.metrics,
    ).toContainEqual({ label: "Zoom optik", value: "10,5× · FoV estimasi" });
    const generic = camera(setCameraPtz(createPreset(8), id, { zoom: 2 }));
    expect(horizontalFov(generic)).toBeCloseTo(2 * Math.atan(0.5), 9);
    expect(verticalFov(generic)).toBeLessThan(horizontalFov(generic));
  });
  it("counts seats inside the steered image in camera analysis", () => {
    const facing = moveEntity(base, id, { pitch: radians(-8) });
    const rear = setCameraPtz(facing, id, { pan: radians(170) });
    const included = (doc: RoomDocument) => analyzeRoom(doc)
      .find((f) => f.entityId === id)!.metrics.find((m) => m.label === "Kursi dalam FoV")!.value;
    expect(parseInt(included(facing), 10)).toBeGreaterThan(0);
    expect(included(rear)).toBe("0 / 8");
    expect(camera(rear).yaw).toBe(camera(facing).yaw);
  });

});


it("preserves a side mount and inverts the physical motors while keeping operator framing", () => {
  const side = moveEntity(base, id, { x: 2.8, z: 4, yaw: radians(-90) });
  const placed = setCameraPtz(side, id, { tilt: radians(20), pan: radians(15) });
  const flipped = setCameraInverted(placed, id, true);
  const e = camera(flipped);
  expect(e).toMatchObject({ x: 2.8, z: 4, yaw: radians(-90), inverted: true });
  expect(cameraBasis(e)).toEqual(cameraBasis(camera(placed)));
  expect(cameraMountPose(e)).toEqual({ roll: Math.PI, pan: radians(-15), tilt: radians(-20) });
  expect(parseRoom(JSON.stringify(flipped))).toEqual(flipped);
  expect(setCameraInverted(flipped, id, true)).toBe(flipped);
  const pointedUp = setCameraPtz(side, id, { tilt: radians(70) });
  expect(cameraPtz(camera(setCameraInverted(pointedUp, id, true))).tilt).toBeCloseTo(radians(30));
  const pointedDown = setCameraPtz(flipped, id, { tilt: radians(-120) });
  expect(cameraPtz(camera(pointedDown)).tilt).toBeCloseTo(radians(-90));
  expect(cameraPtz(camera(setCameraInverted(pointedDown, id, false))).tilt).toBeCloseTo(radians(-30));
});
