import { describe, expect, it } from "vitest";
import { equipmentCounts, inquiryDraft, inquiryHref } from "@/lib/plan/inquiry";
import { createPreset, LABELS } from "@/lib/plan/model";
import { buildWaLink } from "@/lib/wa";

describe("Plan inquiry handoff", () => {
  it("derives counts, dimensions and notes from the room under review", () => {
    const doc = createPreset(4);
    doc.room.width = 5.25;
    const chairs = doc.entities.filter((item) => item.kind === "chair");
    doc.entities = [chairs[0]!, chairs[1]!];
    expect(equipmentCounts(doc)).toEqual([{ kind: "chair", count: 2, label: LABELS.chair }]);
    const message = inquiryDraft(doc, ["Periksa jarak kursi.", "Periksa jarak kursi."]);
    expect(message).toContain("5,25 × ");
    expect(message).toContain("Tempat duduk: 2.");
    expect(message).toContain(`2 × ${LABELS.chair}`);
    expect(message.match(/Periksa jarak kursi/g)).toHaveLength(1);

    const destination = new URL(inquiryHref(message));
    const generalContact = new URL(buildWaLink({ context: "general" }));
    expect(destination.origin + destination.pathname).toBe(generalContact.origin + generalContact.pathname);
    expect(destination.searchParams.get("text")).toBe(message);
  });

  it("bounds a crowded project's message and gives the remaining warning count", () => {
    const doc = createPreset(12);
    const warnings = Array.from({ length: 100 }, (_, i) => `Peringatan ${i} — ${"kursi ".repeat(100)}`);
    const message = inquiryDraft(doc, warnings);
    expect(message).toContain("98 catatan tambahan");
    expect(new URL(inquiryHref(message)).searchParams.get("text")).toBe(message);
    expect(inquiryHref(message).length).toBeLessThan(2000);
  });
});
