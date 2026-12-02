import { Pencil } from "lucide-react";
import type { Finding, Section } from "@/lib/plan/analysis";
import { addProjectionPair, productProfile, type RoomDocument } from "@/lib/plan/model";
import type { ChangeRoom } from "./EquipmentPanel";
import { RoomSurfaces } from "./RoomSurfaces";
import styles from "./sidebar.module.css";

const sections: Record<Section, string> = {
  display: "Display",
  projection: "Proyeksi",
  acoustics: "Akustik",
  camera: "Kamera",
  microphone: "Mikrofon",
  speaker: "Speaker",
};

const findingTitles: Record<Section, string> = {
  display: "Jarak pandang",
  projection: "Jarak & luminansi",
  acoustics: "Dengung ruang",
  camera: "Bidang pandang",
  microphone: "Cakupan mikrofon",
  speaker: "Cakupan speaker",
};

const primaryMetrics: Partial<Record<Section, readonly string[]>> = {
  display: ["Diagonal untuk kursi terjauh", "Jarak acuan panel", "Kursi terdekat / terjauh"],
  projection: ["Jarak optik aktual", "Lebar pada jarak aktual", "Luminansi desain"],
  camera: ["Kursi dalam FoV", "FoV horizontal / vertikal"],
  microphone: ["Kursi dalam cakupan", "Radius pada bidang dengar"],
  speaker: ["Kursi dalam cakupan", "Radius pada bidang dengar"],
};

const productMetrics: Partial<Record<Section, readonly string[]>> = {
  display: ["Gambar aktif", "Jarak acuan panel", "Kursi terdekat / terjauh"],
  camera: ["FoV horizontal / vertikal", "Bidang pada 3 m", "Dalam FoV dan ≥ 1 m"],
  microphone: ["Pembicara dalam jarak ideal", "Pembicara dalam batas anjuran", "Radius ideal / maksimum"],
};

function Metrics({ items }: { items: Finding["metrics"] }) {
  if (!items.length) return null;
  return (
    <dl className={`ap-list ${styles.metrics}`}>
      {items.map(({ label, value }) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

export function AnalysisPanel({
  doc, findings, focus, setFocus, select, change,
}: {
  doc: RoomDocument;
  findings: Finding[];
  focus: string;
  setFocus: (section: string) => void;
  select: (id: string) => void;
  change: ChangeRoom;
}) {
  return (
    <div className={styles.panel}>
      <h2 className="sr-only">Analisis ruang</h2>
      <label className="ap-field">
        Bidang analisis
        <select value={focus} onChange={(e) => setFocus(e.target.value)}>
          {Object.entries(sections).map(([key, label]) => (
            <option key={key} value={key}>{label}</option>
          ))}
        </select>
      </label>
      {findings.filter((f) => f.section === focus).map((f) => {
        const entityId = f.entityId;
        const entity = entityId && doc.entities.find((item) => item.id === entityId);
        const model = entity ? productProfile(entity) : undefined;
        const main = (model && productMetrics[f.section]) ?? primaryMetrics[f.section];
        const shown = main ? f.metrics.filter((metric) => main.includes(metric.label)) : f.metrics;
        const remaining = main ? f.metrics.filter((metric) => !main.includes(metric.label)) : [];
        const unavailable = f.status === "not-evaluated";
        return (
          <article key={f.entityId ?? f.section} className={`ap-finding ${styles.finding}`}>
            <header className={styles.findingHeader}>
              <h3>{findingTitles[f.section]}</h3>
              {entityId && (
                <button
                  type="button"
                  className={styles.edit}
                  aria-label={`Edit ${entityId}`}
                  title={`Edit ${entityId}`}
                  onClick={() => select(entityId)}
                >
                  <Pencil size={13} aria-hidden />
                  <span>{entityId}</span>
                </button>
              )}
            </header>
            {model && <p className={styles.profile}>{model.name}</p>}
            {unavailable && <p className={styles.unavailable}>Belum dapat dievaluasi</p>}
            <Metrics items={shown} />
            {f.warnings.length > 0 && (
              <ul className={`ap-notice ${styles.warnings}`}>
                {f.warnings.map((message) => <li key={message}>{message}</li>)}
              </ul>
            )}
            {unavailable && !f.warnings.length && <p>{f.assumptions}</p>}
            {f.section === "acoustics" && f.assumptions && <p>{f.assumptions}</p>}
            {f.section !== "acoustics" && (!unavailable || f.warnings.length > 0) && (
              <details className={styles.disclosure}>
                <summary>Rincian &amp; asumsi</summary>
                <Metrics items={remaining} />
                <p>{f.method}</p>
                <p>{f.assumptions}</p>
              </details>
            )}
          </article>
        );
      })}
      {focus === "projection" && !doc.entities.some(
        (entity) => entity.kind === "projector" && entity.params.targetScreenId,
      ) && (
        <button className="ap-btn" onClick={() => change(() => addProjectionPair(doc))}>
          Tambahkan contoh proyeksi
        </button>
      )}
      {focus === "acoustics" && <RoomSurfaces doc={doc} change={change} />}
    </div>
  );
}
