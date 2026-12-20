import type { Story, extraMaterials } from "./studio-content";

type GuideKey = Extract<(typeof extraMaterials)[number], { category: "guides" }>["key"];

export const guides: Record<GuideKey, Story> = {
  mic: {
    intro: "Koki perlu dua tangan saat mendemokan resep sambil menoleh ke layar. Setelah itu, penonton bergiliran bertanya. Mikrofon mana yang cocok untuk tiap tugas?",
    prompt: "Coba tiap mikrofon saat pembicara bergerak",
    options: [
      { label: "Genggam", path: ["Penanya", "Mikrofon tangan", "Penonton"], result: "Cepat berpindah tangan", detail: "Cocok untuk tanya jawab singkat. Saat penanya memakai tangan yang sama untuk menunjuk layar, mikrofon ikut menjauh dan ujung kalimat bisa hilang.", test: "Tunjuk satu benda dengan tangan bebas. Minta pendengar mengulang kata terakhir sebelum mikrofon dioper." },
      { label: "Klip", path: ["Pembicara", "Klip di dada", "Penonton"], result: "Tangan bebas, pakaian ikut berperan", detail: "Mikrofon klip atau lavalier mengikuti badan. Saat kepala menoleh, jarak dan arah mulut terhadap mikrofon berubah. Kerah atau kalung yang bergesekan juga bisa masuk ke suara.", test: "Pasang pada pakaian yang akan dipakai. Ucapkan kalimat yang sama sambil menghadap depan, menoleh, lalu membungkuk." },
      { label: "Headset", path: ["Pembicara", "Mikrofon di pipi", "Penonton"], result: "Mikrofon mengikuti arah kepala", detail: "Tangkai di samping mulut membantu menjaga jarak saat koki menoleh. Penempatan tepat di depan bibir bisa menangkap hembusan napas. Sisakan waktu untuk menyesuaikan posisi pada setiap pemakai.", test: "Peragakan satu gerakan lengkap dengan kedua tangan. Dengarkan apakah kata berawalan p dan b menimbulkan letupan." },
    ],
    takeaway: "Untuk demo ini, coba headset pada koki dan sediakan genggam untuk penonton. Jika klip yang sudah tersedia lolos uji gerak dan gesekan, pertahankan klip itu.",
    quiz: { question: "Suara pembicara terputus-putus hanya saat kalung menyentuh klip. Apa langkah pertama?",
      answers: [
        { label: "Tambah volume speaker", correct: false, feedback: "Gesekan yang masuk ke mikrofon ikut menguat. Cari penyebabnya di tempat klip dipasang." },
        { label: "Pindahkan klip dan ulangi gerakan", correct: true, feedback: "Ubah satu hal agar perbandingan adil. Jika suara kembali bersih, pemasangan tadi cukup menjelaskan keluhannya." },
        { label: "Langsung ganti penerima nirkabel", correct: false, feedback: "Belum ada bukti masalah radio. Periksa gesekan terlebih dahulu, baru telusuri jalur lain jika masih muncul." },
      ] },
  },
  camera: {
    intro: "Peserta di rumah perlu melihat tangan pengajar saat merakit rangkaian, lalu mengenali wajah penanya saat diskusi. Coba ubah sudut pandang mereka.",
    prompt: "Apa yang ingin dilihat peserta?",
    options: [
      { label: "Seluruh kelas", path: ["Meja diskusi", "Gambar lebar", "Peserta online"], result: "Giliran bicara lebih mudah diikuti", detail: "Bingkai lebar memperlihatkan hubungan antarpeserta. Setiap wajah dan benda kecil mendapat bagian gambar yang lebih sempit. Cek juga papan di belakang yang mungkin memuat catatan pribadi.", test: "Minta dua orang di ujung meja bergantian mengangkat kartu. Pastikan peserta online bisa menunjukkan siapa yang mendapat giliran." },
      { label: "Pengajar", path: ["Area mengajar", "Posisi PTZ", "Peserta online"], result: "Pengajar lebih menonjol", detail: "Kamera PTZ dapat menoleh, mendongak atau menunduk, dan memperbesar gambar. Pada perangkat yang mendukungnya, simpan posisi papan dan meja sebagai preset. Posisi tersimpan perlu dipanggil saat pengajar bergeser.", test: "Pindahkan pengajar dari papan ke meja. Coba panggil kedua posisi dan lihat kapan wajah keluar dari bingkai." },
      { label: "Benda kecil", path: ["Meja praktik", "Kamera dokumen", "Konten rapat"], result: "Label dan detail jadi pusat perhatian", detail: "Kamera kedua di atas meja dapat dibagikan sebagai konten pada sistem yang mendukungnya. Kamera utama tetap menghadap pengajar. Tangan dan pantulan lampu masih bisa menutupi tulisan.", test: "Letakkan dua konektor yang mirip di meja. Minta peserta jarak jauh membacakan tulisan pada masing-masing konektor." },
    ],
    takeaway: "Bawa benda terkecil yang wajib dikenali ke sesi demo kamera. Uji dari layar peserta seperti yang akan mereka gunakan sehari-hari.",
    quiz: { question: "Pengajar perlu tetap terlihat ketika murid membaca kode di sebuah komponen. Konfigurasi mana yang layak dicoba?",
      answers: [
        { label: "Perlebar gambar kelas", correct: false, feedback: "Gambar lebar menambah konteks, tetapi kode menjadi bagian yang lebih kecil dari keseluruhan gambar." },
        { label: "Simpan posisi kamera ke arah pintu", correct: false, feedback: "Preset mengingat komposisi tertentu. Ia tidak menambahkan sudut pandang kedua." },
        { label: "Bagikan kamera meja sebagai konten", correct: true, feedback: "Pada sistem yang mendukung kamera kedua, gambar pengajar dan detail benda dapat dikirim bersamaan. Cek tata letak penerima." },
      ] },
  },
  sharing: {
    intro: "Slide, cuplikan video, dan catatan negosiasi pribadi ada di satu laptop. Tentukan apa yang boleh dilihat dan didengar peserta sebelum menghubungkannya.",
    prompt: "Pilih bagian presentasi",
    options: [
      { label: "Demo aplikasi", path: ["Jendela demo", "Berbagi jendela", "Peserta rapat"], result: "Batasi tampilan ke satu jendela", detail: "Di Teams, pilih jendela aplikasi yang akan diperagakan. Jika demo membuka jendela terpisah, peserta bisa tetap melihat tampilan lama. Cek juga isi aplikasi itu sendiri sebelum berbagi.", test: "Pakai data contoh, buka dialog baru, lalu minta peserta menjelaskan apa yang masih tampak di layarnya." },
      { label: "Film bersuara", path: ["Pemutar", "Video + audio", "Peserta rapat"], result: "Kirim suara pemutar bersama gambar", detail: "Pada aplikasi desktop Teams, aktifkan berbagi suara komputer saat dibutuhkan. Bunyi notifikasi juga bisa ikut terkirim. Tutup aplikasi yang tidak diperlukan dan matikan notifikasi lebih dulu.", test: "Putar potongan pendek saat mikrofon presenter dibisukan. Minta peserta mengulang dialog untuk membuktikan jalur suara pemutar bekerja." },
      { label: "Hanya lokal", path: ["Laptop tamu", "Layar terpisah", "Di ruangan"], result: "Periksa tujuan kabel sebelum memasang", detail: "Pada sejumlah konfigurasi Teams Rooms, menyambungkan HDMI ke perangkat rapat bisa memulai berbagi otomatis. Jika isi hanya boleh dilihat di ruangan, gunakan jalur layar lokal yang sudah dipastikan terpisah atau tunda penayangan.", test: "Uji dengan slide kosong bertanda LOKAL. Konfirmasi dari perangkat peserta dan periksa apakah kamera ruang menangkap layar." },
    ],
    takeaway: "Tentukan siapa boleh melihat dan mendengar setiap bagian. Hentikan berbagi dan cek dari sisi penerima sebelum membuka dokumen berikutnya.",
    quiz: { question: "Tim ingin membahas angka internal setelah sesi tamu. Apa langkah yang paling aman?",
      answers: [
        { label: "Akhiri sesi tamu dan periksa jalur layar lokal", correct: true, feedback: "Pastikan panggilan sudah berakhir, cek daftar tujuan layar dengan dokumen contoh, lalu buka materi internal." },
        { label: "Cukup bisukan mikrofon", correct: false, feedback: "Tombol mikrofon tidak menghentikan gambar presentasi atau berbagi suara komputer." },
        { label: "Pindah ke HDMI tanpa pengecekan", correct: false, feedback: "HDMI bisa terhubung ke perangkat konferensi. Periksa konfigurasi ruang lebih dulu." },
      ] },
  },
  captions: {
    intro: "Peluit wasit menandai awal lomba. Jika teks hanya memuat ucapan pembawa acara, penonton bisa melewatkan tanda itu. Bandingkan tiga cara menyampaikan cerita.",
    prompt: "Pilih cara penonton mengikuti acara",
    options: [
      { label: "Siaran langsung", path: ["Suara acara", "Teks langsung", "Penonton"], result: "Siapkan istilah sebelum acara", detail: "Berikan nama pembicara, singkatan, dan urutan acara kepada petugas teks. Bila memakai pengenalan suara otomatis, siapkan pemantau dan cara mengoreksi kesalahan yang mengubah arti.", test: "Bacakan nama mirip dan satu instruksi yang mengandung kata “jangan”. Periksa arti kalimat yang diterima penonton." },
      { label: "Video ulang", path: ["Rekaman", "Teks bertanda waktu", "Pemutar"], result: "Pasangkan bunyi penting dengan adegan", detail: "Teks pendamping atau caption mengikuti waktu video. Sertakan identitas penutur jika perlu dan bunyi yang menjelaskan tindakan, misalnya [peluit berbunyi]. Periksa lagi setelah video dipotong.", test: "Putar tanpa suara dari pertengahan video. Minta penonton menunjukkan kapan dan mengapa peserta mulai berlari." },
      { label: "Arsip bacaan", path: ["Dialog + adegan", "Transkrip", "Pembaca"], result: "Jelaskan juga perubahan yang hanya terlihat", detail: "Transkrip deskriptif mencatat dialog, bunyi penting, dan informasi visual yang diperlukan, seperti hasil di papan skor. Pembaca dapat menelusuri isi tanpa harus mengikuti kecepatan video.", test: "Minta pembaca yang belum melihat film menyebutkan siapa yang menang dan apa tanda lomba dimulai." },
    ],
    takeaway: "Sediakan teks yang mengikuti waktu untuk menonton dan transkrip deskriptif untuk membaca. Periksa keduanya terhadap versi akhir acara.",
    quiz: { question: "Dua orang berbicara di luar bingkai, lalu terdengar bel penutup. Detail apa yang perlu dipertahankan?",
      answers: [
        { label: "Hanya kalimat terakhir", correct: false, feedback: "Pembaca masih perlu tahu siapa yang bicara dan mengapa percakapan berhenti." },
        { label: "Penutur, dialog, dan bel pada waktunya", correct: true, feedback: "Ketiganya menjaga hubungan antara suara dan perubahan adegan tanpa harus menebak." },
        { label: "Semua bunyi latar dengan bobot sama", correct: false, feedback: "Utamakan bunyi yang membawa makna agar dialog penting tetap terbaca." },
      ] },
  },
};
