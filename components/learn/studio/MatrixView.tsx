"use client";

import { useState } from "react";
import { type Partition, type RoomSources, type Source, sources } from "@/lib/learn/studio-simulation";
import { MatrixDisplay } from "./MatrixDisplay";
import { RoomScene } from "./RoomScene";
import styles from "./matrix.module.css";

const inputs = ["a", "b", "c"] as const;
const layouts = {
  separate: "Tiga ruang terpisah",
  pair: "Ruang 1 + 2 digabung",
  all: "Semua ruang digabung",
};

type Props = {
  partition: Partition;
  outputs: RoomSources;
  onRoute?: (output: number, source: Source) => void;
};

export function MatrixView({ partition, outputs, onRoute }: Props) {
  const [wireframe, setWireframe] = useState(false);
  const [failed, setFailed] = useState(false);
  const routes = outputs.map((signal, index) => `Layar ${index + 1} menerima ${sources[signal].label}`).join(". ");

  return (
    <div className={styles.panel}>
      <div className={styles.header}>
        <strong>{layouts[partition]}</strong>
        {!failed && <button type="button" aria-pressed={wireframe} onClick={() => setWireframe(!wireframe)}>
          {wireframe ? "Lihat ruang" : "Lihat jalur"}
        </button>}
      </div>
      {wireframe || failed
        ? <RoomScene scene={{ kind: "matrix", partition, outputs }} />
        : <svg className={styles.model} viewBox="0 0 1600 800" aria-hidden="true">
            <image href={`/images/learn/matrix/${partition}.webp`} width="1600" height="800" onError={() => setFailed(true)} />
            {outputs.map((signal, index) => <MatrixDisplay key={index} signal={signal} index={index} />)}
          </svg>}
      <div className={styles.patch}>
        <p aria-live="polite" aria-atomic="true" className="sr-only">{layouts[partition]}. {routes}.</p>
        <div className={styles.row} aria-hidden="true">
          {inputs.map(signal => (
            <span key={signal} style={{ color: outputs.includes(signal) ? sources[signal].color : "#a2afaf" }}>
              Input {signal.toUpperCase()}
            </span>
          ))}
        </div>
        <svg viewBox="0 0 600 54" preserveAspectRatio="none" aria-hidden="true" className={styles.graph}>
          {outputs.map((signal, index) => {
            const start = 100 + 200 * inputs.indexOf(signal);
            const end = 100 + 200 * index;
            const d = `M${start} 3 C${start} 32 ${end} 22 ${end} 49`;
            return (
              <g key={index} stroke={sources[signal].color} fill="none">
                <path d={d} stroke="#162426" strokeWidth="6" vectorEffect="non-scaling-stroke" />
                <path d={d} strokeWidth="2" vectorEffect="non-scaling-stroke" />
                <path d={`M${end - 6} 44l6 6 6-6`} strokeWidth="2" vectorEffect="non-scaling-stroke" />
              </g>
            );
          })}
        </svg>
        <div className={styles.row}>
          {outputs.map((signal, index) => (
            <label key={index}>
              <span>Layar {index + 1}</span>
              {onRoute
                ? <select aria-label={`Sumber layar ${index + 1}`} value={signal} style={{ color: sources[signal].color }}
                    onChange={event => onRoute(index, event.target.value as Source)}>
                    {inputs.map(id => <option key={id} value={id}>{sources[id].label}</option>)}
                  </select>
                : <strong style={{ color: sources[signal].color }}>{sources[signal].label}</strong>}
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
