import { extraMaterials } from "./studio-content";
import { extraChecklists } from "./studio-worksheets";
import { roomGuides } from "@/lib/solution-projects";

export const sections = [
  { id: "guides", label: "Guides", name: "Panduan memilih sistem", description: "Bandingkan pilihan AV dan susun kebutuhan sebelum minta demo." },
  { id: "projects", label: "Inside Projects", name: "Bedah desain ruang", description: "Pelajari satu proyek ACTA dan empat simulasi desain dari sudut pandang operator." },
  { id: "academy", label: "Academy", name: "Kelas teknis", description: "Ikuti aliran sinyal, telusuri gangguan, dan uji perbaikan di simulasi." },
  { id: "field-notes", label: "Field Notes", name: "Lembar uji serah terima", description: "Bawa skenario dan lembar uji saat demo vendor atau serah terima sistem." },
] as const;

export type LearnSectionId = (typeof sections)[number]["id"];

export const projectPath = "/solutions/divisible-room-multipurpose-hall";
export const triputra = roomGuides["divisible-room-multipurpose-hall"]!;

export const materials = [
  { key: "hybrid", id: "399ccaf5-6db1-408e-b110-ff8927fc4ebb", category: "academy", slug: "video-rapat-hybrid", title: "Sistem video rapat hybrid", description: "Telusuri presentasi dari laptop hingga layar ruangan dan peserta online.", tags: ["konferensi", "routing", "troubleshooting", "berbagi layar"] },
  { key: "matrix", id: "1e31c24a-4adf-4a1a-8377-68c6ab96370d", category: "academy", slug: "routing-video-ruang-berpartisi", title: "Routing video ruang berpartisi", description: "Kirim satu presentasi ke dua ruang sambil menjaga rapat di ruang ketiga.", tags: ["matriks", "partisi", "video"] },
  { key: "guide", id: "968259a9-2523-4612-b8af-2bbb8284b64a", category: "guides", slug: "satu-atau-dua-layar", title: "Satu atau dua layar untuk rapat hybrid?", description: "Bandingkan ruang untuk dokumen dan video peserta dalam rapat yang sama.", tags: ["layar", "display", "pengadaan"] },
  { key: "project", id: "13a91399-cd20-4b2d-9a20-00d0eab2d223", category: "projects", slug: "ruang-berpartisi-triputra", title: triputra.projectTitle, description: "Lihat bagaimana operator mengatur ruang gabungan sambil menjaga rapat di ruang sebelah.", tags: ["triputra", "acta core", "partisi"] },
  { key: "presenter", id: "e359ae58-dcbc-4cb2-a71e-0fce39971566", category: "field-notes", slug: "uji-pergantian-presenter", title: "Uji pergantian presenter", description: "Periksa layar lokal, keluaran konferensi, dan privasi catatan saat berganti laptop.", tags: ["checklist", "serah terima", "presenter"] },
  { key: "zones", id: "3bc0da91-414c-4845-ba96-8ee2aef5278a", category: "field-notes", slug: "uji-pemisahan-ruang", title: "Uji pemisahan ruang", description: "Buktikan setiap layar mengikuti agenda ruangnya saat partisi dibuka atau ditutup.", tags: ["checklist", "serah terima", "partisi"] },
  ...extraMaterials,
] as const;

export type MaterialKey = (typeof materials)[number]["key"];
export type CourseKey = Extract<MaterialKey, "hybrid" | "matrix">;

export function materialHref(slug: string) {
  return `/learn/materi/${slug}`;
}

