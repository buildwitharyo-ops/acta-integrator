import type { Metadata } from "next";
import { BriefLab } from "@/components/learn/brief/BriefLab";
import css from "@/components/learn/brief/brief.module.css";
import { requireAcademy, trainingRoles } from "@/lib/academy/auth";
import { briefPath } from "@/lib/academy/paths";
import { briefExport, decisions, interview, scenarios, videoFeedback } from "@/lib/learn/brief-av";

export const metadata: Metadata = { title: "Latihan brief AV" };

export default async function BriefPage() {
  await requireAcademy(briefPath, trainingRoles);

  return (
    <BriefLab
      decisions={decisions}
      interview={interview}
      scenarios={scenarios}
      feedback={videoFeedback}
      exportCopy={briefExport}
      introduction={
            <div>
              <h1>“Bisa kirim harga tiga layar?”</h1>
              <p className={css.lead}>Anda menerima pesan dari bagian pengadaan. Cari tahu apa yang perlu berubah di ruang rapat sebelum menentukan barang yang perlu dibeli.</p>
              <p>Susun ringkasan kebutuhan atau brief untuk tim teknis. Catat cara ruang dipakai, apa yang harus tetap privat, dan apa yang perlu dicek di lokasi.</p>
            </div>
      }
      system={
            <div>
              <p className={css.lead}>Klien sudah punya tiga layar. Tantangannya ada pada pemilihan sumber ketika jadwal berubah.</p>
              <p><strong>Sumber dan tujuan.</strong> Laptop mengirim gambar. Layar menerima gambar. Matriks video memungkinkan operator memilih laptop mana yang tampil di tiap layar, termasuk mengirim satu laptop ke beberapa layar.</p>
              <p><strong>Kontrol.</strong> Satu pilihan pada panel bisa memanggil pengaturan yang sudah disiapkan, atau preset. Tanyakan siapa yang akan memilihnya dan apa yang harus terjadi bila pilihan salah.</p>
              <p><strong>Audio.</strong> Tim teknis perlu memeriksa sambungan mikrofon dan speaker tiap zona. Suara yang merambat melalui partisi perlu diuji di lokasi. Gambar yang benar belum membuktikan privasi suara.</p>
            </div>
      }
      routing={
          <div>
            <h1>Dua agenda sekaligus</h1>
            <p className={css.lead}>Atur layar 1 dan 2 untuk pelatihan dari laptop A. Dokumen HR dari laptop C hanya boleh tampil di ruang 3.</p>
          </div>
      }
      exampleReply={
          <details><summary>Bandingkan dengan contoh balasan</summary>
            <blockquote>“Kami tangkap kebutuhan utamanya saat pelatihan Jumat. Layar 1 dan 2 perlu menampilkan materi yang sama, sementara wawancara HR tetap privat. Boleh kami minta denah dan foto sambungan layar yang ada? Kami ingin mengecek bersama IT apakah layar lama masih bisa dipakai sebelum menyusun opsi biaya dan jadwal.”</blockquote>
            <p>Periksa apakah balasan Anda menjelaskan kegunaan bagi klien, menjaga privasi, dan menawarkan satu tindakan konkret tanpa menjanjikan hasil survei.</p>
          </details>
      }
    />
  );
}
