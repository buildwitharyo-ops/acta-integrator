import { expect, test } from "@playwright/test";

const studio = "/solutions/broadcast-podcast-studio";
const contact = "/contact?solution=broadcast-podcast-studio";
const briefLabel = "Diskusikan brief studio";
const acquisition = { channel: "ai_referral", source: "perplexity", landing_path: studio };

test.describe("Studio project evidence without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("both studio references, signal paths and brief links appear in the server document", async ({ page, request }) => {
    await page.route("**/*", (route) => route.request().resourceType() === "document" ? route.continue() : route.abort());
    const response = await page.goto(studio, { waitUntil: "domcontentloaded" });
    expect(response?.status()).toBe(200);
    await expect(page.locator("main h1")).toHaveCount(1);
    expect(new URL((await page.locator('head link[rel="canonical"]').getAttribute("href"))!).pathname).toBe(studio);

    const projects = page.getByRole("region", { name: "Studio Ronald Capital dan Noice" });
    for (const name of ["Ronald Capital", "Noice"]) {
      const project = projects.getByRole("article").filter({ has: page.getByRole("heading", { name, exact: true }) });
      await expect(project).toBeVisible();
      const image = project.getByRole("img");
      await expect(image).toHaveAttribute("alt", new RegExp(name));
      const result = await request.get((await image.getAttribute("src"))!);
      expect(result.status()).toBe(200);
      expect(result.headers()["content-type"]).toMatch(/^image\/webp/);
    }
    await expect(projects.getByRole("link", { name: "Lihat seri Get Wealth Soon di Noice" })).toHaveAttribute("href", /^https:\/\/open\.noice\.id\/catalog\//);
    const flow = page.getByRole("region", { name: "Contoh alur sinyal studio" });
    await expect(flow.getByRole("heading", { name: "Jalur audio" })).toBeVisible();
    await expect(flow.getByRole("heading", { name: "Jalur video" })).toBeVisible();
    await expect(flow.getByText("Keluaran program", { exact: true })).toBeVisible();
    await expect(flow.getByText("Siaran langsung", { exact: true })).toBeVisible();
    await expect(flow.getByText("Rekaman", { exact: true })).toBeVisible();
    const shortcuts = page.getByRole("link", { name: briefLabel, exact: true });
    await expect(shortcuts).toHaveCount(2);
    await expect(shortcuts.first()).toHaveAttribute("href", contact);
    await expect(shortcuts.last()).toHaveAttribute("href", contact);
  });
});

test("the studio brief preserves the solution and first-touch referral through mobile form navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  // The regression test can run against production because it blocks every write.
  await page.route("**/*", (route) => {
    const r = route.request();
    return r.method() !== "GET" || /^(image|media)$/.test(r.resourceType()) ? route.abort() : route.continue();
  });
  await page.goto(`${studio}?utm_source=perplexity&utm_medium=referral`, { waitUntil: "domcontentloaded" });
  await page.getByRole("link", { name: briefLabel, exact: true }).first().click();
  await expect(page).toHaveURL((url) => url.pathname + url.search === contact);
  await expect(page.getByRole("heading", { name: "Brief studio" })).toBeVisible();

  await page.getByPlaceholder("Nama Anda").fill("QA Studio");
  await page.getByPlaceholder("nama@perusahaan.com").fill("qa-studio@example.test");
  const posted = page.waitForRequest((r) => r.method() === "POST" && Boolean(r.headers()["next-action"]));
  await page.getByRole("button", { name: "Kirim Permintaan" }).click();
  const action = await posted;
  const contentType = action.headers()["content-type"];
  expect(contentType).toBeDefined();
  const entries = [...(await new Response(Uint8Array.from(action.postDataBuffer()!), {
    headers: { "Content-Type": contentType! },
  }).formData())];
  const field = (name: string) => entries.find(([key]) => key.replace(/^[$_]*\d+_/, "") === name)?.[1];
  expect(field("submission_id")).toMatch(/^[a-f0-9-]{36}$/i);
  expect(field("solution_slug")).toBe("broadcast-podcast-studio");
  expect(field("page_url")).toBe("/contact");
  expect(JSON.parse(String(field("acquisition")))).toEqual(acquisition);
});
