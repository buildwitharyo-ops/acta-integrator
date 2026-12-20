import { expect, test } from "@playwright/test";

test("check the receiver and explain the original fault in both lab cases", async ({ page }) => {
  await page.goto("/learn");
  await page.getByRole("link", { name: /Buka lab video hybrid/ }).click();
  await expect(page).toHaveURL(/\/learn\/lab\/video-hybrid$/, { timeout: 20000 });
  const lab = page.locator("main article").first();
  const canvas = lab.locator("canvas");
  await expect(canvas).toHaveAttribute("data-view", "dual-right");
  await lab.getByRole("button", { name: "Jalur online" }).click();
  await expect(lab.getByText(/Kamera → peserta online/)).toBeVisible();
  const reason = lab.getByLabel("Apa penyebab awal gangguan?");
  const check = lab.getByRole("button", { name: "Periksa hasil" });
  await lab.getByRole("combobox", { name: /^Sumber layar utama/ }).selectOption("b");
  await check.click();
  await expect(lab.getByRole("status")).toContainText("Layar utama");
  await expect(lab.getByText("Kamera ruang", { exact: true })).toBeVisible();
  await lab.getByRole("button", { name: "Ulangi kasus" }).click();
  await lab.getByRole("button", { name: /Berbagi konten/ }).click();
  await reason.selectOption("input");
  await check.click();
  await expect(lab.getByRole("status")).toContainText("Sejak awal");
  await reason.selectOption("sharing");
  await check.click();
  await lab.getByRole("button", { name: /Lanjut ke presenter/ }).click();
  await expect(reason).toHaveValue("");
  await reason.selectOption("input");
  await check.click();
  await expect(lab.getByRole("status")).toContainText("Input konferensi masih");
  await lab.getByRole("combobox", { name: /^Sumber input konferensi/ }).selectOption("b");
  await lab.getByRole("button", { name: "Sudut lain" }).click();
  await expect(canvas).toHaveAttribute("data-view", "dual-left");
  await check.click();
  await expect(lab.getByRole("status")).toContainText("Benar");
  await lab.getByRole("link", { name: /Buka lembar uji/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Uji pergantian presenter");
});

test("mobile can change the room layout without overflowing", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/learn/materi/satu-atau-dua-layar");
  await page.getByRole("button", { name: "Satu layar" }).click();
  await expect(page.locator("canvas")).toHaveAttribute("data-view", "single-right");
  await page.getByRole("button", { name: "Sudut lain" }).click();
  await expect(page.locator("canvas")).toHaveAttribute("data-view", "single-left");
  await page.getByRole("button", { name: "Dua layar" }).click();
  await expect(page.locator("canvas")).toHaveAttribute("data-view", "dual-left");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});
