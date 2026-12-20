import { evaluateBrief, type Decision } from "./brief-evaluation";

export const interview = [
  {
    question: "Bisa ceritakan kegiatan di ketiga ruang pada hari biasa dan saat acara besar?",
    answer: "Biasanya setiap ruang dipakai rapat dengan laptop sendiri. Hari Jumat kami buka partisi antara ruang 1 dan 2 untuk pelatihan. Instruktur membawa satu laptop di ruang 1.",
    lesson: "Tulis dua kondisi operasi. Daftar barang yang sama bisa dipakai dengan cara yang berbeda.",
  },
  {
    question: "Saat pelatihan berlangsung, apa yang harus tetap berjalan di ruang 3?",
    answer: "Tim HR tetap wawancara di sana. Dokumen HR hanya boleh muncul di layar 3. Gambar dan suara pelatihan juga jangan masuk ke ruang itu.",
    lesson: "Catat batas privasi dua arah. Tim teknis perlu menguji video, jalur audio dan kebocoran suara fisik secara terpisah.",
  },
  {
    question: "Apa yang sudah terpasang dan siapa yang mengoperasikannya?",
    answer: "Ada tiga layar. Saat rapat masing-masing masih bisa dipakai. Kami belum pernah coba satu laptop ke dua ruang. Staf umum yang menyiapkan, tanpa teknisi tetap.",
    lesson: "Kemungkinan pemakaian ulang perlu diperiksa. Minta foto port, model, lokasi sumber dan jalur kabel. Siapkan juga skenario pengoperasian sederhana.",
  },
  {
    question: "Kapan perlu siap, siapa yang menilai hasilnya, dan apakah anggaran sudah ada?",
    answer: "Target pelatihan bulan depan. Tim IT bisa menemani survei, HR akan ikut uji. Pengadaan masih menyusun anggaran dan belum menyetujui pembelian.",
    lesson: "Bedakan tanggal yang diharapkan dari komitmen pemasangan. Konfirmasi jadwal survei dan proses persetujuan.",
  },
] as const;

export const scenarios = [
  { name: "Rapat terpisah", partition: "separate", outputs: ["a","b","c"],
    explanation: "Masing-masing laptop mengisi layar ruangnya sendiri. Dokumen HR dari laptop C tetap di ruang 3." },
  { name: "Pelatihan", partition: "pair", outputs: ["a","a","c"],
    explanation: "Laptop A mengisi layar 1 dan 2. Layar 3 tetap menerima laptop C. Tunjukkan dua tujuan berbeda ini kepada klien." },
  { name: "Salah jalur", partition: "pair", outputs: ["a","c","c"],
    explanation: "Perhatikan layar 2. Dokumen HR ikut tampil di pelatihan meski partisi ruang 3 tertutup. Saat demo, gunakan berkas contoh dan segera hentikan tayangan yang salah." },
] as const;

export const decisions: readonly Decision[] = [
  {
    title: "Kebutuhan",
    prompt: "Apa yang sudah dikonfirmasi klien?",
    options: [
      { text: "Tiga layar harus diganti karena tidak mendukung pelatihan.", feedback: "Ketiganya masih berfungsi sendiri. Penyebab keterbatasan belum diperiksa." },
      { text: "Tiga rapat mandiri atau satu pelatihan di ruang 1 dan 2 sambil HR memakai ruang 3." },
      { text: "Semua layar harus menampilkan satu materi setiap Jumat.", feedback: "HR tetap membutuhkan layar sendiri untuk wawancara." },
    ],
  },
  {
    title: "Fungsi sistem",
    prompt: "Bagaimana menjelaskan solusi sementara kepada klien?",
    options: [
      { text: "Kita perlu memilih sumber tiap layar dan menjaga audio HR tetap terpisah. Staf umum perlu bisa berganti mode sendiri." },
      { text: "Satu pembagi video ke tiga layar sudah cukup untuk kedua kegiatan.", feedback: "Satu gambar yang disalin ke semua layar akan mengambil alih layar HR. Periksa kebutuhan setiap tujuan." },
      { text: "Panel kontrol baru pasti bisa memisahkan semua jalur.", feedback: "Panel memberi perintah. Cek dulu perangkat mana yang menerima perintah dan menjalankan perpindahan." },
    ],
  },
  {
    title: "Batas penawaran",
    prompt: "Apa yang perlu dicek sebelum membuat daftar perangkat?",
    options: [
      { text: "Tentukan tiga layar baru dan satu matriks dengan ukuran yang sama seperti proyek terdahulu.", feedback: "Jumlah sumber, port, jalur dan kondisi perangkat di dua proyek bisa berbeda." },
      { text: "Pertahankan semua layar dan kabel karena rapat terpisah sudah bekerja.", feedback: "Keberhasilan satu mode belum membuktikan kompatibilitas untuk mode lain." },
      { text: "Survei bersama IT untuk memeriksa model, port, jalur kabel, audio tiap zona, partisi dan kontrol. Penggunaan ulang masih terbuka." },
    ],
  },
  {
    title: "Bukti keberhasilan",
    prompt: "Demo apa yang bisa disepakati dengan HR?",
    options: [
      { text: "Nyalakan ketiga layar dan tunjukkan satu logo perusahaan.", feedback: "Logo identik menyembunyikan kesalahan sumber. Beri setiap laptop dokumen contoh yang berbeda." },
      { text: "Staf menjalankan kedua mode dan kembali. Pantau layar 3 sepanjang transisi, cek privasi gambar dan uji suara dua arah bersama HR." },
      { text: "Perlihatkan alur video di simulasi ini sebagai bukti privasi ruangan.", feedback: "Simulasi menjelaskan jalur video. Privasi suara dan perilaku perangkat perlu diuji di lokasi." },
    ],
  },
];

export const videoFeedback = {
  exposure: "Dokumen HR terlihat oleh peserta pelatihan. Pastikan C hanya muncul di layar 3.",
  lostSource: "Rapat HR kehilangan sumbernya. Periksa layar 3 saat pelatihan berlangsung.",
  wrongSource: "Instruktur menggunakan laptop A. Kedua layar pelatihan harus mengikuti sumber itu.",
  correct: "Tepat. Materi A tampil di layar 1 dan 2. Dokumen HR tetap di layar 3.",
};

export const briefExport = {
  heading: "ACTA Academy · Brief latihan ruang berpartisi",
  context: "Kasus fiktif untuk diskusi. Belum menjadi spesifikasi atau penawaran.",
  request: "Permintaan awal: harga tiga layar. Layar lama masih berfungsi saat rapat terpisah.",
  followUp: "Tindak lanjut\nSales menjadwalkan survei bersama IT dan mengonfirmasi anggaran dengan pengadaan. HR ikut uji. Target bulan depan, jadwal belum disepakati.",
};

export const { videoReview, reviewBrief, briefText } = evaluateBrief(decisions, videoFeedback, briefExport);
