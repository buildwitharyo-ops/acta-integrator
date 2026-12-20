"use client";

import Link from "next/link";
import { useRef, useState, type ReactNode } from "react";
import type { briefExport, decisions as decisionData, interview as interviewData, scenarios as scenarioData, videoFeedback } from "@/lib/learn/brief-av";
import { evaluateBrief } from "@/lib/learn/brief-evaluation";
import { salesPath } from "@/lib/academy/paths";
import type { RoomSources, Source } from "@/lib/learn/studio-simulation";
import { MatrixView } from "../studio/MatrixView";
import { DownloadText } from "./DownloadText";
import css from "./brief.module.css";

const stages = ["Percakapan", "Sistem", "Uji video", "Brief", "Hasil"];
const start: RoomSources = ["a","b","c"];

export function BriefLab({ decisions, interview, scenarios, feedback, exportCopy, introduction, system, routing, exampleReply }: {
  decisions: typeof decisionData;
  interview: typeof interviewData;
  scenarios: typeof scenarioData;
  feedback: typeof videoFeedback;
  exportCopy: typeof briefExport;
  introduction: ReactNode;
  system: ReactNode;
  routing: ReactNode;
  exampleReply: ReactNode;
}) {
  const { reviewBrief, briefText, videoReview } = evaluateBrief(decisions, feedback, exportCopy);
  const [step, setStep] = useState(0);
  const [read, setRead] = useState<number[]>([]);
  const [mode, setMode] = useState(0);
  const [outputs, setOutputs] = useState<RoomSources>(start);
  const [attempt, setAttempt] = useState(false);
  const [choices, setChoices] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [review, setReview] = useState(false);
  const main = useRef<HTMLDivElement>(null);
  const display = scenarios[mode]!;
  const errors = reviewBrief(choices);
  const result = briefText(outputs, choices, notes);
  const issue = videoReview(outputs);
  const firstError = errors.findIndex(Boolean);

  function go(index: number) {
    setStep(index);
    requestAnimationFrame(() => {
      main.current?.focus({ preventScroll: true });
      main.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  function changeScreen(index: number, source: Source) {
    const next: [Source,Source,Source] = [...outputs];
    next[index] = source;
    setOutputs(next);
    setAttempt(false);
  }

  return (
    <article className={`container ${css.page}`}>
      <Link href={salesPath} className={css.link}>← Silabus Sales AV</Link>
      <div ref={main} className={css.body} tabIndex={-1}>
        <div className={css.rail}>
          <span>Latihan sales · Kasus fiktif</span>
          <span>Langkah {step + 1} / {stages.length} · {stages[step]}</span>
        </div>
        <progress aria-label="Posisi latihan" value={step + 1} max={stages.length} />
        {step === 0 && <>
          <div className={css.grid}>
            {introduction}
            <MatrixView partition="separate" outputs={start} />
          </div>
          <section className={css.reading}>
            <h2>Ajukan empat pertanyaan</h2>
            <p>Buka pertanyaan untuk membaca jawaban klien. Perhatikan informasi yang mengubah rencana penawaran Anda.</p>
            {interview.map((item, i) => <details key={item.question} onToggle={event => {
              if (event.currentTarget.open) setRead(old => old.includes(i) ? old : [...old,i]);
            }}>
              <summary>{item.question}</summary>
              <blockquote>“{item.answer}”</blockquote>
              <p>{item.lesson}</p>
            </details>)}
            <div className={css.actions}>
              <button type="button" className={css.primary} onClick={() => go(1)} disabled={read.length < interview.length}>Pelajari sistem →</button>
              <span role="status">{read.length} dari {interview.length} jawaban dibaca</span>
            </div>
            <noscript>Aktifkan JavaScript untuk melanjutkan ke simulasi dan mengunduh hasil latihan.</noscript>
          </section>
        </>}
        {step === 1 && <>
          <h1>Satu laptop, dua layar pelatihan</h1>
          <div className={css.grid}>
            {system}
            <div>
              <div className={css.selector} role="group" aria-label="Perbandingan jalur video">
                {scenarios.map((item, i) => <button key={item.name} type="button" aria-pressed={i===mode} onClick={() => setMode(i)}>{item.name}</button>)}
              </div>
              <MatrixView partition={display.partition} outputs={display.outputs} />
              <p aria-live="polite">{display.explanation}</p>
            </div>
          </div>
          <details>
            <summary>Rujukan teknis dan proyek ACTA</summary>
            <p>Rancangan nyata mengikuti konfigurasi perangkat. Kasus latihan ini memakai contoh tiga laptop.</p>
            <a className={css.link} href="https://www.extron.com/article/selectingmatrixswitchers" target="_blank" rel="noreferrer">Extron · Pemilihan matriks video ↗</a>
            <a className={css.link} href="https://tesira-help.biamp.com/Component_Objects/Audio/Mixers/Room_Combiner.htm" target="_blank" rel="noreferrer">Biamp · Pengaturan zona audio ↗</a>
            <Link className={css.link} href="/learn/materi/ruang-berpartisi-triputra" target="_blank" rel="noreferrer">ACTA · Dokumentasi Triputra ↗</Link>
          </details>
          <button type="button" className={css.primary} onClick={() => go(2)}>Coba atur layar →</button>
        </>}
        {step === 2 && <div className={css.grid}>
          {routing}
          <div>
            <MatrixView partition="pair" outputs={outputs} onRoute={changeScreen} />

            <button type="button" className={css.primary} onClick={() => attempt && !issue ? go(3) : setAttempt(true)}>
              {attempt && !issue ? "Susun brief →" : "Periksa layar"}
            </button>
            <p role="status">{attempt && (issue ?? feedback.correct)}</p>
          </div>
        </div>}
        {step === 3 && <div className={css.reading}>
          <h1>Apa yang perlu diketahui tim teknis?</h1>
          <p className={css.lead}>Pilih satu pernyataan per bagian. Pisahkan fakta, rekomendasi sementara, dan hal yang membutuhkan survei.</p>
          <details><summary>Baca kembali jawaban klien</summary>{interview.map(item => <p key={item.answer}>{item.answer}</p>)}</details>
          {decisions.map((decision,i) => <fieldset key={decision.title} id={`keputusan-${i}`} tabIndex={-1}>
            <legend>{i+1}. {decision.prompt}</legend>
            {decision.options.map((option,j) => <label key={option.text}>
              <input type="radio" name={decision.title} checked={choices[i]===j} onChange={() => {
                setChoices(prev => { const copy = [...prev]; copy[i] = j; return copy; });
                setReview(false);
              }} />
              <span>{option.text}</span>
            </label>)}
            {review && errors[i] && <p className={css.feedback}>{errors[i]}</p>}
          </fieldset>)}
          <label htmlFor="tanggapan"><strong>Tulis balasan singkat untuk klien</strong></label>
          <p id="aturan">Gunakan bahasa sehari-hari. Konfirmasi kebutuhan, data yang masih diperlukan dan langkah berikutnya. Mentor akan meninjau tulisan Anda. Gunakan data fiktif saja.</p>
          <textarea id="tanggapan" aria-describedby="aturan" rows={5} maxLength={1200} value={notes} onChange={event=>setNotes(event.target.value)} />
          <p role="status">{review && (firstError >= 0 ? "Cek kembali bagian yang ditandai." : !notes.trim() ? "Tulis balasan Anda sebelum melihat hasil." : "")}</p>
          <button type="button" className={css.primary} onClick={() => {
            if (result && notes.trim()) return go(4);
            setReview(true);
            requestAnimationFrame(() => document.getElementById(firstError >= 0 ? `keputusan-${firstError}` : "tanggapan")?.focus());
          }}>Periksa brief</button>
        </div>}
        {step === 4 && result && <div className={css.reading}>
          <h1>Brief siap dibahas</h1>
          <p className={css.lead}>Jalur video dan empat keputusan sesuai kasus. Minta mentor menilai balasan Anda sebelum latihan berikutnya.</p>
          <div className={css.paper}>{result}</div>
          <DownloadText value={result} label="Unduh brief latihan" name="ACTA-Brief-Tiga-Ruang.txt" />
          {exampleReply}
          <p>Unduh dulu jika ingin menyimpan pekerjaan. Latihan ini tidak mengirim data dan akan dimulai ulang saat halaman dimuat kembali.</p>
          <button type="button" className={css.link} onClick={() => {
            setRead([]); setMode(0); setOutputs(start); setAttempt(false);
            setChoices([]); setNotes(""); setReview(false); go(0);
          }}>Mulai latihan baru</button>
          <Link className={css.link} href="/learn/materi/uji-pemisahan-ruang">Lanjut ke lembar uji ruang →</Link>
        </div>}
        {step > 0 && <button type="button" className={css.link} onClick={()=>go(step-1)}>← {stages[step-1]}</button>}
      </div>
    </article>
  );
}
