import { MeetingExample } from "@/components/learn/sales/MeetingExample";
import { briefPath, fundamentalsPath, salesPath } from "@/lib/academy/paths";
import { requireAcademy, trainingRoles } from "@/lib/academy/auth";
import type { Metadata } from "next";
import Link from "next/link";
import { FundamentalsBrief, FundamentalsQuiz } from "@/components/learn/sales/FundamentalsPractice";
import { textLinkClass } from "@/components/learn/sales/styles";
import { fundamentals } from "@/lib/learn/sales-curriculum";
import { briefFields, checkQuestions, discoveryQuestions, exampleBrief, practiceCase, signalPaths } from "@/lib/learn/sales-fundamentals";
export const metadata: Metadata = { title: "Modul 01" };

const chapters = [
  ["kasus", "Permintaan klien"],
  ["discovery", "Gali kebutuhan"],
  ["jalur", "Peta sistem AV"],
  ["evaluasi", "Kuis"],
  ["brief", "Brief untuk tim teknis"],
] as const;
const sectionClass = "scroll-mt-24 border-t border-border pt-6 sm:pt-8";

export default async function FundamentalsPage() {
  const member = await requireAcademy(fundamentalsPath, trainingRoles);
  return (
    <div className="container max-w-7xl pb-expansive pt-3 md:pt-6">
      <Link href={salesPath} className={textLinkClass}>← Silabus Sales AV</Link>
      <header id="kasus" className="mt-3 grid scroll-mt-24 items-center gap-5 sm:mt-6 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12">
        <div>
          <p className="mono-label text-accent-text">Modul 01 · Kasus latihan</p>
          <h1 className="display-lg mt-3 text-balance">{fundamentals.title}</h1>
          <blockquote className="body-lg mt-5 max-w-prose border-l-2 border-primary pl-4 max-sm:text-base">“{practiceCase.quote}”</blockquote>
          <p className="body-sm mt-3 text-muted-foreground">{practiceCase.title}</p>
        </div>
        <MeetingExample />
      </header>

      <div className="mt-7 grid gap-6 lg:mt-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-12">
        <nav aria-label="Daftar bagian modul" className="h-fit border-y border-border py-2 lg:sticky lg:top-24">
          <ol className="grid min-[500px]:grid-cols-2 lg:grid-cols-1">
            {chapters.map(([id, name], index) => <li key={id}><a href={`#${id}`} className="flex min-h-11 items-center gap-3 py-2 text-sm font-medium hover:text-accent-text"><span aria-hidden="true" className="font-mono text-accent-text">0{index + 1}</span>{name}</a></li>)}
          </ol>
        </nav>

        <div className="grid min-w-0 max-w-3xl gap-10">
          <section id="discovery" className={sectionClass}>
            <h2 className="display-md">Gali kebutuhan sebelum memilih perangkat</h2>
            <p className="body-md mt-4">Di simulasi tadi, menyalakan fitur berbagi mengubah tampilan peserta online. Kita belum tahu apakah itu penyebab keluhan klien. Sebelum menawarkan video bar, cari tahu kapan masalah muncul dan siapa yang terdampak. Percakapan ini disebut discovery.</p>
            <dl className="mt-4 divide-y divide-border border-y border-border">
              {discoveryQuestions.map(question => <div key={question.prompt} className="py-3"><dt className="font-semibold">{question.prompt}</dt><dd className="body-md mt-1 text-muted-foreground">{question.why}</dd></div>)}
            </dl>
            <h3 className="heading-lg mt-6">Contoh balasan pertama</h3>
            <blockquote className="body-md mt-3 border-l-2 border-primary pl-4">“Boleh kami lihat cara tamu menampilkan slide saat rapat? Waktu itu, apa yang dilihat rekan yang ikut online setelah presenter berganti? Kami ingin mengecek alurnya bersama tim IT sebelum mengusulkan perangkat.”</blockquote>
            <p className="body-md mt-3">Pertanyaan ini membantu membedakan dua keluhan. Jika peserta masih melihat kamera, cek apakah konten sudah dibagikan. Jika mereka melihat slide pembicara sebelumnya, cek laptop mana yang sedang dibagikan.</p>
            <h3 className="heading-lg mt-6">Hasil percakapan</h3>
            <ul className="body-md ml-5 mt-3 list-disc space-y-2">{practiceCase.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>
          </section>

          <section id="jalur" className={sectionClass}>
            <h2 className="display-md">Cara kerja sistem AV</h2>
            <p className="body-md mt-4">AV berarti audiovisual. Ikuti suara dan gambar dari sumber sampai ke penerima. Lalu cari tahu siapa yang memberi perintah untuk mengubah jalurnya. Satu perangkat bisa menjalankan beberapa fungsi.</p>
            <div className="mt-6 divide-y divide-border border-y border-border">
              {signalPaths.map(path => (
                <section key={path.name} className="py-5">
                  <h3 className="heading-md">{path.name}</h3>
                  <ol className="mt-3 grid gap-3 md:grid-cols-3">
                    {path.steps.map((step, index) => (
                      <li key={step} className="body-sm border-l-2 border-primary pl-3">
                        <strong className="block text-accent-text">{["Sumber", "Proses", "Tujuan"][index]}</strong>{step}
                      </li>
                    ))}
                  </ol>
                  <p className="body-sm mt-4 text-muted-foreground"><strong className="text-foreground">Uji saat demo. </strong>{path.verification}</p>
                </section>
              ))}
            </div>
            <h3 className="heading-lg mt-7">Perlukah mengganti video bar?</h3>
            <p className="body-md mt-3">Video bar bisa menyatukan kamera, mikrofon dan speaker. Kamera menangkap orang di ruang rapat. Slide berasal dari laptop. Gambar kamera yang lebih tajam tetap tidak memberi tahu kita apakah aplikasi rapat sudah menerima slide.</p>
            <p className="body-md mt-3">Minta tim IT menunjukkan tampilan masukan perangkat konferensi, status berbagi dan layar peserta online. Bila slide belum masuk, telusuri sambungan dari laptop. Bila slide sudah masuk, periksa cara materi dibagikan.</p>
            <p className="body-md mt-3">Jika suara atau gambar orang juga bermasalah, bandingkan perangkat terpadu dengan kamera dan mikrofon yang bisa ditempatkan terpisah. Catat posisi pembicara, platform rapat dan akses laptop tamu. Periksa dokumentasi model bersama tim teknis sebelum memberi rekomendasi.</p>
            <Link href="/learn/lab/video-hybrid" className={textLinkClass}>Telusuri jalur video di lab 3D →</Link>
          </section>

          <section id="evaluasi" className={sectionClass}>
            <h2 className="display-md">Cek pemahaman</h2>
            <p className="body-md mt-4">Jawab tiga pertanyaan tentang permintaan video bar. Targetnya tiga jawaban tepat. Anda bisa memperbaiki jawaban setelah melihat pembahasan.</p>
            <noscript><p className="my-4 rounded-md bg-muted p-3 text-sm">Materi dan contoh brief bisa dibaca di halaman ini. Aktifkan JavaScript untuk menilai kuis dan mengunduh jawaban.</p></noscript>
            <FundamentalsQuiz checkQuestions={checkQuestions} />
          </section>

          <section id="brief" className={sectionClass}>
            <h2 className="display-md">Tulis brief untuk tim teknis</h2>
            <p className="body-md mt-4">Rangkum percakapan agar tim teknis tahu apa yang harus diperiksa dan bagaimana klien akan menilai hasilnya. Mentor akan meninjau isi brief ini.</p>
            <details className="mt-3 border-y border-border">
              <summary className="min-h-11 cursor-pointer py-3 text-sm font-semibold">Baca ulang kasus rapat 12 orang</summary>
              <blockquote className="body-md">“{practiceCase.quote}”</blockquote>
              <ul className="body-sm my-3 ml-5 list-disc space-y-2">{practiceCase.facts.map(fact => <li key={fact}>{fact}</li>)}</ul>
            </details>
            <FundamentalsBrief briefFields={briefFields} exampleBrief={exampleBrief} draftKey={`acta-academy:hybrid-brief:v1:${member.userId}`} />
            <h3 className="heading-md mt-8">Terapkan pada kasus lain</h3>
            <p className="body-md mt-3">Pengadaan meminta harga tiga layar. Cari tahu apa yang sudah ada, atur jalur video saat pelatihan dan siapkan balasan untuk klien.</p>
            <Link href={briefPath} className={textLinkClass}>Latihan 3D · Tiga ruang berpartisi →</Link>
          </section>

          <footer className="border-t border-border pt-5">
            <h2 className="heading-md">Rujukan</h2>
            <ul className="mt-2 grid">
              <li><a className={textLinkClass} href="https://www.avixa.org/explore/articles/needs-assessment">AVIXA · Panduan analisis kebutuhan AV</a></li>
              <li><a className={textLinkClass} href="https://cdn.avixa.org/production/docs/default-source/default-document-library/avsetupguide.pdf?sfvrsn=d50ddaf5_2#page=12">AVIXA · Dasar aliran sinyal</a></li>
              <li><a className={textLinkClass} href="https://www.logitech.com/content/dam/logitech/en/video-collaboration/pdf/product-review-recon-research-rally-bar.pdf#page=3">Logitech · Contoh fungsi video bar (PDF)</a></li>
              <li><a className={textLinkClass} href="https://support.microsoft.com/en-gb/teams/meetings/present-content-in-microsoft-teams-meetings">Microsoft Teams · Berbagi konten saat rapat</a></li>
              <li><Link className={textLinkClass} href="/solutions/smart-meeting-room">ACTA · Solusi Smart Meeting Room</Link></li>
            </ul>
            <Link href={salesPath} className={textLinkClass}>← Kembali ke silabus</Link>
          </footer>
        </div>
      </div>
    </div>
  );
}
