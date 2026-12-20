import Link from "next/link";
import { requireAdminPage } from "@/lib/admin/auth";
import { grantAcademyAccess, revokeAcademyAccess } from "@/lib/academy/members";
import { createAdminClient } from "@/lib/supabase/admin";

const statusText: Record<string, string> = {
  saved: "Akses disimpan. Bagikan tautan masuk ke pemilik email yang disetujui.",
  revoked: "Akses dicabut.",
  invalid: "Periksa email, peran dan durasi undangan.",
  error: "Perubahan akses gagal disimpan.",
};
const roleLabels = { learner: "Peserta", mentor: "Mentor", candidate: "Kandidat" };
const inputClass = "min-h-11 rounded-md border border-border bg-background px-3 text-sm";
const dateFormat = new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Jakarta" });

export default async function AcademyAdminPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requireAdminPage("admin");
  const { status } = await searchParams;
  const { data: members, error } = await createAdminClient().from("academy_members").select("*").order("email");

  return (
    <section className="max-w-4xl space-y-6">
      <div>
        <h1 className="heading-lg">Akses ACTA Academy</h1>
        <p className="mt-2 text-sm text-muted-foreground">Setujui email untuk mengundang peserta, mentor, atau kandidat. Setelah disetujui, pemilik email dapat meminta tautan masuk.</p>
        <Link href="/academy/login" className="mt-2 inline-flex min-h-11 items-center text-sm underline">Buka halaman masuk Academy ↗</Link>
      </div>
      {status && statusText[status] && <p role="status" className="rounded border border-border bg-muted p-3 text-sm">{statusText[status]}</p>}
      {error ? <p role="alert">Daftar akses gagal dimuat. Periksa konfigurasi database Academy.</p> : (
        <>
          <form action={grantAcademyAccess} className="grid items-end gap-3 rounded-md border border-border p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_auto]">
            <label className="grid gap-1 text-sm font-medium">Email<input type="email" name="email" className={inputClass} required maxLength={254} /></label>
            <label className="grid gap-1 text-sm font-medium">Peran<select name="role" className={inputClass}>
              <option value="learner">Peserta</option><option value="mentor">Mentor</option><option value="candidate">Kandidat</option>
            </select></label>
            <label className="grid gap-1 text-sm font-medium">Durasi kandidat<select name="days" defaultValue="3" className={inputClass}>
              <option value="1">1 hari</option><option value="3">3 hari</option><option value="7">7 hari</option>
            </select></label>
            <button type="submit" className="min-h-11 rounded-md bg-primary px-4 text-sm font-semibold text-primary-foreground">Simpan akses</button>
          </form>
          <h2 className="heading-md">Daftar akses</h2>
          {members.length === 0 && <p className="text-sm text-muted-foreground">Belum ada undangan.</p>}
          <ul className="divide-y divide-border">
            {members.map(member => {
              const expired = Boolean(member.expires_at && Date.parse(member.expires_at) <= Date.now());
              return (
                <li key={member.email} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <div className="min-w-0">
                    <p className="break-all font-medium">{member.email}</p>
                    <p className="text-sm text-muted-foreground">{roleLabels[member.role]} · {member.is_active ? (expired ? "Kedaluwarsa" : "Aktif") : "Dicabut"}{member.expires_at && ` · ${dateFormat.format(new Date(member.expires_at))} WIB`}</p>
                  </div>
                  {member.is_active && !expired && <form action={revokeAcademyAccess}>
                    <input type="hidden" name="email" value={member.email} />
                    <button type="submit" className="min-h-11 rounded border border-border px-3 text-sm">Cabut akses</button>
                  </form>}
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
