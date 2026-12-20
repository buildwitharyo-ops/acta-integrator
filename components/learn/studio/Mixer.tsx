"use client";

import { useState } from "react";
import { ArrowRight, Headphones, Phone, Radio, Speaker } from "lucide-react";
import s from "./scenario.module.css";

type MixerProps = { topic: "studio" | "theatre"; step: number };

// Settings apply only to this output. All three outputs remain mounted so the
// visitor can compare them without losing edits when they change the destination.
export function Mixer({ topic, step }: MixerProps) {
  const studio = topic === "studio";
  const labels = studio ? ["Penyiar", "Tamu", "Cuplikan"] : ["Podium", "Panel", "Keliling"];
  const ideal = studio ? [[1, 2], [0, 2], [0, 1, 2]][step]! : [[0], [1], [1, 2]][step]!;
  const guestReturn = studio && step === 1;
  const [active, setActive] = useState(() => guestReturn ? [0, 1, 2] : ideal);
  const [edited, setEdited] = useState(false);
  const Output = studio ? [Headphones, Phone, Radio][step]! : Speaker;
  const destination = studio ? ["Monitor", "Panggilan", "Rekaman"][step]! : "Aula";
  const missing = ideal.filter(i => !active.includes(i));
  const extra = active.filter(i => !ideal.includes(i));
  const ready = !missing.length && !extra.length;
  const names = (keys: number[]) => keys.map(i => labels[i]).join(" dan ");
  const hint = ready && guestReturn ? "Kiriman balik sudah tepat. Tamu menerima penyiar dan cuplikan."
    : !ready && guestReturn && active.includes(1) ? "Tamu mendengar suaranya sendiri setelah jeda. Coba ubah kiriman balik."
    : !edited ? "Tekan nama kanal untuk mengubah campuran."
    : ready ? "Campuran sesuai contoh. Coba pilihan lain."
    : !active.length ? "Semua kanal tertutup. Tujuan ini tidak menerima suara."
    : missing.length ? `Suara dari kanal ${names(missing)} belum masuk ke ${destination.toLowerCase()}.`
    : studio ? "Mikrofon penyiar ikut masuk. Jika sudah dipantau langsung, cek apakah terdengar dua kali."
    : `Kanal ${names(extra)} masih terbuka. Percakapan di dekatnya bisa terdengar.`;

  function toggle(index: number) {
    setEdited(true);
    setActive(previous => previous.includes(index) ? previous.filter(i => i !== index) : [...previous, index]);
  }

  return (
    <div className={s.mixBox} data-ready={ready}>
      <noscript>Aktifkan JavaScript untuk mengubah kanal. Baca penjelasan untuk melihat campuran yang disarankan.</noscript>
      <div className={s.mixer} role="group" aria-label={`Kanal untuk ${destination}`}>
        {labels.map((name, i) => (
          <button key={name} type="button" aria-label={name} aria-pressed={active.includes(i)} onClick={() => toggle(i)}>
            <span>{name}</span><i aria-hidden="true" /><small>{active.includes(i) ? "Aktif" : "Mati"}</small>
          </button>
        ))}
        <div><Output size={30} aria-hidden="true"/><span>{destination}</span></div>
      </div>
      <output className={s.mixHint} data-ready={ready}>{hint}</output>
      {!ready && <div className={s.actual}>
        <span>{active.length ? labels.filter((_, i) => active.includes(i)).join(" + ") : "Tanpa suara"}</span>
        <ArrowRight size={16} aria-hidden="true" />
        <span>{destination}</span>
      </div>}
    </div>
  );
}
