import { describe, expect, it } from "vitest";
import { createPreset, moveEntity } from "@/lib/plan/model";
import { analyzeRoom } from "@/lib/plan/analysis";
import { initialHistory, roomHistory } from "@/lib/plan/history";

describe("room command history", () => {
  it("restores analysis with geometry and drops redo after a different edit", () => {
    const original = createPreset(8);
    const camera = original.entities.find((e) => e.kind === "camera")!;
    const changed = moveEntity(original, camera.id, { yaw: Math.PI });
    const edit = roomHistory(initialHistory(original), {
      type: "edit",
      document: changed,
    });
    const undo = roomHistory(edit, { type: "undo" });
    expect(analyzeRoom(undo.present)).toEqual(analyzeRoom(original));
    expect(roomHistory(undo, { type: "redo" }).present).toEqual(changed);
    expect(
      roomHistory(undo, { type: "edit", document: createPreset(4) }).future,
    ).toEqual([]);
    expect(roomHistory(edit, { type: "edit", document: changed })).toBe(edit);
  });
});
