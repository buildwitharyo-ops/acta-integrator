import { briefPath, fundamentalsPath } from "@/lib/academy/paths";
import { DownloadText } from "@/components/learn/brief/DownloadText";
import Link from "next/link";
import { salesSyllabus, participantSyllabusText } from "@/lib/learn/sales-curriculum";

import { actionClass, textLinkClass } from "./styles";

export function SalesSyllabus() {
  return (
    <div className="container max-w-6xl pb-expansive pt-5 md:pt-8">
      <header className="max-w-4xl">
        <Link href="/academy" className={textLinkClass}>← ACTA Academy</Link>
        <h1 className="display-lg mt-3 text-balance">Silabus Sales AV</h1>
        <p className="body-lg mt-4 max-w-prose text-muted-foreground">Pelajari cara menggali kebutuhan klien dan menyusun brief di modul 01. Modul berikutnya berisi rencana belajar dan tugas.</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-1">
          <Link href={fundamentalsPath} className={`${actionClass} max-sm:w-full`}>Mulai modul fundamental</Link>
          <DownloadText value={participantSyllabusText()} name="ACTA-Silabus-Sales-AV.txt" label="Unduh silabus" />
        </div>
      </header>

      <div id="silabus" className="mt-8 scroll-mt-24 md:mt-12">
        <h2 className="display-md">Urutan belajar</h2>
        <ol className="mt-5 divide-y divide-border border-y border-border">
          {salesSyllabus.map((module, index) => (
            <li key={module.id} id={module.id} className="grid scroll-mt-24 grid-cols-[1.6rem_minmax(0,1fr)] gap-2 py-4 sm:grid-cols-[3rem_minmax(0,1fr)] sm:gap-5 sm:py-5">
              <span className="pt-0.5 font-mono text-sm text-accent-text" aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
              <section aria-labelledby={`sales-${module.id}`} className="min-w-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <h3 id={`sales-${module.id}`} className="heading-md">{module.title}</h3>
                  {module.lesson && <span className="text-sm font-medium text-status-text">Bisa dipelajari</span>}
                </div>
                <p className="body-md mt-1 max-w-prose text-muted-foreground">{module.outcome}</p>
                <details className="mt-1 max-w-3xl">
                  <summary className="min-h-11 cursor-pointer py-3 text-sm font-medium text-accent-text hover:underline">Topik dan tugas</summary>
                  <ul className="ml-5 list-disc space-y-1 text-sm text-muted-foreground">
                    {module.topics.map(topic => <li key={topic}>{topic}</li>)}
                  </ul>
                  <p className="mt-3 text-sm"><strong>Tugas</strong><br />{module.assignment}</p>
                  {module.reference && <Link href={module.reference.href} className={textLinkClass}>Bacaan · {module.reference.text} →</Link>}
                  {module.lesson && <Link href={module.lesson} className={textLinkClass}>Buka modul 01 →</Link>}
                </details>
              </section>
            </li>
          ))}
        </ol>
      </div>
      <section className="mt-10 max-w-prose">
        <h2 className="heading-md">Uji bersama mentor</h2>
        <p className="body-md mt-3 text-muted-foreground">Setelah modul 01, gunakan kasus tiga layar untuk melatih percakapan kedua. Serahkan ringkasan kebutuhan dan balasan untuk klien kepada mentor.</p>
        <Link href={briefPath} className={textLinkClass}>Latihan 3D · Menanggapi permintaan tiga layar →</Link>
      </section>
    </div>
  );
}
