import {
  audioRadius,
  cameraCorners,
  inCamera,
  microphoneGeometry,
  projectionGeometry,
} from "@/lib/plan/geometry";
import {
  cameraBasis,
  opticalOrigin,
  type Entity,
  type Point,
  type RoomDocument,
} from "@/lib/plan/model";

export const layers = {
  display: "Viewing lines",
  camera: "Camera FoV",
  audio: "Audio coverage",
  projection: "Projection",
} as const;
export type Layer = keyof typeof layers;
export const layerColors: Record<Layer, string> = {
  display: "#af651d",
  camera: "#1d707b",
  audio: "#486b39",
  projection: "#765b98",
};
export type Segment = { a: Point; b: Point; color: string };
function clip(a: Point, b: Point, doc: RoomDocument): [Point, Point] | null {
  const { width, depth, height } = doc.room;
  let t0 = 0,
    t1 = 1;
  for (const [axis, min, max] of [
    ["x", -width / 2, width / 2],
    ["y", 0, height],
    ["z", 0, depth],
  ] as const) {
    const delta = b[axis] - a[axis];
    if (Math.abs(delta) < 1e-9) {
      if (a[axis] < min || a[axis] > max) return null;
      continue;
    }
    const near = (min - a[axis]) / delta,
      far = (max - a[axis]) / delta;
    t0 = Math.max(t0, Math.min(near, far));
    t1 = Math.min(t1, Math.max(near, far));
    if (t0 > t1) return null;
  }
  const at = (t: number) => ({
    x: a.x + (b.x - a.x) * t,
    y: a.y + (b.y - a.y) * t,
    z: a.z + (b.z - a.z) * t,
  });
  return [at(t0), at(t1)];
}
export function overlaySegments(
  doc: RoomDocument,
  enabled: readonly Layer[],
  pov?: Entity,
): Segment[] {
  const result: Segment[] = [];
  const eyes = doc.entities
    .filter((e) => e.kind === "chair")
    .map((e) => ({ x: e.x, y: doc.room.eyeHeight, z: e.z }));
  const line = (a: Point, b: Point, color: string) => {
    const clipped = clip(a, b, doc);
    if (clipped) result.push({ a: clipped[0], b: clipped[1], color });
  };
  const frustum = (origin: Point, corners: Point[], color: string) => {
    corners.forEach((p, i) => {
      line(origin, p, color);
      line(p, corners[(i + 1) % corners.length]!, color);
    });
  };
  const cameraMarkers = (camera: Entity) => {
    for (const p of eyes) {
      const color = inCamera(camera, p) ? "#288391" : "#b06330";
      for (const axis of ["x", "y", "z"] as const)
        line(
          { ...p, [axis]: p[axis] - 0.065 },
          { ...p, [axis]: p[axis] + 0.065 },
          color,
        );
    }
  };
  for (const e of doc.entities) {
    const origin = opticalOrigin(e);
    if (enabled.includes("display") && e.kind === "display")
      eyes.forEach((p) => line(origin, p, layerColors.display));
    if (enabled.includes("camera") && e.kind === "camera") {
      const { axis } = cameraBasis(e);
      const furthest = Math.max(
        0.7,
        ...eyes.map(
          (p) =>
            (p.x - origin.x) * axis.x +
            (p.y - origin.y) * axis.y +
            (p.z - origin.z) * axis.z,
        ),
      );
      frustum(origin, cameraCorners(e, furthest), layerColors.camera);
      if (!pov || pov.id !== e.id) cameraMarkers(e);
    }
    if (enabled.includes("projection") && e.kind === "projector") {
      const g = projectionGeometry(doc, e);
      if (g?.supported && g.withinLensRange)
        frustum(g.origin, g.corners, layerColors.projection);
      else if (g) line(g.origin, g.center, "#a64934");
    }
    if (
      enabled.includes("audio") &&
      (e.kind === "tableMic" || e.kind === "ceilingMic" || e.kind === "speaker")
    ) {
      const ring = (radius: number, height: number, color: string, dashed = false) => {
        if (!(radius > 0)) return;
        const at = (i: number) => ({
          x: e.x + radius * Math.sin((i * Math.PI) / 32),
          y: height,
          z: e.z + radius * Math.cos((i * Math.PI) / 32),
        });
        for (let i = 0; i < 64; i++) {
          if (!dashed || i % 4 < 2) line(at(i), at(i + 1), color);
          if (e.kind === "speaker" && i % 16 === 0) line(origin, at(i), color);
        }
      };
      const mic = microphoneGeometry(doc, e);
      if (mic) {
        if (mic.validHeight) {
          ring(mic.idealRadius, mic.planeHeight, layerColors.audio);
          ring(mic.maxRadius, mic.planeHeight, "#a66524", true);
        }
      } else {
        ring(audioRadius(doc, e), doc.room.eyeHeight, layerColors.audio);
      }
    }
  }
  if (pov) cameraMarkers(pov);
  return result;
}
