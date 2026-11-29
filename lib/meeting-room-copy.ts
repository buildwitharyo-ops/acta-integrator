// Adapt the published defaults for the Smart Meeting Room pilot. Later CMS wording wins.
const headline = "Sistem AV untuk ruang rapat hybrid.";
const descriptions: Record<string, string> = {
  "The meeting starts when people walk in — not fifteen minutes later.": headline,
  "Rapat dimulai saat orang masuk. Bukan lima belas menit setelahnya.": headline,
  "Kami mengintegrasikan kamera, audio, display, dan kontrol ruangan menjadi satu sistem yang dioperasikan siapa pun — satu sentuhan, semua tersambung.":
    "ACTA menghubungkan mikrofon, kamera dan layar agar peserta di meja maupun di panggilan bisa saling mendengar dan melihat materi yang sama.",
  "Problem that we solve": "Problem That We Solve",
  "Scope of Work": "Apa yang ACTA siapkan untuk ruang Anda?",
  "Consultation & Design": "Survei dan desain",
  "Audit ruang & jaringan, rekomendasi platform (Teams/Zoom/Meet), system design dan skema kabel per ruang.":
    "Kami petakan posisi duduk, jarak ke layar, platform rapat dan sumber presentasi. Hasilnya menjadi dasar penempatan mikrofon, kamera dan titik sambung.",
  "Installation & Integration": "Instalasi dan pengujian",
  "Instalasi rapi (cable management tersembunyi), programming touch panel, integrasi kalender ruang, commissioning dengan skenario rapat nyata.":
    "Kami pasang perangkat, program kontrol, lalu uji dari kursi peserta dan dari ujung panggilan. Untuk ruang berpartisi, tiap konfigurasi diuji tersendiri.",
  "Supply": "Pemilihan perangkat",
  "Pengadaan video bar, IFP/display, DSP, dan control panel sesuai desain — satu vendor, satu tanggung jawab.":
    "Ruang kecil bisa memakai video bar. Untuk meja panjang atau ruang gabungan, mikrofon, kamera dan pemroses audio dapat ditempatkan terpisah sesuai jangkauan yang diperlukan.",
  "Training & Maintenance": "Serah terima ke tim pengguna",
  "Pelatihan singkat untuk semua karyawan (bukan hanya IT), dokumentasi as-built, SLA maintenance & remote support.":
    "Tim pengguna berlatih memulai panggilan, berbagi layar dan mengganti mode ruang. Tim IT mendapat dokumentasi sambungan untuk penelusuran gangguan.",
  "Standardize every meeting room — start with one pilot.": "Bagaimana tim Anda memakai ruang rapat?",
  "Standarkan seluruh ruang rapat Anda — mulai dari satu ruang percontohan.": "Bagaimana tim Anda memakai ruang rapat?",
  "Ruang rapat hybrid yang siap dipakai dalam satu sentuhan. ACTA merancang, memasang, dan merawat sistem meeting room terintegrasi untuk korporat.":
    "Desain dan integrasi mikrofon, kamera, layar dan kontrol ruang rapat hybrid. Pelajari penerapannya pada tiga ruang rapat PT Triputra Agro Persada.",
};

export function meetingRoomCopy(text: string) {
  return descriptions[text] ?? text;
}

type SectionCopy = { heading: string | null; body: string | null };

const defaultSystemBody = "Kami mulai dari bagaimana tim Anda rapat — jumlah peserta, platform conference, kebiasaan presentasi — lalu merancang sistem di sekitarnya. Kamera dengan auto-framing memastikan semua peserta terlihat; DSP audio menjaga suara tetap natural di dua arah; display dan sumber sinyal dirutekan otomatis; dan satu touch panel menjadi antarmuka tunggal untuk seluruh ruangan. Semua perangkat berdiri di jaringan yang bisa dimonitor tim IT Anda — karena sistem meeting room adalah infrastruktur IT, bukan sekadar elektronik ruangan.";
const defaultStages = [
  ["Video Bar & Camera", "AI AUTO-FRAMING", ""],
  ["Audio DSP", "ECHO CANCEL", "DANTE/USB"],
  ["Display 4K", "IFP / DUAL SCREEN", ""],
  ["Room Control", "TOUCH PANEL", ""],
  ["Network & Monitoring", "MANAGED", "AV-OVER-IP"],
];

export function isDefaultMeetingSystem(section: SectionCopy | undefined, stages: { label: string; sublabel?: string; annotation?: string }[]) {
  return section?.body === defaultSystemBody &&
    ["The system we design", "Sistem yang kami rancang"].includes(section.heading ?? "") &&
    stages.length === defaultStages.length && stages.every((stage, index) => {
      const [label, sublabel, annotation] = defaultStages[index]!;
      return stage.label === label && stage.sublabel === sublabel && (stage.annotation ?? "") === annotation;
    });
}
