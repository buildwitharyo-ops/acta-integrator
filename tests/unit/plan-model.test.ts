import { describe, expect, it } from "vitest";
import {
  createPreset,
  resizeRoom,
  moveEntity,
  setParticipants,
  conflicts,
  validateRoom,
  parseRoom,
} from "@/lib/plan/model";
import { analyzeRoom } from "@/lib/plan/analysis";

describe("ACTA Plan working room", () => {
  it.each([4, 8, 12] as const)(
    "provides %i actual seats and an evaluated display",
    (n) => {
      const doc = createPreset(n);
      expect(validateRoom(doc)).toEqual(doc);
      expect(doc.entities.filter((e) => e.kind === "chair")).toHaveLength(n);
      expect(conflicts(doc)).toEqual([]);
      expect(analyzeRoom(doc)[0]?.status).toBe("evaluated");
    },
  );
  it("uses actual chair positions in the view estimate and survives a JSON round trip", () => {
    const doc = createPreset(4),
      changed = moveEntity(doc, "chair-1", { z: 4.7 });
    expect(analyzeRoom(changed)[0]?.metrics).not.toEqual(
      analyzeRoom(doc)[0]?.metrics,
    );
    expect(parseRoom(JSON.stringify(changed))).toEqual(changed);
  });
  it("preserves equipment on resize and reports placement conflicts", () => {
    const doc = createPreset(12),
      small = resizeRoom(doc, { width: 2, depth: 2 });
    expect(small.entities.map((e) => e.id)).toEqual(
      doc.entities.map((e) => e.id),
    );
    expect(conflicts(small).length).toBeGreaterThan(0);
    expect(
      setParticipants(doc, 6).entities.filter((e) => e.kind === "chair"),
    ).toHaveLength(6);
  });
});
