import { expect, test } from "@playwright/test";
import { materialHref, materials, sections } from "../../lib/learn/studio";

test("direct links retain segment context and return to the matching catalog section", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const material of materials) {
    await page.goto(materialHref(material.slug));
    const nav = page.getByRole("navigation", { name: "Segmen ACTA Learn" });
    await expect(nav.getByRole("link")).toHaveText(sections.map(section => section.label));
    const current = nav.locator('[aria-current="location"]');
    await expect(current).toHaveAttribute("href", `/learn#${material.category}`);
    await expect(current).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(material.title);
    await current.click();
    await expect(page.locator(`#${material.category} h3`)).toBeInViewport();
  }
});

test("worksheet drafts survive a segment change, remain isolated and clear on confirmation", async ({ page }) => {
  const notes = page.getByRole("textbox", { name: "Catatan hasil uji" });
  const check = page.getByRole("checkbox").first();
  await page.goto("/learn/materi/uji-pergantian-presenter", { waitUntil: "domcontentloaded" });
  await check.check();
  await notes.fill("Laptop tamu siap");
  await page.getByRole("link", { name: "Field Notes", exact: true }).click();
  await page.locator("#field-notes").getByRole("link", { name: /Uji pemisahan ruang/ }).click();
  await expect(notes).toHaveValue("");
  await expect(check).not.toBeChecked();
  await page.goto("/learn/materi/uji-pergantian-presenter", { waitUntil: "domcontentloaded" });
  await expect(notes).toHaveValue("Laptop tamu siap");
  await expect(check).toBeChecked();
  await page.getByRole("button", { name: "Kosongkan lembar" }).click();
  await page.getByRole("button", { name: "Hapus isian" }).click();
  await expect(notes).toHaveValue("");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(notes).toHaveValue("");
  await expect(check).not.toBeChecked();
});

test("search by segment returns public material with the same label", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/learn");
  await page.getByRole("button", { name: "Cari materi Learn" }).click();
  await expect(page.getByRole("option")).toHaveCount(4);
  for (const section of sections) {
    await expect(page.getByRole("option", { name: new RegExp(`^${section.label}`) })).toBeVisible();
  }
  await page.getByRole("combobox").fill("qzzqxz");
  await expect(page.getByRole("option", { name: /Glosarium|Artikel ruang|Jalur belajar/i })).toHaveCount(0);
  for (const section of sections) {
    await page.getByRole("combobox").fill(section.label);
    const results = page.getByRole("option");
    await expect(results).toHaveCount(5);
    for (const item of materials.filter(entry => entry.category === section.id)) {
      const option = results.filter({ hasText: item.title });
      await expect(option).toBeVisible();
      await expect(option).toContainText(section.label);
      const title = option.getByText(item.title, { exact: true });
      expect(await title.evaluate(node => node.scrollWidth <= node.clientWidth)).toBe(true);
      if (item.category === "projects") {
        await expect(option).toContainText(item.key === "project" ? "Proyek ACTA" : "Simulasi desain");
      }
    }
    await results.last().click({ trial: true });
  }
  const fifth = page.getByRole("option").last();
  const slug = (await fifth.getAttribute("data-value"))?.split(":").at(-1);
  expect(slug).toMatch(/^materi\//);
  await fifth.click();
  await page.waitForURL(`/learn/${slug}`, { waitUntil: "domcontentloaded" });
});

test("retired material is absent from public URLs and the sitemap", async ({ request }) => {
  const retired = [
    "/learn/jalur",
    "/learn/jalur/fundamental-av",
    "/learn/glosarium",
    "/learn/ruang",
    "/learn/ruang/auditorium-200-kursi",
    "/learn/room-control-101",
    "/learn/room-control-101/opengraph-image",
  ];
  for (const path of retired) {
    expect((await request.get(path)).status(), path).toBe(404);
  }

  const response = await request.get("/sitemap.xml");
  expect(response.ok()).toBeTruthy();
  const learnPaths = [...(await response.text()).matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map(([, url]) => new URL(url!).pathname)
    .filter(path => path === "/learn" || path.startsWith("/learn/"));
  expect(learnPaths.sort()).toEqual(["/learn", ...materials.map(item => materialHref(item.slug))].sort());
});

test("the podcast starts with echo and lets the learner fix only the guest return", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/materi/studio-podcast-tamu-jarak-jauh");
  const guest = page.getByRole("group", { name: "Kanal untuk Panggilan" });
  const returnChannel = guest.getByRole("button", { name: "Tamu", exact: true });
  await expect(returnChannel).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText(/Tamu mendengar suaranya sendiri setelah jeda/)).toBeVisible();
  await returnChannel.click();
  await expect(returnChannel).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByText(/Kiriman balik sudah tepat/)).toBeVisible();
  await page.locator('input[name="studio"][value="2"]').check();
  await expect(page.getByRole("group", { name: "Kanal untuk Rekaman" })
    .getByRole("button", { name: "Tamu", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.locator('input[name="studio"][value="1"]').check();
  await expect(returnChannel).toHaveAttribute("aria-pressed", "false");
  const next = page.getByRole("navigation", { name: "Lanjut belajar" })
    .getByRole("link", { name: /Berikutnya di Inside Projects/ });
  await next.click();
  await page.waitForURL("/learn/materi/kelas-praktik-hybrid", { waitUntil: "domcontentloaded" });
});
