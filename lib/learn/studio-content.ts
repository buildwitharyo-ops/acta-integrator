// Public Learn only. Keep summaries separate so the hub need not ship every lesson.
export const extraMaterials = [
  { key: "mic", id: "09b807b0-83a3-4ef4-8bfb-5b3ba36d1e34", category: "guides", slug: "mikrofon-pembicara", title: "Mikrofon untuk pembicara", description: "Bandingkan mikrofon genggam, klip, dan headset saat pembicara berpindah posisi.", tags: ["mikrofon", "lavalier", "headset", "panggung"] },
  { key: "camera", id: "1acc3c1d-523b-4b98-872f-bcb2415c415a", category: "guides", slug: "kamera-ruang-kelas", title: "Apa yang perlu masuk kamera?", description: "Pilih sudut pandang untuk demonstrasi, diskusi kelas, dan pengajar yang bergerak.", tags: ["kamera", "PTZ", "kelas", "framing"] },
  { key: "sharing", id: "26db7803-4b76-4900-a646-9668dfce4ffd", category: "guides", slug: "berbagi-presentasi", title: "Cara berbagi presentasi tamu", description: "Pilih cara menampilkan aplikasi, film bersuara, atau bahan yang harus tetap lokal.", tags: ["presentasi", "konten", "audio", "tamu"] },
  { key: "captions", id: "22993f73-2dbc-44ea-9325-b1f26b7a873f", category: "guides", slug: "teks-pendamping-acara", title: "Teks untuk acara langsung dan rekaman", description: "Siapkan teks yang membantu penonton mengikuti dialog dan bunyi penting.", tags: ["aksesibilitas", "caption", "subtitle", "transkrip"] },
  { key: "studio", id: "b7993664-8567-46b5-ac6e-a7a650dfd3ad", category: "projects", slug: "studio-podcast-tamu-jarak-jauh", title: "Studio podcast dengan tamu jarak jauh", description: "Telusuri suara yang perlu didengar tamu, penyiar, dan pendengar.", tags: ["podcast", "mix-minus", "studio", "monitor"] },
  { key: "campus", id: "6ba4ad50-914d-44e8-ae43-af64711cfe8a", category: "projects", slug: "kelas-praktik-hybrid", title: "Kelas praktik dua arah", description: "Ikuti perpindahan gambar dari wajah pengajar ke benda kecil di meja praktik.", tags: ["pendidikan", "kampus", "kelas", "kamera dokumen"] },
  { key: "theatre", id: "da1dd9b6-9ca7-4d86-a363-f2255c4dec45", category: "projects", slug: "panggung-diskusi-panel", title: "Satu panggung, tiga sesi", description: "Atur giliran mikrofon dari pembukaan sampai pertanyaan penonton di auditorium.", tags: ["auditorium", "panel", "panggung", "mikrofon"] },
  { key: "gallery", id: "271a6bef-8db7-4c77-b3e3-d3597ec5da98", category: "projects", slug: "galeri-film-tanpa-suara", title: "Galeri film tanpa suara", description: "Rancang pengalaman pameran agar cerita tetap utuh saat audio dimatikan.", tags: ["museum", "galeri", "aksesibilitas", "pameran"] },
  { key: "echo", id: "7b86fd08-7440-4358-9576-431a3c232081", category: "academy", slug: "asal-gema-rapat", title: "Dari mana datangnya gema?", description: "Cari jalan pulang suara peserta saat dua perangkat bergabung dari ruangan yang sama.", tags: ["gema", "echo", "konferensi", "audio"] },
  { key: "feedback", id: "a15163c3-9c51-49da-b928-115ae6525c40", category: "academy", slug: "loop-umpan-balik", title: "Mengapa mikrofon mendenging?", description: "Telusuri hubungan antara pembicara, mikrofon, dan speaker panggung.", tags: ["feedback", "umpan balik", "gain", "speaker"] },
  { key: "dante", id: "d6aff956-d24b-437a-b53c-7c155fb1b38c", category: "academy", slug: "dante-pengirim-penerima", title: "Membaca rute audio Dante", description: "Ikuti satu kanal audio dari sumbernya ke perangkat penerima melalui jaringan.", tags: ["Dante", "routing", "jaringan", "audio", "subscription"] },
  { key: "soundcheck", id: "14066721-1093-4cd8-b23c-48729230d728", category: "field-notes", slug: "uji-percakapan-dua-arah", title: "Uji percakapan dua arah", description: "Cek pergantian giliran bicara, suara balik, dan fungsi senyap bersama rekan di luar ruang.", tags: ["mikrofon", "echo", "mute", "audio"] },
  { key: "shots", id: "b0c45080-28a4-4e7d-ab32-04c6bffd211f", category: "field-notes", slug: "uji-posisi-kamera", title: "Uji posisi kamera tersimpan", description: "Periksa batas gambar, fokus, dan perpindahan antarposisi dari sisi penonton.", tags: ["kamera", "PTZ", "preset", "privasi"] },
  { key: "playback", id: "56741ba9-32eb-41b6-9cc3-60a68e37463c", category: "field-notes", slug: "uji-pemutaran-video", title: "Uji pemutaran video acara", description: "Ikuti gambar, suara, dan teks pendamping dari laptop operator sampai ke penonton.", tags: ["video", "audio", "caption", "pemutaran"] },
] as const;

export type ExtraKey = (typeof extraMaterials)[number]["key"];
export type FieldKey = Extract<(typeof extraMaterials)[number], { category: "field-notes" }>["key"];
export type StoryKey = Exclude<ExtraKey, FieldKey>;
export type Story = {
  intro: string;
  prompt: string;
  options: readonly {
    label: string;
    path: readonly string[];
    result: string;
    detail: string;
    test: string;
  }[];
  takeaway: string;
  quiz: { question: string; answers: readonly { label: string; correct: boolean; feedback: string }[] };
};
export type Source = { label: string; href: string };
