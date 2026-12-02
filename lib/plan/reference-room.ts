import {
  addEntity,
  createPreset,
  moveEntity,
  radians,
  removeEntity,
  setCameraPtz,
  setEntityProfile,
} from "./model";
import { DRIVE, TCC, WAF } from "./products";

/** A repeatable starting layout for comparing catalog geometry against a site measurement. */
export function createCatalogRoom() {
  const meeting = createPreset(8);
  const withDisplay = setEntityProfile(meeting, "display-1", WAF);
  const withCamera = setEntityProfile(withDisplay, "camera-1", DRIVE);
  // Standard upright installation. The head, independently of the base, aims down toward the table.
  const mounted = moveEntity(withCamera, "camera-1", { pitch: 0, z: 0 });
  const framed = setCameraPtz(mounted, "camera-1", { tilt: radians(-8) });
  const withoutTableMic = removeEntity(framed, "tableMic-1");
  return addEntity(withoutTableMic, "ceilingMic", TCC);
}
