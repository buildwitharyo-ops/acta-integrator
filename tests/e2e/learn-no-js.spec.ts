import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("scenario choices and quiz retries work without JavaScript on a narrow screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/learn/materi/studio-podcast-tamu-jarak-jauh");
  const choices = page.locator('article input[aria-controls^="view-"]');
  const panels = page.locator('article section[id^="view-"]:visible');
  await expect(choices).toHaveCount(3);
  for (const index of [1, 2, 0]) {
    await choices.nth(index).check();
    await expect(panels).toHaveCount(1);
    await expect(panels).toHaveAttribute("id", `view-${index}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  for (const correct of ["false", "true"]) {
    const feedback = page.locator(`article p[data-correct="${correct}"]`).first();
    const id = await feedback.getAttribute("id");
    const answer = page.locator(`article input[aria-controls="${id}"]`);
    await expect(answer).not.toHaveAttribute("aria-describedby", id!);
    await answer.check();
    await expect(feedback).toBeVisible();
    await expect(page.locator("article p[data-correct]:visible")).toHaveCount(1);
  }
});

test("Learn exposes the four curated collections without JavaScript", async ({ page }) => {
  expect((await page.goto("/learn"))?.status()).toBe(200);
  await expect(page.getByRole("heading", { name: "Kelas teknis", exact: true })).toBeVisible();
  const segmentNav = page.getByRole("navigation", { name: "Segmen ACTA Learn" });
  const segments = [
    ["Guides", "guides", "Satu atau dua layar untuk rapat hybrid?"],
    ["Inside Projects", "projects", "Tiga ruang, enam preset di Triputra"],
    ["Academy", "academy", "Sistem video rapat hybrid"],
    ["Field Notes", "field-notes", "Uji pergantian presenter"],
  ] as const;
  for (const [name, anchor, title] of segments) {
    await segmentNav.getByRole("link", { name: new RegExp(name) }).click();
    await expect(page).toHaveURL(new RegExp(`#${anchor}$`));
    await expect(page.locator(`#${anchor} a[href^="/learn/materi/"]`)).toHaveCount(5);
    await expect(page.locator(`#${anchor}`).getByRole("link").filter({ hasText: title })).toBeInViewport();
  }
  const academy = page.locator("#academy");
  await academy.getByRole("link", { name: /Sistem video rapat hybrid/ }).click();
  await expect(page.getByRole("heading", { name: "Pergantian presenter", exact: true })).toBeVisible();
  await expect(page.locator("noscript p").filter({ hasText: "Aktifkan JavaScript" })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole("heading", { name: "Studi ruang", exact: true })).toHaveCount(0);
  await expect(page.locator('a[href^="/learn/alat"]')).toHaveCount(0);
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
  const ordinary = await request.get("/learn/?read=1", { maxRedirects: 0 });
  expect(ordinary.status()).toBe(308);
  expect(ordinary.headers().location).toBe("/learn?read=1");
  expect((await page.goto("/learn/alat/ukuran-layar?d=95"))?.status()).toBe(200);
  await expect(page.locator("h1")).toContainText(/Plan/i);
  await expect(page.locator('noscript a[href="/contact"]').first()).toBeVisible();
});
