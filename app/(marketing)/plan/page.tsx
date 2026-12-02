import Link from "next/link";
import { PlanClient } from "@/components/plan/PlanClient";
import { JsonLd } from "@/components/shared/JsonLd";
import { breadcrumbNode } from "@/lib/jsonld";
import { buildMetadata } from "@/lib/seo";
import "./plan.css";

export const metadata = buildMetadata({
  title: "Plan Your AV Space | ACTA",
  description: "Atur ruang rapat, tempat duduk dan perangkat AV. Tinjau perkiraan teknis dan siapkan ringkasan untuk tim desain ACTA.",
  path: "/plan",
});

export default function PlanPage() {
  return (
    <div className="ap-page">
      <JsonLd data={breadcrumbNode([{ name: "Home", path: "/" }, { name: "Plan", path: "/plan" }])} />
      <header className="ap-intro">
        <div><p className="mono-label text-accent-text">ACTA / Room planner</p><h1>Plan Your AV Space</h1></div>
        <p>Atur ruang rapat dan perangkat AV, lalu tinjau perkiraan teknisnya bersama tim desain ACTA.</p>
      </header>
      <PlanClient />
      <noscript><p className="ap-notice">Aktifkan JavaScript untuk mengedit ruang. Anda juga bisa mendiskusikan ukuran ruang dan kebutuhan AV melalui <Link href="/contact">halaman kontak ACTA</Link>.</p></noscript>
    </div>
  );
}
