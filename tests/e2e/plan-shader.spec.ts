import { expect, test } from "@playwright/test";
import type { RoomDocument } from "@/lib/plan/model";

test.use({
  launchOptions: {
    executablePath: process.env.PLAN_CHROME_PATH,
    args: ["--enable-unsafe-swiftshader", "--disable-crashpad-for-testing"],
  },
});

declare global {
  interface Window {
    planShaderProbe: {
      reject: boolean;
      failedLinks: number;
      goodLinks: number;
      goodDraws: number;
    };
  }
}

test("a failed GPU program switches to the editable floor plan and retries with the same room", async ({
  page,
  context,
  baseURL,
}, info) => {
  test.setTimeout(100_000);
  await context.route("**/*", (route) => {
    if (
      new URL(route.request().url()).origin !== new URL(baseURL!).origin ||
      !["GET", "HEAD", "OPTIONS"].includes(route.request().method())
    )
      return route.abort();
    return route.continue();
  });
  const shaderErrors: string[] = [];
  page.on("console", (message) => {
    if (
      message.type() === "error" &&
      message.text().includes("WebGLProgram: Shader Error")
    )
      shaderErrors.push(message.text());
  });
  await page.addInitScript(() => {
    const probe = (window.planShaderProbe = {
      reject: true,
      failedLinks: 0,
      goodLinks: 0,
      goodDraws: 0,
    });
    const api = WebGL2RenderingContext.prototype;
    const shaderSource = api.shaderSource;
    api.shaderSource = function (shader, source) {
      // Feed invalid GLSL to the real driver. Keep linkProgram, status and all DOM events genuine.
      shaderSource.call(
        this,
        shader,
        probe.reject
          ? source + "\n#error Forced local test compilation failure\n"
          : source,
      );
    };
    const link = api.linkProgram;
    api.linkProgram = function (program) {
      link.call(this, program);
      if (this.getProgramParameter(program, this.LINK_STATUS))
        probe.goodLinks++;
      else probe.failedLinks++;
    };
    const draw = api.drawElementsInstanced;
    api.drawElementsInstanced = function (...args) {
      draw.call(this, ...args);
      if (!probe.reject) probe.goodDraws++;
    };
  });
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  const viewport = page.getByTestId("room-viewport");
  await expect(
    viewport.getByRole("button", { name: "Coba 3D lagi" }),
  ).toBeVisible({ timeout: 45000 });
  await expect(viewport).toHaveAttribute("data-view", "top");
  await expect(viewport.locator("canvas")).toHaveCount(0);
  const seat = viewport.locator('[data-entity-id="chair-1"]');
  await seat.focus();
  await page.keyboard.press("Enter");
  const x = page.getByRole("spinbutton", { name: /^X / });
  await x.fill("-1.42");
  await x.press("Enter");
  const doc = () =>
    page.evaluate(
      () =>
        JSON.parse(localStorage.getItem("acta.plan.room.v1")!) as RoomDocument,
    );
  await expect
    .poll(async () => (await doc()).entities.find((e) => e.id === "chair-1")?.x)
    .toBe(-1.42);
  const before = await doc();
  await page.evaluate(() => {
    window.planShaderProbe.reject = false;
  });
  await viewport.getByRole("button", { name: "Coba 3D lagi" }).click();
  await expect(viewport).toHaveAttribute("data-view", "perspective");
  await page.waitForFunction(() => window.planShaderProbe.goodDraws > 0, null, {
    timeout: 35000,
  });
  await expect(viewport.locator("canvas")).toHaveCount(1);
  expect(await doc()).toEqual(before);
  const probe = await page.evaluate(() => window.planShaderProbe);
  expect(probe.failedLinks).toBeGreaterThan(0);
  expect(probe.goodLinks).toBeGreaterThan(0);
  expect(shaderErrors).toHaveLength(0);
  await info.attach("WebGL shader recovery", {
    body: JSON.stringify({
      failedLinks: probe.failedLinks,
      successfulRetryLinks: probe.goodLinks,
      successfulRetryDraws: probe.goodDraws,
      editedChairX: -1.42,
      roomUnchangedAcrossRetry: true,
      defaultShaderErrorLogs: shaderErrors.length,
    }),
    contentType: "application/json",
  });
});
