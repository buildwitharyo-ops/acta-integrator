import { beforeEach, expect, it, vi } from "vitest";
import { POST } from "@/app/api/inquiry/whatsapp-click/route";

const { rpc } = vi.hoisted(() => ({ rpc: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: () => ({ rpc }) }));

const origin = "https://acta.example";
const event = {
  id: "96adf97f-ee35-4efe-b414-3bd0386ef69b", context: "plan", page_path: "/plan",
  acquisition: { channel: "ai_referral", source: "chatgpt", landing_path: "/solutions/smart-meeting-room" },
};
function request(value: unknown, from = origin) {
  return new Request(origin + "/api/inquiry/whatsapp-click", {
    method: "POST", headers: { origin: from, "content-type": "application/json", "x-forwarded-for": "192.0.2.1" }, body: JSON.stringify(value),
  });
}
beforeEach(() => {
  vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "isolated-unit-test");
  rpc.mockReset();
});
it("sends only the accepted fields, repeatable action ID and a keyed opaque throttle bucket", async () => {
  rpc.mockResolvedValue({ data: true, error: null });
  expect((await POST(request(event))).status).toBe(204);
  expect(rpc).toHaveBeenCalledWith("record_inquiry_whatsapp_click", {
    p_id: event.id, p_bucket: expect.stringMatching(/^wa:[a-f0-9]{64}$/), p_context: "plan", p_page_path: "/plan",
    p_channel: "ai_referral", p_source: "chatgpt", p_landing_path: "/solutions/smart-meeting-room",
  });
});
it("rejects foreign origins, oversized bodies, raw paths and unexpected free-text fields", async () => {
  expect((await POST(request(event, "https://other.example"))).status).toBe(403);
  expect((await POST(request({ ...event, name: "x".repeat(1600) }))).status).toBe(413);
  expect((await POST(request({ ...event, page_path: "/plan?brief=private" }))).status).toBe(400);
  expect((await POST(request({ ...event, message: "private" }))).status).toBe(400);
  expect(rpc).not.toHaveBeenCalled();
});
it("exposes throttling and persistence errors without creating a lead", async () => {
  rpc.mockResolvedValueOnce({ data: false, error: null }).mockResolvedValueOnce({ data: null, error: {} });
  expect((await POST(request(event))).status).toBe(429);
  expect((await POST(request(event))).status).toBe(503);
});


it("uses the actual browser-facing Host when Next supplies an internal localhost URL", async () => {
  rpc.mockResolvedValue({ data: true, error: null });
  const requestForHost = (origin: string) => new Request("http://localhost:3413/api/inquiry/whatsapp-click", {
    method: "POST", headers: { host: "127.0.0.1:3413", origin, "content-type": "application/json" }, body: JSON.stringify(event),
  });
  expect((await POST(requestForHost("http://127.0.0.1:3413"))).status).toBe(204);
  expect((await POST(requestForHost("http://localhost:3413"))).status).toBe(403);
  expect((await POST(requestForHost("https://other.example"))).status).toBe(403);
  expect(rpc).toHaveBeenCalledTimes(1);
});
