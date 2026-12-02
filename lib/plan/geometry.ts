import {
  cameraBasis,
  horizontalFov,
  dimensions,
  forward,
  opticalOrigin,
  verticalFov,
  type Point,
  type Entity,
  type RoomDocument,
} from "./model";

import { TCC, tccRange } from "./products";

const dot = (a: Point, b: Point) => a.x * b.x + a.y * b.y + a.z * b.z;
const minus = (a: Point, b: Point): Point => ({
  x: a.x - b.x,
  y: a.y - b.y,
  z: a.z - b.z,
});
function basis(e: Entity) {
  const right = { x: Math.cos(e.yaw), y: 0, z: -Math.sin(e.yaw) };
  const up = {
    x: -Math.sin(e.yaw) * Math.sin(e.pitch),
    y: Math.cos(e.pitch),
    z: -Math.cos(e.yaw) * Math.sin(e.pitch),
  };
  return { right, up, axis: forward(e) };
}
function corner(
  center: Point,
  right: Point,
  up: Point,
  x: number,
  y: number,
): Point {
  return {
    x: center.x + x * right.x + y * up.x,
    y: center.y + x * right.y + y * up.y,
    z: center.z + x * right.z + y * up.z,
  };
}
/** Rectilinear, unoccluded image plane normal to the optical axis. Depth is measured along that axis. */
export function cameraFrame(e: Entity, depth: number) {
  return {
    width: 2 * depth * Math.tan(horizontalFov(e) / 2),
    height: 2 * depth * Math.tan(verticalFov(e) / 2),
  };
}
export function cameraCorners(e: Entity, range: number): Point[] {
  const { right, up, axis } = cameraBasis(e),
    origin = opticalOrigin(e);
  const center = {
    x: origin.x + range * axis.x,
    y: origin.y + range * axis.y,
    z: origin.z + range * axis.z,
  };
  const frame = cameraFrame(e, range);
  const halfWidth = frame.width / 2,
    halfHeight = frame.height / 2;
  // Keep the exported winding stable. Camera right points towards −X in the neutral mount.
  return [
    corner(center, right, up, halfWidth, halfHeight),
    corner(center, right, up, -halfWidth, halfHeight),
    corner(center, right, up, -halfWidth, -halfHeight),
    corner(center, right, up, halfWidth, -halfHeight),
  ];
}
export function inCamera(e: Entity, point: Point): boolean {
  const { right, up, axis } = cameraBasis(e),
    relative = minus(point, opticalOrigin(e)),
    distance = dot(relative, axis);
  return (
    distance > 0 &&
    Math.abs(dot(relative, right)) <=
      distance * Math.tan(horizontalFov(e) / 2) + 1e-9 &&
    Math.abs(dot(relative, up)) <=
      distance * Math.tan(verticalFov(e) / 2) + 1e-9
  );
}
/** Intersect the two recommended slant-distance limits with the chosen horizontal mouth plane. */
export function microphoneGeometry(doc: RoomDocument, e: Entity) {
  if (e.profileId !== TCC || e.kind !== "ceilingMic") return null;
  const origin = opticalOrigin(e);
  const planeHeight = Number(e.params.talkerHeight);
  const delta = origin.y - planeHeight;
  const validHeight =
    origin.y >= tccRange.minFloor - 1e-9 &&
    delta > 0 &&
    planeHeight < doc.room.height;
  const radius = (distance: number) =>
    validHeight ? Math.sqrt(Math.max(0, distance ** 2 - delta ** 2)) : 0;
  return {
    origin,
    planeHeight,
    idealRadius: radius(tccRange.ideal),
    maxRadius: radius(tccRange.max),
    idealDistance: tccRange.ideal,
    maxDistance: tccRange.max,
    clearance: origin.y,
    validHeight,
  };
}
export function audioRadius(doc: RoomDocument, e: Entity): number {
  const mic = microphoneGeometry(doc, e);
  if (mic) return mic.maxRadius;
  return e.kind === "speaker"
    ? Math.max(0, opticalOrigin(e).y - doc.room.eyeHeight) *
        Math.tan(Number(e.params.dispersion) / 2)
    : Number(e.params.radius);
}
export function projectionGeometry(doc: RoomDocument, projector: Entity) {
  const screen = doc.entities.find(
    (e) => e.kind === "screen" && e.id === projector.params.targetScreenId,
  );
  if (!screen) return null;
  const center = opticalOrigin(screen),
    origin = opticalOrigin(projector),
    normal = forward(screen);
  const displacement = minus(origin, center),
    distance = dot(displacement, normal);
  const { right, up } = basis(screen),
    size = dimensions(screen);
  // The simple lens profile supports central, perpendicular projection without shift or keystone.
  const lateral = Math.hypot(dot(displacement, right), dot(displacement, up));
  const aligned = dot(forward(projector), normal) < -Math.cos(0.001);
  const corners = [
    corner(center, right, up, -size.width / 2, size.height / 2),
    corner(center, right, up, size.width / 2, size.height / 2),
    corner(center, right, up, size.width / 2, -size.height / 2),
    corner(center, right, up, -size.width / 2, -size.height / 2),
  ];
  const ratio = distance / size.width;
  return {
    screen,
    origin,
    center,
    corners,
    distance,
    ratio,
    withinLensRange:
      ratio >= Number(projector.params.minRatio) - 1e-8 &&
      ratio <= Number(projector.params.maxRatio) + 1e-8,
    supported: distance > 0.001 && aligned && lateral <= 0.001,
  };
}
