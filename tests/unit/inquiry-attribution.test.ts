import { afterEach, describe, expect, it, vi } from "vitest";
import { classifyAcquisition, publicPath, readAcquisition } from "@/lib/inquiry-attribution";

const site = "https://acta.example";

describe("inquiry acquisition", () => {
  it.each([
    ["", "https://www.google.co.id/search?q=private", "organic_search", "google"],
    ["", "https://chatgpt.com/c/person-private", "ai_referral", "chatgpt"],
    ["", "https://gemini.google.com/app/private", "ai_referral", "gemini"],
    ["?utm_source=chatgpt.com", "", "ai_referral", "chatgpt"],
    ["?gclid=secret", "", "paid", "google"],
    ["?utm_source=bing&utm_medium=cpc", "", "paid", "bing"],
    ["?utm_source=private%40example.com&utm_medium=email", "", "email", "other"],
    ["", "https://google.com.other.test/profile/private", "referral", "other"],
    ["", "", "direct", "direct"],
  ])("classifies %s %s", (query, referrer, channel, source) => {
    expect(classifyAcquisition(site + "/solutions/smart-meeting-room" + query, referrer)).toEqual({
      channel, source, landing_path: "/solutions/smart-meeting-room",
    });
  });

  it("drops identifiers and free-text from paths and stored values", () => {
    expect(publicPath("/products/c/audio?q=contact%40example.com")).toBe("/products/c/audio");
    for (const path of ["/admin/leads/test", "/products/account@email.com", "/products/628110000000", "//private", ""]) {
      expect(publicPath(path)).toBe("/other");
    }
    expect(readAcquisition({ channel: "direct", source: "myname@example.com", landing_path: "/" })).toBeNull();
    expect(readAcquisition({ channel: "direct", source: "direct", landing_path: "/?email=private" })).toBeNull();
  });

  it("retains the first landing across route changes when storage is unavailable", async () => {
    vi.resetModules();
    const { firstTouch } = await import("@/lib/inquiry-attribution");
    vi.stubGlobal("window", { location: { href: site + "/plan" }, get sessionStorage() { throw Error("blocked"); } });
    vi.stubGlobal("document", { referrer: "https://www.perplexity.ai/search/private" });
    expect(firstTouch()).toEqual({channel:"ai_referral", source:"perplexity", landing_path:"/plan"});
    window.location.href = site + "/contact";
    expect(firstTouch().landing_path).toBe("/plan");
  });
  afterEach(() => vi.unstubAllGlobals());
});
