import Link from "next/link";
import { actionClass } from "@/components/learn/sales/styles";
import { academyReturnPath } from "@/lib/academy/paths";
import { readAcademyAccess } from "@/lib/academy/auth";
import { requestAcademyLogin, signOutAcademy } from "@/lib/academy/session";

export default async function AcademyLogin({ searchParams }: { searchParams: Promise<{ next?: string; status?: string }> }) {
  const { next, status } = await searchParams;
  const path = academyReturnPath(next);
  const { signedIn, member } = await readAcademyAccess();

  return (
    <section className="container grid max-w-6xl gap-8 py-12 sm:py-20 lg:grid-cols-[1fr_27rem] lg:items-start lg:gap-16">
      <div>
        <h1 className="display-lg max-w-[14ch] text-balance">Masuk ke ACTA Academy</h1>
        <p className="body-lg mt-4 max-w-prose text-muted-foreground">Pelatihan internal ACTA untuk memahami kebutuhan klien dan menyiapkan rekomendasi sistem AV.</p>
      </div>
      <div className="rounded-md border border-border bg-muted/30 p-5 sm:p-7">
        {member ? (
          <Link href={path} className={actionClass}>Lanjut ke Academy</Link>
        ) : (
          <>
            <h2 className="heading-md">Akses lewat undangan</h2>
            <p className="body-sm mt-2 text-muted-foreground">Gunakan email yang disetujui oleh tim ACTA.</p>
            {status === "sent" && <p role="status" className="mt-4 rounded border border-border bg-background p-3 text-sm">Jika email sudah terdaftar untuk Academy, tautan masuk akan dikirim. Buka tautan di browser yang sama.</p>}
            {status === "expired" && <p role="alert" className="mt-4 text-sm">Tautan masuk tidak dapat digunakan. Minta tautan baru dari browser ini.</p>}
            {signedIn && <p role="status" className="mt-4 text-sm">Akun yang sedang masuk belum memiliki akses aktif ke Academy.</p>}
            <form action={requestAcademyLogin} className="mt-5 grid gap-3">
              <input type="hidden" name="next" value={path} />
              <label className="grid gap-1 text-sm font-semibold">
                Email
                <input name="email" type="email" autoComplete="email" maxLength={254} required className="min-h-11 rounded-sm border border-border bg-background px-3 font-normal" />
              </label>
              <button className={actionClass} type="submit">Kirim tautan masuk</button>
            </form>
            {signedIn && <form action={signOutAcademy} className="mt-4"><button className="min-h-11 text-sm underline" type="submit">Keluar dari akun ini</button></form>}
          </>
        )}
      </div>
    </section>
  );
}
