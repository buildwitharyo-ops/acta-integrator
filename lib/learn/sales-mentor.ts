// Fictitious examples and evaluation notes for Academy mentors.
import { salesSyllabus } from "./sales-curriculum";
import { briefPath } from "@/lib/academy/paths";

export const mentorNotes: Record<string, { example: string; ask: string; evidence: string }> = {
  dasar: {
    example: "Klien minta kamera baru karena peserta daring tidak bisa membaca slide. Tanyakan apakah mereka melihat kamera yang mengarah ke layar, atau berkas yang benar-benar dibagikan.",
    ask: "Bagaimana membuktikan bahwa materi sudah sampai ke peserta?",
    evidence: "Peserta memisahkan gambar orang dan dokumen, mencatat siapa yang terdampak, lalu meminta konfirmasi dari perangkat peserta daring.",
  },
  audio: {
    example: "Pengajar di kelas terdengar oleh siswa di depan. Siswa daring kesulitan mengikuti pertanyaan dari belakang. Petakan suara pengajar dan siswa sebagai dua sumber berbeda.",
    ask: "Apa yang berubah bila hanya volume speaker kelas yang dinaikkan?",
    evidence: "Peserta membedakan suara yang ditangkap dari suara yang diputar, menggambar jalur ke kelas dan ke rapat, serta meminta denah, posisi penanya dan contoh rekaman uji yang diizinkan.",
  },
  video: {
    example: "Dalam rapat direksi, materi laptop tamu harus terbaca bersama wajah peserta daring. Bandingkan tampilan satu layar terbagi dengan dua layar memakai berkas contoh yang sama.",
    ask: "Siapa perlu melihat konten apa, dari kursi mana, dan melalui port apa?",
    evidence: "Ada daftar sumber dan tujuan, kebutuhan sambungan laptop tamu, posisi duduk dan cara mengecek keterbacaan. Ukuran layar belum dikunci tanpa data ruang.",
  },
  kolaborasi: {
    example: "Laptop tamu hanya mengirim slide pada acara pertama. Pada acara berikutnya laptop itu juga menjalankan aplikasi rapat dan perlu memakai kamera serta mikrofon ruangan.",
    ask: "Perangkat mana yang menjalankan rapat di setiap acara?",
    evidence: "Peserta memisahkan jalur presentasi dan akses periferal, mencatat izin IT serta menguji pergantian tanpa membuat dua perangkat memutar suara rapat di ruang yang sama.",
  },
  solusi: {
    example: "Di kelas gabungan, operator berbagi satu materi ke dua ruang. Di studio, operator memilih gambar yang akan direkam. Keduanya butuh pemilihan sumber, dengan tujuan dan risiko berbeda.",
    ask: "Bagian mana dari proyek terdahulu yang bisa dijadikan contoh dan mana yang perlu disurvei ulang?",
    evidence: "Peserta menunjukkan bukti dari dua proyek, menjelaskan perbedaan kegiatan dan pengguna, lalu merumuskan satu pertanyaan lanjutan untuk masing-masing ruang.",
  },
  produk: {
    example: "Untuk dua calon kamera, isi kolom kebutuhan, model persis, keluaran video, cara kontrol, aksesori, sumber resmi dan tanggal pemeriksaan. Cocokkan dengan perangkat penerima.",
    ask: "Apa bukti bahwa kamera ini bisa dipakai dalam alur rapat klien?",
    evidence: "Setiap klaim punya rujukan model yang tepat. Sambungan, daya dan kendali ditelusuri sampai perangkat pasangan. Fitur belum terverifikasi ditulis sebagai pertanyaan.",
  },
  handover: {
    example: "Satu hari sebelum demo ruang gabungan, HR meminta rapat sebelah tetap privat. Susun kondisi awal, tindakan operator, hasil yang diharapkan, bukti dan penanggung jawab.",
    ask: "Apa yang harus tetap benar selama perpindahan mode, dan siapa yang menyaksikan?",
    evidence: "Peserta menunjukkan brief, memisahkan asumsi dari lingkup yang disetujui, menguji kedua arah perpindahan, mencatat masalah terbuka dan menentukan pemilik tindak lanjut.",
  },
};

export const mentorIntro = "Gunakan tugas sebagai bahan diskusi. Minta peserta menjelaskan alasannya dengan kata-kata sendiri dan menunjukkan bukti. Ulangi bagian yang belum terbukti dengan kasus lain.";
export const mentorPractice = {
  title: "Uji modul 01 tanpa petunjuk",
  prompt: "Berperanlah sebagai klien. Mulai dengan satu kalimat, “Kami mau ganti kamera karena cabang tidak bisa baca presentasi.” Biarkan peserta memimpin percakapan.",
  context: "Jawab hanya jika ditanya. Staf di ruang rapat bisa membaca slide. Cabang melihat layar lewat kamera. IT belum memastikan apakah laptop tamu boleh berbagi langsung. Jangan memberi tahu peserta tombol mana yang harus dipilih.",
  evidence: [
    "Peserta menanyakan siapa yang kesulitan dan apa yang benar-benar terlihat di cabang.",
    "Peserta menjelaskan perbedaan antara merekam layar lewat kamera dan mengirim dokumen ke rapat.",
    "Peserta meminta IT mengonfirmasi akses laptop tamu sebelum mengusulkan model atau menjanjikan hasil.",
    "Peserta mengusulkan demo dua presenter dan meminta rekan di cabang membaca judul kedua dokumen sambil memastikan catatan tetap privat.",
  ],
  review: "Tandai tiap bukti yang muncul tanpa bantuan. Catat satu kutipan atau tindakan peserta untuk tiap tanda. Bila ada yang terlewat, minta peserta memperbaiki brief dan ulangi dengan contoh lain. Skor kuis hanya menilai pilihan jawaban.",
};

export const mentorFinal = "Uji mandiri bersama mentor: ajukan permintaan dua proyektor untuk ruang pelatihan. Jika peserta bertanya, ungkap bahwa satu kelas juga diikuti peserta daring dan instruktur berpindah laptop. Minta ringkasan kebutuhan, sketsa alur, opsi produk bersumber, hal yang belum pasti dan uji dari sisi peserta. Peserta siap mendampingi pertemuan bila semua unsur dapat dijelaskan tanpa menjanjikan spesifikasi atau jadwal yang belum diperiksa.";

export function syllabusText() {
  return [
    "ACTA Academy | Panduan mentor Sales AV",
    mentorIntro,
    ...salesSyllabus.map((item, i) => {
      const note = mentorNotes[item.id];
      return [
        String(i + 1).padStart(2,"0") + "  " + item.title,
        item.outcome, ...item.topics.map(topic => "• " + topic),
        "Tugas: " + item.assignment,
        note && "Contoh: " + note.example,
        note && "Pertanyaan mentor: " + note.ask,
        note && "Bukti yang dicari: " + note.evidence,
        item.lesson && "Pelajaran: " + item.lesson,
        item.reference && "Bacaan: " + item.reference.text + " (" + item.reference.href + ")",
      ].filter(Boolean).join("\n");
    }),
    "Latihan lintas modul: penawaran tiga layar (" + briefPath + ")",
    [
      mentorPractice.title, mentorPractice.prompt, mentorPractice.context,
      ...mentorPractice.evidence.map(item => "[ ] " + item),
      mentorPractice.review,
      "Bukti yang diamati: _________________________________________",
      "Bagian yang perlu dilatih ulang: ____________________________",
    ].join("\n"),
    "Evaluasi akhir seluruh jalur\n" + mentorFinal,
  ].join("\n\n");
}
