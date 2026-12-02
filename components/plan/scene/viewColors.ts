import { layerColors } from "./overlays";

// These pairs change only line contrast. Coordinates and analysis come from one room document.
const nightInk: Record<string, string> = {
  [layerColors.display]: "#f7bc78",
  [layerColors.camera]: "#78d3df",
  [layerColors.audio]: "#a5d78a",
  [layerColors.projection]: "#c7a9ed",
  "#a66524": "#eabe79",
  "#a64934": "#ff9985",
  "#288391": "#7adbe9",
  "#b06330": "#ffba8e",
};
export function visibleInk(color: string, dark: boolean) {
  return dark ? (nightInk[color] ?? color) : color;
}
