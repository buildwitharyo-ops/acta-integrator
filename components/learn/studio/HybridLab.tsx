"use client";

import { useState } from "react";
import { HybridExercise } from "./Exercises";
import css from "./hybrid.module.css";

export function HybridLab() {
  const [exercise, setExercise] = useState<"restore" | "guest">("restore");
  return (
    <>
      <header className={css.header}>
        <h1 className="display-md">Lab video rapat hybrid</h1>
        <div role="group" aria-label="Pilih kasus" className={css.segment}>
          <button type="button" aria-pressed={exercise === "restore"} onClick={() => setExercise("restore")}>01 · Anggaran</button>
          <button type="button" aria-pressed={exercise === "guest"} onClick={() => setExercise("guest")}>02 · Tamu</button>
        </div>
      </header>
      <p className={css.brief} aria-live="polite">{exercise === "restore"
        ? "Slide anggaran sudah tampil di ruangan. Buat peserta online melihat slide yang sama."
        : "Presenter tamu sudah membuka rencana kerja. Pastikan kedua sisi melihat dokumen tamu."}</p>
      <noscript>Aktifkan JavaScript untuk mengubah jalur video. Materi teks tersedia di kelas lengkap.</noscript>
      <HybridExercise key={exercise} exercise={exercise} lab onNext={() => {
        setExercise("guest");
        document.querySelector("article")?.scrollIntoView({ block: "start" });
      }} />
    </>
  );
}
