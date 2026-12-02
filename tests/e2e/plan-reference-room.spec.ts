import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import type { RoomDocument } from "@/lib/plan/model";

test("catalog reference room opens from File and Undo restores the previous room", async ({ page, context, baseURL }) => {
  const localOrigin = new URL(baseURL!).origin;
  await context.route("**/*", (route) => {
    const req = route.request();
    return new URL(req.url()).origin === localOrigin && ["GET", "HEAD"].includes(req.method()) ? route.continue() : route.abort();
  });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  const saved = () => page.evaluate((): RoomDocument | null => JSON.parse(localStorage.getItem("acta.plan.room.v1") ?? "null"));
  await expect.poll(saved).not.toBeNull();
  const before = await saved();
  await page.locator(".ap-files summary").click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Buka ruang acuan katalog" }).click();
  await expect.poll(async () => (await saved())?.entities.filter((e) => !e.profileId.startsWith("generic-")).length).toBe(3);
  const room = page.getByTestId("room-viewport");
  const panel = page.locator(".ap-panel");
  await panel.getByRole("button", { name: "Analysis", exact: true }).click();
  await panel.getByLabel("Bidang analisis").selectOption("microphone");
  await expect(panel.getByText("Radius ideal / maksimum", { exact: true })).toBeVisible();
  await room.getByRole("button", { name: "Layar penuh", exact: true }).click();
  await expect(room).toHaveAttribute("data-presentation", /native|expanded/);
  await room.locator("summary").filter({ hasText: "Layers" }).click();
  await room.getByLabel("Audio coverage").check();
  await room.locator("summary").filter({ hasText: "Layers" }).click();
  const output = process.env.PLAN_BENCHMARK_EVIDENCE;
  if (output) {
    await mkdir(output, { recursive: true });
    await page.screenshot({ path: join(output, "catalog-room-light.png") });
    await writeFile(join(output, "catalog-room.json"), JSON.stringify(await saved(), null, 2) + "\n");
  }
  await room.getByRole("button", { name: "Mode gelap ruang" }).click();
  await expect(room).toHaveAttribute("data-lighting", "dark");
  if (output) await page.screenshot({ path: join(output, "catalog-room-dark.png") });
  await room.getByRole("button", { name: "Keluar layar penuh" }).click();
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect.poll(saved).toEqual(before);
});

// Read the perspective projection actually uploaded by Three.js, after the camera and canvas resize.
// This catches a renderer silently substituting the 16:9 video aspect for the two optical angles.
test("rendered Telycam POV matches both published lens angles at wide and tele", async ({ page }) => {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    const getLocation = gl.getUniformLocation;
    const writeMatrix = gl.uniformMatrix4fv;
    const projections = new WeakSet<WebGLUniformLocation>();
    gl.getUniformLocation = function (program, name) {
      const location = getLocation.call(this, program, name);
      if (location && name === "projectionMatrix") projections.add(location);
      return location;
    };
    gl.uniformMatrix4fv = function (...args: Parameters<typeof writeMatrix>) {
      const [location, , matrix] = args;
      if (location && projections.has(location)) {
        const values = Array.from(matrix);
        const angle = (scale: number) => 360 / Math.PI * Math.atan(1 / scale);
        if (values[11] === -1) Object.assign(window, { observedOptics: [angle(values[0]!), angle(values[5]!)] });
      }
      return writeMatrix.apply(this, args);
    };
  });
  await page.route("**/*", (route) => ["GET", "HEAD"].includes(route.request().method()) ? route.continue() : route.abort());
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  await page.locator(".ap-files summary").click();
  page.once("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Buka ruang acuan katalog" }).click();
  const room = page.getByTestId("room-viewport");
  await room.getByRole("button", { name: "Camera POV" }).click();
  const angles = () => page.evaluate(() => (window as Window & { observedOptics?: number[] }).observedOptics?.map((n) => Number(n.toFixed(5))));
  await expect.poll(angles, { timeout: 15_000 }).toEqual([60, 34.14]);
  const wideDegrees = await angles();
  const panel = page.locator(".ap-panel");
  await panel.getByRole("button", { name: "Equipment", exact: true }).click();
  await panel.getByLabel("Objek terpilih").selectOption("camera-1");
  await panel.getByText("Ukuran & parameter", { exact: true }).click();
  await panel.getByLabel("Zoom optik").selectOption("tele");
  await expect.poll(angles, { timeout: 15_000 }).toEqual([3.2, 1.12]);
  const sensor = await room.locator("canvas").boundingBox();
  expect(sensor!.width / sensor!.height).toBeCloseTo(16 / 9, 1);
  if (process.env.PLAN_BENCHMARK_EVIDENCE) {
    await mkdir(process.env.PLAN_BENCHMARK_EVIDENCE, { recursive: true });
    await writeFile(join(process.env.PLAN_BENCHMARK_EVIDENCE, "rendered-camera.json"), JSON.stringify({ wideDegrees, teleDegrees: await angles(), rasterAspect: sensor!.width / sensor!.height }, null, 2) + "\n");
  }
  // Isolate installation tilt from the reference room’s downward motor setting before comparing the glyph.
  await room.getByRole("button", { name: "Home PTZ" }).click();
  await room.getByRole("button", { name: "Top view" }).click();
  const glyph = room.locator('[data-entity-id="camera-1"]');
  const tilt = panel.getByRole("spinbutton", { name: /^Elevasi/ });
  for (const [degrees, depth, lens] of [[45, 0.277893, 0.077782], [90, 0.173, 0]] as const) {
    await tilt.fill(String(degrees));
    await tilt.press("Enter");
    const body = glyph.locator(":scope > g > g > rect");
    const lensMark = glyph.locator(":scope > g > g > path");
    await expect.poll(async () => Number(await body.getAttribute("height"))).toBeCloseTo(depth, 6);
    const location = (await lensMark.getAttribute("d"))!.split(" ");
    expect(Number(location[2])).toBeCloseTo(lens, 6);
  }

});
