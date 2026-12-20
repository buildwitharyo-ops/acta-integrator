import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

test.describe("Academy dengan sesi peserta", () => {
  const storageState = process.env.PLAYWRIGHT_ACADEMY_STORAGE_STATE;
  test.skip(!storageState, "Butuh sesi akun peserta khusus QA.");
  test.use({ storageState });

  test("a new sales hire can find the syllabus, pass the fundamental quiz and export a brief", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/academy");
    await page.getByRole("link", { name: "Buka silabus Sales AV" }).click();
    const syllabus = page.locator("#silabus");
    await expect(syllabus.getByRole("heading", { level: 3 })).toHaveCount(7);
    await expect(syllabus.getByText("Bisa dipelajari", { exact: true })).toHaveCount(1);
    await syllabus.getByText("Topik dan tugas", { exact: true }).first().click();
    await expect(syllabus.getByText(/Jalur sumber → proses → tujuan/)).toBeVisible();
    await page.getByRole("link", { name: "Mulai modul fundamental" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dari kebutuhan klien ke brief sistem AV" })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const quiz = page.getByRole("form", { name: "Kuis dasar sistem AV" });
    const questions = quiz.locator("fieldset");
    const submit = quiz.getByRole("button", { name: "Periksa jawaban" });
    for (const [index, choice] of [[0, 0], [1, 2], [2, 0]] as const) {
      await questions.nth(index).getByRole("radio").nth(choice).check();
    }
    await submit.click();
    await expect(quiz.getByRole("status")).toContainText("2/3 tepat");
    await expect(quiz.getByText("Perlu ditinjau.", { exact: true })).toBeVisible();
    await questions.first().getByRole("radio").nth(1).check();
    await submit.click();
    await expect(quiz.getByRole("status")).toContainText("3/3 tepat");

    const brief = page.getByRole("form", { name: "Lembar brief latihan" });
    for (const [index, content] of [
      "Rapat mingguan, peserta lokal dan remote.",
      "Kedua pihak melihat presentasi tamu.",
      "Tanyakan aturan laptop tamu ke IT.",
      "Dua pengamat mengecek dokumen setelah sumber berubah.",
    ].entries()) {
      await brief.getByRole("textbox").nth(index).fill(content);
    }
    const downloaded = page.waitForEvent("download");
    await brief.getByRole("button", { name: "Unduh brief latihan" }).click();
    const download = await downloaded;
    expect(download.suggestedFilename()).toBe("acta-learn-brief-av.txt");
    const body = await readFile((await download.path())!, "utf8");
    expect(body).toContain("Informasi yang perlu dikonfirmasi\nTanyakan aturan laptop tamu ke IT.");
    expect(body).toContain("Dua pengamat mengecek dokumen setelah sumber berubah.");
  });
});

test("Learn search does not offer private sales content", async ({ page }) => {
  await page.goto("/learn");
  await expect(page.getByRole("link", { name: /silabus sales/i })).toHaveCount(0);
  await page.getByRole("button", { name: "Cari materi Learn" }).click();
  await page.getByRole("combobox").fill("brief sistem AV");
  await expect(page.getByText("Dari kebutuhan klien ke brief sistem AV", { exact: true })).toHaveCount(0);
});

test("Academy routes require a session even from a direct or legacy URL", async ({ page, request }) => {
  for (const path of ["/learn/sales", "/learn/sales/dasar-sistem-av", "/learn/lab/brief-av", "/academy/mentor", "/academy/latihan/kandidat"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/academy\/login\?next=/);
    await expect(page.getByRole("heading", { name: "Masuk ke ACTA Academy" })).toBeVisible();
  }
  const download = await request.get("/academy/mentor/unduh", { maxRedirects: 0 });
  expect(download.status()).toBe(401);
  expect(await download.text()).toBe("");
});
