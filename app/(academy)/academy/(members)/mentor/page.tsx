import type { Metadata } from "next";
import Link from "next/link";
import { textLinkClass, actionClass } from "@/components/learn/sales/styles";
import { requireAcademy } from "@/lib/academy/auth";
import { mentorPath, salesPath } from "@/lib/academy/paths";
import { mentorNotes, mentorFinal, mentorIntro, mentorPractice } from "@/lib/learn/sales-mentor";
import { salesSyllabus } from "@/lib/learn/sales-curriculum";

export const metadata: Metadata = { title: "Panduan mentor" };

export default async function MentorPage() {
  await requireAcademy(mentorPath, ["mentor"]);

  return (
    <article className="container max-w-5xl pb-expansive pt-5">
      <Link href={salesPath} className={textLinkClass}>← Silabus Sales AV</Link>
      <h1 className="display-lg mt-3">Panduan mentor</h1>
      <p className="body-md mt-4 max-w-prose text-muted-foreground">{mentorIntro}</p>
      <a href={`${mentorPath}/unduh`} className={`${actionClass} mt-5`}>Unduh panduan mentor</a>
      <section className="mt-8 max-w-prose border-t border-border pt-6">
        <h2 className="heading-lg">{mentorPractice.title}</h2>
        <p className="body-md mt-3">{mentorPractice.prompt}</p>
        <p className="body-md mt-3">{mentorPractice.context}</p>
        <ul className="body-md my-4 ml-5 list-disc space-y-2">
          {mentorPractice.evidence.map(item => <li key={item}>{item}</li>)}
        </ul>
        <p className="body-md">{mentorPractice.review}</p>
      </section>
      <section className="mt-8 max-w-prose border-t border-border pt-6">
        <h2 className="heading-lg">Evaluasi per modul</h2>
        {salesSyllabus.map(module => {
          const note = mentorNotes[module.id];
          if (!note) return null;
          return (
            <details key={module.id} className="mt-2 border-b border-border pb-2">
              <summary className="min-h-11 cursor-pointer py-3 font-semibold">{module.title}</summary>
              <p className="body-md">{note.example}</p>
              <p className="body-md mt-2">{note.ask}</p>
              <p className="body-md mt-2">{note.evidence}</p>
            </details>
          );
        })}
        <h2 className="heading-lg mt-8">Evaluasi akhir seluruh jalur</h2>
        <p className="body-md mt-3">{mentorFinal}</p>
      </section>
    </article>
  );
}
