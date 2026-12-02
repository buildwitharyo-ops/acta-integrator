import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { test, expect, type Page, type Locator } from "@playwright/test";

async function openRoom(page: Page) {
  await page.route("**/*", (route) =>
    ["GET", "HEAD", "OPTIONS"].includes(route.request().method())
      ? route.continue()
      : route.abort(),
  );
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  await page.waitForFunction(() => !!localStorage.getItem("acta.plan.room.v1"));
  return page.getByTestId("room-viewport");
}
async function imageStats(page: Page, target: Locator, name: string) {
  const png = await target.screenshot();
  if (process.env.PLAN_VIEW_EVIDENCE) {
    await mkdir(process.env.PLAN_VIEW_EVIDENCE, { recursive: true });
    await writeFile(join(process.env.PLAN_VIEW_EVIDENCE, name + ".png"), png);
  }
  return page.evaluate(async (encoded) => {
    const image = new Image();
    image.src = "data:image/png;base64," + encoded;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 96;
    canvas.height = 64;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(image, 0, 0, 96, 64);
    const values = ctx.getImageData(0, 0, 96, 64).data;
    let light = 0,
      squares = 0;
    for (let i = 0; i < values.length; i += 4) {
      const y =
        0.2126 * values[i]! + 0.7152 * values[i + 1]! + 0.0722 * values[i + 2]!;
      light += y;
      squares += y * y;
    }
    const mean = light / (96 * 64);
    return { mean, deviation: Math.sqrt(squares / (96 * 64) - mean * mean) };
  }, png.toString("base64"));
}

test("fullscreen keeps editing available and room lighting changes all three renderings", async ({
  page,
}) => {
  test.setTimeout(90000);
  await page.setViewportSize({ width: 1440, height: 900 });
  const room = await openRoom(page);
  await expect(room.locator("canvas")).toBeVisible({ timeout: 30000 });
  const saved = () =>
    page.evaluate(() => localStorage.getItem("acta.plan.room.v1"));
  const original = await saved();
  const site = await page.locator("html").getAttribute("class");
  const full = room.getByRole("button", { name: "Layar penuh", exact: true });
  await full.click();
  await expect(room).toHaveAttribute("data-presentation", "expanded");
  await expect(
    page.getByRole("dialog", { name: "Editor ruang layar penuh" }),
  ).toBeVisible();
  expect(
    await page.evaluate(() =>
      document.querySelector(".ap-workspace:popover-open") !== null,
    ),
  ).toBe(true);
  await expect(
    page.getByRole("button", { name: "Equipment", exact: true }),
  ).toBeVisible();
  const dark = room.getByRole("button", { name: "Mode gelap ruang" });
  const measurements: Record<
    string,
    { light: number; dark: number; darkDeviation: number }
  > = {};
  for (const [name, selector] of [
    ["Perspective", "canvas"],
    ["Top view", '[data-testid="plan-floor"]'],
    ["Camera POV", "canvas"],
  ]) {
    await room.getByRole("button", { name, exact: true }).click();
    await expect(dark).toHaveAttribute("aria-pressed", "false");
    const target = room.locator(selector!);
    await expect(target).toBeVisible();
    const light = await imageStats(
      page,
      target,
      name!.split(" ")[0] + "-light",
    );
    await dark.click();
    await expect(room).toHaveAttribute("data-lighting", "dark");
    const low = await imageStats(page, target, name!.split(" ")[0] + "-dark");
    expect(low.mean).toBeLessThan(light.mean - 24);
    expect(low.deviation).toBeGreaterThan(14);
    measurements[name!] = {
      light: light.mean,
      dark: low.mean,
      darkDeviation: low.deviation,
    };
    await dark.click();
  }
  await room.getByRole("button", { name: "Exit POV" }).click();
  await dark.click();
  await room.locator("summary").filter({ hasText: "Layers" }).click();
  await room.getByLabel("Camera FoV").check();
  await room.getByRole("button", { name: "Top view", exact: true }).click();
  await expect(room.getByLabel("Camera FoV")).toBeHidden();
  await expect(room).toHaveAttribute("data-presentation", "expanded");
  await page.keyboard.press("Escape");
  await expect(room).toHaveAttribute("data-presentation", "inline");
  await expect(full).toBeFocused();
  expect(await saved()).toEqual(original);
  expect(await page.locator("html").getAttribute("class")).toBe(site);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(dark).toHaveAttribute("aria-pressed", "true");
  expect(await saved()).toEqual(original);
  if (process.env.PLAN_VIEW_EVIDENCE)
    await writeFile(
      join(process.env.PLAN_VIEW_EVIDENCE, "lighting.json"),
      JSON.stringify(measurements, null, 2) + "\n",
    );
});

