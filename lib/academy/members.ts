"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/admin/auth";
import { createAdminClient } from "@/lib/supabase/admin";

const adminPath = "/admin/academy";
const emailInput = z.string().trim().toLowerCase().max(254).pipe(z.email());
const grantInput = z.object({
  email: emailInput,
  role: z.enum(["learner", "mentor", "candidate"]),
  days: z.enum(["1", "3", "7"]),
});

export async function grantAcademyAccess(form: FormData) {
  if (!(await requireAdmin("admin")).ctx) redirect("/admin");
  const input = grantInput.safeParse({ email: form.get("email"), role: form.get("role"), days: form.get("days") });
  if (!input.success) redirect(`${adminPath}?status=invalid`);

  const { email, role, days } = input.data;
  const expiresAt = role === "candidate" ? new Date(Date.now() + Number(days) * 86_400_000).toISOString() : null;
  const { error } = await createAdminClient().from("academy_members").upsert({
    email,
    role,
    expires_at: expiresAt,
    is_active: true,
  }, { onConflict: "email" });

  redirect(`${adminPath}?status=${error ? "error" : "saved"}`);
}

export async function revokeAcademyAccess(form: FormData) {
  if (!(await requireAdmin("admin")).ctx) redirect("/admin");
  const email = emailInput.safeParse(form.get("email"));
  if (!email.success) redirect(`${adminPath}?status=invalid`);

  const { error } = await createAdminClient()
    .from("academy_members")
    .update({ is_active: false })
    .eq("email", email.data);

  redirect(`${adminPath}?status=${error ? "error" : "revoked"}`);
}
