import { afterEach, expect, it, vi } from "vitest";
import { trackWhatsApp } from "@/lib/analytics";

afterEach(() => vi.unstubAllGlobals());
it("records the accepted click fields without free text and reuses the event ID after a network failure", async () => {
  const href = "https://acta.example/plan?brief=private-person";
  const gtag = vi.fn();
  vi.stubGlobal("window", { gtag, location: new URL(href) });
  vi.stubGlobal("document", { referrer: "https://chatgpt.com/c/private-person" });
  const fetch = vi.fn().mockRejectedValueOnce(Error("offline")).mockResolvedValueOnce(new Response(null, {status:204}));
  vi.stubGlobal("fetch", fetch);
  trackWhatsApp("plan");
  await vi.waitFor(() => expect(fetch).toHaveBeenCalledTimes(2));
  const first = fetch.mock.calls[0]!;
  expect(fetch.mock.calls[1]).toEqual(first);
  expect(first[0]).toBe("/api/inquiry/whatsapp-click");
  expect(JSON.parse(first[1].body)).toEqual({
    id:expect.stringMatching(/^[\da-f-]{36}$/), context:"plan", page_path:"/plan",
    acquisition:{channel:"ai_referral",source:"chatgpt",landing_path:"/plan"},
  });
  expect(JSON.stringify(gtag.mock.calls)).not.toContain("private-person");
});
