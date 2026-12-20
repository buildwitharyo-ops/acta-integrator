"use client";

import Link from "next/link";
import type { Trace } from "./drawHybrid";
import css from "./hybrid.module.css";
import { useState } from "react";
import {
  hybridCases, hybridResult, hybridSources, hybridStart, matrixCases, matrixResult,
  remoteSignal, roomPresets, sources,
  type HybridSource, type Partition, type RoomSources, type Signal, type Source,
} from "@/lib/learn/studio-simulation";
import { RoomScene } from "./RoomScene";
import styles from "./studio.module.css";
import { MatrixView } from "./MatrixView";
import matrix from "./matrix.module.css";

function Screen({ title, signal, detail }: { title: string; signal: Signal; detail?: string }) {
  return (
    <div className={styles.monitor}>
      <div className={styles.miniScreen} style={{ color: sources[signal].color }} aria-hidden="true">
        {signal === "camera" ? (
          <span className={css.camera} style={{ backgroundImage: "url(/images/learn/hybrid/camera.webp)" }} />
        ) : signal === "b" ? (
          <div className={css.schedule}><i /><i /><i /><i /></div>
        ) : (
          <div className={styles.bars}><i /><i /><i /><i /></div>
        )}
      </div>
      <strong>{title}</strong>
      <span>{detail ?? sources[signal].label}</span>
    </div>
  );
}

export function HybridExercise({ exercise, onComplete, lab = false, onNext }: {
  lab?: boolean;
  onNext?: () => void;
  exercise?: keyof typeof hybridCases;
  onComplete?: () => void;
}) {
  const scenario = exercise ? hybridCases[exercise] : null;
  const initial = scenario?.start ?? hybridStart;
  const [state, setState] = useState(initial);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string }>();
  const remote = remoteSignal(state);
  const [trace, setTrace] = useState<Trace>("off");
  const [cause, setCause] = useState("");
  const update = (patch: Partial<typeof state>) => {
    setState(previous => ({ ...previous, ...patch }));
    setFeedback(undefined);
  };

  function verify() {
    if (!scenario) return;
    let error = hybridResult(state, scenario.target);
    if (lab && !error && cause !== (exercise === "restore" ? "sharing" : "input")) {
      error = !cause ? "Gambar sudah benar. Pilih penyebab awal sebelum menyelesaikan kasus."
        : cause === "local" ? "Layar utama sudah benar sejak awal. Bandingkan input konferensi dengan tampilan online saat gangguan terjadi."
        : exercise === "restore" ? "Sejak awal, input konferensi sudah berisi anggaran. Mengapa kamera tetap tampil?"
        : "Di awal kasus, peserta menerima dokumen lama. Itu berarti berbagi sudah aktif. Dari mana dokumen itu berasal?";
    }
    setFeedback({
      ok: error === null,
      message: error ?? (exercise === "restore"
        ? "Benar. Input sudah membawa anggaran. Berbagi yang aktif membuat dokumen sampai ke peserta online."
        : "Benar. Berbagi sudah aktif. Mengganti sumber input konferensi membuat rencana kerja tamu sampai ke peserta online."),
    });
    if (error === null) onComplete?.();
  }

  return (
    <div className={lab ? css.lab : styles.exercise}>
      <div className={css.visual}>
        <RoomScene scene={{ kind: "hybrid", state, dual: true }} trace={trace} />
        <div className={css.trace} role="group" aria-label="Sorot jalur video">
          {(["off", "room", "online"] as const).map((key, i) => (
            <button key={key} type="button" aria-pressed={trace === key} onClick={() => setTrace(key)}>
              {["Ruang 3D", "Jalur lokal", "Jalur online"][i]}
            </button>
          ))}
        </div>
        {trace !== "off" && <p className={css.path} aria-live="polite">
          {trace === "room"
            ? `Laptop ${state.local.toUpperCase()} → distribusi → layar utama`
            : `Laptop ${state.input.toUpperCase()} → input konferensi ${state.sharing ? "→ peserta online" : "· Berbagi mati. Kamera → peserta online"}`}
        </p>}
      </div>
      <div className={css.panel}>
        <div className={`${styles.monitors} ${css.readouts}`} aria-live="polite">
          <Screen title="Layar utama" signal={state.local} detail={hybridSources[state.local]} />
          <Screen title="Input konferensi" signal={state.input} detail={hybridSources[state.input]} />
          <Screen title="Peserta online" signal={remote} detail={state.sharing ? hybridSources[state.input] : undefined} />
        </div>
        <div className={`${styles.controls} ${css.inputs}`}>
          {scenario && (
            <>
              <label>Sumber layar utama
                <select value={state.local} onChange={event => update({ local: event.target.value as HybridSource })}>
                  {Object.entries(hybridSources).map(([id, title]) => <option key={id} value={id}>{lab ? `Laptop ${id.toUpperCase()} · ${title}` : title}</option>)}
                </select>
              </label>
              <label>Sumber input konferensi
                <select value={state.input} onChange={event => update({ input: event.target.value as HybridSource })}>
                  {Object.entries(hybridSources).map(([id, title]) => <option key={id} value={id}>{lab ? `Laptop ${id.toUpperCase()} · ${title}` : title}</option>)}
                </select>
              </label>
            </>
          )}
          <button type="button" className={styles.secondary} aria-pressed={state.sharing} onClick={() => update({ sharing: !state.sharing })}>
            Berbagi konten · {state.sharing ? "Aktif" : "Mati"}
          </button>
        </div>
        {lab && <label className={css.reason}>Apa penyebab awal gangguan?
          <select value={cause} onChange={event => { setCause(event.target.value); setFeedback(undefined); }}>
            <option value="">Pilih diagnosis</option>
            <option value="local">Sumber layar utama keliru</option>
            <option value="sharing">Berbagi belum aktif</option>
            <option value="input">Input konferensi keliru</option>
          </select>
        </label>}
        {scenario && (
          <div className={styles.actions}>
            <button className={styles.primary} type="button" onClick={verify}>Periksa hasil</button>
            <button className={styles.secondary} type="button" onClick={() => { setState(initial); setFeedback(undefined); setCause(""); setTrace("off"); }}>Ulangi kasus</button>
          </div>
        )}
        <div role="status" className={feedback ? (feedback.ok ? styles.correct : styles.incorrect) : undefined}>{feedback?.message}</div>
        {lab && feedback?.ok && (exercise === "restore"
          ? <button type="button" className={styles.primary} onClick={onNext}>Lanjut ke presenter tamu →</button>
          : <Link className={styles.primary} href="/learn/materi/uji-pergantian-presenter">Buka lembar uji →</Link>)}
      </div>
    </div>
  );
}

