import { FocusRail, type FocusRailItem } from "@/components/ui/focus-rail";

// Room photograph: ACTA Company Profile 2027, p. 10. Finished-room views from
// ACTA-018-TAP shots IMG_4975 (panel), IMG_4955 (screens) and IMG_4970 (PTZ).
const views: FocusRailItem[] = [
  {
    id: "ruang",
    imageSrc: "/images/home-results/triputra-agro-persada-1040.webp",
    imageSrcSet: "/images/home-results/triputra-agro-persada-480.webp 480w, /images/home-results/triputra-agro-persada-1040.webp 1040w",
    imageAlt: "Ruang rapat Triputra dengan layar di dinding, proyektor dan pengeras suara.",
    title: "Saat dua rapat berjalan bersamaan",
    description: "Ruang 1 dan 2 bisa digabung untuk satu kelompok. Ruang 3 tetap memakai sumber suara dan tampilan sendiri.",
  },
  {
    id: "preset",
    imageSrc: "/images/smart-meeting-room/panel-preset-1040.webp",
    imageSrcSet: "/images/smart-meeting-room/panel-preset-480.webp 480w, /images/smart-meeting-room/panel-preset-1040.webp 1040w",
    imageAlt: "Pilihan preset ruang yang ditampilkan pada tablet ACTA CORE.",
    title: "Setelah partisi dibuka",
    description: "Operator memilih susunan ruang di tablet ACTA CORE. Preset mengatur zona audio dan tujuan tampilan untuk susunan itu.",
  },
  {
    id: "presentasi",
    imageSrc: "/images/smart-meeting-room/layar-presentasi-1040.webp",
    imageSrcSet: "/images/smart-meeting-room/layar-presentasi-480.webp 480w, /images/smart-meeting-room/layar-presentasi-1040.webp 1040w",
    imageAlt: "Layar presentasi terlihat dari ruang Triputra yang partisinya terbuka.",
    title: "Satu presentasi di beberapa layar",
    description: "Matriks video 8 × 8 menghubungkan sumber presentasi ke layar yang dipilih. Operator bisa mengganti tujuan tanpa memindahkan kabel.",
  },
  {
    id: "kamera",
    imageSrc: "/images/smart-meeting-room/kamera-terpasang-1040.webp",
    imageSrcSet: "/images/smart-meeting-room/kamera-terpasang-480.webp 480w, /images/smart-meeting-room/kamera-terpasang-1040.webp 1040w",
    imageAlt: "Kamera PTZ terpasang di plafon dengan layar presentasi di belakangnya.",
    title: "Saat pembicara berpindah",
    description: "Dari meja kontrol, operator memilih kamera PTZ dan mengatur arah serta zoom sambil melihat gambarnya di monitor.",
  },
];

export function MeetingRoomProject() {
  return (
    <section id="proyek-triputra" aria-labelledby="triputra-title" className="scroll-mt-16 bg-neutral-950 text-white">
      <header className="container grid gap-5 pb-8 pt-12 md:grid-cols-2 md:items-end md:gap-12 md:py-12">
        <div>
          <p className="mono-label text-[#E4A548]">Proyek ACTA · PT Triputra Agro Persada</p>
          <h2 id="triputra-title" className="display-lg mt-4 max-w-[19ch]">Tiga ruang rapat, enam preset AV.</h2>
        </div>
        <p className="body-md max-w-[48ch] text-neutral-300">Di Triputra, partisi menentukan siapa yang rapat bersama. Tim ACTA menyiapkan enam preset agar suara, kamera dan materi presentasi mengikuti ruang yang dipakai.</p>
      </header>
      <FocusRail items={views} landscape ariaLabel="Dokumentasi ruang rapat Triputra" className="pb-12" />
      <div className="container pb-10 text-center">
        <a href="https://www.youtube.com/watch?v=T6vqloLGKS4" className="inline-flex min-h-11 items-center text-sm text-[#E4A548] underline underline-offset-4">
          Tonton penjelasan tim ACTA di lokasi ↗
        </a>
      </div>
    </section>
  );
}
