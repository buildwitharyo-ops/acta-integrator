"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { courses, materialHref, materials, type CourseKey } from "@/lib/learn/studio";
import { HybridExercise, MatrixExercise } from "./Exercises";
import styles from "./studio.module.css";

export function Course({ course }: { course: CourseKey }) {
  const chapters = courses[course];
  const [completed, setCompleted] = useState<number[]>([]);
  const storageKey = `acta.learn.exercise.${course}`;
  const checklist = materials.find(item => item.key === (course === "hybrid" ? "presenter" : "zones"))!;

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (Array.isArray(saved)) {
        setCompleted([...new Set(saved.filter((chapter): chapter is number => Number.isInteger(chapter) && chapter >= 0 && chapter < chapters.length))]);
      }
    } catch {
      // Embedded browsers can block storage. Chapters still work in memory.
    }
  }, [chapters.length, storageKey]);

  function complete(index: number) {
    if (completed.includes(index)) return;
    const next = [...completed, index];
    setCompleted(next);
    try {
      sessionStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      // The current page still reflects completion.
    }
  }

  return (
    <div className={styles.courseLayout}>
      <nav aria-label="Daftar bab" className={styles.syllabus}>
        <progress value={completed.length} max={chapters.length} aria-label="Progres kelas" />
        <p role="status">{completed.length} dari {chapters.length} bab selesai</p>
        <ol>
          {chapters.map((chapter, index) => (
            <li key={chapter.title}><a href={`#bab-${index + 1}`}>
              <span aria-hidden="true">{completed.includes(index) ? "✓" : String(index + 1).padStart(2, "0")}</span>
              {chapter.title}
            </a></li>
          ))}
        </ol>
        {course === "hybrid" ? (
          <Link className={`${styles.secondary} mt-4`} href="/learn/lab/video-hybrid">Lab diagnosis video ↗</Link>
        ) : (
          <Link className={`${styles.secondary} mt-4`} href="/learn/lab/ruang-berpartisi">Lab ruang berpartisi ↗</Link>
        )}
      </nav>
      <div className={styles.chapters}>
        <noscript><p className={styles.note}>Teks kelas tetap bisa dibaca. Aktifkan JavaScript untuk mencoba simulasi dan mengecek jawaban.</p></noscript>
        {chapters.map((chapter, index) => {
          const done = completed.includes(index);
          return (
            <section key={chapter.title} id={`bab-${index + 1}`} aria-labelledby={`judul-bab-${index + 1}`} className={styles.chapter}>
              <p className="mono-label text-muted-foreground">Bab {index + 1} · {["Dasar", "Demonstrasi", "Latihan", "Uji mandiri"][index]}</p>
              <h2 className="display-md mt-2" id={`judul-bab-${index + 1}`}>{chapter.title}</h2>
              <p className="body-lg mt-4">{chapter.brief}</p>
              <p className="body-md mt-3 text-muted-foreground">{chapter.reading}</p>
              <div className="mt-6">
                {course === "hybrid" ? (
                  index === 0
                    ? <RoomSceneIntro />
                    : <HybridExercise exercise={index === 2 ? "restore" : index === 3 ? "guest" : undefined} onComplete={() => complete(index)} />
                ) : (
                  <MatrixExercise exercise={index === 2 ? "training" : index === 3 ? "reset" : undefined} initialPartition={index === 1 ? "pair" : "separate"} onComplete={() => complete(index)} />
                )}
              </div>
              {"takeaway" in chapter && <p className={styles.note}>{chapter.takeaway}</p>}
              <div className={styles.actions}>
                {index < 2 && <a href={`#bab-${index + 2}`} className={styles.primary} onClick={() => complete(index)}>{done ? "Ke bab berikutnya" : "Tandai selesai dan lanjut"}</a>}
                {index === 2 && done && <a href="#bab-4" className={styles.primary}>Coba kasus berikutnya</a>}
                {index === 3 && completed.length === chapters.length && <Link href={materialHref(checklist.slug)} className={styles.primary}>Buka lembar uji</Link>}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}

function RoomSceneIntro() {
  return (
    <div className={styles.routes}>
      <p><strong>Layar utama</strong><span>Laptop → distribusi video → layar ruang</span></p>
      <p><strong>Peserta online</strong><span>Laptop → input konferensi → berbagi konten → peserta</span></p>
    </div>
  );
}
