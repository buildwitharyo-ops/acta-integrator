import { expect, test } from "@playwright/test";

test("the historic installation page leads directly to the canonical service hub", async ({ request, page }) => {
  const legacy = "/jasa-instalasi-audio-visual";
  for (const path of [legacy, legacy + "/"]) {
    const response = await request.get(path + "?utm_source=referral", { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    const location = response.headers().location;
    expect(location).toBeTruthy();
    const target = new URL(location!, response.url());
    expect(target.origin).toBe(new URL(response.url()).origin);
    expect(target.pathname + target.search).toBe("/solutions?utm_source=referral");
  }

  expect((await page.goto("/solutions", { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
  const canonical = await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(new URL(canonical!).pathname).toBe("/solutions");
  await expect(page.getByRole("heading", { name: /Jasa instalasi audio visual/ })).toBeVisible();
  await expect(page.locator('a[href="/solutions/smart-meeting-room#proyek-triputra"]')).toBeVisible();
  await expect(page.locator('a[href="/solutions/house-of-worship#proyek-acta"]')).toBeVisible();
  await expect(page.getByRole("link", { name: "Hubungi Tim", exact: true })).toHaveAttribute("href", "/contact");
});

test("withdrawn products and unrecognized service names keep their HTTP status", async ({ request }) => {
  const retired = await request.get("/products/lindy-25039", { maxRedirects: 0 });
  expect(retired.status()).toBe(410);
  expect(retired.headers()["x-robots-tag"]).toContain("noindex");

  const missing = await request.get("/jasa-instalasi-audio-visual-tidak-dikenal", { maxRedirects: 0 });
  expect(missing.status()).toBe(404);
});
