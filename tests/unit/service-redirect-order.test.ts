import type { NextConfig } from "next";
import { unstable_getResponseFromNextConfig } from "next/experimental/testing/server";
import { describe, expect, it } from "vitest";
import config from "@/next.config";

const nextConfig: NextConfig = config;
const origin = "https://www.actainstalasiaudiovisual.com";
const source = "/jasa-instalasi-audio-visual";

describe.each(["Next.js", "Vercel"] as const)("service redirects on %s", (runtime) => {
  it.each([
    [source, "/solutions"],
    [source + "/?utm_source=partner", "/solutions?utm_source=partner"],
    ["/solutions/", "/solutions"],
    [source + "-lain/", source + "-lain"],
  ])("redirects %s to %s in one hop", async (path, expected) => {
    const routes = await nextConfig.redirects!();
    // @vercel/next promotes the 308 /$1 slash normalizer before named rules.
    const normalizer = routes.find((route) => route.destination === "/:path");
    expect(normalizer).toBeDefined();
    const ordered = runtime === "Vercel"
      ? [normalizer!, ...routes.filter((route) => route !== normalizer)]
      : routes;

    const response = await unstable_getResponseFromNextConfig({
      url: origin + path,
      nextConfig: { ...nextConfig, redirects: async () => ordered },
    });

    expect(response.status).toBe(308);
    expect(response.headers.get("location")).toBe(origin + expected);
  });
});