const partitionNames: Record<Partition, string> = {
  separate: "Terpisah",
  pair: "Gabung ruang 1 + 2",
  all: "Gabung semua",
};

export function MatrixExercise({ exercise, initialPartition = "separate", onComplete }: {
  exercise?: keyof typeof matrixCases;
  initialPartition?: Partition;
  onComplete?: () => void;
}) {
  const scenario = exercise ? matrixCases[exercise] : null;
  const initial = scenario?.start ?? roomPresets[initialPartition];
  const [outputs, setOutputs] = useState<RoomSources>(initial);
  const [partition, setPartition] = useState<Partition>(scenario?.partition ?? initialPartition);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string }>();
  const [manual, setManual] = useState(false);

  function route(index: number, source: Source) {
    const next: [Source, Source, Source] = [...outputs];
    next[index] = source;
    setOutputs(next);
    setFeedback(undefined);
  }

  function verify() {
    if (!scenario) return;
    const error = matrixResult(outputs, scenario.target);
    setFeedback({
      ok: error === null,
      message: error ?? (exercise === "training"
        ? "Benar. Kedua layar pelatihan menerima laptop A. Rapat di ruang 3 tetap menerima laptop C."
        : "Benar. Ketiga ruang menerima materi sesuai agenda baru. Periksa kembali tiap ruang saat serah terima."),
    });
    if (error === null) onComplete?.();
  }

  return (
    <div className={styles.exercise}>
      <MatrixView partition={partition} outputs={outputs} onRoute={scenario || manual ? route : undefined} />
      {scenario ? (
        <div className={styles.actions}>
          <button className={styles.primary} type="button" onClick={verify}>Periksa hasil</button>
          <button className={styles.secondary} type="button" onClick={() => { setOutputs(initial); setFeedback(undefined); }}>Ulangi kasus</button>
        </div>
      ) : (
        <div>
          <div className={styles.actions} role="group" aria-label="Konfigurasi ruang">
            {(Object.keys(partitionNames) as Partition[]).map(value => (
              <button key={value} className={styles.secondary} type="button" aria-pressed={partition === value} onClick={() => {
                setPartition(value);
                if (!manual) setOutputs(roomPresets[value]);
              }}>{partitionNames[value]}</button>
            ))}
          </div>
          <label className={matrix.hold}>
            <input type="checkbox" checked={manual} onChange={event => {
              setManual(event.target.checked);
              if (!event.target.checked) setOutputs(roomPresets[partition]);
            }} />
            Atur video sendiri saat partisi berubah
          </label>
          <p className="body-sm text-muted-foreground">{manual
            ? "Menggeser partisi hanya mengubah ruang. Pilih laptop untuk setiap layar di diagram."
            : "Setiap konfigurasi memakai pilihan video yang sudah disiapkan. Centang untuk mencoba tanpa preset."}</p>
        </div>
      )}
      <div role="status" className={feedback ? (feedback.ok ? styles.correct : styles.incorrect) : undefined}>{feedback?.message}</div>
    </div>
  );
}

export function ScreenComparison() {
  const [dual, setDual] = useState(true);
  return (
    <div className={styles.exercise}>
      <RoomScene scene={{ kind: "hybrid", state: { ...hybridStart, sharing: true }, dual }} />
      <div className={styles.actions} aria-label="Tata letak layar">
        {[false, true].map(value => (
          <button key={String(value)} type="button" aria-pressed={dual === value} onClick={() => setDual(value)} className={styles.secondary}>
            {value ? "Dua layar" : "Satu layar"}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <h2 className="heading-md">{dual ? "Dokumen dan peserta di layar terpisah" : "Dokumen dan peserta berbagi satu layar"}</h2>
        <p className="body-md mt-2 text-muted-foreground">{dual
          ? "Layar utama bisa dikhususkan untuk dokumen. Layar kedua menampilkan wajah peserta. Pastikan perangkat rapat mendukung dua keluaran dengan isi berbeda."
          : "Satu layar dapat mencukupi untuk pemaparan singkat. Saat video peserta ditampilkan bersamaan, dokumen memakai area yang lebih kecil."}</p>
      </div>
    </div>
  );
}
