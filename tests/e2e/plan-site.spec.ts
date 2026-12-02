import { expect, test } from "@playwright/test";

test.beforeEach(async ({ context, baseURL }) => {
  // Exercise only local read paths. An inquiry and CMS write are never needed here.
  const origin = new URL(baseURL!).origin;
  await context.route("**/*", (route) => {
    const req = route.request();
    return new URL(req.url()).origin === origin && ["HEAD", "GET"].includes(req.method())
      ? route.continue()
      : route.abort();
  });
});

test("primary Plan navigation, canonical, and focus redirects preserve a saved custom room", async ({ page }) => {
  await page.goto("/learn");
  await page.locator("header nav").getByRole("link", { name: "Plan", exact: true }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/plan$/);
  const width = page.getByRole("spinbutton", { name: /^Lebar\b/i });
  await width.fill("6.37");
  await width.press("Tab");
  await page.waitForFunction(() => JSON.parse(localStorage.getItem("acta.plan.room.v1") || "{}").room?.width === 6.37);
  const saved = await page.evaluate(() => localStorage.getItem("acta.plan.room.v1"));
  for (const [slug, focus] of [["ukuran-layar","display"],["rt60-sabine","acoustics"],["throw-distance-proyektor","projection"]]) {
    await page.goto(`/learn/alat/${slug}/?d=100`);
    await expect(page.getByRole("combobox", { name: /Bidang analisis/i })).toHaveValue(focus!);
    await expect(page.getByText(/Nilai dari tautan kalkulator lama/)).toBeVisible();
    expect(await page.evaluate(() => localStorage.getItem("acta.plan.room.v1"))).toBe(saved);
  }
  await page.goto("/plan?focus=unsupported");
  await expect(width).toHaveValue("6.37");
});

test("home, catalog, contact, and the mobile menu keep their ordinary entry points", async ({ page }) => {
  for (const path of ["/", "/products", "/contact"]) {
    expect((await page.goto(path))?.status()).toBe(200);
    await expect(page.locator("h1").first()).toBeVisible();
    await expect(page.locator('footer a[href="/plan"]')).toBeAttached();
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("button", { name: "Buka menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name:"Plan", exact:true }).click();
  await expect(page.getByRole("heading", { name: "Plan Your AV Space" })).toBeVisible();
});
