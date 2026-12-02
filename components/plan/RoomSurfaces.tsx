import { SURFACES, type RoomDocument } from "@/lib/plan/model";
import type { ChangeRoom } from "./EquipmentPanel";
import { NumberField } from "./NumberField";
import styles from "./sidebar.module.css";

export function RoomSurfaces({
  doc,
  change,
}: {
  doc: RoomDocument;
  change: ChangeRoom;
}) {
  const s = doc.room.surfaces;
  const seats = doc.entities.filter((e) => e.kind === "chair").length;
  function update(patch: Partial<typeof s>) {
    change(() => ({
      ...doc,
      room: { ...doc.room, surfaces: { ...s, ...patch } },
    }));
  }
  return (
    <details className={`${styles.disclosure} ${styles.surfaces}`}>
      <summary>Material &amp; akustik</summary>
      {(["floor", "wall", "ceiling"] as const).map((key, i) => (
        <label key={key} className={`ap-field ${styles.material}`}>
          {["Lantai", "Dinding", "Plafon"][i]}
          <select
            value={s[key]}
            onChange={(e) => update({ [key]: e.target.value })}
          >
            {SURFACES[key].map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      <div className="ap-pair">
        <NumberField
          label="Luas kaca"
          unit="m²"
          min={0}
          max={480}
          value={s.windowArea}
          onChange={(v) => update({ windowArea: v })}
        />
        <NumberField
          label="Target dengung"
          unit="detik"
          min={0.1}
          max={4}
          value={s.targetSeconds}
          onChange={(v) => update({ targetSeconds: v })}
        />
      </div>
      <label className="ap-check">
        <input
          type="checkbox"
          checked={s.occupied}
          onChange={(e) => update({ occupied: e.target.checked })}
        />
        Sertakan orang di ruangan
      </label>
      {s.occupied && (
        <NumberField
          label="Jumlah orang"
          integer
          min={0}
          max={seats}
          step={1}
          value={s.occupants ?? seats}
          onChange={(v) => update({ occupants: v })}
        />
      )}
    </details>
  );
}
