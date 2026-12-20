import { readAcademyAccess } from "@/lib/academy/auth";
import { syllabusText } from "@/lib/learn/sales-mentor";

export async function GET() {
  const { signedIn, member } = await readAcademyAccess();
  const headers = { "Cache-Control": "private, no-store" };
  if (member?.role !== "mentor") {
    return new Response(null, { status: signedIn ? 403 : 401, headers });
  }

  return new Response(syllabusText(), {
    headers: { ...headers,
      "Content-Type": "text/plain; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ACTA-Panduan-Mentor.txt"',
      "X-Content-Type-Options": "nosniff",
    },
  });
}
