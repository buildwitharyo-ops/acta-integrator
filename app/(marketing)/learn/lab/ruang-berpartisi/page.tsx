import type { Metadata } from "next";
import Link from "next/link";
import { MatrixLab } from "@/components/learn/studio/MatrixLab";
import { buildMetadata } from "@/lib/seo";

export const metadata: Metadata = {
  ...buildMetadata({
    title: "Lab ruang berpartisi | ACTA Learn",
    description: "Latihan membuka partisi dan mengganti sumber video tanpa mengganggu rapat ruang ketiga.",
    path: "/learn/lab/ruang-berpartisi",
  }),
  robots: { index: false, follow: true },
};

export default function MatrixLabPage() {
  return (
    <article className="container pb-section">
      <Link className="inline-flex min-h-11 items-center font-medium text-accent-text hover:underline" href="/learn/materi/routing-video-ruang-berpartisi#bab-3">← Kembali ke kelas</Link>
      <MatrixLab />
    </article>
  );
}
