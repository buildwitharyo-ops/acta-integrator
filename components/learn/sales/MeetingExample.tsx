"use client";

import { useState } from "react";
import { hybridCases } from "@/lib/learn/studio-simulation";
import { RoomScene } from "../studio/RoomScene";

export function MeetingExample() {
  const [sharing, setSharing] = useState(false);
  const { start, target } = hybridCases.restore;
  return (
    <div className="min-w-0">
      <noscript><p className="body-md border-l-2 border-primary pl-4">Dalam contoh ini, layar ruang menampilkan anggaran. Saat berbagi diaktifkan, peserta online yang tadinya melihat kamera juga menerima anggaran.</p>
        <style>{".sales-demo { display:none }"}</style>
      </noscript>
      <div className="sales-demo">
        <RoomScene scene={{ kind: "hybrid", dual: true, state: sharing ? target : start }} adjustable={false} trace="online" />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <p role="status" className="body-sm">Peserta online melihat <strong>{sharing ? "slide anggaran" : "kamera ruang"}</strong>.</p>
          <button type="button" className="min-h-11 rounded-sm border border-foreground px-4 text-sm font-semibold transition-colors hover:bg-foreground hover:text-background max-sm:w-full"
            onClick={() => setSharing(value => !value)}>
            {sharing ? "Hentikan berbagi" : "Bagikan slide"}
          </button>
        </div>
      </div>
    </div>
  );
}
