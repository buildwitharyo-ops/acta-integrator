import type { ExtraKey, Source } from "./studio-content";

const mic = { label: "Shure · Memilih dan memakai mikrofon presentasi", href: "https://www.shure.com/en-US/insights/a-basic-guide-to-mics-and-mic-techniques-for-presenters" };
const reinforcement = { label: "Shure · Penguatan suara dan pencegahan feedback", href: "https://www.shure.com/en-US/docs/education/audio-systems-guide-for-music-educators" };
const talk = { label: "Zoom · Menelusuri gema dalam pertemuan", href: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0061720" };
const ptz = { label: "Zoom Rooms · Kendali kamera dan posisi tersimpan", href: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068537" };
const documentCamera = { label: "Zoom Rooms · Berbagi kamera kedua", href: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0062173" };
const captions = { label: "W3C WAI · Teks pendamping video", href: "https://www.w3.org/WAI/media/av/captions/" };
const transcript = { label: "W3C WAI · Transkrip deskriptif", href: "https://www.w3.org/WAI/media/av/transcripts/" };
const windowShare = { label: "Microsoft Teams · Berbagi jendela dan layar", href: "https://support.microsoft.com/en-us/teams/meetings/present-content-in-microsoft-teams-meetings" };
const audioShare = { label: "Microsoft Teams · Berbagi suara komputer", href: "https://support.microsoft.com/en-us/teams/meetings/share-sound-from-your-computer-in-microsoft-teams-meetings-or-live-events" };
const room = { label: "Microsoft Teams Rooms · Perilaku input HDMI", href: "https://learn.microsoft.com/en-us/microsoftteams/rooms/mtr-home-refresh" };
const matrix = { label: "Extron · Cara matriks mengirim sumber ke beberapa layar (PDF)", href: "https://media.extron.com/public/download/files/userman/68-2349-01_D.pdf#page=9" };

export const sources: Record<ExtraKey | "guide" | "hybrid" | "matrix" | "project" | "presenter" | "zones", Source[]> = {
  guide: [{ label: "Microsoft · Perencanaan tampilan ruang rapat", href: "https://learn.microsoft.com/en-us/microsoftteams/rooms/room-planning-guidance" }, room],
  mic: [mic, reinforcement],
  camera: [ptz, documentCamera],
  sharing: [windowShare, audioShare, room],
  captions: [captions, transcript],
  project: [{ label: "ACTA · Dokumentasi ruang berpartisi Triputra", href: "/solutions/divisible-room-multipurpose-hall" }, matrix],
  studio: [{ label: "RØDE · Cara kerja mix-minus pada jalur USB dan Bluetooth", href: "https://help.rode.com/hc/en-us/articles/8977666542351-Understanding-Mix-minus-on-R%C3%98DECaster-Series" }, talk],
  campus: [documentCamera, ptz],
  theatre: [mic, reinforcement, { label: "Shure · Cara kerja pencampur mikrofon otomatis", href: "https://www.shure.com/en-US/docs/guide/IntelliMixRoom" }],
  gallery: [captions, transcript],
  hybrid: [room, windowShare],
  matrix: [matrix],
  echo: [talk],
  feedback: [reinforcement, mic],
  dante: [
    { label: "Audinate · Tampilan matriks dan pengaturan sumbu", href: "https://dev.audinate.com/GA/dante-controller/userguide/webhelp/content/network_view.htm" },
    { label: "Audinate · Menyambungkan kanal Dante", href: "https://support.getdante.com/hc/en-gb/articles/5453953941791-How-do-I-set-up-audio-routes-on-a-network" },
    { label: "Audinate · Rute tersambung tetapi suara tidak terdengar", href: "https://support.getdante.com/hc/en-gb/articles/5508266465823-Dante-Controller-My-subscription-shows-successful-but-I-m-not-hearing-any-audio" },
  ],
  presenter: [windowShare, room],
  zones: [matrix],
  soundcheck: [talk, { label: "Microsoft Teams · Pengaturan audio rapat", href: "https://support.microsoft.com/en-us/teams/meetings/manage-audio-settings-in-microsoft-teams-meetings" }],
  shots: [ptz, { label: "Sony FR7 · Pengaturan fokus saat memanggil posisi tersimpan", href: "https://helpguide.sony.net/ilc/2240/v1/en/contents/TP1000669760.html" }],
  playback: [audioShare, captions],
};
