import { describe, expect, it } from "vitest";
import {
  aspectRatio,
  fitRatio,
  heightFromDiagonalIn,
  imageHeightFromDistance,
  maxDistanceFromImageHeight,
} from "@/components/learn/alat/ukuran-layar/calc";
import {
  compute,
  deriveScreen,
  footLamberts,
  requiredLumens,
} from "@/components/learn/alat/throw-distance-proyektor/calc";
import {
  eyringRt60,
  sabineRt60,
} from "@/components/learn/alat/rt60-sabine/calc";
import {
  parseScreenSizeParams,
  SCREEN_SIZE_DEFAULTS,
} from "@/components/learn/alat/ukuran-layar/params";

describe("ACTA Plan legacy primitives selected for reuse", () => {
  it("converts 100 inch 16:9 image and preserves letterboxing", () => {
    const height = heightFromDiagonalIn(100, "16x9");
    expect(height).toBeCloseTo(1.2453, 3);
    expect(height * aspectRatio("16x9")).toBeCloseTo(2.2138, 3);
    expect(fitRatio("4x3", "16x9")).toBeCloseTo(0.75);
  });
  it("inverts the existing BDM and ADM viewing methods", () => {
    const bdm = {
      model: "bdm",
      elementHeightPercent: 3,
      verticalResolution: 1080,
    } as const;
    expect(maxDistanceFromImageHeight(1, bdm)).toBe(6);
    expect(imageHeightFromDistance(6, bdm)).toBe(1);
    const adm = { ...bdm, model: "adm" } as const;
    expect(maxDistanceFromImageHeight(1, adm)).toBeCloseTo(3.18333, 4);
  });
  it("solves throw in both directions and applies the output reserve only once", () => {
    expect(
      compute({ mode: "jarak", throwRatio: 1.5, screenWidthM: 2 })
        .throwDistanceM,
    ).toBe(3);
    expect(
      compute({ mode: "lebar", throwRatio: 1.5, throwDistanceM: 3 }).screen
        .widthM,
    ).toBe(2);
    expect(deriveScreen(2, "16x9").areaM2).toBe(2.25);
    expect(footLamberts(3000, 100, 1)).toBe(30);
    expect(requiredLumens(30, 100, 1)).toBe(4000);
  });
  it("reproduces synthetic room-average fixtures", () => {
    // V = 6 × 8 × 3, S = 2 × (6×8 + 6×3 + 8×3), A = S × 0.2.
    expect(sabineRt60(144, 36)).toBeCloseTo(0.644, 6);
    expect(eyringRt60(144, 180, 0.2)).toBeCloseTo(0.5772, 3);
  });
  it("does not treat a malformed legacy diagonal as a usable input", () => {
    expect(parseScreenSizeParams({ d: "NaN" }).plannedDiagonalIn).toBe(
      SCREEN_SIZE_DEFAULTS.plannedDiagonalIn,
    );
  });
});
