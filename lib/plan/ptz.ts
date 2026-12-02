import { DRIVE, driveOptics, driveZoomMode } from "./products";
import type { Entity, Point } from "./model";

/** Angles are relative to the mount, in radians. Positive pan turns to the operator's right. */
export type CameraPtz = { pan: number; tilt: number; zoom: number };
const rad = (d: number) => (Math.PI * d) / 180;
const driveLimits = {
  panMin: rad(-170),
  panMax: rad(170),
  tiltMin: rad(-30),
  tiltMax: rad(90),
  zoomMin: 1,
  zoomMax: 20,
};
// Illustrative simulator travel only, independent of any physical camera specification.
const invertedDriveLimits = { ...driveLimits, tiltMin: -driveLimits.tiltMax, tiltMax: -driveLimits.tiltMin };
const genericLimits = {
  panMin: -Math.PI,
  panMax: Math.PI,
  tiltMin: -Math.PI / 2,
  tiltMax: Math.PI / 2,
  zoomMin: 1,
  zoomMax: 8,
};
export function cameraPtzLimits(e: Pick<Entity, "profileId" | "inverted">) {
  if (e.profileId !== DRIVE) return genericLimits;
  return e.inverted ? invertedDriveLimits : driveLimits;
}
export function cameraPtz(e: Entity): CameraPtz {
  return (
    e.ptz ?? {
      pan: 0,
      tilt: 0,
      zoom: e.profileId === DRIVE && e.params.zoomMode === "tele" ? 20 : 1,
    }
  );
}

/** Convert operator angles to the physical mount and motor angles. */
export function cameraMountPose(e: Entity) {
  const { pan, tilt } = cameraPtz(e);
  const sign = e.inverted ? -1 : 1;
  return { roll: e.inverted ? Math.PI : 0, pan: sign * pan, tilt: sign * tilt };
}

/** Transforms a mount-local vector into the room using the mount’s Y·X rotation matrix. */
function fromMount(e: Entity, v: Point): Point {
  const sy = Math.sin(e.yaw),
    cy = Math.cos(e.yaw);
  const sp = Math.sin(e.pitch),
    cp = Math.cos(e.pitch);
  const z = -sp * v.y + cp * v.z;
  return {
    x: cy * v.x + sy * z,
    y: cp * v.y + sp * v.z,
    z: -sy * v.x + cy * z,
  };
}
/**
 * The inverted mount reverses both motors and rolls the sensor 180°.
 * The simulated camera applies image flip and mirror, so these corrected
 * image vectors use operator angles in either installation.
 */
export function cameraBasis(e: Entity) {
  const { pan, tilt } = cameraPtz(e);
  const s = Math.sin(pan),
    c = Math.cos(pan),
    t = Math.sin(tilt),
    u = Math.cos(tilt);
  return {
    right: fromMount(e, { x: -c, y: 0, z: -s }),
    up: fromMount(e, { x: s * t, y: u, z: -c * t }),
    axis: fromMount(e, { x: -s * u, y: t, z: c * u }),
  };
}

function bounded(value: number, min: number, max: number) {
  if (!Number.isFinite(value))
    throw new Error("Nilai PTZ harus berupa angka hingga.");
  return Math.max(min, Math.min(max, value));
}
export function withCameraPtz(e: Entity, update: Partial<CameraPtz>): Entity {
  if (e.kind !== "camera")
    throw new Error("Kontrol PTZ hanya tersedia untuk kamera.");
  const original = cameraPtz(e),
    next = { ...original, ...update },
    limits = cameraPtzLimits(e);
  const pan = bounded(next.pan, limits.panMin, limits.panMax);
  const tilt = bounded(next.tilt, limits.tiltMin, limits.tiltMax);
  const zoom = bounded(next.zoom, limits.zoomMin, limits.zoomMax);
  if (pan === original.pan && tilt === original.tilt && zoom === original.zoom)
    return e;
  const params =
    e.profileId === DRIVE && zoom !== original.zoom
      ? {
          ...e.params,
          zoomMode: driveZoomMode(zoom),
          hFov: driveOptics(zoom).horizontal,
        }
      : e.params;
  return { ...e, params, ptz: { version: 1, pan, tilt, zoom } };
}
