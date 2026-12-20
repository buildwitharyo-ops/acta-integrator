import { fundamentalsPath } from "@/lib/academy/paths";

export const fundamentals = {
  title: "Dari kebutuhan klien ke brief sistem AV",
  summary: "Petakan jalur suara dan gambar, gali kebutuhan klien, lalu tulis brief yang bisa ditindaklanjuti engineer.",
};

export type SyllabusModule = {
  id: string;
  title: string;
  outcome: string;
  topics: readonly string[];
  assignment: string;
  reference?: { href: string; text: string };
  lesson?: string;
};

export const salesSyllabus: readonly SyllabusModule[] = [
  {
    id: "dasar",
    title: "Dasar sistem AV dan discovery",
    outcome: "Terjemahkan kegiatan klien menjadi kebutuhan yang bisa diuji dan ditindaklanjuti engineer.",
    topics: ["Pengguna, kegiatan, kendala, dan ukuran keberhasilan", "Jalur sumber → proses → tujuan untuk audio, video, dan kontrol", "Brief awal, informasi terbuka, dan serah tugas ke engineering"],
    assignment: "Tulis brief satu halaman dari kasus rapat hybrid dan lulus kuis diagnosis.",
    lesson: fundamentalsPath,
  },
  {
    id: "audio",
    title: "Audio, mikrofon dan akustik",
    outcome: "Jelaskan peran mikrofon, pengolah audio dan speaker serta kenali masalah yang perlu ditinjau engineer.",
    topics: ["Suara percakapan, musik, pengumuman, dan kebutuhan berbeda tiap ruang", "Mikrofon kabel, nirkabel dan plafon, DSP, amplifier dan speaker", "Pengaruh gema, kebisingan, jarak bicara, dan penempatan"],
    assignment: "Bandingkan dua pendekatan audio untuk ruang kelas dan tulis informasi yang diperlukan untuk menilai keduanya.",
    reference: { href: "/solutions/auditorium-performance-hall", text: "Solusi AV auditorium" },
  },
  {
    id: "video",
    title: "Video, layar, kamera dan distribusi",
    outcome: "Cocokkan kebutuhan melihat, menangkap, dan berbagi konten dengan fungsi perangkat.",
    topics: ["Display, proyektor, layar interaktif, kamera tetap dan PTZ", "Resolusi, visibilitas isi, framing, dan cara peserta melihat materi", "HDMI, USB, jaringan, konversi dan pilihan sumber video"],
    assignment: "Buat tabel sumber dan tujuan untuk presentasi tamu, plus daftar kompatibilitas yang harus dikonfirmasi.",
    reference: { href: "/learn/materi/satu-atau-dua-layar", text: "Panduan satu atau dua layar" },
  },
  {
    id: "kolaborasi",
    title: "Rapat hybrid, jaringan AV dan kontrol",
    outcome: "Ikuti alur laptop tamu, rapat online dan kontrol ruangan serta kenali dependensi IT.",
    topics: ["Rapat dari laptop pengguna (BYOD) dan perangkat konferensi milik ruangan", "Video peserta, konten presentasi, audio dua arah dan pengendalian gema", "Akses jaringan, kebijakan IT, kontrol ruang dan preset"],
    assignment: "Demokan peralihan ke laptop tamu, lalu jelaskan cara memeriksa hasilnya dari sisi peserta online.",
    reference: { href: "/learn/materi/video-rapat-hybrid", text: "Kelas teknis video rapat hybrid" },
  },
  {
    id: "solusi",
    title: "Solusi ACTA menurut kegiatan dan ruang",
    outcome: "Hubungkan cara ruang dipakai dengan pola solusi dan proyek ACTA yang relevan.",
    topics: ["Meeting dan kelas: rapat hybrid, pembelajaran, dan presentasi", "Auditorium, ruang ibadah, ballroom berpartisi dan venue olahraga", "PA komersial, musik latar dan studio produksi konten"],
    assignment: "Pilih dua studi proyek yang relevan untuk calon klien dan jelaskan keputusan sistem yang bisa ditunjukkan.",
    reference: { href: "/solutions", text: "Portofolio solusi ACTA" },
  },
  {
    id: "produk",
    title: "Pengetahuan produk dan perbandingan",
    outcome: "Gunakan katalog dan dokumen resmi untuk membandingkan produk yang menyelesaikan kebutuhan yang sama.",
    topics: ["Keluarga produk: mikrofon, DSP, speaker, kamera, display, proyektor, distribusi, dan kontrol", "Cocokkan fungsi, koneksi, fitur inti, aksesori, lisensi dan dukungan", "Verifikasi model, versi dokumen, harga/lead time dari sumber internal, dan alternatif"],
    assignment: "Bandingkan dua model setelah kebutuhan jelas. Cantumkan sumber spesifikasi dan tandai hal yang belum pasti.",
    reference: { href: "/products", text: "Katalog produk ACTA" },
  },
  {
    id: "handover",
    title: "Dari presales ke demo dan serah terima",
    outcome: "Bawa brief ke review desain, ubah kebutuhan menjadi skenario demo, dan catat bukti saat uji serah terima.",
    topics: ["Koordinasi dengan engineering, IT, fasilitas dan pengadaan", "Lingkup penawaran, asumsi, dependensi dan perubahan", "Skenario demo, kriteria penerimaan, batas pekerjaan, dan tindak lanjut"],
    assignment: "Selesaikan role-play discovery, brief, rekomendasi awal, dan lembar uji untuk satu ruang.",
    reference: { href: "/learn/materi/uji-pergantian-presenter", text: "Contoh lembar uji serah terima" },
  },
];

export function participantSyllabusText() {
  return [
    "ACTA Academy | Silabus Sales AV",
    ...salesSyllabus.map((module, index) => [
      `${index + 1}. ${module.title}`,
      module.outcome,
      ...module.topics,
      `Tugas: ${module.assignment}`,
    ].join("\n")),
  ].join("\n\n");
}
