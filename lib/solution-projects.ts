// Selected Works in ACTA Company Profile 2027, pp. 10–21. TAP detail photographs
// are from the finished ACTA-018 room. The padel example is a design proposal.
type Photo = { src: string; srcSet: string; alt: string };

function photo(path: string, widths: number[], alt: string): Photo {
  return {
    src: `${path}-${widths[widths.length - 1]}.webp`,
    srcSet: widths.map(width => `${path}-${width}.webp ${width}w`).join(", "),
    alt,
  };
}

const project = "/images/solution-projects/";
const home = "/images/home-results/";
const tap = "/images/smart-meeting-room/";
const airin = photo(home + "airin-graha-solusindo", [480, 800, 1040], "Area hiburan PT Airin Graha Solusindo dengan speaker terpasang di interior.");
const auditorium = photo(project + "auditorium-panggung", [480, 1035], "Panggung auditorium saat pertunjukan dengan layar di kedua sisi.");
const array = photo(project + "auditorium-line-array", [480, 682], "Susunan kabinet line array yang digantung di sisi panggung.");
const openRoom = photo(home + "triputra-agro-persada", [480, 800, 1040], "Ruang Triputra saat partisi dibuka, dengan proyektor dan layar di depan.");
const preset = photo(tap + "panel-preset", [480, 1040], "Pilihan konfigurasi ruang pada panel ACTA CORE di Triputra.");
const musicRoom = photo(project + "gmis-ruang-musik", [480, 1040], "Ruang musik sekolah dengan instrumen, speaker dan layar.");
const booth = photo(project + "gmis-ruang-kontrol", [480, 625], "Meja operator dengan dua monitor audio di ruang kontrol sekolah.");
const bosco = photo(project + "bosco-kamera", [480, 632], "Kamera di gereja St. John Bosco dengan layar menampilkan gambar ibadah.");
const ifgf = photo(project + "ifgf-operator", [480, 1040], "Monitor multiview dan meja produksi saat ibadah IFGF.");
const ronald = photo(home + "ronald-capital", [480, 800, 1040], "Studio Ronald Capital dengan mikrofon dan monitor di meja produksi.");
const noice = photo(project + "noice-studio", [480, 1040], "Narasumber dan pembawa acara di set podcast Noice.");
const soora = photo(project + "soora-interior", [480, 816], "Interior Soora Roastery dengan speaker terpasang di atas area layanan.");
const padel = photo("/images/home-solutions/sports-entertainment-venue", [480, 800, 1200], "Ilustrasi konsep lapangan padel dengan sistem suara.");

// Replace only the old stock images in the approved meeting-room problem carousel.
export const meetingProblemPhotos: Readonly<Record<string, Photo | undefined>> = {
  "12266914": preset,
  "1181745": photo(tap + "kamera-terpasang", [480, 1040], "Kamera PTZ di plafon dengan layar presentasi di latar."),
  "7046168": openRoom,
  "32529341": photo(tap + "layar-presentasi", [480, 1040], "Layar dan proyektor di ruang Triputra yang saling terhubung."),
};

export type ProjectView = {
  tab: string;
  credit: string;
  photo: Photo;
  problemPhoto?: Photo;
  problem: string;
  consequence: string;
  title: string;
  detail: string;
  stages: [string, string][];
};

export type RoomGuide = {
  headline: string;
  intro: string;
  projectTitle: string;
  views: [ProjectView, ...ProjectView[]];
  scope: [string, string][];
  question: string;
};

