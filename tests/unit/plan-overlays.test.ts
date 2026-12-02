import { describe, expect, it } from "vitest";
import { layerColors, overlaySegments } from "@/components/plan/scene/overlays";
import {
  createPreset,
  moveEntity,
  opticalOrigin,
  updateParameter,
} from "@/lib/plan/model";

describe("geometry drawn in the 3D editor and the floor plan", () => {
  const room = createPreset(12);
  const lens = room.entities.find((e) => e.kind === "projector")!;
  const screen = room.entities.find(
    (e) => e.id === lens.params.targetScreenId,
  )!;
  it("draws four corner rays and the actual image boundary for an attainable aligned target", () => {
    const rays = overlaySegments(room, ["projection"]);
    expect(rays).toHaveLength(8);
    expect(rays.every((ray) => ray.color === layerColors.projection)).toBe(
      true,
    );
    expect(
      rays.filter((ray) => Math.abs(ray.a.z - opticalOrigin(lens).z) < 1e-7),
    ).toHaveLength(4);
  });
  it.each([
    [
      "throw outside lens range",
      updateParameter(room, lens.id, "minRatio", 1.8),
    ],
    [
      "off-axis optical origin",
      moveEntity(room, lens.id, { x: lens.x + 0.13 }),
    ],
  ] as const)("draws only the target centre for %s", (_label, doc) => {
    const rays = overlaySegments(doc, ["projection"]);
    const currentLens = doc.entities.find((e) => e.id === lens.id)!;
    expect(rays).toHaveLength(1);
    expect(rays[0]!.color).not.toBe(layerColors.projection);
    expect(rays[0]!.a.x).toBeCloseTo(opticalOrigin(currentLens).x);
    expect(rays[0]!.b.x).toBeCloseTo(opticalOrigin(screen).x);
    expect(rays[0]!.b.z).toBeCloseTo(opticalOrigin(screen).z);
  });
});
