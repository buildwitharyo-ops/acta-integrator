"use client";

import { useEffect, useState, type FormEvent } from "react";
import type { briefFields as fields, checkQuestions as questions, exampleBrief as example } from "@/lib/learn/sales-fundamentals";
import { actionClass, textLinkClass } from "./styles";

export function FundamentalsQuiz({ checkQuestions }: { checkQuestions: typeof questions }) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const retry = checkQuestions.findIndex(question => answers[question.id] !== question.answer);
  const score = checkQuestions.filter(question => answers[question.id] === question.answer).length;

  return (
    <form aria-label="Kuis dasar sistem AV" className="mt-5 grid gap-5" onSubmit={event => {
      event.preventDefault();
      setChecked(true);
    }}>
      {checkQuestions.map((question, index) => (
        <fieldset id={`soal-${index + 1}`} tabIndex={-1} key={question.id} className="scroll-mt-24 min-w-0 rounded-md border border-border p-4">
          <legend className="max-w-full px-1 font-semibold">{index + 1}. {question.question}</legend>
          <div className="grid gap-1">
            {question.choices.map((choice, option) => (
              <label key={choice} className="flex min-h-11 cursor-pointer items-start gap-3 rounded-sm px-2 py-2 text-sm hover:bg-muted">
                <input
                  type="radio"
                  name={question.id}
                  checked={answers[question.id] === option}
                  required
                  className="mt-1 size-4 shrink-0 accent-primary"
                  onChange={() => {
                    setAnswers(previous => ({ ...previous, [question.id]: option }));
                    setChecked(false);
                  }}
                />
                <span>{choice}</span>
              </label>
            ))}
          </div>
          {checked && <p className="mt-3 rounded-sm bg-muted p-3 text-sm">
            <strong>{answers[question.id] === question.answer ? "Tepat. " : "Perlu ditinjau. "}</strong>{question.explanation}
          </p>}
        </fieldset>
      ))}
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={actionClass}>Periksa jawaban</button>
        <button type="button" onClick={() => {
          setAnswers({});
          setChecked(false);
          document.getElementById("soal-1")?.focus();
        }} className="min-h-11 rounded-md border border-border px-4 text-sm font-semibold">Ulangi kuis</button>
      </div>
      <p role="status" className="text-sm font-medium">
        {checked && `${score}/${checkQuestions.length} tepat. ${score === checkQuestions.length ? "Kuis selesai. Lanjutkan dengan brief." : "Tinjau umpan balik dan coba lagi."}`}
        {checked && <a className={`ml-2 ${textLinkClass}`} href={retry < 0 ? "#brief" : `#soal-${retry + 1}`}>
          {retry < 0 ? "Tulis brief →" : `Perbaiki soal ${retry + 1} ↑`}
        </a>}
      </p>
    </form>
  );
}

export function FundamentalsBrief({ briefFields, exampleBrief, draftKey }: {
  briefFields: typeof fields;
  exampleBrief: typeof example;
  draftKey: string;
}) {
  const [brief, setBrief] = useState<Record<string, string>>({});

  const [storage, setStorage] = useState<"loading" | "ready" | "blocked">("loading");
  const [downloaded, setDownloaded] = useState(false);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    try {
      const data = JSON.parse(sessionStorage.getItem(draftKey) || "{}");
      const draft: Record<string, string> = {};
      for (const { id } of briefFields) {
        if (typeof data?.[id] === "string" && data[id].trim()) draft[id] = data[id].slice(0, 1000);
      }
      setBrief(draft);
      setStorage("ready");
    } catch {
      setStorage("blocked");
    }
  }, [briefFields, draftKey]);

  useEffect(() => {
    if (storage !== "ready") return;
    try {
      if (Object.values(brief).some(Boolean)) sessionStorage.setItem(draftKey, JSON.stringify(brief));
      else sessionStorage.removeItem(draftKey);
    } catch {
      setStorage("blocked");
    }
  }, [brief, draftKey, storage]);

  function download(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (briefFields.some(field => !brief[field.id]?.trim())) return;
    const text = [
      "ACTA Learn · Brief latihan ruang rapat hybrid",
      ...briefFields.map(field => `${field.title}\n${brief[field.id]!.trim()}`),
    ].join("\n\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "acta-learn-brief-av.txt";
    document.body.append(link);
    link.click();
    link.remove();
    setDownloaded(true);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <>
      <form aria-label="Lembar brief latihan" className="mt-5 grid gap-4" onSubmit={download}>
        <p className="body-sm text-muted-foreground">Gunakan data fiktif saja. {storage === "ready" ? "Draf tersimpan sementara di tab ini. Unduh untuk menyimpan salinan." : "Unduh brief sebelum keluar dari halaman."}</p>
        {briefFields.map(field => (
          <label className="grid gap-1" key={field.id}>
            <span className="text-sm font-semibold">{field.title}</span>
            <span id={`${field.id}-hint`} className="text-sm text-muted-foreground">{field.hint}</span>
            <textarea aria-describedby={`${field.id}-hint`} required rows={3} maxLength={1000} value={brief[field.id] ?? ""}
              onChange={event => {
                const value = event.currentTarget.value;
                event.currentTarget.setCustomValidity(value && !value.trim() ? "Tulis jawaban selain spasi." : "");
                setDownloaded(false);
                setClearing(false);
                setBrief(previous => ({ ...previous, [field.id]: value }));
              }}
              className="w-full rounded-md border border-border bg-background p-3 leading-relaxed focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2" />
          </label>
        ))}
        <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <button type="submit" className={actionClass}>Unduh brief latihan</button>
          {Object.values(brief).some(Boolean) && !clearing && <button type="button" className={textLinkClass} onClick={() => setClearing(true)}>Kosongkan draf</button>}
          {clearing && <div className="flex flex-wrap items-center gap-x-4 text-sm">
            Hapus isi keempat kolom?
            <button type="button" className={textLinkClass} onClick={() => setClearing(false)}>Batal</button>
            <button type="button" className="min-h-11 font-semibold underline" onClick={event => {
              event.currentTarget.form?.querySelectorAll("textarea").forEach(field => field.setCustomValidity(""));
              setBrief({});
              setClearing(false);
              setDownloaded(false);
              event.currentTarget.form?.querySelector("textarea")?.focus();
            }}>Ya, hapus</button>
          </div>}
        </div>
        <p role="status" className="body-sm">{downloaded && "Unduhan dimulai. Bawa brief ke mentor dan jelaskan apa yang masih perlu dikonfirmasi dengan IT."}</p>
      </form>
      <details className="mt-6 rounded-md border border-border p-4">
        <summary className="min-h-11 cursor-pointer py-2 font-semibold">Bandingkan dengan contoh brief</summary>
        <dl className="grid gap-4 pb-2">
          {briefFields.map(field => <div key={field.id}><dt className="font-semibold">{field.title}</dt><dd className="body-md mt-1 text-muted-foreground">{exampleBrief[field.id]}</dd></div>)}
        </dl>
      </details>
    </>
  );
}
