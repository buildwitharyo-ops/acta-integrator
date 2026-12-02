// Run against an existing local preview. Browser instrumentation stays inside the test context.
import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3246");
if (!["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname))
  throw Error("Use a local preview.");
const out = process.argv[3] ?? "docs/plan/evidence/scene";
await mkdir(out, { recursive: true });
const browser = await chromium.launch({
  channel: process.env.PLAN_BROWSER_CHANNEL ?? "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const report = {
  origin: origin.origin,
  browser: browser.version(),
  conditions:
    "Headless Chromium, 1440 × 900 CSS px, DPR 1. No physical mobile benchmark.",
  checks: {},
  screenshots: [],
};
const contexts = [];
async function context() {
  const c = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
  });
  contexts.push(c);
  await c.route("**/*", (route) =>
    ["GET", "HEAD", "OPTIONS"].includes(route.request().method()) &&
    !route.request().url().includes("wa.me/")
      ? route.continue()
      : route.abort(),
  );
  return c;
}
function instrument() {
  const pointerListeners = {
    pointermove: new Set(),
    pointerup: new Set(),
    pointercancel: new Set(),
  };
  const data = {
    draws: 0,
    watch: 0,
    latency: null,
    contexts: [],
    pointerListeners,
  };
  for (const action of ["addEventListener", "removeEventListener"]) {
    const native = window[action];
    window[action] = function (type, handler, ...options) {
      if (Object.hasOwn(pointerListeners, type))
        pointerListeners[type][
          action === "addEventListener" ? "add" : "delete"
        ](handler);
      return native.call(this, type, handler, ...options);
    };
  }
  window.__roomRenderTest = data;
  if (typeof WebGL2RenderingContext === "undefined") return;
  for (const name of [
    "drawElements",
    "drawArrays",
    "drawElementsInstanced",
    "drawArraysInstanced",
  ]) {
    const proto = WebGL2RenderingContext.prototype;
    const draw = proto[name];
    proto[name] = function (...args) {
      if (this.canvas.closest?.('[data-testid="room-viewport"]')) {
        if (!data.contexts.includes(this)) data.contexts.push(this);
        data.draws++;
        if (data.watch) {
          data.latency = performance.now() - data.watch;
          data.watch = 0;
        }
      }
      return draw.apply(this, args);
    };
  }
}
const verdict = (id, details) => {
  report.checks[id] = details;
  console.log("PASS", id);
};
async function shot(locator, name) {
  await locator.screenshot({
    path: join(out, name + ".png"),
    animations: "disabled",
  });
  report.screenshots.push(name + ".png");
}
async function value(page) {
  return page.evaluate(() =>
    JSON.parse(localStorage.getItem("acta.plan.room.v1")),
  );
}
async function saved(page) {
  await page.getByText("Tersimpan di perangkat ini", { exact: true }).waitFor();
}
async function drift(page, id, x) {
  await page.waitForFunction(
    ([id, x]) =>
      Math.abs(
        JSON.parse(localStorage.getItem("acta.plan.room.v1")).entities.find(
          (e) => e.id === id,
        ).x - x,
      ) > 0.01,
    [id, x],
  );
}
async function ready(page) {
  await page.waitForFunction(() => window.__roomRenderTest.draws > 0);
  await page.getByTestId("room-viewport").scrollIntoViewIfNeeded();
}
async function editor(page) {
  await page.goto(new URL("/plan", origin).href, {
    waitUntil: "domcontentloaded",
    timeout: 120000,
  });
  await page.getByTestId("room-viewport").waitFor({ timeout: 90000 });
}
let page;
try {
  const c = await context();
  await c.addInitScript(instrument);
  page = await c.newPage();
  page.setDefaultTimeout(60000);
  const requests = [];
  page.on("response", (res) => requests.push(res.url()));
  await editor(page);
  await ready(page);
  await saved(page);
  const viewport = page.getByTestId("room-viewport"),
    canvas = viewport.locator("canvas");
  assert.equal(await viewport.getAttribute("data-view"), "perspective");
  assert.equal(await canvas.count(), 1);
  await shot(viewport, "perspective");
  const gpu = await canvas.evaluate((canvas) => {
    const gl = canvas.getContext("webgl2"),
      ext = gl.getExtension("WEBGL_debug_renderer_info");
    return ext
      ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)
      : gl.getParameter(gl.RENDERER);
  });
  verdict("V01 actual 3D default", { gpu });
  const canvasBox = await canvas.boundingBox();
  // The default cutaway frames the table near the centre of the visible canvas.
  const table = (await value(page)).entities.find((e) => e.kind === "table");
  await viewport.getByRole("button", { name: "Move objects" }).click();
  let startTable = null;
  // Resolve a visible patch of tabletop using actual hit testing. The mic also sits near its centre.
  for (const [u, v] of [
    [0.455, 0.565],
    [0.5, 0.5],
    [0.445, 0.6],
    [0.47, 0.54],
    [0.52, 0.48],
  ]) {
    const x = canvasBox.x + canvasBox.width * u,
      y = canvasBox.y + canvasBox.height * v;
    await page.mouse.click(x, y);
    const chosen = page.getByLabel("Objek terpilih");
    if ((await chosen.count()) && (await chosen.inputValue()) === table.id) {
      startTable = { x, y };
      break;
    }
  }
  assert.ok(
    startTable,
    "The default room's visible tabletop can be selected in 3D",
  );
  const { x: tx, y: ty } = startTable;
  await page.mouse.move(tx, ty);
  await page.mouse.down();
  await page.mouse.move(tx + 34, ty + 10, { steps: 9 });
  await page.mouse.up();
  await drift(page, table.id, table.x);
  const shifted = (await value(page)).entities.find((e) => e.id === table.id);
  assert.equal(await page.getByLabel("Objek terpilih").inputValue(), table.id);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await page.waitForFunction(
    (x) =>
      JSON.parse(localStorage.getItem("acta.plan.room.v1")).entities.find(
        (e) => e.kind === "table",
      ).x === x,
    table.x,
  );
  assert.ok(
    await page.getByRole("button", { name: "Undo", exact: true }).isDisabled(),
  );
  await viewport.getByRole("button", { name: "Move objects" }).click();
  verdict("V03 3D drag from the scene", {
    before: [table.x, table.z],
    after: [shifted.x, shifted.z],
    undoEntries: 1,
  });
  // Rotate the room, then compare the actual rendered orbit image around an installed POV visit.
  const sx = canvasBox.x + canvasBox.width * 0.68,
    sy = canvasBox.y + canvasBox.height * 0.63;
  await page.mouse.move(sx, sy);
  await page.mouse.down();
  await page.mouse.move(sx + 52, sy - 15, { steps: 6 });
  await page.mouse.up();
  await page.waitForTimeout(160);
  const orbitBefore = await canvas.screenshot();
  await viewport.getByRole("button", { name: "Camera POV" }).click();
  assert.equal(await viewport.getAttribute("data-view"), "camera");
  await page.waitForFunction(() => {
    const b = document
      .querySelector('[data-testid="room-viewport"] canvas')
      ?.getBoundingClientRect();
    return b && Math.abs(b.width / b.height - 16 / 9) < 0.02;
  });
  const sensor = await canvas.boundingBox();
  assert.ok(Math.abs(sensor.width / sensor.height - 16 / 9) < 0.02);
  assert.equal(await canvas.count(), 1);
  await shot(viewport, "installed-camera");
  assert.equal((await canvas.screenshot()).equals(orbitBefore), false);
  await viewport.getByRole("button", { name: "Exit POV" }).click();
  await page.waitForTimeout(150);
  assert.ok(
    orbitBefore.equals(await canvas.screenshot()),
    "Previous orbit image changed after leaving POV",
  );
  verdict("V05 installed POV and previous orbit", {
    sensorWidth: sensor.width,
    sensorHeight: sensor.height,
    orbitPixelsRestored: true,
  });
  const cameraId = (await value(page)).entities.find(
    (e) => e.kind === "camera",
  ).id;
  await page.getByRole("button", { name: "Equipment", exact: true }).click();
  await page.getByLabel("Objek terpilih").selectOption(cameraId);
  await viewport.getByRole("button", { name: "Camera POV" }).click();
  await page.waitForTimeout(150);
  const facingSeats = await canvas.screenshot();
  const yaw = page.getByRole("spinbutton", { name: /^Rotasi/ });
  await yaw.fill("180");
  await yaw.press("Enter");
  await page.waitForFunction(
    (id) =>
      Math.abs(
        JSON.parse(localStorage.getItem("acta.plan.room.v1")).entities.find(
          (e) => e.id === id,
        ).yaw,
      ) > 3,
    cameraId,
  );
  const facingAway = await canvas.screenshot();
  assert.ok(
    !facingSeats.equals(facingAway),
    "Camera image must follow the installed camera's yaw",
  );
  await page.getByRole("button", { name: "Analysis", exact: true }).click();
  await page.getByLabel("Bidang analisis").selectOption("camera");
  assert.match(await page.locator(".ap-finding").innerText(), /0 \/ 8/);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await viewport.getByRole("button", { name: "Exit POV" }).click();
  verdict("V05 actual pose drives camera image and seat analysis", {
    rotatedDegrees: 180,
    eyesInside: 0,
    eyesTested: 8,
  });
  await viewport.getByRole("button", { name: "Top view" }).click();
  const floor = viewport.getByTestId("plan-floor");
  const seat = floor.locator('[data-entity-id="chair-1"]');
  const original = (await value(page)).entities.find((e) => e.id === "chair-1");
  await viewport.locator("summary").filter({ hasText: "Layers" }).click();
  await viewport.getByLabel("Viewing lines", { exact: true }).check();
  await viewport.locator("summary").filter({ hasText: "Layers" }).click();
  const ray = floor.locator("line").first();
  const rayBefore = Number(await ray.getAttribute("x2"));
  const start = await seat.evaluate((el) => {
    const p = new DOMPoint(0, 0).matrixTransform(el.getScreenCTM());
    return { x: p.x, y: p.y };
  });
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  await page.mouse.move(start.x - 26, start.y + 19, { steps: 12 });
  await page.waitForFunction(
    (x) =>
      Math.abs(
        Number(
          document
            .querySelector('[data-testid="plan-floor"] line')
            .getAttribute("x2"),
        ) - x,
      ) > 0.1,
    rayBefore,
  );
  const rayDuring = Number(await ray.getAttribute("x2"));
  assert.equal(
    (await value(page)).entities.find((e) => e.id === original.id).x,
    original.x,
  );
  await page.mouse.up();
  await drift(page, original.id, original.x);
  const moved = (await value(page)).entities.find((e) => e.id === original.id);
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await page.waitForFunction(
    (x) =>
      JSON.parse(localStorage.getItem("acta.plan.room.v1")).entities.find(
        (e) => e.id === "chair-1",
      ).x === x,
    original.x,
  );
  assert.ok(
    await page.getByRole("button", { name: "Undo", exact: true }).isDisabled(),
  );
  await page.getByRole("button", { name: "Redo", exact: true }).click();
  await drift(page, original.id, original.x);
  const redone = (await value(page)).entities.find((e) => e.id === original.id);
  assert.deepEqual(redone, moved);
  verdict("V03 drag and history", {
    before: [original.x, original.z],
    after: [moved.x, moved.z],
    dragSteps: 12,
    transientViewingLineX: rayDuring,
    undoEntries: 1,
  });
  await viewport.locator("summary").filter({ hasText: "Layers" }).click();
  for (const label of [
    "Viewing lines",
    "Camera FoV",
    "Audio coverage",
    "Projection",
  ])
    await viewport.getByLabel(label, { exact: true }).check();
  await viewport.locator("summary").filter({ hasText: "Layers" }).click();
  assert.ok((await floor.locator("line").count()) > 20);
  await shot(viewport, "floor-overlays");
  await viewport.getByRole("button", { name: "Camera POV" }).click();
  await viewport.getByRole("button", { name: "Exit POV" }).click();
  assert.equal(await viewport.getAttribute("data-view"), "top");
  verdict("V05 coverage and previous top view", {
    overlaySegments: await floor.locator("line").count(),
  });
  await viewport
    .getByRole("button", { name: "Perspective", exact: true })
    .click();
  await page.getByRole("button", { name: "Room", exact: true }).click();
  const width = page.getByRole("spinbutton", { name: /^Lebar/ });
  const base = Number(await width.inputValue());
  const latencies = [];
  for (const delta of [0.1, 0.2, 0.3]) {
    await width.fill(String(base + delta));
    await width.evaluate((el) => {
      window.__roomRenderTest.watch = performance.now();
      window.__roomRenderTest.latency = null;
      el.blur();
    });
    await page.waitForFunction(() => window.__roomRenderTest.latency !== null);
    latencies.push(
      await page.evaluate(() => +window.__roomRenderTest.latency.toFixed(1)),
    );
  }
  await page.waitForTimeout(500);
  const before = await page.evaluate(() => window.__roomRenderTest.draws);
  await page.waitForTimeout(1000);
  const idle =
    (await page.evaluate(() => window.__roomRenderTest.draws)) - before;
  assert.equal(idle, 0);
  verdict("V16 idle and input-to-draw", {
    drawCallsDuringOneIdleSecond: idle,
    widthCommitToFirstGpuDrawMs: latencies,
  });
  const extAssets = requests.filter((s) =>
    /\.(glb|gltf|ktx2|basis|hdr|exr)(\?|$)/i.test(s),
  );
  assert.deepEqual(extAssets, []);
  verdict("V16 procedural download budget", {
    transferredModelOrTextureBytes: 0,
    modelRequests: extAssets,
  });
  // Simulate a real driver event with the WebGL extension while a modified room is open.
  const prior = await value(page);
  await canvas.evaluate((canvas) => {
    const extension = canvas
      .getContext("webgl2")
      .getExtension("WEBGL_lose_context");
    if (!extension) throw Error("WEBGL_lose_context unavailable");
    extension.loseContext();
  });
  await viewport.getByRole("button", { name: "Coba 3D lagi" }).waitFor();
  assert.equal(await viewport.getAttribute("data-view"), "top");
  assert.equal(
    await floor.locator("[data-entity-id]").count(),
    prior.entities.length,
  );
  assert.deepEqual(await value(page), prior);
  await shot(viewport, "context-loss");
  const draws = await page.evaluate(() => window.__roomRenderTest.draws);
  await viewport.getByRole("button", { name: "Coba 3D lagi" }).click();
  await page.waitForFunction((n) => window.__roomRenderTest.draws > n, draws);
  assert.equal(await viewport.getAttribute("data-view"), "perspective");
  verdict("V09 context loss, preservation and retry", {
    entityCount: prior.entities.length,
  });
  // Navigate using the site's own client links; no page reload can hide an orphaned renderer.
  const cycles = [];
  for (let i = 0; i < 3; i++) {
    const n = await page.evaluate(() => window.__roomRenderTest.draws);
    const contact = page.locator('a[href="/contact"]:visible').first();
    await contact.click();
    await page.waitForURL("**/contact");
    await page.waitForTimeout(850);
    const counts = await page.evaluate(() => ({
      mounted: document.querySelectorAll('[data-testid="room-viewport"] canvas')
        .length,
      windowPointerListeners: Object.values(
        window.__roomRenderTest.pointerListeners,
      ).reduce((sum, handlers) => sum + handlers.size, 0),
      liveContexts: window.__roomRenderTest.contexts.filter(
        (gl) => !gl.isContextLost(),
      ).length,
    }));
    assert.equal(counts.mounted, 0);
    assert.equal(counts.liveContexts, 0);
    if (cycles[0])
      assert.equal(
        counts.windowPointerListeners,
        cycles[0].windowPointerListeners,
      );
    await page.goBack({ waitUntil: "domcontentloaded" });
    await page.waitForFunction((n) => window.__roomRenderTest.draws > n, n);
    cycles.push(counts);
  }
  verdict("V16 repeated navigation", { cycles });
  await c.close();
  // Failure before a GPU context exists. Prototype changes are local to this disposable browser context.
  const fallback = await context();
  await fallback.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      return kind.startsWith("webgl")
        ? null
        : original.call(this, kind, ...args);
    };
  });
  page = await fallback.newPage();
  await editor(page);
  await saved(page);
  const fv = page.getByTestId("room-viewport");
  await fv.getByRole("button", { name: "Coba 3D lagi" }).waitFor();
  await fv.locator('[data-entity-id="chair-1"]').focus();
  await page.keyboard.press("Enter");
  const x = page.getByRole("spinbutton", { name: /^X / });
  await x.fill("-1.4");
  await x.press("Enter");
  await page.waitForFunction(
    () =>
      JSON.parse(localStorage.getItem("acta.plan.room.v1")).entities.find(
        (e) => e.id === "chair-1",
      ).x === -1.4,
  );
  verdict("V09 unavailable WebGL and keyboard fallback", {
    editedChairX: -1.4,
  });
  await fallback.close();
  const noTexture = await context();
  await noTexture.addInitScript(instrument);
  await noTexture.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (kind, ...args) {
      if (kind === "2d" && [192, 384].includes(this.width)) return null;
      return original.call(this, kind, ...args);
    };
  });
  page = await noTexture.newPage();
  await editor(page);
  await ready(page);
  assert.equal(
    await page.getByTestId("room-viewport").getAttribute("data-view"),
    "perspective",
  );
  verdict("V09 unavailable texture source", {
    renderer: "3D",
    substitute: "procedural solid finishes",
  });
  report.result = "PASS";
} catch (error) {
  report.result = "FAIL";
  report.error = String(error);
  if (page && !page.isClosed())
    await page.screenshot({ path: join(out, "failure.png") }).catch(() => {});
  throw error;
} finally {
  await writeFile(
    join(out, "checks.json"),
    JSON.stringify(report, null, 2) + "\n",
  );
  await Promise.allSettled(contexts.map((c) => c.close()));
  await browser.close();
}
