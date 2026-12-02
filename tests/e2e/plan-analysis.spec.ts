import { writeFile } from "node:fs/promises";
import { expect, test, type Page, type TestInfo } from "@playwright/test";

test.use({
  channel: process.env.PLAN_BROWSER_CHANNEL,
  actionTimeout: 25_000,
  viewport: { width: 1440, height: 900 },
});
test.setTimeout(150_000);

const navigation = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Panel editor" })
    .getByRole("button", { name, exact: true })
    .click();
const metric = (page: Page, name: string) =>
  page
    .locator(".ap-finding dt")
    .filter({
      hasText: new RegExp(
        "^" + name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$",
      ),
    })
    .locator("..")
    .locator("dd");

async function changeNumber(page: Page, name: RegExp, value: string) {
  const input = page.getByRole("spinbutton", { name });
  await input.fill(value);
  await input.press("Enter");
  await expect(input).not.toHaveAttribute("aria-invalid", "true");
}
async function object(page: Page, id: string) {
  await navigation(page, "Equipment");
  await page.getByLabel("Objek terpilih").selectOption(id);
  await page.getByText("Ukuran & parameter", { exact: true }).click();
}
async function analyze(page: Page, section: string) {
  await navigation(page, "Analysis");
  await page.getByLabel("Bidang analisis").selectOption(section);
}
async function evidence(page: Page, info: TestInfo, name: string) {
  const image = info.outputPath(name + ".png");
  const output = info.outputPath(name + ".txt");
  await page.screenshot({ path: image, animations: "disabled" });
  await writeFile(
    output,
    (await page.locator(".ap-finding").allInnerTexts()).join("\n"),
  );
  await info.attach(name, { path: image, contentType: "image/png" });
  await info.attach(name + " findings", {
    path: output,
    contentType: "text/plain",
  });
}
test.beforeEach(async ({ page, context }) => {
  await context.route("**/*", (route) => {
    const url = new URL(route.request().url());
    return url.hostname === "wa.me" ||
      !["GET", "HEAD", "OPTIONS"].includes(route.request().method())
      ? route.abort()
      : route.continue();
  });
  await page.goto("/plan", { waitUntil: "domcontentloaded", timeout: 110000 });
  await expect(page.getByRole("button", { name: "Room summary" })).toBeVisible({
    timeout: 60000,
  });
  await page.getByRole("button", { name: "Top view", exact: true }).click();
});

test("display inspector preserves ADM, BDM and active content fit", async ({
  page,
}, info) => {
  await object(page, "display-1");
  await changeNumber(page, /^Diagonal panel/, "100");
  await page.getByLabel("Rasio panel").selectOption("4x3");
  await page.getByLabel("Rasio konten").selectOption("16x9");
  await page.getByLabel("Model pandang").selectOption("adm");
  await page.getByLabel("Resolusi vertikal").selectOption("2160");
  await analyze(page, "display");
  await expect(metric(page, "Konten")).toHaveText("16:9 · letterbox");
  await expect(metric(page, "Gambar aktif")).toHaveText("2,03 × 1,14 m");
  await expect(metric(page, "Jarak acuan panel")).toHaveText("1,82 m");
  await page.getByText("Rincian & asumsi", { exact: true }).click();
  await expect(page.locator(".ap-finding details")).toContainText("2016");
  await evidence(page, info, "display-adm");
  await object(page, "display-1");
  await page.getByLabel("Model pandang").selectOption("bdm");
  await page.getByLabel("Tinggi elemen").selectOption("4");
  await analyze(page, "display");
  await expect(metric(page, "Jarak acuan panel")).toHaveText("9,14 m");
});

