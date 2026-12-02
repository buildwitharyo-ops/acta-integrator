import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import type { RoomDocument } from "@/lib/plan/model";

const storageKey = "acta.plan.room.v1";
const saved = (page: Page) =>
  page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!) as RoomDocument,
    storageKey,
  );
const tab = (page: Page, name: string) =>
  page
    .getByRole("navigation", { name: "Panel editor" })
    .getByRole("button", { name, exact: true })
    .click();
const field = (page: Page, label: string | RegExp) =>
  page.getByRole("spinbutton", { name: label });
async function fill(page: Page, name: string | RegExp, text: string) {
  const input = field(page, name);
  await input.fill(text);
  await input.press("Enter");
}
async function fileAction(page: Page, label: string) {
  await page.locator(".ap-files summary").click();
  await page.getByRole("button", { name: label }).click();
}
async function open(page: Page, query = "") {
  await page.goto("/plan" + query, { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("button", { name: "Room summary" }),
  ).toBeVisible();
}
test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) => {
    const req = route.request();
    if (
      !["GET", "HEAD", "OPTIONS"].includes(req.method()) ||
      new URL(req.url()).hostname === "wa.me"
    )
      return route.abort();
    return route.continue();
  });
});

test("room geometry, numeric pose, history, conflict and reset", async ({
  page,
}) => {
  await open(page);
  await expect(
    page.getByText("Tersimpan di perangkat ini", { exact: true }),
  ).toBeVisible();
  await fill(page, /^Peserta$/, "6");
  await expect
    .poll(
      async () =>
        (await saved(page)).entities.filter((e) => e.kind === "chair").length,
    )
    .toBe(6);
  await tab(page, "Equipment");
  await page.getByText("Tambah objek", { exact: true }).click();
  await page.getByLabel("Jenis objek").selectOption("table");
  await page.getByRole("button", { name: "Tambah", exact: true }).click();
  const id = await page.getByLabel("Objek terpilih").inputValue();
  await fill(page, /^Rotasi/, "45");
  await expect
    .poll(
      async () => (await saved(page)).entities.find((e) => e.id === id)?.yaw,
    )
    .toBeCloseTo(Math.PI / 4);
  await page.getByRole("button", { name: "Hapus objek" }).click();
  await expect
    .poll(async () => (await saved(page)).entities.some((e) => e.id === id))
    .toBe(false);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect
    .poll(
      async () => (await saved(page)).entities.find((e) => e.id === id)?.yaw,
    )
    .toBeCloseTo(Math.PI / 4);
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await expect
    .poll(async () => (await saved(page)).entities.some((e) => e.id === id))
    .toBe(false);
  const idsBeforeResize = (await saved(page)).entities.map((e) => e.id);
  await page.getByRole("button", { name: "Edit ukuran" }).click();
  await expect(field(page, /^Lebar/)).toBeFocused();
  await fill(page, /^Lebar/, "7.25");
  await expect(page.locator(".ap-drawing")).toContainText("7.25 × 8 m");
  await fill(page, /^Panjang/, "2");
  await expect(
    page.getByText("Konflik penempatan", { exact: true }),
  ).toBeVisible();
  await fill(page, /^Lebar/, "99");
  await expect(page.locator(".ap-studio").getByRole("alert")).toContainText(
    "2–20",
  );
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(field(page, /^Panjang/)).toHaveValue("2");
  expect((await saved(page)).entities.map((e) => e.id)).toEqual(idsBeforeResize);
  page.once("dialog", (d) => d.dismiss());
  await fileAction(page, "Atur ulang ruang");
  await expect(field(page, /^Panjang/)).toHaveValue("2");
  page.once("dialog", (d) => d.accept());
  await fileAction(page, "Atur ulang ruang");
  await expect(field(page, "Peserta")).toHaveValue("8");
});

