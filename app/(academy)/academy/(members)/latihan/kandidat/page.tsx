import type { Metadata } from "next";
import { CandidateResponse } from "@/components/learn/brief/CandidateResponse";
import { requireAcademy } from "@/lib/academy/auth";
import { candidatePath } from "@/lib/academy/paths";

export const metadata: Metadata = { title: "Latihan kandidat" };

export default async function CandidatePage() {
  await requireAcademy(candidatePath, ["candidate"]);

  return (
    <article className="container max-w-4xl pb-expansive pt-5">
      <h1 className="display-lg">Latihan kandidat Sales AV</h1>
      <p className="body-md mt-4 text-muted-foreground">Kasus fiktif. Penilai dari ACTA akan membaca jawaban yang Anda bagikan secara langsung.</p>
      <blockquote className="body-lg mt-5 border-l-2 border-primary pl-4">“Tolong buatkan penawaran dua proyektor untuk ruang pelatihan. Kami ingin siap bulan depan.”</blockquote>
      <p className="body-md mt-5 max-w-prose">Tulis balasan pertama untuk klien. Jelaskan apa yang ingin Anda ketahui, hal yang perlu dicek sebelum menentukan perangkat, dan langkah berikutnya yang bisa disepakati bersama.</p>
      <CandidateResponse />
    </article>
  );
}
