export const signalPaths = [
  { name: "Suara dari ruang ke peserta online", steps: ["Mikrofon menangkap suara pembicara", "Pengolah audio dan perangkat rapat menyiapkan serta mengirim suara", "Peserta online mendengar pembicara"], verification: "Minta peserta online menyebutkan apakah mereka mendengar orang yang berbicara dari kursi berbeda. Uji juga arah sebaliknya, dari peserta online ke speaker ruangan." },
  { name: "Video dan konten rapat", steps: ["Kamera menangkap orang. Laptop menyediakan materi", "Sistem memilih jalur video. Aplikasi rapat membagikan konten", "Layar ruangan dan peserta online menerima gambar sesuai kebutuhan"], verification: "Saat presenter berganti, minta orang di ruangan dan peserta online menyebutkan dokumen yang mereka lihat." },
  { name: "Perintah kontrol ruang", steps: ["Pengguna memilih mode Presentasi dari panel", "Pengendali ruang menerjemahkan tombol ke beberapa perintah", "Perangkat tujuan mengikuti mode yang dipilih"], verification: "Minta pengguna yang biasa memimpin rapat menjalankan mode itu. Cek keluaran yang berubah sesuai rencana." },
];

export const discoveryQuestions = [
  { prompt: "Siapa yang memakai ruang dan kegiatan apa yang paling penting?", why: "Pisahkan presentasi, diskusi, rapat hybrid, dan kegiatan lain yang memerlukan hasil berbeda." },
  { prompt: "Siapa yang harus melihat dan mendengar apa, dari mana?", why: "Catat peserta di ruang, peserta online, pembicara, dan kebutuhan kerahasiaan materi." },
  { prompt: "Di langkah mana rapat sekarang bermasalah?", why: "Minta mereka ceritakan satu kejadian. Bedakan kondisi yang terlihat dari dugaan penyebab." },
  { prompt: "Apa yang sudah ada dan siapa yang mengelolanya?", why: "Catat perangkat, platform rapat, izin laptop tamu, jaringan, dukungan IT, jadwal dan batas anggaran." },
  { prompt: "Kalau sistem sudah siap, apa yang akan klien lakukan untuk membuktikannya?", why: "Rumuskan tindakan konkret, hasil yang diharapkan, dan siapa yang menyaksikan demo." },
];

export const practiceCase = {
  title: "Ruang rapat hybrid untuk 12 orang",
  quote: "Kami butuh video bar yang bagus. Tamu sering presentasi dari laptop sendiri. Minggu lalu peserta online bisa dengar suara, tapi mereka masih melihat kamera ketika slide sudah tampil di ruangan.",
  facts: [
    "Sebagian peserta rapat mingguan hadir di ruangan, sebagian bergabung secara online. Laptop internal dan laptop tamu sama-sama bisa menjadi sumber presentasi.",
    "Tim ingin peserta online melihat materi yang sama. Catatan presenter tetap di laptop masing-masing.",
    "Platform rapat, izin koneksi laptop tamu, dan perangkat yang akan dipertahankan perlu dikonfirmasi dengan IT.",
  ],
};

type CheckQuestion = {
  id: string;
  question: string;
  choices: readonly [string, string, string];
  answer: number;
  explanation: string;
};

export const checkQuestions: readonly CheckQuestion[] = [
  {
    id: "discovery",
    question: "Apa respons awal ketika klien meminta video bar?",
    choices: ["Tentukan model berdasarkan jumlah kursi.", "Tanyakan kegiatan rapat, cara laptop tamu masuk, dan siapa yang harus menerima konten.", "Sarankan menambah layar supaya konten masuk ke rapat online."],
    answer: 1,
    explanation: "Ukuran ruang memberi konteks. Alur presenter, platform, dan siapa yang menerima konten menentukan fungsi sistem yang perlu dicari.",
  },
  {
    id: "routing",
    question: "Slide sudah tampil di ruang rapat. Apa yang perlu dicek untuk peserta online?",
    choices: ["Ganti sumber layar ruang terlebih dahulu.", "Matikan kamera ruang supaya slide otomatis terkirim.", "Cek materi pada input konferensi, status berbagi, dan tampilan dari perangkat peserta online."],
    answer: 2,
    explanation: "Hasil lokal dan hasil online punya titik pemeriksaan berbeda. Periksa input dan status berbagi sebelum menyimpulkan penyebab.",
  },
  {
    id: "demo",
    question: "Bukti apa yang paling sesuai untuk demo pergantian presenter?",
    choices: ["Laptop internal dan tamu bergantian menampilkan dua dokumen berbeda. Pengamat di ruang dan online mengonfirmasi hasil, lalu presenter mengecek privasi catatannya.", "Daftar spesifikasi menyebut perangkat mendukung 4K.", "Layar lokal menampilkan satu slide dari laptop internal."],
    answer: 0,
    explanation: "Uji perpindahan sumber, kedua tujuan, dan privasi dalam satu skenario yang bisa diulang. Catat hasil dan kendalanya.",
  },
];

export const briefFields = [
  { id: "kegiatan", title: "Kegiatan dan pengguna", hint: "Siapa yang rapat, dari mana, dan apa yang mereka lakukan?" },
  { id: "hasil", title: "Hasil yang harus tercapai", hint: "Apa yang harus dilihat, didengar, atau dilakukan setiap pihak?" },
  { id: "konfirmasi", title: "Informasi yang perlu dikonfirmasi", hint: "Apa yang perlu ditanyakan ke IT atau engineer sebelum memilih model?" },
  { id: "demo", title: "Cara membuktikan hasil saat demo", hint: "Tindakan, hasil yang terlihat, dan siapa yang mengamatinya." },
] as const;

export const exampleBrief: Record<(typeof briefFields)[number]["id"], string> = {
  kegiatan: "Rapat mingguan untuk 12 peserta di ruangan dengan rekan online. Pemateri bergantian memakai laptop internal dan laptop tamu.",
  hasil: "Dokumen yang sama tampil di ruang dan online saat sumber berganti. Catatan pemateri tetap di laptop. Percakapan dua arah tetap berlangsung.",
  konfirmasi: "Minta IT mengonfirmasi platform rapat, izin perangkat tamu, koneksi yang tersedia, dan perangkat yang akan dipertahankan. Minta engineer meninjau bagaimana konten masuk ke rapat dan opsi sistem yang mendukungnya.",
  demo: "Gunakan dua dokumen berbeda dan satu pengamat online. Ganti dari laptop internal ke tamu. Kedua pengamat sebutkan materi yang tampil, cek catatan tetap privat, dan catat apakah rapat tetap tersambung.",
};
