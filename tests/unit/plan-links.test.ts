import { describe, expect, it } from "vitest";
import { redirectRetiredTool } from "@/lib/plan/redirect";
import { migrateEditorialLink, retiredToolDestination } from "@/lib/plan/links";

const migrations = [
  ["/learn/alat", "/plan"],
  ["/learn/alat/ukuran-layar", "/plan?focus=display"],
  ["/learn/alat/rt60-sabine", "/plan?focus=acoustics"],
  ["/learn/alat/throw-distance-proyektor", "/plan?focus=projection"],
] as const;

describe("retired calculator addresses", () => {
  it.each(migrations)("resolves both spellings of %s", (old, target) => {
    expect(retiredToolDestination(old)).toBe(target);
    expect(retiredToolDestination(old + "/")).toBe(target);
    expect(retiredToolDestination(old, true)).toBe(target + (target.includes("?") ? "&" : "?") + "legacy=1");
  });
  it.each(["http://127.0.0.1:3000", "https://www.actainstalasiaudiovisual.com"])("keeps %s and its storage when redirecting", (origin) => {
    const response = redirectRetiredTool(new Request(origin + "/learn/alat/rt60-sabine/?p=8"));
    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe("/plan?focus=acoustics&legacy=1");
  });
  it("updates stored internal article links and preserves all unrelated links", () => {
    const origin = "http://localhost:3000";
    expect(migrateEditorialLink("/learn/alat/ukuran-layar?d=95", origin)).toBe("/plan?focus=display&legacy=1");
    expect(migrateEditorialLink("https://www.actainstalasiaudiovisual.com/learn/alat/", origin)).toBe("/plan");
    for (const href of ["/learn/ruang", "/learn/alat/other", "#glosarium", "https://example.org/learn/alat"]) {
      expect(migrateEditorialLink(href, origin)).toBe(href);
    }
  });
});