test("named preset roundtrip and invalid files preserve active work", async ({
  page,
}) => {
  await open(page);
  await fill(page, /^Lebar/, "7.25");
  await page.getByRole("textbox", { name: "Nama ruangan" }).fill("Ruang Rapat / Direksi");
  await page.getByRole("textbox", { name: "Lokasi ruangan" }).fill("Jakarta");
  const download = page.waitForEvent("download");
  await fileAction(page, "Save Preset");
  const file = await download;
  const contents = await readFile((await file.path())!);
  const valid = JSON.parse(contents.toString());
  expect(file.suggestedFilename()).toBe("Ruang Rapat - Direksi - Jakarta.json");
  expect(valid.room).toMatchObject({
    width: 7.25, name: "Ruang Rapat / Direksi", location: "Jakarta",
  });
  await page.getByRole("textbox", { name: "Nama ruangan" }).fill("Nama sementara");
  await fill(page, /^Lebar/, "6");
  const upload = page.locator('input[type="file"]');
  for (const value of [
    "{",
    JSON.stringify({ ...valid, schemaVersion: 99 }),
    "x".repeat(262145),
    JSON.stringify({ ...valid, remote: "https://example.com/asset.glb" }),
  ]) {
    await upload.setInputFiles({
      name: "room.json",
      mimeType: "application/json",
      buffer: Buffer.from(value),
    });
    await expect(page.locator(".ap-studio").getByRole("alert")).toBeVisible();
    await expect(field(page, /^Lebar/)).toHaveValue("6");
  }
  page.once("dialog", (d) => d.dismiss());
  await upload.setInputFiles({
    name: "ok.json",
    mimeType: "application/json",
    buffer: contents,
  });
  await expect(field(page, /^Lebar/)).toHaveValue("6");
  page.once("dialog", (d) => d.accept());
  const picker = page.waitForEvent("filechooser");
  await fileAction(page, "Import Preset");
  await (await picker).setFiles({
    name: "ok.json",
    mimeType: "application/json",
    buffer: contents,
  });
  await expect(page.getByRole("textbox", { name: "Nama ruangan" })).toHaveValue("Ruang Rapat / Direksi");
  await expect(page.getByRole("textbox", { name: "Lokasi ruangan" })).toHaveValue("Jakarta");
  await expect.poll(() => saved(page)).toEqual(valid);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(field(page, /^Lebar/)).toHaveValue("7.25");
});

test("acoustics materials, projection pairing, inverse results and unsupported pose", async ({
  page,
}) => {
  await open(page, "?focus=acoustics");
  const panel = page.locator(".ap-panel");
  await expect(panel.getByText("Target ruang", { exact: true })).toBeVisible();
  const rt = panel
    .locator("dl > div")
    .filter({ hasText: "Perkiraan dengung" })
    .locator("dd");
  const before = await rt.innerText();
  await panel.getByText("Material & akustik", { exact: true }).click();
  const floor = panel.getByRole("combobox", { name: "Lantai", exact: true });
  const old = await floor.inputValue();
  const values = await floor
    .locator("option")
    .evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value));
  await floor.selectOption(values.find((v) => v !== old)!);
  await expect(rt).not.toHaveText(before);
  await panel.getByLabel("Bidang analisis").selectOption("projection");
  await panel
    .getByRole("button", { name: "Tambahkan contoh proyeksi" })
    .click();
  await expect(panel.getByText("Jarak optik aktual")).toBeVisible();
  await expect(panel.getByText("Lebar pada jarak aktual")).toBeVisible();
  await panel.getByRole("button", { name: /Edit projector/ }).click();
  await fill(page, /^Rotasi/, "90");
  await tab(page, "Analysis");
  await expect(panel.getByText("Belum dapat dievaluasi")).toBeVisible();
});

test("damaged storage and unavailable storage retain an editable room", async ({
  page,
}) => {
  await page.addInitScript(
    (key) => localStorage.setItem(key, '{"schemaVersion":99}'),
    storageKey,
  );
  await open(page);
  await fill(page, /^Lebar/, "6.25");
  await expect(page.getByText(/Salinan lama tidak dapat dibuka/)).toBeVisible();
  expect(
    await page.evaluate((key) => localStorage.getItem(key), storageKey),
  ).toBe('{"schemaVersion":99}');
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "ganti salinan tersimpan" }).click();
  expect((await saved(page)).room.width).toBe(6.25);
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error("QuotaExceeded");
    };
    Storage.prototype.getItem = () => null;
  });
  await page.reload({ waitUntil: "domcontentloaded" });
  await fill(page, /^Lebar/, "7");
  await expect(page.getByText(/Gagal menyimpan/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Room summary" }),
  ).toBeEnabled();
});

test("review, popup failure, retry and duplicate protection without leaving device", async ({
  page,
}) => {
  await open(page);
  await fill(page, /^Lebar/, "6.75");
  await page.getByRole("button", { name: "Room summary" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: /Request System Design/ }).click();
  const link = dialog.getByRole("link", { name: /Buka draf/ });
  expect(decodeURIComponent((await link.getAttribute("href")) ?? "")).toContain(
    "6,75",
  );
  await page.evaluate(() => {
    window.open = () => null;
  });
  await link.click();
  await expect(dialog.getByRole("status")).toContainText("memblokir");
  await dialog.getByRole("button", { name: /Siapkan ulang/ }).click();
  await page.evaluate(() => {
    const w = window as unknown as { handoffs: string[] };
    w.handoffs = [];
    window.open = () =>
      ({
        opener: null,
        location: { replace: (url: string) => w.handoffs.push(url) },
      }) as unknown as Window;
  });
  await link.evaluate((el) => {
    (el as HTMLAnchorElement).click();
    (el as HTMLAnchorElement).click();
  });
  await expect(dialog.getByRole("status")).toContainText("membuka draf");
  expect(
    await page.evaluate(
      () => (window as unknown as { handoffs: string[] }).handoffs,
    ),
  ).toHaveLength(1);
  await dialog.getByRole("button", { name: "Tutup" }).click();
  await expect(field(page, /^Lebar/)).toHaveValue("6.75");
});
