"use client";

import { useState } from "react";
import { DownloadText } from "./DownloadText";

export function CandidateResponse() {
  const [response, setResponse] = useState("");

  return (
    <div className="mt-6 grid max-w-2xl gap-3">
      <label className="grid gap-2 font-semibold">
        Balasan Anda
        <textarea value={response} onChange={event => setResponse(event.target.value)} rows={7} maxLength={2000} className="w-full rounded-md border border-border bg-background p-3 font-normal" />
      </label>
      <p className="body-sm text-muted-foreground">Jawaban hanya ada di halaman ini. Unduh salinan dan serahkan ke kontak ACTA yang mengundang Anda.</p>
      {response.trim() && <DownloadText value={response.trim()} name="ACTA-Latihan-Kandidat.txt" label="Unduh jawaban" />}
    </div>
  );
}
