import { signOutAcademy } from "@/lib/academy/session";

export default function AcademyMemberLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="container flex max-w-6xl justify-end">
        <form action={signOutAcademy}><button type="submit" className="min-h-11 text-sm underline underline-offset-4">Keluar</button></form>
      </div>
      {children}
    </>
  );
}
