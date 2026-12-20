import Link from "next/link";
import { redirect } from "next/navigation";
import { actionClass, textLinkClass } from "@/components/learn/sales/styles";
import { requireAcademy } from "@/lib/academy/auth";
import { academyPath, candidatePath, mentorPath, salesPath } from "@/lib/academy/paths";

export default async function AcademyPage() {
  const member = await requireAcademy(academyPath);
  if (member.role === "candidate") redirect(candidatePath);

  return (
    <section className="container max-w-6xl pb-expansive pt-5">
      <h1 className="display-lg">Pelatihan Sales AV</h1>
      <p className="body-lg mt-4 max-w-prose text-muted-foreground">Mulai dari percakapan dengan klien. Pelajari cara kerja sistem AV dan ubah kebutuhan ruang menjadi brief yang bisa diuji bersama tim teknis.</p>
      <div className="mt-6 flex flex-wrap items-center gap-5">
        <Link href={salesPath} className={actionClass}>Buka silabus Sales AV</Link>
        {member.role === "mentor" && <Link href={mentorPath} className={textLinkClass}>Panduan mentor</Link>}
      </div>
    </section>
  );
}
