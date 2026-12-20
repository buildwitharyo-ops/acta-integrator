"use client";

import Link from "next/link";
import { useState } from "react";
import { matrixCases, matrixResult, type RoomSources, type Source } from "@/lib/learn/studio-simulation";
import { MatrixView } from "./MatrixView";
import styles from "./studio.module.css";
import matrix from "./matrix.module.css";

export function MatrixLab() {
  const [phase, setPhase] = useState<keyof typeof matrixCases>("training");
  const [open, setOpen] = useState(false);
  const [outputs, setOutputs] = useState<RoomSources>(matrixCases.training.start);
  const [interrupted, setInterrupted] = useState(false);
  const [checked, setChecked] = useState(false);
  const training = phase === "training";
  const partition = open ? "pair" : "separate";
  const target = matrixCases[phase];
  const issue = partition !== target.partition
    ? (training ? "Partisi antara ruang 1 dan 2 masih tertutup." : "Tutup kembali partisi agar rapat bisa berjalan terpisah.")
    : matrixResult(outputs, target.target);
  const passed = checked && !issue && !interrupted;

  function route(index: number, source: Source) {
    const next: [Source, Source, Source] = [...outputs];
    next[index] = source;
    setOutputs(next);
    if (index === 2 && source !== "c") setInterrupted(true);
    setChecked(false);
  }

  function retry() {
    setOpen(!training);
    setOutputs(target.start);
    setInterrupted(false);
    setChecked(false);
  }

  return (
    <div className={matrix.lab}>
      <div className={matrix.task}>
        <p className="mono-label text-muted-foreground">Lab 3D · Kasus {training ? 1 : 2} dari 2</p>
        <h1 className="display-md" aria-live="polite">{training ? "Dua acara bersamaan" : "Kembali ke tiga ruang"}</h1>
        <p className="body-md">{training
          ? "Gabungkan ruang 1 dan 2 untuk pelatihan. Tampilkan laptop A di kedua layar. Rapat di ruang 3 harus tetap melihat laptop C sepanjang latihan."
          : "Pisahkan ruang 1 dan 2. Tampilkan laptop B di layar 1 dan laptop A di layar 2. Rapat di ruang 3 masih berlangsung. Jaga agar layar 3 tetap menerima laptop C."}</p>
        <noscript>Aktifkan JavaScript untuk menjalankan simulasi.</noscript>
      </div>
      <MatrixView partition={partition} outputs={outputs} onRoute={route} />
      <div className={matrix.operations}>
        <button type="button" className={styles.secondary} onClick={() => { setOpen(!open); setChecked(false); }}>
          {open ? "Tutup" : "Buka"} partisi 1 dan 2
        </button>
        <div className={styles.actions}>
          <button type="button" className={styles.primary} onClick={() => setChecked(true)}>Periksa hasil</button>
          <button type="button" className={styles.secondary} onClick={retry}>Ulangi kasus</button>
        </div>
        <div role="status" aria-atomic="true">
          {interrupted ? <p className={styles.incorrect}>{outputs[2] === "c"
            ? "Rapat sudah pulih, tetapi layarnya sempat berubah. Ulangi kasus tanpa mengganti sumber layar 3."
            : "Rapat ruang 3 terganggu. Kembalikan laptop C ke layar 3, lalu ulangi kasus."}</p>
            : checked && <p className={issue ? styles.incorrect : styles.correct}>{issue ?? (training
              ? "Kedua layar menampilkan pelatihan. Rapat di ruang 3 tetap berjalan."
              : "Ketiga ruang sudah sesuai agenda. Layar 3 tetap menerima laptop C selama pergantian.")}</p>}
        </div>
        {passed && (training
          ? <button type="button" className={styles.primary} onClick={() => {
              setPhase("reset");
              setChecked(false);
              document.querySelector("article")?.scrollIntoView({ block: "start" });
            }}>Lanjut ke kasus 2 →</button>
          : <Link className={styles.primary} href="/learn/materi/uji-pemisahan-ruang">Buka lembar uji →</Link>)}
        <p className="body-sm text-muted-foreground">Dalam simulasi ini, partisi dan sumber video diatur terpisah. Garis menunjukkan arah sinyal dari laptop ke layar.</p>
      </div>
    </div>
  );
}
