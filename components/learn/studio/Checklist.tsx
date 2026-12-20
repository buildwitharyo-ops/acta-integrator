"use client";

import { useEffect, useState } from "react";
import { checklists } from "@/lib/learn/studio";
import styles from "./studio.module.css";

export function Checklist({ kind, title }: { kind: keyof typeof checklists; title: string }) {
  const items = checklists[kind];
  const [checked, setChecked] = useState<number[]>([]);
  const [notes, setNotes] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);

  const storageKey = `acta.learn.checklist.${kind}`;
  const [draft, setDraft] = useState<"loading" | "ready" | "unavailable">("loading");

  // The page keys this component by kind so each worksheet restores its own notes.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(storageKey) ?? "null");
      if (Array.isArray(saved?.checked)) {
        setChecked(items.flatMap((_, index) => saved.checked.includes(index) ? [index] : []));
      }
      if (typeof saved?.notes === "string") setNotes(saved.notes.slice(0, 2500));
      setDraft("ready");
    } catch {
      setDraft("unavailable");
    }
  }, [items, storageKey]);

  useEffect(() => {
    if (draft !== "ready") return;
    try {
      if (!notes && !checked.length) sessionStorage.removeItem(storageKey);
      else sessionStorage.setItem(storageKey, JSON.stringify({ checked, notes }));
    } catch {
      setDraft("unavailable");
    }
  }, [checked, notes, storageKey, draft]);

  function download() {
    const body = [title, `${checked.length} dari ${items.length} langkah diperiksa`, "",
      ...items.map((item, index) => `[${checked.includes(index) ? "x" : " "}] ${item.title}\n    Hasil yang diharapkan: ${item.expected}`),
      "", "Catatan hasil uji", notes].join("\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `acta-lembar-uji-${kind}.txt`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className={styles.checklist}>
      <fieldset>
        <legend className="heading-md">Daftar pemeriksaan</legend>
        <p role="status" className="body-sm mt-2 text-muted-foreground">{checked.length} dari {items.length} langkah diperiksa</p>
        {items.map((item, index) => (
          <label key={item.title} className={styles.checkItem}>
            <input type="checkbox" checked={checked.includes(index)} onChange={event => {
              setChecked(event.target.checked ? [...checked, index] : checked.filter(item => item !== index));
            }} />
            <span><strong>{item.title}</strong><span>{item.expected}</span></span>
          </label>
        ))}
      </fieldset>
      <label className={styles.notepad}>Catatan hasil uji
        <textarea value={notes} onChange={event => setNotes(event.target.value)} rows={4} maxLength={2500} />
      </label>
      <p className="body-sm text-muted-foreground">{draft === "ready"
        ? "Draf tersimpan di tab ini. Unduh lembar uji sebelum menutup tab."
        : "Unduh lembar uji sebelum berpindah halaman agar catatan tidak hilang."}</p>
      <div className={styles.actions}>
        <button type="button" className={styles.primary} onClick={download}>Unduh lembar uji</button>
        <button type="button" className={styles.secondary} onClick={() => setConfirmReset(true)} disabled={!checked.length && !notes}>Kosongkan lembar</button>
      </div>
      {confirmReset && <div className={styles.note}>
        <p>Hapus semua tanda pemeriksaan dan catatan di lembar ini?</p>
        <div className={styles.actions}>
          <button type="button" className={styles.secondary} onClick={() => setConfirmReset(false)}>Batal</button>
          <button type="button" className={styles.secondary} onClick={() => { setChecked([]); setNotes(""); setConfirmReset(false); }}>Hapus isian</button>
        </div>
      </div>}
    </div>
  );
}
