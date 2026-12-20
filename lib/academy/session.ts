"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { absoluteUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/server";
import { activeAcademyMember } from "./auth";
import { academyLoginPath, academyReturnPath } from "./paths";

const emailInput = z.string().trim().toLowerCase().max(254).pipe(z.email());

export async function requestAcademyLogin(form: FormData) {
  const email = emailInput.safeParse(form.get("email"));
  const next = academyReturnPath(form.get("next"));
  if (email.success && await activeAcademyMember(email.data)) {
    const callback = new URL(absoluteUrl("/academy/auth"));
    const { error } = await (await createClient()).auth.signInWithOtp({
      email: email.data,
      options: { emailRedirectTo: callback.href },
    });
    if (!error) {
      (await cookies()).set("academy-return", next, {
        httpOnly: true, sameSite: "lax", secure: callback.protocol === "https:", path: "/academy", maxAge: 3600,
      });
    }
  }
  redirect(academyLoginPath(next, "sent"));
}

export async function signOutAcademy() {
  await (await createClient()).auth.signOut({ scope: "local" });
  redirect("/academy/login");
}
