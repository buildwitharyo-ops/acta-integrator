import type { Story, extraMaterials } from "./studio-content";

type CaseKey = Extract<(typeof extraMaterials)[number], { category: "projects" }>["key"];

// These four fictional briefs illustrate design decisions, not completed installations.
export const cases: Record<CaseKey, Story> = {
  studio: {
    intro: "Penyiar mendengar percakapan dengan jelas. Tamu di kota lain mendengar suaranya sendiri terlambat. Coba ubah kanal yang dikirim ke setiap tujuan.",
    prompt: "Periksa campuran audio untuk siapa?",
    options: [
      { label: "Penyiar", path: ["Tamu + cuplikan", "Meja audio", "Headphone"], result: "Penyiar bisa mengikuti giliran tamu", detail: "Di headphone, penyiar perlu mendengar tamu dan cuplikan untuk mengambil giliran. Suara mikrofon sendiri dapat dipantau langsung dari meja audio. Mendengar tamu di sini baru membuktikan jalur masuk ke studio.", test: "Minta tamu menyebutkan satu kata, lalu putar cuplikan. Pastikan penyiar dapat membedakan keduanya tanpa membuka speaker ruangan." },
      { label: "Tamu", path: ["Penyiar + cuplikan", "Mix-minus", "Panggilan tamu"], result: "Kirim campuran tanpa suara tamu sendiri", detail: "Mix-minus berarti mengeluarkan satu sumber dari campuran tertentu. Di sini, keluarkan suara tamu dari kiriman balik ke aplikasi panggilan. Pertahankan penyiar dan cuplikan. Mematikan kanal tamu di semua tujuan akan ikut menghilangkannya dari rekaman.", test: "Minta tamu berbicara, lalu membalas satu pertanyaan tentang cuplikan. Dengarkan apakah suara sendiri masih kembali setelah jeda." },
      { label: "Pendengar", path: ["Kedua suara", "Campuran acara", "Rekaman"], result: "Rekaman memerlukan kedua sisi", detail: "Tujuan rekaman berbeda dari tujuan panggilan. Masukkan penyiar, tamu, dan cuplikan yang diizinkan ke campuran acara. Jika perekam mengambil kiriman mix-minus tadi, jawaban tamu akan hilang.", test: "Rekam percakapan uji dengan izin kedua pihak. Putar kembali dari hasil rekaman dan cocokkan satu kalimat dari tiap orang serta awal cuplikan." },
    ],
    takeaway: "Buat daftar isi suara untuk setiap tujuan sebelum menyambungkan perangkat. Jika suara masih berulang setelah kiriman balik benar, periksa kemungkinan suara speaker masuk kembali ke mikrofon.",
    quiz: { question: "Tamu sudah nyaman, tetapi jawabannya hilang di rekaman. Apa yang perlu dilihat dulu?",
      answers: [
        { label: "Volume headphone penyiar", correct: false, feedback: "Headphone mengubah apa yang didengar penyiar. Ia belum menunjukkan sumber yang direkam." },
        { label: "Sumber yang dipilih perekam", correct: true, feedback: "Perekam mungkin mengambil campuran untuk tamu. Periksa apakah kanal tamu masuk ke campuran acara, lalu putar ulang sampel." },
        { label: "Tambahkan suara tamu ke kiriman balik", correct: false, feedback: "Perubahan itu justru dapat mengembalikan gema ke tamu. Periksa jalur rekaman secara terpisah." },
      ] },
  },
  campus: {
    intro: "Peserta di kelas bisa mendekat saat pengajar merakit konektor. Atur kamera depan dan kamera meja agar peserta di rumah bisa mengikuti setiap langkah.",
    prompt: "Pilih momen dalam kelas",
    options: [
      { label: "Pembukaan", path: ["Pengajar", "Kamera depan", "Video kelas"], result: "Tunjukkan konteks sebelum detail", detail: "Mulai dengan gambar pengajar dan meja. Tunjukkan tempat komponen diletakkan. Hindari menampilkan daftar hadir atau papan berisi nilai ketika kamera menghadap ke kelas.", test: "Minta peserta online menjelaskan benda mana yang berada di sebelah kiri layar. Samakan istilah arah sebelum mulai merakit." },
      { label: "Perakitan", path: ["Konektor", "Kamera dokumen", "Konten kelas"], result: "Perlihatkan posisi pengunci", detail: "Bagikan kamera dari atas meja sebagai konten. Letakkan alas polos yang kontras dengan konektor dan arahkan tangan dari samping. Pantulan pada logam dapat menyamarkan tanda sekalipun gambarnya tajam.", test: "Putar konektor lalu berhenti. Peserta online harus dapat menunjukkan letak pengunci dan membaca label tanpa petunjuk lisan." },
      { label: "Sesi koreksi", path: ["Contoh peserta", "Tampilan kelas", "Diskusi"], result: "Pindahkan perhatian ke pekerjaan peserta", detail: "Hentikan berbagi kamera meja. Minta satu peserta membagikan contoh tanpa identitas pribadi. Tampilkan contoh di ruang dan pastikan suara peserta jarak jauh bisa didengar saat pengajar menanggapi.", test: "Minta satu peserta di kelas menunjuk bagian yang perlu diperbaiki, lalu minta peserta jarak jauh mengulang arahan itu." },
    ],
    takeaway: "Gunakan pergantian tugas sebagai urutan kendali. Pengajar perlu tahu cara kembali dari gambar detail ke diskusi tanpa bantuan teknisi.",
    quiz: { question: "Logo pada komponen tajam, tetapi tertutup tangan saat pengunci dipasang. Apa perbaikan paling langsung?",
      answers: [
        { label: "Ubah posisi tangan dan arah kamera meja", correct: true, feedback: "Kendalanya garis pandang. Ulangi gerakan pemasangan dan pastikan pengunci terlihat sepanjang gerakan." },
        { label: "Perbesar gambar dari sudut yang sama", correct: false, feedback: "Memperbesar gambar juga memperbesar tangan yang menghalangi objek." },
        { label: "Ganti mikrofon pengajar", correct: false, feedback: "Suara belum menjadi masalah di kasus ini. Uji apakah perubahan sudut menyelesaikan hambatan visual." },
      ] },
  },
  theatre: {
    intro: "Dari pidato ke panel, lalu tanya jawab. Atur mikrofon agar awal kalimat terdengar dan obrolan di belakang panggung tetap pribadi.",
    prompt: "Ikuti perpindahan giliran bicara",
    options: [
      { label: "Pidato", path: ["Pembicara", "Kanal podium", "Speaker aula"], result: "Mulai dari satu mikrofon aktif", detail: "Pastikan posisi mulut sesuai dengan arah mikrofon podium. Bila pembicara akan berjalan, sepakati kapan berpindah ke mikrofon yang dikenakan. Tutup kanal podium setelah perpindahan selesai.", test: "Minta pembicara berpindah seperti saat acara. Pengamat di belakang harus bisa mengulang kata sebelum dan sesudah perpindahan." },
      { label: "Panel", path: ["Panelis", "Mixer diskusi", "Speaker aula"], result: "Jaga awal tanggapan antarpanelis", detail: "Membuka semua kanal sekaligus menambah suara ruang yang ikut masuk. Operator bisa mengikuti giliran secara manual atau memakai pencampur otomatis yang mengatur kontribusi mikrofon. Periksa peralihan untuk penutur bersuara pelan.", test: "Latih moderator menyebut nama panelis lalu minta panelis langsung menjawab. Ulangi dengan dua orang menanggapi berdekatan." },
      { label: "Tanya jawab", path: ["Penanya", "Mikrofon keliling", "Panel + aula"], result: "Buka kanal saat mikrofon sudah siap", detail: "Petugas menyerahkan mikrofon sebelum memberi aba-aba. Setelah pertanyaan selesai, bisukan kanal sebelum mikrofon dibawa melewati penonton. Pertahankan kanal yang diperlukan untuk jawaban panel.", test: "Lakukan satu putaran penuh termasuk penyerahan kembali. Pastikan penanya terdengar dari panggung dan percakapan petugas tidak masuk setelahnya." },
    ],
    takeaway: "Tulis siapa yang memberi aba-aba, mikrofon mana yang aktif, dan kapan operator harus menutupnya. Latih transisi dengan pengisi acara sebelum penonton masuk.",
    quiz: { question: "Kata pertama panelis sering hilang setiap moderator selesai bertanya. Apa uji yang paling informatif?",
      answers: [
        { label: "Naikkan volume utama sepanjang acara", correct: false, feedback: "Volume tidak memulihkan kata yang hilang saat kanal masih tertutup." },
        { label: "Buka semua mikrofon sepanjang sore", correct: false, feedback: "Percakapan samping dan suara ruangan ikut masuk. Periksa waktu buka kanal yang bermasalah." },
        { label: "Ulangi pergantian sambil memantau kanal panelis", correct: true, feedback: "Jika suara sudah masuk ke mixer tetapi terlambat sampai ke keluaran, periksa waktu buka kanal dan pengaturan pencampur otomatis." },
      ] },
  },
  gallery: {
    intro: "Film pendek diputar tanpa suara di galeri. Bagaimana pengunjung bisa tahu bahwa tokoh utama berlari karena mendengar pengumuman dan peluit kereta?",
    prompt: "Pilih bagian pameran yang ingin diperiksa",
    options: [
      { label: "Masuk galeri", path: ["Judul", "Pengantar", "Pengunjung"], result: "Beri konteks untuk yang datang di tengah", detail: "Tempatkan pengantar singkat di sisi layar. Sebutkan lokasi, tokoh, dan bahwa film diputar berulang dengan suara dimatikan. Pengunjung yang datang di tengah adegan tetap tahu apa yang sedang ditonton.", test: "Mulai film di tengah. Minta pengunjung baru menjelaskan di mana adegan berlangsung dan bagaimana mereka bisa menonton dari awal." },
      { label: "Adegan kunci", path: ["Peluit + dialog", "Teks sinkron", "Layar film"], result: "Pertahankan sebab sebelum akibat", detail: "Cantumkan sumber pengumuman bila tidak terlihat dan tampilkan [peluit kereta] tepat ketika terdengar pada film asli. Posisikan teks agar nomor peron yang relevan tetap terbaca. Periksa pemutar setelah satu putaran ulang.", test: "Tanpa memberi bocoran, tanyakan apa yang membuat tokoh berlari. Bila penonton menebak, cek waktu muncul dan isi teks." },
      { label: "Bacaan alternatif", path: ["Aksi + dialog", "Transkrip", "Pembaca"], result: "Sampaikan juga informasi visual", detail: "Sediakan transkrip deskriptif yang memuat pengumuman, peluit, perubahan nomor peron, dan tindakan tokoh. Berikan pilihan bacaan yang dapat diakses langsung, termasuk versi digital yang bisa dibaca pembaca layar.", test: "Berikan hanya transkrip kepada pembaca. Periksa apakah urutan perubahan peron, bunyi peluit, dan tindakan tokoh dapat diceritakan kembali." },
    ],
    takeaway: "Pilih satu informasi yang tidak boleh hilang dari setiap adegan. Jadikan pemahaman pengunjung sebagai bukti uji, lalu periksa lagi setelah film berulang.",
    quiz: { question: "Setelah satu putaran, dialog masih muncul tetapi peluit hilang dari teks. Apa yang perlu diperiksa?",
      answers: [
        { label: "Warna bingkai layar", correct: false, feedback: "Bingkai tidak menentukan informasi apa yang muncul di teks film." },
        { label: "Isi dan waktu teks pada pemutar pameran", correct: true, feedback: "Periksa apakah penanda bunyi ada di berkas akhir dan muncul pada adegan yang sama setelah pemutaran ulang." },
        { label: "Tambahkan ringkasan panjang di pintu", correct: false, feedback: "Pengantar membantu orientasi. Hubungan antara peluit dan gerakan tokoh tetap perlu terlihat pada waktunya." },
      ] },
  },
};
