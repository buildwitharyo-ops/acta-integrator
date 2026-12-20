import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test("hybrid course distinguishes sharing from routing and retains progress after reload", async ({ page }) => {
  await page.goto("/learn");
  await page.locator("#academy").getByRole("link", { name: /Sistem video rapat hybrid/ }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Sistem video rapat hybrid" })).toBeVisible();
  await page.locator("#bab-1").getByRole("link", { name: "Tandai selesai dan lanjut" }).click();
  await page.locator("#bab-2").getByRole("link", { name: "Tandai selesai dan lanjut" }).click();

  const restore = page.locator("#bab-3");
  await expect(restore.locator("canvas")).toHaveAttribute("data-drawn", "true");
  const angle = restore.getByRole("button", { name: "Sudut lain" });
  await angle.click();
  await expect(angle).toHaveAttribute("aria-pressed", "true");
  await restore.getByRole("button", { name: "Periksa hasil" }).click();
  await expect(restore.getByRole("status")).toContainText("masih melihat kamera");
  await restore.getByRole("button", { name: "Berbagi konten · Mati" }).click();
  await expect(restore.getByText("Kamera ruang", { exact: true })).toHaveCount(0);
  await restore.getByRole("button", { name: "Periksa hasil" }).click();
  await expect(restore.getByRole("status")).toContainText("Berbagi yang aktif");

  await restore.getByRole("link", { name: "Coba kasus berikutnya" }).click();
  const guest = page.locator("#bab-4");
  await guest.getByRole("button", { name: "Periksa hasil" }).click();
  await expect(guest.getByRole("status")).toContainText("Input konferensi masih");
  await guest.getByLabel("Sumber input konferensi").selectOption("b");
  await guest.getByRole("button", { name: "Periksa hasil" }).click();
  await expect(guest.getByRole("status")).toContainText("Mengganti sumber input");
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "4");
  await page.reload();
  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "4");
  await expect(guest.getByRole("link", { name: "Buka lembar uji" })).toBeVisible();
});

test("matrix preserves room 3 and supports an independent new routing case", async ({ page }) => {
  await page.goto("/learn/materi/routing-video-ruang-berpartisi");
  const demo = page.locator("#bab-2");
  await demo.getByRole("button", { name: "Gabung semua" }).click();
  await expect(demo.getByText("Laptop B", { exact: true })).toHaveCount(3);

  const training = page.locator("#bab-3");
  await training.getByLabel("Sumber layar 2").selectOption("a");
  await training.getByLabel("Sumber layar 3").selectOption("a");
  await training.getByRole("button", { name: "Periksa hasil" }).click();
  await expect(training.getByRole("status")).toContainText("Layar ruang 3 masih");
  await training.getByLabel("Sumber layar 3").selectOption("c");
  await training.getByRole("button", { name: "Periksa hasil" }).click();
  await expect(training.getByRole("status")).toContainText("tetap menerima laptop C");

  const reset = page.locator("#bab-4");
  await reset.getByLabel("Sumber layar 1").selectOption("b");
  await reset.getByRole("button", { name: "Periksa hasil" }).click();
  await expect(reset.getByRole("status")).toContainText("sesuai agenda baru");
  await reset.getByRole("button", { name: "Ulangi kasus" }).click();
  await expect(reset.getByLabel("Sumber layar 1")).toHaveValue("a");
});

test("search, local bookmarks, checklist download and reset work on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn");
  const cover = page.getByRole("img", { name: /Ilustrasi meja audio dan kamera/ });
  await expect(cover).toBeVisible();
  await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("section:has(#segmen) img[src*='triputra']")).toHaveCount(0);
  const segmentNav = page.getByRole("navigation", { name: "Segmen ACTA Learn" });
  const segmentLinks = segmentNav.getByRole("link");
  await expect(segmentLinks).toHaveCount(4);
  for (const link of await segmentLinks.all()) {
    await expect(link).toBeInViewport({ ratio: 1 });
    await link.click({ trial: true });
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await page.getByRole("button", { name: "Cari materi Learn" }).click();
  await page.getByRole("combobox").fill("pergantian presenter");
  await page.getByText("Uji pergantian presenter", { exact: true }).last().click();
  await expect(page.getByRole("heading", { level: 1, name: "Uji pergantian presenter" })).toBeVisible();
  await page.getByRole("button", { name: "Simpan", exact: true }).click();
  await page.getByRole("checkbox").first().check();
  await page.getByRole("textbox", { name: "Catatan hasil uji" }).fill("Slide tampil di kedua sisi.");
  const event = page.waitForEvent("download");
  await page.getByRole("button", { name: "Unduh lembar uji" }).click();
  const download = await event;
  const body = await readFile((await download.path())!, "utf8");
  expect(body).toContain("[x] Mulai rapat dari laptop utama");
  expect(body).toContain("Slide tampil di kedua sisi.");
  await page.getByRole("button", { name: "Kosongkan lembar" }).click();
  await page.getByRole("button", { name: "Hapus isian" }).click();
  await expect(page.getByRole("textbox", { name: "Catatan hasil uji" })).toHaveValue("");
  await page.goto("/learn");
  await expect(page.locator("#simpanan").getByRole("link", { name: "Uji pergantian presenter" })).toBeAttached();
});