test("Room and exit clicks work when the browser refuses to exit native fullscreen", async ({ page }) => {
  await page.addInitScript(() => {
    let native: HTMLElement | null = null;
    Object.defineProperty(document, "fullscreenEnabled", { get: () => true });
    Object.defineProperty(document, "fullscreenElement", { get: () => native });
    HTMLElement.prototype.requestFullscreen = async function () {
      native = this;
      document.dispatchEvent(new Event("fullscreenchange"));
    };
    document.exitFullscreen = () => Promise.reject(new Error("Native exit declined"));
  });
  const room = await openRoom(page);
  const enter = room.getByRole("button", { name: "Layar penuh", exact: true });
  const leave = room.getByRole("button", { name: "Keluar layar penuh" });
  await enter.click();
  await expect(room).toHaveAttribute("data-presentation", "expanded");
  const editor = page.getByRole("dialog", { name: "Editor ruang layar penuh" });
  await editor.getByRole("button", { name: "Equipment", exact: true }).click();
  await editor.getByRole("button", { name: "Room", exact: true }).click();
  const width = editor.getByRole("spinbutton", { name: /^Lebar/ });
  await width.fill("7");
  await width.press("Enter");
  await leave.click();
  await expect(room).toHaveAttribute("data-presentation", "inline");
  await expect(width).toHaveCount(0);
  await expect(page.getByRole("spinbutton", { name: /^Lebar/ })).toHaveValue("7");
  await expect(enter).toBeFocused();
  await enter.click();
  await room.locator("summary").filter({ hasText: "Layers" }).click();
  await room.getByLabel("Camera FoV").focus();
  await page.keyboard.press("Escape");
  await expect(room.getByLabel("Camera FoV")).toBeHidden();
  await expect(room).toHaveAttribute("data-presentation", "expanded");
  await page.keyboard.press("Escape");
  await expect(enter).toBeFocused();
  expect(await page.locator("[inert]").count()).toBe(0);
});

test.describe("touch viewport", () => {
  test.use({ hasTouch: true, isMobile: true });
  for (const [width, height] of [[320, 675], [667, 375]] as const) {
    test(`touch ${width}×${height} reopens a collapsed inspector in expanded fullscreen`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height });
      await page.addInitScript(() =>
        Object.defineProperty(HTMLElement.prototype, "requestFullscreen", {
          value: () =>
            Promise.reject(
              new DOMException("Fullscreen denied", "NotAllowedError"),
            ),
        }),
      );
      const room = await openRoom(page);
      await page.getByRole("button", { name: "Ringkas panel" }).tap();
      await expect(page.getByRole("spinbutton", { name: /^Lebar/ })).toBeHidden();
      await page.locator(".ap-page").evaluate((el) => { el.style.transform = "translateZ(0)"; });
      const full = room.getByRole("button", { name: "Layar penuh", exact: true });
      await full.tap();
      await expect(room).toHaveAttribute("data-presentation", "expanded");
      const dialog = page.getByRole("dialog", {
        name: "Editor ruang layar penuh",
      });
      await expect(dialog).toBeVisible();
      const rect = await dialog.boundingBox();
      expect(rect!.width).toBe(width);
      expect(rect!.y).toBe(0);
      expect(rect!.height).toBe(height);
      expect(await dialog.evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(
        true,
      );
      const panel = room.getByRole("button", { name: "Panel editor" });
      await expect(panel).toHaveAttribute("aria-pressed", "false");
      await dialog.getByRole("button", { name: "Room", exact: true }).tap();
      await expect(panel).toHaveAttribute("aria-pressed", "true");
      const field = dialog.getByRole("spinbutton", { name: /^Lebar/ });
      await field.tap();
      await expect(field).toBeFocused();
      await expect(dialog.locator(".ap-sheet-toggle")).toBeHidden();
      await room.getByRole("button", { name: "Keluar layar penuh" }).tap();
      await expect(page.getByRole("button", { name: "Ringkas panel" })).toBeVisible();
      await full.tap();
      await panel.tap();
      await dialog.getByRole("button", { name: "Equipment", exact: true }).tap();
      await expect(dialog.getByLabel("Objek terpilih")).toBeVisible();
      await room.getByRole("button", { name: "Camera POV", exact: true }).tap();
      await dialog.locator(".ap-panel-body").getByText("Tambah objek", { exact: true }).tap();
      await expect(dialog.getByLabel("Jenis objek")).toBeVisible();
      await panel.tap();
      await room.getByRole("button", { name: "Top view" }).tap();
      await room.locator("summary").filter({ hasText: "Layers" }).tap();
      await room.getByLabel("Audio coverage").check();
      await room.getByRole("button", { name: "Mode gelap ruang" }).tap();
      await expect(room.getByLabel("Audio coverage")).toBeHidden();
      await expect(room).toHaveAttribute("data-lighting", "dark");
      if (process.env.PLAN_VIEW_EVIDENCE) {
        await mkdir(process.env.PLAN_VIEW_EVIDENCE, { recursive: true });
        await dialog.screenshot({
          path: join(process.env.PLAN_VIEW_EVIDENCE, width === 320 ? "mobile-fullscreen.png" : "landscape-fullscreen.png"),
        });
      }
      await room.getByRole("button", { name: "Keluar layar penuh" }).tap();
      await expect(full).toBeFocused();
      expect(
        await page.evaluate(() => document.querySelectorAll("[inert]").length),
      ).toBe(0);
    });
  }
});
