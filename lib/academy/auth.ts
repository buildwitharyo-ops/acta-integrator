import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { academyLoginPath } from "./paths";

export const trainingRoles = ["learner", "mentor"] as const;
export type AcademyRole = (typeof trainingRoles)[number] | "candidate";

function authConfigured() {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
}

export async function activeAcademyMember(email: string) {
  if (!authConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return null;

  const { data, error } = await createAdminClient()
    .from("academy_members")
    .select("email, role, expires_at, is_active")
    .eq("email", email.trim().toLowerCase())
    .maybeSingle();

  if (error || !data?.is_active) return null;
  if (data.role === "candidate" && !(data.expires_at && Date.parse(data.expires_at) > Date.now())) return null;
  return data;
}

export const readAcademyAccess = cache(async () => {
  if (!authConfigured()) return { signedIn: false, member: null, userId: null };

  const { data: { user } } = await (await createClient()).auth.getUser();
  const member = user?.email && user.email_confirmed_at ? await activeAcademyMember(user.email) : null;
  return { signedIn: Boolean(user), member, userId: user?.id ?? null };
});

export async function requireAcademy(path: string, roles?: readonly AcademyRole[]) {
  const { signedIn, member, userId } = await readAcademyAccess();
  if (!member || !userId) redirect(academyLoginPath(path, signedIn ? "denied" : undefined));
  if (roles && !roles.includes(member.role)) redirect("/academy");
  return { ...member, userId };
}
