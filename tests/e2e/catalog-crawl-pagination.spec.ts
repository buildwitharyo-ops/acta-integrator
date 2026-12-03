import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  // Product photography is hosted separately; these checks cover catalog navigation and controls.
  await page.route(/\.(?:webp|jpe?g|png|avif|mp4)(?:\?|$)/i, (route) => route.abort());
});

const productCards = 'main a[aria-label][href^="/products/"]:not([href^="/products/c/"]):not([href^="/products/compare"])';

test.describe("Catalog HTML without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("each published SKU has a category anchor path from the homepage", async ({ page, request }) => {
    test.setTimeout(180_000);
    // This traversal checks the server document only. Images, styles and fonts cannot add anchors.
    await page.route("**/*", (route) => route.request().resourceType() === "document" ? route.continue() : route.abort());
    const sitemap = await request.get("/sitemap.xml");
    expect(sitemap.ok()).toBeTruthy();
    const published = [...(await sitemap.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
      .map((match) => new URL(match[1]!).pathname)
      .filter((path) => /^\/products\/[^/]+$/.test(path));
    expect(published.length).toBeGreaterThan(0);
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator('a[href="/products"]').first()).toBeAttached();
    await page.goto("/products", { waitUntil: "domcontentloaded" });
    await expect(page.locator(productCards).first()).toBeAttached();
    await expect(page.getByRole("textbox", { name: "Cari produk" })).toBeDisabled();
    const categories = await page.getByRole("navigation", { name: "Katalog per kategori" }).locator("a")
      .evaluateAll((anchors) => anchors.map((a) => a.getAttribute("href")!));
    expect(categories.length).toBeGreaterThan(0);

    const products = new Set<string>();
    for (const category of categories) {
      let href: string | null = category;
      const visited = new Set<string>();
      while (href) {
        expect(visited.has(href)).toBe(false);
        visited.add(href);
        expect((await page.goto(href, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
        const canonical = new URL((await page.locator('link[rel="canonical"]').getAttribute("href"))!);
        expect(canonical.pathname + canonical.search).toBe(href);
        const cards = await page.locator(productCards).evaluateAll((links) => links.map((a) => a.getAttribute("href")!));
        const schemaUrls = await page.locator('script[type="application/ld+json"]').evaluateAll((scripts) =>
          scripts.flatMap((s) => [JSON.parse(s.textContent!)].flat())
            .filter((node) => node["@type"] === "ItemList")
            .flatMap((node) => node.itemListElement.map((item: { url: string }) => new URL(item.url).pathname)),
        );
        expect(schemaUrls).toEqual(cards);
        for (const card of cards) {
          expect(products.has(card)).toBe(false);
          products.add(card);
        }
        const next = page.locator('nav[aria-label="Halaman katalog"] a[rel="next"]');
        href = await next.count() ? await next.getAttribute("href") : null;
      }
    }
    expect([...products].sort()).toEqual(published.sort());
  });
});

test("pagination sends a canonical in the raw HTML head for browsers and search crawlers", async ({ request }) => {
  const path = "/products/c/audio?page=2";
  const agents = [
    "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
    "Mozilla/5.0 (compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot)",
    "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)",
  ];
  for (const agent of agents) {
    const response = await request.get(path, { headers: { "User-Agent": agent } });
    expect(response.status()).toBe(200);
    const head = (await response.text()).match(/<head\b[^>]*>([\s\S]*?)<\/head>/i)?.[1] ?? "";
    const links = [...head.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]);
    const canonicals = links.filter((tag) => /\brel="canonical"/i.test(tag));
    expect(canonicals, agent).toHaveLength(1);
    const canonical = new URL(canonicals[0]!.match(/\bhref="([^"]+)"/i)![1]!);
    expect(canonical.pathname + canonical.search).toBe(path);
  }
});

test("page one normalizes without losing filters and invalid catalog pages return 404", async ({ request }) => {
  for (const base of ["/products", "/products/c/audio"]) {
    const first = await request.get(`${base}?brand=yamaha&page=1`, { maxRedirects: 0 });
    expect(first.status()).toBe(308);
    const target = new URL(first.headers().location!, first.url());
    expect(target.pathname + target.search).toBe(`${base}?brand=yamaha`);
    for (const invalid of ["0", "1.5", "2&page=3", "999999"]) {
      expect((await request.get(`${base}?page=${invalid}`)).status()).toBe(404);
    }
  }
});

test("load more, direct pagination and browser history preserve the catalog view", async ({ page }) => {
  test.setTimeout(60_000);
  const navigationExpect = expect.configure({ timeout: 15_000 });
  await page.goto("/products/c/audio", { waitUntil: "domcontentloaded" });
  const cards = page.locator(productCards);
  const navigation = page.getByRole("navigation", { name: "Halaman katalog" });
  await navigationExpect(cards).toHaveCount(24);
  await navigation.getByRole("link", { name: "Berikutnya" }).click();
  await navigationExpect(page).toHaveURL(/\/products\/c\/audio\?page=2$/);
  await navigationExpect(navigation).toContainText("Halaman 2 dari");
  await page.goBack({ waitUntil: "domcontentloaded" });
  await navigationExpect(navigation).toContainText("Halaman 1 dari");
  await page.goForward({ waitUntil: "domcontentloaded" });
  await navigationExpect(navigation).toContainText("Halaman 2 dari");
  await navigation.getByRole("link", { name: "Sebelumnya" }).click();
  await navigationExpect(page).toHaveURL(/\/products\/c\/audio$/);
  await navigationExpect(navigation).toContainText("Halaman 1 dari");
  await navigationExpect(cards).toHaveCount(24);
  await page.getByRole("button", { name: "Muat lebih banyak" }).click();
  await navigationExpect(cards).toHaveCount(48);
  await cards.nth(27).click();
  await navigationExpect(page).toHaveURL(/\/products\/(?!c\/)[^/?]+$/);
  await page.goBack({ waitUntil: "domcontentloaded" });
  await navigationExpect(cards).toHaveCount(48);
});

test("mobile filters and sorting restart a deep-linked category on the first result page", async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/products/c/audio?page=2", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Filter", exact: true }).click();
  const drawer = page.getByRole("dialog");
  await expect(drawer).toBeVisible();
  await drawer.locator("label").filter({ hasText: "Behringer" }).click();
  await expect(page).toHaveURL(/[?&]brand=behringer(?:&|$)/);
  await expect(page).not.toHaveURL(/page=2/);
  await page.keyboard.press("Escape");
  await expect(drawer).toHaveCount(0);
  await page.getByRole("combobox").click();
  await page.getByRole("option", { name: "Nama A–Z" }).click();
  await expect(page).toHaveURL(/sort=name/, { timeout: 15_000 });
  await expect(page.locator(productCards).first()).toHaveAttribute("href", /\/products\/behringer-/);
  const doc = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, viewport: innerWidth }));
  expect(doc.width).toBeLessThanOrEqual(doc.viewport);
});