test("acoustic guidance responds to finishes and occupancy, stays practical in print, and identifies excessive glass", async ({
  page,
}, info) => {
  await analyze(page, "acoustics");
  await page.getByText("Material & akustik", { exact: true }).click();
  await page
    .getByRole("combobox", { name: "Lantai", exact: true })
    .selectOption("keramik");
  await page
    .getByRole("combobox", { name: "Dinding", exact: true })
    .selectOption("beton");
  await page
    .getByRole("combobox", { name: "Plafon", exact: true })
    .selectOption("beton");
  await changeNumber(page, /^Jumlah orang/, "2");
  const finding = page.locator(".ap-finding");
  await expect(finding.locator("dt")).toHaveCount(3);
  await expect(finding.locator("details")).toHaveCount(0);
  await expect(finding).toContainText("panel penyerap setebal 5 cm");
  const area = async () =>
    Number(
      (await metric(page, "Perkiraan luas panel").innerText())
        .replace(" m²", "")
        .replace(",", "."),
    );
  const treatment = await area();
  expect(treatment).toBeGreaterThan(0);
  await changeNumber(page, /^Jumlah orang/, "8");
  expect(await area()).toBeLessThan(treatment);
  await page.getByText("Material & akustik", { exact: true }).click();
  await evidence(page, info, "acoustics");
  await page.getByRole("button", { name: "Room summary" }).click();
  const dialog = page.getByRole("dialog");
  for (const output of [dialog, page.locator(".ap-print")]) {
    const section = output.locator(".ap-report").filter({ has: page.getByRole("heading", { name: "Dengung ruang", includeHidden: true }) });
    await expect(section).toContainText("Perkiraan luas panel");
    await expect(section).not.toContainText(/Sabine|Eyring|koefisien|Schroeder|Hz/);
  }
  await page.keyboard.press("Escape");
  await page.getByText("Material & akustik", { exact: true }).click();
  await changeNumber(page, /^Luas kaca/, "120");
  await expect(finding).toContainText("paling banyak 84 m² kaca");
  await expect(finding.locator("dt")).toHaveCount(0);
});

test("microphone, speaker and tilted camera use actual participant positions", async ({
  page,
}, info) => {
  await object(page, "tableMic-1");
  await changeNumber(page, /^Radius ilustratif/, "8");
  await analyze(page, "microphone");
  await expect(metric(page, "Kursi dalam cakupan")).toHaveText("8 / 8");
  await object(page, "speaker-1");
  await changeNumber(page, /^Sudut dispersi/, "90");
  await analyze(page, "speaker");
  await expect(metric(page, "Radius pada bidang dengar")).toHaveText("1,75 m");
  await evidence(page, info, "speaker");
  await object(page, "camera-1");
  await changeNumber(page, /^Rotasi/, "180");
  await analyze(page, "camera");
  await expect(metric(page, "Kursi dalam FoV")).toHaveText("0 / 8");
});

test("projector pose and lens controls drive forward, inverse and unsupported findings", async ({
  page,
}, info) => {
  await analyze(page, "projection");
  await page.getByRole("button", { name: "Tambahkan contoh proyeksi" }).click();
  await object(page, "screen-1");
  await changeNumber(page, /^Lebar gambar/, "2");
  await object(page, "projector-1");
  // Front image plane at z=.04. Lens is .16 m in front of the projector's center.
  await changeNumber(page, /^Z m$/, "3.20");
  await analyze(page, "projection");
  await expect(metric(page, "Jarak optik aktual")).toHaveText("3 m");
  await expect(metric(page, "Rasio aktual / rentang lensa")).toHaveText(
    "1,5 / 1,2–2",
  );
  await expect(metric(page, "Lebar pada jarak aktual")).toHaveText("2 m");
  await expect(metric(page, "Luminansi desain")).toContainText("108,39 fL");
  await expect(metric(page, "Target / kebutuhan nominal")).toHaveText(
    "22 fL / 711 lm",
  );
  await object(page, "projector-1");
  await changeNumber(page, /^Throw ratio desain/, "1");
  await analyze(page, "projection");
  await expect(metric(page, "Lebar pada jarak aktual")).toHaveText("3 m");
  await expect(metric(page, "Kebutuhan pada rasio desain")).toHaveText(
    "1.599 lm",
  );
  await evidence(page, info, "projection-inverse");
  await object(page, "projector-1");
  await changeNumber(page, /^Elevasi/, "12");
  await analyze(page, "projection");
  await expect(page.locator(".ap-finding")).toContainText(
    "Belum dapat dievaluasi",
  );
  await expect(page.locator(".ap-finding")).toContainText(
    "Sejajarkan pusat optik",
  );
  await expect(page.locator(".ap-finding dd")).toHaveCount(0);
});
