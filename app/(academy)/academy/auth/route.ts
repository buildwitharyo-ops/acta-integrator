import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { academyLoginPath, academyReturnPath } from "@/lib/academy/paths";

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  const store = await cookies();
  const next = academyReturnPath(store.get("academy-return")?.value);
  if (code && process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const { error } = await (await createClient()).auth.exchangeCodeForSession(code);
    if (!error) {
      store.set("academy-return", "", { path: "/academy", maxAge: 0 });
      redirect(next);
    }
  }
  redirect(academyLoginPath(next, "expired"));
}
