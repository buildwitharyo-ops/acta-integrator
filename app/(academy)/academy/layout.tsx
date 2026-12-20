import type { Metadata } from "next";
import Link from "next/link";
import { ActaLogo } from "@/components/shared/ActaLogo";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: { default: "ACTA Academy", template: "%s | ACTA Academy" },
  robots: { index: false, follow: false },
};

export default function AcademyLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="border-b border-border">
        <nav aria-label="ACTA Academy" className="container flex min-h-16 max-w-6xl flex-wrap items-center justify-between gap-x-5 py-2">
          <Link href="/academy" aria-label="Beranda ACTA Academy" className="inline-flex min-h-11 items-center gap-3">
            <ActaLogo className="h-7" />
            <span className="border-l border-border pl-3 text-sm font-semibold">Academy</span>
          </Link>
          <Link href="/learn" className="inline-flex min-h-11 items-center text-sm text-accent-text underline underline-offset-4">ACTA Learn ↗</Link>
        </nav>
      </header>
      <main>{children}</main>
    </>
  );
}
