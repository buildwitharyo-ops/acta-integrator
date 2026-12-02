import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

type Finish = "oak" | "fabric" | "glass" | "slide" | "shadow";
function makeTexture(kind: Finish) {
  const canvas = document.createElement("canvas");
  canvas.width = kind === "slide" ? 384 : 192;
  canvas.height = kind === "slide" ? 216 : 192;
  const g = canvas.getContext("2d");
  if (!g) return null;
  const w = canvas.width,
    h = canvas.height;
  if (kind === "oak" || kind === "fabric") {
    const pixels = g.createImageData(w, h);
    let seed = 1863;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        seed = (1664525 * seed + 1013904223) >>> 0;
        const noise = seed / 4294967296;
        const grain =
          kind === "oak"
            ? Math.sin(2 * x + Math.sin(y * 0.036) * 1.75) * 6 +
              Math.sin(x * 0.135 + Math.sin(y * 0.016)) * 12
            : ((x + y) % 2) * 8;
        const color = 228 + grain + noise * 17 - 8;
        const i = (y * w + x) * 4;
        pixels.data[i] = color;
        pixels.data[i + 1] = color;
        pixels.data[i + 2] = color;
        pixels.data[i + 3] = 255;
      }
    g.putImageData(pixels, 0, 0);
  } else if (kind === "glass") {
    const wash = g.createLinearGradient(0, 0, w * 0.4, h);
    wash.addColorStop(0, "#abc8d1");
    wash.addColorStop(0.48, "#dce6df");
    wash.addColorStop(1, "#b1beb1");
    g.fillStyle = wash;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "rgba(249,252,238,.22)";
    g.beginPath();
    g.moveTo(w * 0.2, 0);
    g.lineTo(w * 0.29, 0);
    g.lineTo(w * 0.7, h);
    g.lineTo(w * 0.61, h);
    g.fill();
  } else if (kind === "slide") {
    const wash = g.createLinearGradient(0, 0, w, h);
    wash.addColorStop(0, "#172f37");
    wash.addColorStop(1, "#486563");
    g.fillStyle = wash;
    g.fillRect(0, 0, w, h);
    g.fillStyle = "#e9efdc";
    g.font = "600 32px sans-serif";
    g.fillText("Meeting room", 24, 93);
    g.fillStyle = "#c49c64";
    g.fillRect(25, 115, 92, 4);
    g.strokeStyle = "#7da09a";
    g.lineWidth = 2;
    g.beginPath();
    g.arc(w * 0.96, h * 0.76, 68, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.arc(w * 0.96, h * 0.76, 90, 0, Math.PI * 2);
    g.stroke();
  } else {
    const fade = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    fade.addColorStop(0, "rgba(35,39,32,.30)");
    fade.addColorStop(0.44, "rgba(35,39,32,.20)");
    fade.addColorStop(1, "rgba(35,39,32,0)");
    g.fillStyle = fade;
    g.fillRect(0, 0, w, h);
  }
  const map = new CanvasTexture(canvas);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 2;
  return map;
}
export function useFinish(kind: Finish | null) {
  const map = useMemo(() => (kind ? makeTexture(kind) : null), [kind]);
  useEffect(
    () => () => {
      map?.dispose();
    },
    [map],
  );
  return map;
}