export const roomGuides: Readonly<Record<string, RoomGuide | undefined>> = {
  "auditorium-performance-hall": {
    headline: "Tata suara untuk panggung dan kursi penonton.",
    intro: "Pidato membutuhkan suara yang jelas sampai baris belakang. Saat acara beralih ke pertunjukan, operator perlu mengatur mikrofon dan musik dari meja kontrol yang sama.",
    projectTitle: "Dari meja operator ke baris belakang auditorium",
    views: [
      {
        tab: "Area penonton", credit: "Auditorium & Function Hall · Tata suara", photo: array,
        problem: "Baris depan terlalu keras, baris belakang kehilangan kata.",
        consequence: "Menambah volume utama ikut menaikkan suara di depan. Arah dan cakupan tiap kelompok speaker perlu diperiksa dari tempat duduk penonton.",
        title: "Mengatur arah suara dari sisi panggung",
        detail: "Dokumentasi auditorium ACTA memperlihatkan line array yang digantung di sisi panggung. Dalam perancangan, posisi gantung dan arah kabinet ditentukan dari kedalaman ruang dan letak kursi.",
        stages: [["Sinyal acara", "Suara pembicara atau musik masuk ke sistem."], ["Line array", "Kelompok kabinet mengarahkan suara ke area duduk."], ["Kursi penonton", "Cakupan diperiksa di depan, tengah dan belakang."]],
      },
      {
        tab: "Pergantian acara", credit: "Auditorium & Function Hall · Operasi pertunjukan", photo: auditorium,
        problem: "Level mikrofon pidato dan musik pertunjukan berbeda.",
        consequence: "Saat acara berganti dari sambutan ke pertunjukan, operator perlu menyiapkan sumber berikutnya sambil menjaga suara program yang sedang berjalan.",
        title: "Menyiapkan perpindahan sumber di meja kontrol",
        detail: "Proyek ini mencakup perangkat pemrosesan dan operasi audio saat acara. Untuk serah terima auditorium, alur perpindahan dari mikrofon ke materi pemutar perlu dilatih bersama operator.",
        stages: [["Input panggung", "Mikrofon dan pemutar materi memiliki input tersendiri."], ["Konsol operator", "Operator menyiapkan level dan memilih sumber aktif."], ["Program acara", "Campuran suara diteruskan ke sistem penonton."]],
      },
    ],
    scope: [["Peta tempat duduk", "Ukur jarak dan sudut dari titik speaker ke setiap blok kursi."], ["Daftar input panggung", "Petakan mikrofon, pemutar materi dan kebutuhan monitor bersama operator."], ["Uji saat gladi", "Dengarkan pidato dan musik dari beberapa baris, lalu latih perpindahan acara."]],
    question: "Acara apa yang paling sering memakai auditorium Anda?",
  },
  "divisible-room-multipurpose-hall": {
    headline: "Sistem AV yang mengikuti susunan partisi.",
    intro: "Saat dua ruang digabung, peserta perlu mendengar pembicara dan melihat layar yang sama. Ruang di sebelahnya masih harus bisa menjalankan acara sendiri.",
    projectTitle: "Tiga ruang, enam preset di Triputra",
    views: [
      {
        tab: "Ruang terpisah", credit: "PT Triputra Agro Persada · Divisible meeting room", photo: preset,
        problem: "Mikrofon dari rapat sebelah masuk ke speaker ruang ini.",
        consequence: "Partisi fisik bisa tertutup sementara jalur audio masih tergabung. Operator perlu memilih zona yang tepat sebelum rapat dimulai.",
        title: "Memilih konfigurasi dari ACTA CORE",
        detail: "Operator Triputra memilih satu dari enam preset sesuai posisi partisi. Saat ruang 1 dan 2 digabung, ruang 3 tetap dapat memakai sumber audio dan tampilannya sendiri.",
        stages: [["Posisi partisi", "Operator memeriksa ruang yang sedang dipakai."], ["Preset ruang", "Susunan ruang dipilih di tablet ACTA CORE."], ["Zona aktif", "Sumber audio mengikuti kelompok ruang yang dipilih."]],
      },
      {
        tab: "Ruang gabungan", credit: "PT Triputra Agro Persada · Distribusi video", photo: openRoom,
        problem: "Partisi sudah dibuka, layar masih menampilkan sumber berbeda.",
        consequence: "Pemateri harus mengulang pengaturan di tiap layar jika tujuan presentasi belum mengikuti susunan ruang.",
        title: "Mengirim satu materi ke layar yang diperlukan",
        detail: "Matriks video 8 × 8 di Triputra memungkinkan operator memilih input dan output. Dalam Event Mode, materi bisa dikirim ke beberapa layar ketika ruang dipakai bersama.",
        stages: [["Laptop pemateri", "Pilih input yang membawa materi acara."], ["Matriks video", "Pasangkan input ke beberapa output."], ["Layar tujuan", "Kelompok ruang yang digabung menerima materi yang sama."]],
      },
    ],
    scope: [["Daftar konfigurasi", "Tentukan kombinasi ruang yang benar-benar dipakai tim operasional."], ["Matriks tujuan", "Catat mikrofon, kamera, speaker dan layar yang aktif untuk setiap konfigurasi."], ["Uji antarruang", "Jalankan dua acara bersamaan dan uji kembali setelah partisi dibuka."]],
    question: "Ruang mana yang perlu bisa digabung dan dipisah?",
  },
  "pa-commercial-sound-system": {
    headline: "Musik latar dan suara per zona untuk ruang komersial.",
    intro: "Musik di area layanan perlu cukup pelan untuk percakapan. Di area hiburan, staf bisa membutuhkan sumber atau level suara yang berbeda.",
    projectTitle: "Dua cara menempatkan suara di ruang komersial",
    views: [
      {
        tab: "Interior kafe", credit: "Soora Roastery · PA & background music", photo: soora,
        problemPhoto: photo(project + "soora-speaker", [386], "Speaker ringkas di permukaan interior Soora Roastery."),
        problem: "Musik dekat kasir menutupi percakapan.",
        consequence: "Satu speaker yang terlalu keras dapat mengganggu pemesanan, sementara meja yang lebih jauh masih sulit mendengar musik.",
        title: "Speaker yang mengikuti tata ruang kafe",
        detail: "Di Soora Roastery, ACTA mengintegrasikan speaker ringkas ke interior. Posisi sumber suara menjadi bagian dari rancangan area layanan dan tempat duduk.",
        stages: [["Musik latar", "Sumber musik masuk ke sistem audio."], ["Penguatan", "Level disesuaikan dengan fungsi area."], ["Speaker interior", "Musik didistribusikan dekat area pendengar."]],
      },
      {
        tab: "Beberapa lantai", credit: "PT Airin Graha Solusindo · Audio hiburan", photo: airin,
        problem: "Mengubah volume satu lantai ikut mengubah lantai lain.",
        consequence: "Kegiatan di tiap lantai berbeda. Satu pengaturan volume menyulitkan staf ketika hanya satu area perlu disesuaikan.",
        title: "Membagi kendali menurut lantai dan zona",
        detail: "Sistem audio hiburan PT Airin Graha Solusindo mencakup lima lantai. ACTA membagi cakupan speaker dan kendali suara menurut lantai serta zona penggunaan.",
        stages: [["Sumber audio", "Tentukan program yang dibutuhkan area."], ["Kontrol zona", "Pilih tujuan dan level per zona."], ["Lantai tujuan", "Kelompok speaker melayani area masing-masing."]],
      },
    ],
    scope: [["Peta aktivitas", "Tandai area kasir, tempat duduk, koridor dan ruang dengan program berbeda."], ["Penempatan speaker", "Sesuaikan arah dan titik pemasangan dengan interior serta posisi pendengar."], ["Kontrol staf", "Uji perubahan level di satu zona sambil mendengarkan zona di sebelahnya."]],
    question: "Area mana yang membutuhkan musik atau pengumuman tersendiri?",
  },
  "smart-classroom-training-room": {
    headline: "Suara pengajar dan materi belajar sampai ke peserta.",
    intro: "Di ruang belajar, suara instruktur, materi dari laptop, dan bunyi alat peraga bisa datang dari arah berbeda. Penempatan perangkat perlu mengikuti cara kelas berlangsung.",
    projectTitle: "Ruang musik dan bilik kontrol di Gandhi Memorial Intercontinental School",
    views: [
      {
        tab: "Ruang belajar", credit: "Gandhi Memorial Intercontinental School · Ruang musik", photo: musicRoom,
        problem: "Suara contoh dan penjelasan pengajar saling menutupi.",
        consequence: "Dalam pelajaran musik, siswa perlu bergantian mendengar instruksi dan demonstrasi. Penempatan speaker serta kontrol level menentukan apa yang terdengar dari tempat duduk mereka.",
        title: "Mendengarkan dari posisi siswa",
        detail: "Di ruang musik sekolah ini, ACTA mengintegrasikan tata suara ruang belajar dengan bilik kontrol. Untuk kelas praktik, rancangan dimulai dari posisi pengajar, instrumen dan siswa.",
        stages: [["Materi pelajaran", "Pengajar memilih contoh audio atau demonstrasi."], ["Pengaturan level", "Seimbangkan sumber dengan suara di dalam kelas."], ["Area siswa", "Periksa keterdengaran dari tempat siswa belajar."]],
      },
      {
        tab: "Bilik kontrol", credit: "Gandhi Memorial Intercontinental School · Control booth", photo: booth,
        problem: "Pengajar harus meninggalkan kelas untuk mengecek jalur suara.",
        consequence: "Ketika sumber dan pemantauan berada di ruang berbeda, operator perlu tahu sinyal mana yang sedang dipakai di kelas.",
        title: "Menghubungkan ruang musik dengan meja operator",
        detail: "Meja operator dan monitor audio di bilik kontrol menjadi bagian dari instalasi sekolah. Alur kerja ini relevan untuk ruang pelatihan yang dioperasikan bersama oleh instruktur dan teknisi.",
        stages: [["Sumber kelas", "Identifikasi materi atau input yang dipakai."], ["Meja operator", "Periksa sinyal yang datang dari ruang belajar."], ["Monitor audio", "Operator mendengarkan sumber sebelum menyesuaikan level."]],
      },
    ],
    scope: [["Cara mengajar", "Catat kegiatan mengajar, praktik dan pemutaran materi."], ["Titik kendali", "Sepakati fungsi yang dioperasikan pengajar dan fungsi yang ditangani teknisi."], ["Uji satu sesi kelas", "Coba pergantian materi dan dengarkan hasilnya dari beberapa posisi siswa."]],
    question: "Apa yang perlu dilakukan pengajar selama satu sesi kelas?",
  },
  "house-of-worship": {
    headline: "Gambar ibadah untuk jemaat di ruang utama dan aula.",
    intro: "Saat jemaat tersebar di beberapa ruang, arah kamera dan pilihan gambar menentukan apa yang mereka lihat. Tim pelayanan perlu bisa memeriksa gambar berikutnya sebelum menayangkannya.",
    projectTitle: "Dari kamera gereja ke layar jemaat",
    views: [
      {
        tab: "Distribusi gambar", credit: "Gereja St. John Bosco · Broadcast ibadah", photo: bosco,
        problem: "Jemaat di aula sulit mengikuti bagian ibadah yang sedang berlangsung.",
        consequence: "Layar tambahan perlu menerima gambar program yang sama, termasuk ketika tim pelayanan berpindah dari gambar lebar ke mimbar.",
        title: "Satu program untuk tujuh layar di Bosco",
        detail: "Di St. John Bosco, tim produksi memilih gambar kamera untuk empat TV dan tiga layar aula. Jalur distribusi meneruskan program ibadah ke ruang yang dipakai jemaat.",
        stages: [["Kamera", "Ambil gambar area ibadah."], ["Operator", "Pilih gambar yang mengikuti jalannya misa."], ["Layar jemaat", "Bagikan program ke TV dan aula."]],
      },
      {
        tab: "Perpindahan kamera", credit: "IFGF · Produksi kamera langsung", photo: ifgf,
        problem: "Gerakan mencari pembicara ikut terlihat di tayangan.",
        consequence: "Operator perlu melihat sudut pengganti sebelum kamera itu menjadi gambar utama.",
        title: "Memilih kamera berikutnya saat ibadah berjalan",
        detail: "Instalasi IFGF mendukung produksi kamera langsung dan perpindahan sumber video. Monitor multiview menampilkan beberapa sumber agar operator dapat menentukan gambar berikutnya.",
        stages: [["Sumber kamera", "Sediakan beberapa sudut pengambilan."], ["Pratinjau", "Operator memeriksa komposisi berikutnya."], ["Program", "Tayangkan sumber terpilih saat siap."]],
      },
    ],
    scope: [["Posisi jemaat", "Petakan ruang utama, aula tambahan dan titik layar yang membutuhkan gambar."], ["Alur pelayanan", "Susun sudut kamera dan perpindahan gambar mengikuti urutan ibadah."], ["Latihan operator", "Uji pratinjau, pergantian sumber dan hasil tayang dari tiap ruang."]],
    question: "Di ruang mana jemaat perlu bisa mengikuti ibadah?",
  },
  "broadcast-podcast-studio": {
    headline: "Studio untuk percakapan, rekaman dan siaran langsung.",
    intro: "Pembawa acara perlu mendengar lawan bicara. Operator perlu melihat semua kamera, memeriksa suara, dan memilih apa yang akhirnya diterima penonton.",
    projectTitle: "Dua alur produksi di Ronald Capital dan Noice",
    views: [
      {
        tab: "Siaran multikamera", credit: "Ronald Capital · Broadcast & podcast studio", photo: ronald,
        problem: "Sulit berpindah gambar ketika narasumber mulai berbicara.",
        consequence: "Jika pratinjau kamera dan kontrol program berjauhan, operator harus bolak-balik ketika percakapan sudah berpindah.",
        title: "Menempatkan sumber gambar dalam jangkauan operator",
        detail: "Di Ronald Capital, ACTA mengintegrasikan kamera, audio, layar dan kontrol operator untuk produksi studio. Penempatan perangkat mendukung pemilihan gambar selama percakapan berlangsung.",
        stages: [["Kamera studio", "Sediakan sudut pembawa acara dan tamu."], ["Meja produksi", "Pantau sumber dan pilih gambar."], ["Program siaran", "Kirim hasil pilihan operator ke keluaran produksi."]],
      },
      {
        tab: "Rekaman percakapan", credit: "Noice · Studio podcast", photo: noice,
        problem: "Suara tamu berubah ketika ia bergeser di kursi.",
        consequence: "Jarak bicara ke mikrofon dan posisi duduk perlu dicoba sebelum rekaman, bersama dengan framing kamera.",
        title: "Menata set untuk pengisi acara yang duduk berhadapan",
        detail: "Dokumentasi studio Noice memperlihatkan produksi podcast dengan beberapa pengisi acara. Posisi mikrofon dan kamera perlu mengikuti percakapan di set, termasuk ketika tamu menoleh.",
        stages: [["Posisi duduk", "Tentukan arah percakapan dan garis pandang."], ["Mikrofon dan kamera", "Periksa suara dan gambar dari setiap kursi."], ["Rekaman", "Tinjau contoh hasil sebelum sesi utama."]],
      },
    ],
    scope: [["Format program", "Petakan jumlah pengisi acara, sudut kamera dan kebutuhan siaran atau rekaman."], ["Meja operator", "Susun pemantauan audio, pratinjau gambar dan kendali program."], ["Uji produksi", "Rekam percakapan singkat lalu tinjau perpindahan gambar dan level tiap mikrofon."]],
    question: "Format acara apa yang akan diproduksi di studio Anda?",
  },
  "sports-entertainment-venue": {
    headline: "Tata suara untuk lapangan dan area hiburan.",
    intro: "Pemain, penonton dan tamu di area duduk mendengarkan dari posisi berbeda. Pembagian speaker dan zona menentukan di mana musik atau pengumuman perlu terdengar.",
    projectTitle: "Pembagian zona di area hiburan dan lapangan padel",
    views: [
      {
        tab: "Area hiburan", credit: "PT Airin Graha Solusindo · Instalasi audio hiburan", photo: airin,
        problem: "Level suara yang cocok di area ramai terlalu tinggi untuk area duduk.",
        consequence: "Ketika semua speaker memakai satu pengaturan, perubahan volume di satu tempat ikut memengaruhi tamu di tempat lain.",
        title: "Mengatur area yang dipakai secara berbeda",
        detail: "Di PT Airin Graha Solusindo, cakupan speaker dan kontrol audio dibagi menurut lantai dan zona. Prinsip ini juga membantu merencanakan area utama, ruang tunggu dan tempat berkumpul di venue.",
        stages: [["Program audio", "Tentukan area yang memerlukan sumber tersebut."], ["Kendali zona", "Tentukan kelompok dan level speaker."], ["Area hiburan", "Periksa level dari posisi tamu."]],
      },
      {
        tab: "Lapangan padel", credit: "Usulan desain lapangan padel · Ilustrasi konsep", photo: padel,
        problem: "Musik terdengar kuat dekat speaker lalu hilang di sisi lain lapangan.",
        consequence: "Menentukan posisi dan arah beberapa speaker lebih berguna daripada menaikkan volume dari satu titik.",
        title: "Usulan enam speaker untuk venue padel",
        detail: "Dalam usulan ACTA untuk sebuah venue padel, enam speaker surface-mount dipasangkan dengan amplifier yang mendukung enam zona. Pengelompokan akhir dan arah speaker ditentukan saat survei lapangan.",
        stages: [["Sumber musik", "Tentukan sumber yang akan dipakai pengelola."], ["Amplifier zona", "Kelompokkan keluaran sesuai area layanan."], ["Speaker lapangan", "Arahkan cakupan ke area pendengar yang dituju."]],
      },
    ],
    scope: [["Peta venue", "Tandai area bermain, tempat duduk dan ruang pendukung."], ["Desain zona", "Tentukan posisi speaker, kelompok kontrol dan rute kabel."], ["Uji bersama pengelola", "Dengarkan di kedua sisi lapangan dan uji perubahan volume per area."]],
    question: "Area bermain dan area penonton mana yang perlu diatur terpisah?",
  },
};
