import { KINDS, LABELS, productProfile, type EntityKind, type RoomDocument } from "./model";
import { buildWaLink } from "@/lib/wa";

export type EquipmentQuantity = { kind: EntityKind; profileId?: string; label: string; count: number };

export function equipmentCounts(doc: RoomDocument): EquipmentQuantity[] {
  const quantities = new Map<string, EquipmentQuantity>();
  for (const entity of doc.entities) {
    const current = quantities.get(entity.profileId);
    if (current) { current.count++; continue; }
    const profile = productProfile(entity);
    quantities.set(entity.profileId, {kind: entity.kind, ...(profile ? { profileId: profile.id } : {}), label: profile?.name ?? LABELS[entity.kind], count: 1});
  }
  return Array.from(quantities.values()).sort((a,b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind) || a.label.localeCompare(b.label));
}

const meters = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 3 });

/** A reviewable message for the website's existing WhatsApp contact flow. */
export function inquiryDraft(doc: RoomDocument, warnings: readonly string[]): string {
  const { width, depth, height } = doc.room;
  const counts = equipmentCounts(doc);
  const seats = counts.find((item) => item.kind === "chair")?.count ?? 0;
  const items = counts.map(({ label, count }) => `${count} × ${label}`).join(", ");
  const notes = [...new Set(warnings.map((text) => text.trim()).filter(Boolean))];
  const lines = [
    "Halo ACTA, saya ingin meminta desain sistem AV untuk ruang rapat ini.",
    `Ukuran (lebar × panjang × tinggi): ${[width, depth, height].map((v) => meters.format(v)).join(" × ")} m.`,
    `Tempat duduk: ${seats}.`,
    `Perabot dan perangkat terpilih: ${items || "belum ada"}.`,
  ];
  // The detailed warnings remain in the printable summary and room file.
  for (const note of notes.slice(0, 2)) {
    const chars = Array.from(note);
    lines.push(`Perlu diperiksa: ${chars.length <= 140 ? note : chars.slice(0, 139).join("") + "…"}`);
  }
  if (notes.length > 2) lines.push(`${notes.length - 2} catatan tambahan ada di ringkasan Plan.`);
  return lines.join("\n");
}

export function inquiryHref(message: string): string {
  return buildWaLink({ context: "general", message });
}
