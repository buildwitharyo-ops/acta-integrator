import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("Learn exposes modules, articles and original educational pages without JavaScript", async ({ page }) => {
  expect((await page.goto("/learn"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Modules", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Articles", exact: true })).toBeVisible();
  await expect(page.locator('a[href^="/learn/alat"]')).toHaveCount(0);
  const room = page.getByRole("link", { name: /Ruang Rapat 8–12 Orang/ }).first();
  await room.click();
  await expect(page.locator("h1")).toContainText("Ruang Rapat");
  await expect(page.locator('a[href="/plan?focus=display"]').first()).toBeAttached();
  expect((await page.goto("/learn/glosarium"))?.status()).toBe(200);
  expect(await page.locator("article[id]").count()).toBeGreaterThan(5);
});

test("retired calculators redirect in one hop, and Plan keeps contact accessible without JavaScript", async ({ page, request }) => {
  const redirects = [
    ["/learn/alat", "/plan"],
    ["/learn/alat/ukuran-layar", "/plan?focus=display"],
    ["/learn/alat/rt60-sabine", "/plan?focus=acoustics"],
    ["/learn/alat/throw-distance-proyektor", "/plan?focus=projection"],
  ] as const;
  for (const [path, target] of redirects) {
    for (const suffix of ["", "/", "?p=NaN&l=-2", "/?p=9"]) {
      const response = await request.get(path + suffix, { maxRedirects: 0 });
      expect(response.status(), path + suffix).toBe(308);
      const header = response.headers().location!;
      expect(header).toMatch(/^\/(?!\/)/);
      const location = new URL(header, response.url());
      expect(location.origin).toBe(new URL(response.url()).origin);
      const suffixExpected = suffix.includes("?") ? (target.includes("?") ? "&legacy=1" : "?legacy=1") : "";
      expect(location.pathname + location.search).toBe(target + suffixExpected);
    }
  }
  const ordinary = await request.get("/learn/ruang/?read=1", { maxRedirects: 0 });
  expect(ordinary.status()).toBe(308);
  expect(ordinary.headers().location).toBe("/learn/ruang?read=1");
  expect((await page.goto("/learn/alat/ukuran-layar?d=95"))?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText(/Plan/i);
  await expect(page.locator('noscript a[href="/contact"]').first()).toBeVisible();
});
