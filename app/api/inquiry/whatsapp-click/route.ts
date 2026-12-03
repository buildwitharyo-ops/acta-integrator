import { createHmac } from "node:crypto";
import { z } from "zod";
import { clickContexts, publicPath, readAcquisition } from "@/lib/inquiry-attribution";
import { SITE_URL } from "@/lib/site-url";
import { createAdminClient } from "@/lib/supabase/admin";

const clickSchema = z.object({
  id: z.uuid(),
  context: z.enum(clickContexts),
  page_path: z.string().max(200).refine((p) => p === publicPath(p)),
  acquisition: z.unknown(),
}).strict();

export async function POST(request: Request): Promise<Response> {
  // Next can construct request.url with its internal localhost hostname. The Host
  // header identifies the browser-facing site. Use the configured production
  // scheme for TLS termination and never accept a client-supplied forwarded host.
  const internal = new URL(request.url);
  const host = request.headers.get("host")?.toLowerCase() ?? internal.host;
  const configured = new URL(SITE_URL);
  const protocol = host === configured.host ? configured.protocol : process.env.VERCEL === "1" ? "https:" : internal.protocol;
  if (request.headers.get("origin") !== protocol + "//" + host) return new Response(null, { status: 403 });
  if (request.headers.get("content-type")?.split(";")[0] !== "application/json") return new Response(null, { status: 415 });
  const reader = request.body?.getReader();
  if (!reader) return new Response(null, { status: 400 });
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > 1536) {
        await reader.cancel();
        return new Response(null, { status: 413 });
      }
      body += decoder.decode(value, { stream: true });
    }
    body += decoder.decode();
  } finally { reader.releaseLock(); }

  let input: unknown;
  try { input = JSON.parse(body); } catch { return new Response(null, { status: 400 }); }
  const event = clickSchema.safeParse(input);
  const acquisition = event.success && readAcquisition(event.data.acquisition);
  if (!event.success || !acquisition) return new Response(null, { status: 400 });

  const ip = (request.headers.get("x-vercel-forwarded-for") || request.headers.get("x-forwarded-for") || "unknown").split(",")[0]?.trim() || "unknown";
  const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!secret) return new Response(null, { status: 503 });
  const bucket = createHmac("sha256", secret).update(new Date().toISOString().slice(0, 10) + "|" + ip).digest("hex");
  const { error, data } = await createAdminClient().rpc("record_inquiry_whatsapp_click", {
    p_id: event.data.id, p_bucket: "wa:" + bucket, p_context: event.data.context, p_page_path: event.data.page_path,
    p_channel: acquisition.channel, p_source: acquisition.source, p_landing_path: acquisition.landing_path,
  });
  if (error) return new Response(null, { status: 503 });
  return new Response(null, { status: data ? 204 : 429, headers: { "Cache-Control": "no-store" } });
}
