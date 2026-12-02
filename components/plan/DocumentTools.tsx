import { useEffect, useRef } from "react";
import { MAX_FILE_BYTES, parseRoom, type RoomDocument } from "@/lib/plan/model";

import { createCatalogRoom } from "@/lib/plan/reference-room";

function presetFilename({ name, location }: RoomDocument["room"]) {
  const safeParts = [name, location].map((part) => (part ?? "")
    .normalize("NFC")
    .replace(/[<>:"/\\|?*\p{Cc}]+/gu, "-")
    .replace(/\s+/g, " ")
    .replace(/^[. -]+|[. -]+$/g, ""));
  const base = safeParts.filter(Boolean).join(" - ") || "acta-plan-room";
  const encoder = new TextEncoder();
  let stem = "";
  for (const character of base) {
    if (encoder.encode(stem + character).length > 230) break;
    stem += character;
  }
  stem = stem.replace(/[. -]+$/g, "");
  if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem))
    stem = "ACTA - " + stem;
  return stem + ".json";
}

export function DocumentTools({
  doc,
  onImport,
  onReset,
  onError,
}: {
  doc: RoomDocument;
  onImport: (room: RoomDocument) => void;
  onReset: () => void;
  onError: (message: string) => void;
}) {
  const upload = useRef<HTMLInputElement>(null);
  const importSequence = useRef(0);
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismiss(event: PointerEvent) {
      if (event.target instanceof Node && !menu.current?.contains(event.target))
        menu.current?.removeAttribute("open");
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, []);
  function download() {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(doc, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = presetFilename(doc.room);
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function read(file?: File) {
    if (!file) return;
    const sequence = ++importSequence.current;
    try {
      if (file.size > MAX_FILE_BYTES)
        throw new Error("Batas berkas ruang 256 KB.");
      const text = await file.text();
      if (sequence !== importSequence.current) return;
      const room = parseRoom(text);
      if (window.confirm("Ganti ruang saat ini dengan isi berkas?"))
        onImport(room);
    } catch (e) {
      onError(e instanceof Error ? e.message : "Berkas tidak dapat dibaca.");
    }
  }
  return (
    <details
      className="ap-files"
      ref={menu}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          menu.current?.removeAttribute("open");
          menu.current?.querySelector("summary")?.focus();
        }
      }}
    >
      <summary className="ap-btn">
        File <span aria-hidden>⌄</span>
      </summary>
      <div
        className="ap-file-menu"
        onClick={(e) =>
          e.currentTarget.closest("details")?.removeAttribute("open")
        }
      >
        <p className="ap-local-info">Ruang hanya tersimpan di browser perangkat ini, tanpa akun ACTA.</p>
        <button onClick={() => {
          if (window.confirm("Gunakan ruang acuan 6 × 8 m dengan tiga perangkat katalog ACTA?")) {
            ++importSequence.current;
            onImport(createCatalogRoom());
          }
        }}>
          Buka ruang acuan katalog
        </button>
        <button onClick={download}>Save Preset</button>
        <button onClick={() => upload.current?.click()}>Import Preset</button>
        <button
          onClick={() => {
            if (window.confirm("Atur ulang ke ruang rapat 8 peserta?"))
              onReset();
          }}
        >
          Atur ulang ruang
        </button>
      </div>
      <input
        type="file"
        ref={upload}
        hidden
        aria-label="Import Preset"
        accept=".json,application/json"
        onChange={(e) => {
          const file = e.currentTarget.files?.[0];
          e.currentTarget.value = "";
          void read(file);
        }}
      />
    </details>
  );
}