export const courses = {
  hybrid: [
    {
      title: "Dua tujuan video",
      brief: "Anda membuka tabel anggaran. Tim di ruangan sudah melihatnya. Rekan yang bergabung online masih melihat kamera. Ikuti dua jalur yang berawal dari laptop yang sama.",
      reading: "Perangkat distribusi mengirim video ke layar utama dan ke input konten perangkat konferensi. Output ke layar lokal dapat berubah sendiri. Pada model ini, layar kedua dikhususkan untuk video peserta, sehingga tetap menampilkan wajah saat slide berubah.",
      takeaway: "Saat memeriksa keluhan, tanyakan siapa yang kehilangan gambar. Mulai pemeriksaan dari tujuan yang terdampak.",
    },
    {
      title: "Pratinjau dan berbagi",
      brief: "Input konferensi menunjukkan apa yang sudah sampai ke perangkat rapat. Keluaran peserta online menunjukkan apa yang benar-benar dibagikan.",
      reading: "Jika pratinjau sudah benar tetapi peserta masih melihat kamera, periksa status berbagi. Jika berbagi sudah aktif tetapi materinya salah, telusuri sumber yang dipilih untuk input konferensi. Membagikan jendela presentasi juga membantu menjaga catatan pribadi tetap di laptop.",
      takeaway: "Konfirmasi dari perangkat yang bergabung sebagai peserta online. Pratinjau lokal hanya membuktikan video sudah sampai di input.",
    },
    {
      title: "Slide belum terkirim",
      brief: "Pulihkan presentasi anggaran untuk peserta online. Pertahankan anggaran di layar utama dan video peserta di layar kedua.",
      reading: "Cek keluaran ruang dan input konferensi, lalu ubah satu pengaturan. Gunakan tampilan peserta online untuk membuktikan bahwa perbaikan sampai ke tujuan.",
    },
    {
      title: "Pergantian presenter",
      brief: "Laptop tamu sudah mengisi layar utama. Peserta online masih menerima tabel anggaran lama. Pastikan kedua sisi menerima rencana kerja dari laptop tamu.",
      reading: "Rapat sudah berlangsung dan fitur berbagi aktif. Tunjukkan letak gangguan dengan mengubah jalur menuju input yang menerima materi lama.",
    },
  ],
  matrix: [
    {
      title: "Sumber dan tujuan",
      brief: "Tiga laptop mengirim tiga dokumen. Setiap layar ruangan adalah tujuan yang bisa memilih salah satu dari ketiga sumber itu.",
      reading: "Labeli input menurut perangkat fisik dan output menurut lokasi. Cek jalur dari materi yang Anda buka sampai ke layar tujuan. Warna yang sama dalam model mengikuti sumber yang sama.",
      takeaway: "Gunakan dokumen yang mudah dibedakan saat uji. Kalau semua layar menampilkan judul yang sama, rute salah mudah terlewat.",
    },
    {
      title: "Matriks video dan partisi",
      brief: "Matriks video menghubungkan setiap output ke input yang dipilih. Satu input bisa mengisi beberapa layar.",
      reading: "Saat partisi dibuka, operator menyesuaikan konfigurasi video dengan kegiatan. Model menampilkan posisi partisi dan pilihan output sebagai dua hal yang perlu diperiksa. Pada sistem nyata, perilakunya mengikuti rancangan kontrol yang dipasang.",
      takeaway: "Setelah mengganti konfigurasi, cek juga ruang yang seharusnya tetap bekerja sendiri.",
    },
    {
      title: "Dua acara bersamaan",
      brief: "Partisi 1 dan 2 sudah terbuka. Pelatihan menggunakan laptop A di kedua layar. Rapat ruang 3 tetap menggunakan laptop C. Atur ketiga output.",
      reading: "Ubah output yang perlu mengikuti pelatihan. Pastikan keluaran untuk rapat ruang 3 tetap menerima sumber semula.",
    },
    {
      title: "Kembali ke tiga ruang",
      brief: "Semua partisi sudah tertutup. Agenda baru memakai laptop B di ruang 1, laptop A di ruang 2, dan laptop C di ruang 3.",
      reading: "Telusuri masing-masing layar dari tujuan kembali ke input. Pastikan tidak ada layar yang masih mengikuti konfigurasi sebelumnya.",
    },
  ],
} as const;

export const checklists = {
  ...extraChecklists,
  presenter: [
    { title: "Mulai rapat dari laptop utama", expected: "Layar utama dan peserta online menerima slide yang sama." },
    { title: "Periksa privasi presenter", expected: "Catatan terlihat di laptop presenter saja." },
    { title: "Ganti ke laptop tamu", expected: "Dokumen baru tampil di ruangan dan online, sementara rapat tetap terhubung." },
    { title: "Periksa layar kedua jika tersedia", expected: "Wajah peserta tetap terlihat saat dokumen berganti." },
    { title: "Hentikan berbagi", expected: "Materi tamu hilang dari sisi online dan perangkat kembali siap untuk rapat berikutnya." },
  ],
  zones: [
    { title: "Tampilkan tiga materi berbeda", expected: "Layar ruang 1, 2, dan 3 menunjukkan sumber yang sesuai agenda masing-masing." },
    { title: "Gabungkan ruang 1 dan 2", expected: "Layar 1 dan 2 menampilkan materi yang sama. Layar 3 tetap pada sumbernya sendiri." },
    { title: "Ganti presenter di ruang gabungan", expected: "Materi baru tampil pada layar 1 dan 2. Layar 3 tetap mengikuti rapatnya sendiri." },
    { title: "Kembalikan ke mode ruang terpisah", expected: "Setiap layar kembali bisa memilih sumbernya secara independen." },
  ],
};

export function formatLabel(key: MaterialKey) {
  switch (key) {
    case "hybrid":
    case "matrix":
      return `${courses[key].length} bab · Simulasi 3D`;
    case "presenter":
    case "zones":
    case "shots":
    case "playback":
    case "soundcheck":
      return `${checklists[key].length} langkah · Bisa diunduh`;
    case "studio":
    case "theatre":
    case "campus":
    case "gallery":
      return "Simulasi desain";
    case "echo":
    case "feedback":
    case "dante":
      return "Latihan diagnosis";
    case "mic":
    case "camera":
    case "sharing":
    case "captions":
    case "guide":
      return "Perbandingan interaktif";
    case "project":
      return "Proyek ACTA · Simulasi 3D";
  }
}
