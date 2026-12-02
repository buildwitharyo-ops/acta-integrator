import { describe, expect, it } from "vitest";
import { overlaySegments } from "@/components/plan/scene/overlays";
import { conflicts, moveEntity, parseRoom, removeEntity, resizeRoom, updateParameter } from "@/lib/plan/model";
import { DRIVE, TCC, WAF } from "@/lib/plan/products";
import { createCatalogRoom } from "@/lib/plan/reference-room";

describe("catalog reference room", () => {
  it("opens a repeatable eight-seat layout with one microphone, camera and display", () => {
    const doc = createCatalogRoom();
    expect(doc.room).toMatchObject({ width: 6, depth: 8, height: 3 });
    expect(doc.entities.filter((e) => e.kind === "chair")).toHaveLength(8);
    const profiles = doc.entities.map((e) => e.profileId).filter((id) => !id.startsWith("generic-"));
    expect(profiles.sort()).toEqual([DRIVE, TCC, WAF].sort());
    expect(doc.entities.some((e) => e.kind === "tableMic")).toBe(false);
    expect(doc.entities.find((e) => e.profileId === DRIVE)).toMatchObject({ pitch: 0, ptz: { tilt: -8 * Math.PI / 180, pan: 0, zoom: 1 } });
    expect(conflicts(doc)).toEqual([]);
    expect(parseRoom(JSON.stringify(doc))).toEqual(createCatalogRoom());
  });

  it.each([1.2, 1.7])("draws both slant-distance boundaries on the %.1f m mouth plane", (mouth) => {
    const room = resizeRoom(removeEntity(createCatalogRoom(), "speaker-1"), { width: 16, depth: 16 });
    const mic = room.entities.find((e) => e.profileId === TCC)!;
    const moved = moveEntity(room, mic.id, { x: 0, z: 8 });
    const doc = updateParameter(moved, mic.id, "talkerHeight", mouth);
    const lines = overlaySegments(doc, ["audio"]);
    expect(lines).toHaveLength(96);
    // The installer measures from the underside of the 43 mm cabinet to the talker.
    const reaches = lines.map(({ a }) => {
      expect(a.y).toBeCloseTo(mouth, 9);
      return Math.hypot(a.x, a.y - 2.957, a.z - 8);
    });
    expect(reaches.filter((d) => Math.abs(d - 4) < 1e-8)).toHaveLength(64);
    expect(reaches.filter((d) => Math.abs(d - 5) < 1e-8)).toHaveLength(32);
    expect(overlaySegments(resizeRoom(doc, { height: 2.4 }), ["audio"])).toEqual([]);
  });
});
