import { cases } from "./studio-cases";
import { guides } from "./studio-guides";
import type { Story, StoryKey } from "./studio-content";

export { extraChecklists } from "./studio-worksheets";
export { sources } from "./studio-sources";

export const stories: Record<StoryKey, Story> = {
  ...guides,
  ...cases,
  echo: {
    intro: "Setelah laptop tamu bergabung untuk menampilkan slide, rekan di cabang mendengar suaranya sendiri kembali. Telusuri penyebabnya tanpa memutus rapat.",
    prompt: "Apa yang terjadi pada suara dari cabang?",
    options: [
      { label: "Dua audio aktif", path: ["Suara cabang", "Speaker laptop", "Mikrofon ruang"], result: "Ada jalur tambahan kembali ke cabang", detail: "Dua perangkat di ruangan ikut memutar suara rapat. Dalam contoh ini, suara dari speaker laptop masuk ke mikrofon ruang dan dikirim lagi. Orang di ruangan mungkin tidak menyadari apa yang terdengar di cabang.", test: "Tanya pihak mana yang mendengar pengulangan dan sejak kapan. Cocokkan dengan waktu perangkat kedua bergabung." },
      { label: "Bisukan mikrofon", path: ["Speaker laptop", "Mikrofon ruang", "Kembali ke cabang"], result: "Speaker laptop masih bisa berbunyi", detail: "Membisukan mikrofon laptop hanya menghentikan satu arah. Suara dari cabang masih keluar dari speaker laptop dan masih mungkin tertangkap oleh mikrofon ruang yang aktif.", test: "Saat rekan bicara, perhatikan apakah suara masih keluar dari laptop meski ikon mikrofon laptop sudah dicoret." },
      { label: "Lepas audio tamu", path: ["Suara cabang", "Audio ruang", "Peserta lokal"], result: "Tinggal satu perangkat untuk percakapan", detail: "Putuskan sambungan audio rapat di laptop tambahan dan pertahankan sambungan perangkat ruang. Laptop masih bisa dipakai untuk membagikan slide bila aplikasi mendukungnya. Uji lagi sebelum menyimpulkan penyebab.", test: "Minta rekan mengulangi kalimat, jawab dari ruangan, lalu ganti slide. Pastikan suara dua arah dan gambar tetap sampai." },
    ],
    takeaway: "Jika gema masih terdengar, periksa perangkat lain yang ikut panggilan, posisi speaker dan mikrofon, serta jalur audio ruang bersama teknisi. Satu gejala bisa memiliki beberapa penyebab.",
    quiz: { question: "Mikrofon laptop tamu sudah dibisukan. Mengapa rekan masih mendengar gema?",
      answers: [
        { label: "Speaker laptop masih terdengar oleh mikrofon ruang", correct: true, feedback: "Periksa kedua arah audio. Putuskan audio rapat pada perangkat tambahan dan ulangi kalimat uji." },
        { label: "Slide lama masih muncul", correct: false, feedback: "Gambar yang tertinggal perlu pemeriksaan terpisah. Cari jalur yang bisa membawa suara kembali ke pengirim." },
        { label: "Semua mikrofon pasti rusak", correct: false, feedback: "Belum ada bukti kerusakan. Singkirkan jalur tambahan sebelum menilai perangkat." },
      ] },
  },
  feedback: {
    intro: "Suara melengking saat pembicara mendekati speaker. Di acara nyata, minta operator meredam kanal yang bermasalah dulu. Di sini kita cukup menelusuri jalurnya.",
    prompt: "Amati pengaruh posisi dan kanal",
    options: [
      { label: "Jalur berulang", path: ["Mikrofon", "Speaker", "Kembali ke mikrofon"], result: "Suara yang sudah diperkuat masuk kembali", detail: "Mikrofon menangkap sebagian keluaran speaker. Penguat mengirimkannya lagi ke speaker. Jika penguatan dalam putaran itu cukup besar pada suatu frekuensi, bunyi dapat terus tumbuh menjadi denging atau feedback.", test: "Di atas denah, tandai mikrofon aktif dan speaker yang menghadapnya. Jangan sengaja membuat sistem mendenging untuk membuktikan jalur ini." },
      { label: "Dekatkan mikrofon", path: ["Mulut", "Mikrofon dekat", "Speaker"], result: "Suara utama lebih menonjol", detail: "Ketika mikrofon lebih dekat ke mulut, operator biasanya memerlukan lebih sedikit penguatan untuk mencapai tingkat suara bicara yang sama. Perhatikan juga arah tangkap mikrofon dan letak speaker.", test: "Dengan operator dan tingkat suara rendah, bandingkan kalimat yang sama dari posisi bicara biasa dan posisi yang lebih dekat. Hindari arah hembusan napas." },
      { label: "Tutup kanal kosong", path: ["Pembicara aktif", "Kanal terpilih", "Speaker"], result: "Lebih sedikit jalur ikut menangkap suara", detail: "Dalam diskusi, mikrofon di kursi kosong juga dapat menangkap suara speaker dan pantulan ruangan. Menutup kanal yang tidak digunakan membantu menjaga ruang penguatan sebelum timbul feedback.", test: "Periksa daftar mikrofon yang dibutuhkan untuk sesi berikutnya. Latih pergantian giliran dengan operator agar awal jawaban tidak terpotong." },
    ],
    takeaway: "Bedakan denging lokal yang terus tumbuh dari ucapan berulang yang didengar peserta jarak jauh. Untuk denging lokal, mulai dari jalur speaker ke mikrofon dan penguatan yang digunakan.",
    quiz: { question: "Setelah operator meredam kanal, pembicara terlihat memegang mikrofon setinggi perut. Apa yang dicoba lebih dulu?",
      answers: [
        { label: "Naikkan penguatan sampai terdengar denging", correct: false, feedback: "Jangan memancing feedback. Perbaiki posisi pembicara dan mikrofon dulu dengan operator." },
        { label: "Aktifkan mikrofon lain di panggung", correct: false, feedback: "Kanal tambahan bisa membuka lebih banyak jalur tangkapan suara speaker." },
        { label: "Dekatkan mikrofon ke mulut dan uji pelan", correct: true, feedback: "Mikrofon menangkap ucapan lebih kuat sehingga operator dapat menilai ulang kebutuhan penguatan." },
      ] },
  },
  dante: {
    intro: "Musik masuk ke rekaman wawancara. Di jaringan ini, kanal kirim 1 membawa suara moderator dan kanal 2 membawa musik. Perekam menerima satu kanal.",
    prompt: "Pilih kondisi di Dante Controller",
    options: [
      { label: "Salah sumber", path: ["Musik · Tx 2", "Rute aktif", "Perekam · Rx 1"], result: "Rute tersambung ke kanal musik", detail: "Tx adalah kanal pengirim dan Rx kanal penerima. Hubungan pilihan antara keduanya disebut subscription. Tanda centang hijau menandakan hubungan terbentuk, sekalipun sumber yang dipilih keliru.", test: "Baca nama perangkat dan kanal di kedua sumbu. Posisi sumbu bisa ditukar, jadi cari label Tx dan Rx sebelum menafsirkan kotak yang dicentang." },
      { label: "Pilih moderator", path: ["Moderator · Tx 1", "Rute aktif", "Perekam · Rx 1"], result: "Perekam mengikuti kanal moderator", detail: "Pada matriks latihan, pasangkan Tx 1 dari sumber ke Rx 1 perekam. Biarkan tujuan lain tetap. Pada instalasi aktif, pastikan penamaan dan persetujuan operator sebelum mengubah sambungan.", test: "Minta moderator menyebut satu frasa uji saat musik berhenti. Pantau kanal terima dan putar ulang sampel rekamannya." },
      { label: "Rute tanpa suara", path: ["Tx 1 senyap", "Rute aktif", "Rx 1 senyap"], result: "Hubungan ada, sinyal belum terbukti", detail: "Dalam kondisi ini, kanal sumber dibisukan sebelum dikirim. Periksa indikator keberadaan suara di pengirim lalu penerima. Jika keduanya menunjukkan suara, lanjutkan ke pemilihan input dan pengaturan perekam.", test: "Gunakan frasa yang sama. Temukan titik terakhir yang masih menunjukkan suara sebelum mengubah rute apa pun." },
    ],
    takeaway: "Baca tiga hal secara terpisah. Periksa pasangan kanal, pastikan sinyal benar-benar lewat, lalu dengarkan hasil di tujuan akhir.",
    quiz: { question: "Indikator suara pada Tx dan Rx aktif saat moderator bicara. Hasil rekaman tetap kosong. Di mana pemeriksaan berikutnya?",
      answers: [
        { label: "Pindahkan semua rute ke kanal musik", correct: false, feedback: "Kanal musik tidak membawa moderator. Pertahankan pasangan yang sudah terbukti membawa suara." },
        { label: "Cek input dan status rekam pada trek tujuan", correct: true, feedback: "Sinyal sudah mencapai penerima. Cek pemetaan kanal penerima ke trek, status senyap, dan apakah trek diaktifkan untuk merekam." },
        { label: "Tukar letak sumbu matriks", correct: false, feedback: "Mengubah tampilan sumbu hanya mengubah cara membaca matriks. Jalur yang direkam tidak berubah." },
      ] },
  },
};
