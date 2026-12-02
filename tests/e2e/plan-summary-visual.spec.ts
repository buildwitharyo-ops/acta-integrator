import { expect, test, type Page } from "@playwright/test";

// The GPU path uses the browser's normal WebGL renderer, including on headless hardware.
test.use({
  launchOptions: {
    executablePath: process.env.PLAN_CHROME_PATH,
    args: ["--enable-unsafe-swiftshader", "--disable-crashpad-for-testing"],
  },
});

test.beforeEach(async ({ context, baseURL }) => {
  await context.route("**/*", (route) => {
    const request = route.request();
    if (
      new URL(request.url()).origin !== new URL(baseURL!).origin ||
      !["GET", "HEAD", "OPTIONS"].includes(request.method())
    )
      return route.abort();
    return route.continue();
  });
  await context.addInitScript(() => {
    window.print = () => {
      const figure = document.querySelector<HTMLElement>(".ap-print figure");
      const image = figure?.querySelector("img");
      document.documentElement.dataset.printedRoom =
        image?.complete && image.naturalWidth
          ? "3d"
          : figure?.querySelector("svg [data-object]")
            ? "floor"
            : "empty";
    };
  });
});

async function readPerspective(page: Page) {
  const image = page
    .getByRole("dialog")
    .locator('figure[data-summary-view="3d"] img');
  await expect(image).toBeVisible({ timeout: 30_000 });
  const pixels = await image.evaluate((el: HTMLImageElement) => {
    const canvas = document.createElement("canvas");
    canvas.width = 24;
    canvas.height = 14;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(el, 0, 0, 24, 14);
    const rgba = ctx.getImageData(0, 0, 24, 14).data;
    const rgb = [];
    for (let i = 0; i < rgba.length; i += 4)
      rgb.push(rgba[i]! * 65536 + rgba[i + 1]! * 256 + rgba[i + 2]!);
    return {
      rgb,
      width: el.naturalWidth,
      height: el.naturalHeight,
      printMatches:
        el.src ===
        document.querySelector<HTMLImageElement>(".ap-print figure img")?.src,
    };
  });
  expect(pixels.width).toBe(1152);
  expect(pixels.height).toBe(648);
  expect(pixels.printMatches).toBe(true);
  expect(new Set(pixels.rgb).size).toBeGreaterThan(32);
  return pixels.rgb;
}

test("room summary captures the configured room from perspective, top, and installed camera views and prints a decoded image", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  const open = page.getByRole("button", { name: "Room summary" });
  const dialog = page.getByRole("dialog");
  const viewport = page.getByTestId("room-viewport");
  await open.click();
  await dialog.getByRole("button", { name: "Cetak / PDF" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-printed-room",
    "3d",
    { timeout: 30000 },
  );
  const initial = await readPerspective(page);
  await dialog.getByRole("button", { name: "Tutup" }).click();
  await viewport.getByRole("button", { name: "Top view" }).click();
  await open.click();
  expect(await readPerspective(page)).toEqual(initial);
  await dialog.getByRole("button", { name: "Tutup" }).click();
  await expect(viewport).toHaveAttribute("data-view", "top");
  await page.getByText("Material & akustik", { exact: true }).click();
  const floor = page.getByRole("combobox", { name: "Lantai" });
  await floor.selectOption(
    (await floor.inputValue()) === "kayu" ? "keramik" : "kayu",
  );
  await open.click();
  const changedFinish = await readPerspective(page);
  expect(changedFinish).not.toEqual(initial);
  await dialog.getByRole("button", { name: "Tutup" }).click();
  const width = page.getByRole("spinbutton", { name: /^Lebar/ }).first();
  await width.fill("9.75");
  await width.press("Enter");
  await viewport.getByRole("button", { name: "Camera POV" }).click();
  await open.click();
  expect(await readPerspective(page)).not.toEqual(changedFinish);
  await expect(dialog.locator("figcaption")).toContainText("9,75 ×");
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".ap-print figure img")).toBeVisible();
  await page.emulateMedia({ media: "screen" });
  await dialog.getByRole("button", { name: "Tutup" }).click();
  await expect(viewport).toHaveAttribute("data-view", "camera");
});

test("without WebGL, the on-screen and printable summary both retain the actual equipment plan", async ({
  page,
}) => {
  test.setTimeout(80_000);
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (
      this: HTMLCanvasElement,
      id: string,
      ...args: unknown[]
    ) {
      if (id.includes("webgl")) return null;
      return Reflect.apply(getContext, this, [id, ...args]);
    } as typeof getContext;
  });
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  await expect(page.getByRole("button", { name: "Coba 3D lagi" })).toBeVisible({
    timeout: 30000,
  });
  await page.getByRole("button", { name: "Room summary" }).click();
  const dialog = page.getByRole("dialog");
  const floor = dialog.getByRole("img", {
    name: "Denah konfigurasi ruang saat ini",
  });
  await expect(floor).toBeVisible();
  const info = await floor.evaluate((svg) => {
    const room = JSON.parse(localStorage.getItem("acta.plan.room.v1")!);
    return {
      ids: Array.from(svg.querySelectorAll("[data-object]"), (el) =>
        el.getAttribute("data-object"),
      ).sort(),
      expected: room.entities.map((e: { id: string }) => e.id).sort(),
      printMatches:
        svg.outerHTML ===
        document.querySelector(".ap-print figure svg")?.outerHTML,
    };
  });
  expect(info.ids).toEqual(info.expected);
  expect(info.printMatches).toBe(true);
  await dialog.getByRole("button", { name: "Cetak / PDF" }).click();
  await expect(page.locator("html")).toHaveAttribute(
    "data-printed-room",
    "floor",
    { timeout: 20000 },
  );
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".ap-print figure svg")).toBeVisible();
});
