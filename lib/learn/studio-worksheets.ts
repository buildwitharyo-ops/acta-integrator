import type { FieldKey } from "./studio-content";

export const extraChecklists: Record<FieldKey, { title: string; expected: string }[]> = {
  soundcheck: [
    { title: "Siapkan dua lokasi", expected: "Hanya sistem ruang yang tersambung ke audio panggilan. Rekan di lokasi lain memakai headphone dan siap membacakan kalimat uji." },
    { title: "Dengarkan dari luar ruang", expected: "Saat pembicara bergantian dari kursi dekat dan jauh, rekan bisa mengulang kata terakhir setiap kalimat tanpa menebak." },
    { title: "Balik arah percakapan", expected: "Suara rekan terdengar jelas dari kursi yang dipakai. Rekan tidak mendengar suaranya sendiri kembali setelah jeda." },
    { title: "Coba menyela sebentar", expected: "Saat kedua sisi bicara berdekatan, awal tanggapan tetap bisa dipahami. Catat sisi yang kehilangan kata jika terjadi potongan." },
    { title: "Uji tombol senyap", expected: "Rekan berhenti mendengar suara ruang saat mikrofon dibisukan. Suara rekan tetap masuk dan percakapan pulih setelah mikrofon dibuka." },
    { title: "Ulangi keadaan yang bermasalah", expected: "Setelah satu perubahan, kedua sisi mengulangi kalimat yang sama. Catat posisi pembicara, perangkat aktif, dan hasil sebelum serta sesudah." },
  ],
  shots: [
    { title: "Siapkan panggilan uji tertutup", expected: "Ada pengamat di sisi penerima. Area yang boleh terlihat sudah disepakati. Ganti dokumen asli dengan kartu contoh sebelum kamera bergerak." },
    { title: "Panggil posisi lebar", expected: "Peserta di kedua ujung meja terlihat utuh tanpa menampilkan area di luar batas yang disepakati." },
    { title: "Pindah ke posisi pembicara", expected: "Wajah terlihat jelas saat pembicara duduk atau berdiri di titik yang disepakati. Pengamat dapat membaca kartu contoh setelah kamera berhenti." },
    { title: "Amati perjalanan kamera", expected: "Pada panggilan uji, tandai area terbatas dengan kartu contoh. Jika kartu terlihat selama kamera bergerak, ulangi dengan beralih ke gambar aman sebelum memanggil posisi kamera. Tampilkan kembali kamera setelah berhenti." },
    { title: "Panggil ulang dari posisi berbeda", expected: "Gambar kembali ke komposisi yang sama. Jika fokus berubah, catat mode fokus dan periksa apa saja yang disimpan oleh model kamera tersebut." },
    { title: "Serahkan kendali kepada operator", expected: "Operator bisa memilih tampilan yang tepat dari nama posisi dan mengembalikan tampilan awal tanpa menyimpan ulang pengaturan." },
  ],
  playback: [
    { title: "Siapkan cuplikan uji", expected: "Cuplikan yang diizinkan berisi orang berbicara, tepukan yang terlihat, dan teks pendamping. Gunakan laptop serta aplikasi pemutar yang akan dipakai saat acara." },
    { title: "Periksa layar dan suara lokal", expected: "Penonton di kursi belakang melihat awal dan akhir gambar, mendengar dialog, dan melihat tepukan bertepatan dengan bunyinya." },
    { title: "Periksa kiriman ke peserta online", expected: "Pengamat jarak jauh menerima video dan suara pemutar, termasuk saat mikrofon presenter dibisukan. Gunakan opsi berbagi suara yang sesuai dengan aplikasi." },
    { title: "Periksa teks pada kedua tampilan", expected: "Teks muncul bersama ucapan dan bunyi penting. Nama pembicara dan angka terbaca, baris terakhir tampil utuh, dan teks tidak menutupi informasi utama." },
    { title: "Jeda lalu lanjutkan", expected: "Setelah video dilanjutkan, pengamat memeriksa apakah dialog, gambar, dan teks kembali selaras. Catat apakah masalah terjadi di ruang, di sisi peserta online, atau di keduanya." },
    { title: "Kembali ke sesi langsung", expected: "Suara pemutar dan berbagi konten berhenti. Moderator terdengar lagi dan kedua sisi melihat sumber berikutnya tanpa melihat desktop pribadi." },
  ],
};
