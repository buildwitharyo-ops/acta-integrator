import type { Metadata } from "next";
import Link from "next/link";
import { HybridLab } from "@/components/learn/studio/HybridLab";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Lab video rapat hybrid | ACTA Learn",
    description: "Telusuri dua jalur presentasi dan pulihkan tampilan peserta online dalam simulasi ruang rapat.",
    path: "/learn/lab/video-hybrid",
  }),
  robots: { index: false, follow: true },
};

export default function VideoLabPage() {
  return (
    <article className="container pb-section">
      <Link className="inline-flex min-h-11 items-center text-sm font-medium text-accent-text hover:underline" href="/learn#academy">← ACTA Learn / Academy</Link>
      <HybridLab />
      <p className="body-sm mt-5 max-w-prose text-muted-foreground">
        Model latihan dengan dua laptop dan dua jalur video terpisah. Garis menunjukkan aliran sinyal.
        Layar kedua selalu menampilkan peserta. Saat berbagi berhenti, tampilan online kembali ke kamera ruang.
      </p>
      <Link className="mt-2 inline-flex min-h-11 items-center font-medium text-accent-text underline underline-offset-4" href="/learn/materi/video-rapat-hybrid">Baca kelas lengkap →</Link>
    </article>
  );
}
