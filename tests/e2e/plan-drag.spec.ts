import { expect, test, type Page } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";

async function changedPixels(page: Page, before: Buffer, after: Buffer) {
  return page.evaluate(
    async ([first, second]) => {
      const pixels = async (encoded: string) => {
        const image = new Image();
        image.src = "data:image/png;base64," + encoded;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = image.width;
        canvas.height = image.height;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(image, 0, 0);
        return ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      };
      const a = await pixels(first);
      const b = await pixels(second);
      if (a.length !== b.length)
        throw Error("The view changed size during the drag.");
      let changed = 0;
      for (let i = 0; i < a.length; i += 4) {
        if (
          Math.max(
            Math.abs(a[i]! - b[i]!),
            Math.abs(a[i + 1]! - b[i + 1]!),
            Math.abs(a[i + 2]! - b[i + 2]!),
          ) > 12
        )
          changed++;
      }
      return changed;
    },
    [before.toString("base64"), after.toString("base64")] as const,
  );
}

async function saveEvidence(name: string, image: Buffer) {
  const dir = process.env.PLAN_DRAG_EVIDENCE;
  if (dir) {
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, name + ".png"), image);
  }
}

test("drag keeps the same furniture silhouette in both views", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route("**/*", (r) =>
    ["GET", "HEAD", "OPTIONS"].includes(r.request().method())
      ? r.continue()
      : r.abort(),
  );
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  const viewport = page.getByTestId("room-viewport");
  await viewport.getByRole("button", { name: "Top view" }).click();
  const floor = viewport.getByTestId("plan-floor");
  await floor.scrollIntoViewIfNeeded();
  const chair = floor.locator('[data-entity-id="chair-4"]');
  const chosen = page.getByLabel("Objek terpilih");
  const undo = page.getByRole("button", { name: "Undo", exact: true });
  const baseline = await floor.screenshot();
  const pos = await chair.evaluate((el) => {
    const m = (el as unknown as SVGGraphicsElement).getScreenCTM()!;
    return { x: m.e, y: m.f };
  });
  await page.mouse.move(pos.x, pos.y);
  await page.mouse.down();
  await expect(chosen).toHaveValue("chair-4");
  await expect(chair).toHaveAttribute("aria-pressed", "true");
  // Native outlines on a metre-based SVG used to cover more than 30,000 pixels.
  const selected = await floor.screenshot();
  expect(await changedPixels(page, baseline, selected)).toBeLessThan(900);
  await page.mouse.move(pos.x + 49, pos.y + 25, { steps: 7 });
  const during = await floor.screenshot();
  expect(await changedPixels(page, selected, during)).toBeGreaterThan(200);
  expect(await changedPixels(page, baseline, during)).toBeLessThan(1800);
  await page.mouse.up();
  await expect(undo).toBeEnabled();
  expect(
    await changedPixels(page, during, await floor.screenshot()),
  ).toBeLessThan(12);
  await saveEvidence("drag-chair-top", during);
  await undo.click();
  await expect(undo).toBeDisabled();
  // Keyboard focus also needs its own visible, screen-sized outline.
  await chair.focus();
  await page.keyboard.press("Enter");
  expect(await chair.evaluate((el) => el.matches(":focus-visible"))).toBe(true);
  const focus = await floor.screenshot();
  expect(await changedPixels(page, baseline, focus)).toBeGreaterThan(12);
  expect(await changedPixels(page, baseline, focus)).toBeLessThan(900);

  await viewport
    .getByRole("button", { name: "Perspective", exact: true })
    .click();
  const canvas = viewport.locator("canvas");
  await expect(canvas).toBeVisible();
  await viewport.getByRole("button", { name: "Move objects" }).click();
  const bounds = (await canvas.boundingBox())!;
  let grabbed = false;
  for (const [u, v] of [
    [0.455, 0.565],
    [0.5, 0.5],
    [0.445, 0.6],
    [0.47, 0.54],
    [0.52, 0.48],
  ]) {
    const x = bounds.x + bounds.width * u!;
    const y = bounds.y + bounds.height * v!;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.evaluate(
      () =>
        new Promise<void>((r) =>
          requestAnimationFrame(() => requestAnimationFrame(() => r())),
        ),
    );
    if ((await chosen.inputValue()) !== "table-1") {
      await page.mouse.up();
      continue;
    }
    grabbed = true;
    const stationary = await canvas.screenshot();
    await page.mouse.move(x + 57, y + 18, { steps: 8 });
    const moving = await canvas.screenshot();
    expect(await changedPixels(page, stationary, moving)).toBeGreaterThan(350);
    await page.mouse.up();
    await expect(undo).toBeEnabled();
    const committed = await canvas.screenshot();
    // A temporary sphere, wire box or substitute would disappear on release.
    expect(await changedPixels(page, moving, committed)).toBeLessThan(30);
    await saveEvidence("drag-table-perspective", moving);
    break;
  }
  expect(grabbed, "The tabletop can be grabbed at its visible surface").toBe(
    true,
  );
  await viewport.getByRole("button", { name: "Top view" }).click();
  await expect(floor.locator('[data-entity-id="table-1"]')).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await undo.click();
  await expect(undo).toBeDisabled();
});
