import { expect, test } from "@playwright/test";

const storageState = process.env.PLAYWRIGHT_ACADEMY_STORAGE_STATE;
test.skip(!storageState, "Butuh sesi akun peserta khusus QA.");
test.use({ storageState });

test("sales can compare the remote view and recover a draft before discussing it", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/academy/sales/dasar-sistem-av");
  const demo = page.locator("#kasus");
  const status = demo.getByRole("status");
  await expect(status).toContainText("kamera ruang");
  const share = demo.getByRole("button", { name: "Bagikan slide" });
  await expect(share).toBeInViewport({ ratio: 1 });
  await share.click();
  await expect(status).toContainText("slide anggaran");
  await demo.getByRole("button", { name: "Hentikan berbagi" }).click();
  await expect(status).toContainText("kamera ruang");

  const brief = page.getByRole("form", { name: "Lembar brief latihan" });
  const first = brief.getByRole("textbox").first();
  const draft = "Presentasi tamu dengan peserta online";
  await first.fill(draft);
  await page.reload();
  await expect(first).toHaveValue(draft);
  await brief.getByRole("button", { name: "Kosongkan draf" }).click();
  await brief.getByRole("button", { name: "Batal" }).click();
  await expect(first).toHaveValue(draft);
  await brief.getByRole("button", { name: "Kosongkan draf" }).click();
  await brief.getByRole("button", { name: "Ya, hapus" }).click();
  await expect(first).toBeFocused();
  await page.reload();
  await expect(first).toHaveValue("");
});
