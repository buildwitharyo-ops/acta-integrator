import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { addEntity, moveEntity, type RoomDocument } from "@/lib/plan/model";
import { createCatalogRoom } from "@/lib/plan/reference-room";

type GpuShot = { forward: number[]; imageUp: number[]; angles: number[] };
const observed = () => (window as Window & { ptzShot?: GpuShot }).ptzShot;
async function probe(page: Page) {
  await page.addInitScript(() => {
    const gl = WebGL2RenderingContext.prototype;
    const location = gl.getUniformLocation,
      uniform = gl.uniformMatrix4fv;
    const refs = new WeakMap<
      WebGLUniformLocation,
      { name: string; program: WebGLProgram }
    >();
    const programs = new WeakMap<
      WebGLProgram,
      { projectionMatrix?: number[]; viewMatrix?: number[] }
    >();
    gl.getUniformLocation = function (program, name) {
      const loc = location.call(this, program, name);
      if (loc && ["projectionMatrix", "viewMatrix"].includes(name))
        refs.set(loc, { program, name });
      return loc;
    };
    gl.uniformMatrix4fv = function (...args: Parameters<typeof uniform>) {
      const tag = args[0] && refs.get(args[0]);
      if (tag) {
        const state = programs.get(tag.program) ?? {};
        state[tag.name as keyof typeof state] = Array.from(args[2]);
        programs.set(tag.program, state);
        const p = state.projectionMatrix,
          m = state.viewMatrix;
        // Identify the installed camera by its perspective near plane (15 mm).
        if (
          p &&
          m &&
          p[11] === -1 &&
          Math.abs(p[14]! / (p[10]! - 1) - 0.015) < 0.000001
        ) {
          const fov = (scale: number) => (360 / Math.PI) * Math.atan(1 / scale);
          Object.assign(window, {
            ptzShot: {
              forward: [-m[2]!, -m[6]!, -m[10]!],
              imageUp: [m[1]!, m[5]!, m[9]!],
              angles: [fov(p[0]!), fov(p[5]!)],
            },
          });
        }
      }
      return uniform.apply(this, args);
    };
  });
}
async function openRoom(page: Page, doc?: RoomDocument) {
  await page.route("**/*", (route) => {
    const req = route.request();
    return ["localhost", "127.0.0.1"].includes(new URL(req.url()).hostname) &&
      ["HEAD", "GET"].includes(req.method())
      ? route.continue()
      : route.abort();
  });
  if (doc)
    await page.addInitScript((room) => {
      if (!localStorage.getItem("acta.plan.room.v1"))
        localStorage.setItem("acta.plan.room.v1", JSON.stringify(room));
    }, doc);
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Camera POV" }).click();
  return page.getByRole("region", { name: "Kontrol PTZ" });
}
const installed = async (page: Page, id = "camera-1") =>
  page.evaluate((key) => {
    const doc = JSON.parse(
      localStorage.getItem("acta.plan.room.v1") ?? "null",
    ) as RoomDocument | null;
    return doc?.entities.find((e) => e.id === key);
  }, id);
const dir = process.env.PLAN_PTZ_EVIDENCE;
const rad = (v: number) => (v * Math.PI) / 180;

test("Telycam PTZ steers the installed WebGL view relative to its mount, persists, and isolates cameras", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await probe(page);
  const room = addEntity(
    moveEntity(createCatalogRoom(), "camera-1", { pitch: rad(-10) }),
    "camera",
  );
  const expectedMount = room.entities.find((e) => e.id === "camera-1")!;
  const controls = await openRoom(page, room);
  await expect
    .poll(() => page.evaluate(observed), { timeout: 25_000 })
    .toBeTruthy();
  const button = (name: string) =>
    controls.getByRole("button", { name, exact: true });
  const slider = (name: string) =>
    controls.getByRole("slider", { name, exact: true });
  const angles = controls.getByText("Atur sudut", { exact: true });
  await expect(slider("Pan")).toBeHidden();
  await angles.click();
  await expect(slider("Pan")).toHaveAttribute("min", "-170");
  await expect(slider("Tilt")).toHaveAttribute("min", "-30");
  await expect(slider("Tilt")).toHaveAttribute("max", "90");
  await angles.click();
  const direction = controls.getByRole("group", { name: "Arah kamera" });
  const zoomRail = controls.getByRole("group", { name: "Kontrol zoom" });
  const pad = (await direction.boundingBox())!;
  const rail = (await zoomRail.boundingBox())!;
  expect(pad.height).toBe(pad.width);
  expect(pad.width).toBeLessThanOrEqual(150);
  expect(rail.height).toBe(pad.height);
  expect(rail.x).toBeGreaterThan(pad.x + pad.width);
  await expect(slider("Zoom optik")).toHaveAttribute(
    "aria-orientation",
    "vertical",
  );
  await button("Pan ke kanan").click();
  await button("Tilt ke atas").click();
  await button("Perbesar zoom").click();
  await expect(controls).toContainText("FoV estimasi");
  const a = rad(5),
    b = expectedMount.ptz!.tilt + rad(5),
    mount = expectedMount.pitch;
  const forward = [
    -Math.sin(a) * Math.cos(b),
    Math.cos(mount) * Math.sin(b) + Math.sin(mount) * Math.cos(a) * Math.cos(b),
    -Math.sin(mount) * Math.sin(b) +
      Math.cos(mount) * Math.cos(a) * Math.cos(b),
  ];
  const atZoom = (w: number, t: number) =>
    (360 / Math.PI) *
    Math.atan(
      1 / ((18 / Math.tan(rad(w / 2)) + 1 / Math.tan(rad(t / 2))) / 19),
    );
  const round = (v: number) => +v.toFixed(5);
  await expect
    .poll(async () => (await page.evaluate(observed))?.forward.map(round))
    .toEqual(forward.map(round));
  await expect
    .poll(async () => (await page.evaluate(observed))?.angles.map(round))
    .toEqual([atZoom(60, 3.2), atZoom(34.14, 1.12)].map(round));
  const intermediate = await page.evaluate(observed);
  await expect.poll(async () => (await installed(page))?.ptz?.zoom).toBe(2);
  const saved = await installed(page);
  expect(saved).toMatchObject({
    x: expectedMount.x,
    y: expectedMount.y,
    z: expectedMount.z,
    yaw: expectedMount.yaw,
    pitch: expectedMount.pitch,
  });
  if (dir) {
    await mkdir(dir, { recursive: true });
    await page
      .getByTestId("room-viewport")
      .screenshot({ path: join(dir, "ptz-desktop.png") });
  }
  await angles.click();
  await slider("Pan").press("End");
  await slider("Tilt").press("Home");
  await slider("Zoom optik").press("End");
  await expect(button("Pan ke kanan")).toBeDisabled();
  await expect(button("Tilt ke bawah")).toBeDisabled();
  await expect(button("Perbesar zoom")).toBeDisabled();
  await expect
    .poll(async () => (await page.evaluate(observed))?.angles.map(round))
    .toEqual([3.2, 1.12]);
  await expect.poll(async () => (await installed(page))?.ptz?.zoom).toBe(20);
  const tele = await page.evaluate(observed);
  await controls.getByLabel("Installed camera").selectOption("camera-2");
  await angles.click();
  await expect(slider("Pan")).toHaveValue("0");
  await expect(slider("Zoom simulasi")).toHaveValue("1");
  await controls.getByLabel("Installed camera").selectOption("camera-1");
  await angles.click();
  await expect(slider("Pan")).toHaveValue("170");
  await button("Home PTZ").click();
  await expect(slider("Tilt")).toHaveValue("0");
  await expect(slider("Zoom optik")).toHaveValue("1");
  await page.getByRole("button", { name: "Undo", exact: true }).click();
  await expect(slider("Pan")).toHaveValue("170");
  await expect.poll(async () => (await installed(page))?.ptz?.zoom).toBe(20);
  await page.reload({ waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Camera POV" }).click();
  await angles.click();
  await expect(slider("Pan")).toHaveValue("170");
  await expect(slider("Tilt")).toHaveValue("-30");
  await page.getByRole("button", { name: "Room summary" }).click();
  await expect(page.getByRole("dialog")).toContainText(
    "PTZ · Pan 170° · Tilt -30° · Zoom 20×",
  );
  if (dir)
    await writeFile(
      join(dir, "rendered-ptz.json"),
      JSON.stringify(
        { mountPitch: expectedMount.pitch, intermediate, tele },
        null,
        2,
      ) + "\n",
    );
});

test("a held direction and a slider gesture preview continuously and each produces one undo step", async ({
  page,
}) => {
  const starting = createCatalogRoom();
  const initialHead = starting.entities.find((e) => e.id === "camera-1")!.ptz;
  const c = await openRoom(page, starting);
  const right = c.getByRole("button", { name: "Pan ke kanan" });
  const pan = c.getByRole("slider", { name: "Pan", exact: true });
  await c.getByText("Atur sudut", { exact: true }).click();
  await right.scrollIntoViewIfNeeded();
  const box = (await right.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await expect
    .poll(async () => Number(await pan.inputValue()), { timeout: 15_000 })
    .toBeGreaterThan(6);
  expect((await installed(page))?.ptz).toEqual(initialHead);
  await page.mouse.up();
  await expect
    .poll(async () => (await installed(page))?.ptz?.pan ?? 0)
    .toBeGreaterThan(rad(6));
  const undo = page.getByRole("button", { name: "Undo", exact: true });
  await undo.click();
  await expect(pan).toHaveValue("0");
  await expect(undo).toBeDisabled();
  await expect
    .poll(async () => (await installed(page))?.ptz)
    .toEqual(initialHead);
  await pan.scrollIntoViewIfNeeded();
  const b = (await pan.boundingBox())!;
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 0.7 * b.width, b.y + b.height / 2, { steps: 6 });
  await expect
    .poll(async () => Number(await pan.inputValue()), { timeout: 15_000 })
    .toBeGreaterThan(5);
  expect((await installed(page))?.ptz).toEqual(initialHead);
  await page.keyboard.press("Escape");
  await page.mouse.up();
  await expect(pan).toHaveValue("0");
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + 0.72 * b.width, b.y + b.height / 2, { steps: 8 });
  await page.mouse.up();
  await expect
    .poll(async () => (await installed(page))?.ptz?.pan ?? 0)
    .toBeGreaterThan(0);
  await undo.click();
  await expect(pan).toHaveValue("0");
  await expect(undo).toBeDisabled();
  await expect.poll(async () => (await installed(page))?.ptz).toEqual(initialHead);

  const zoom = c.getByRole("slider", { name: "Zoom optik" });
  await zoom.scrollIntoViewIfNeeded();
  const rail = (await zoom.boundingBox())!;
  const thumbX = rail.x + rail.width / 2;
  expect(
    await zoom.evaluate((input) => {
      const r = input.getBoundingClientRect();
      return (
        document.elementFromPoint(r.x + r.width / 2, r.bottom - 4) === input
      );
    }),
  ).toBe(true);
  await page.mouse.move(thumbX, rail.y + rail.height - 4);
  await page.mouse.down();
  await page.mouse.move(thumbX, rail.y + 4, { steps: 8 });
  await expect
    .poll(async () => Number(await zoom.inputValue()))
    .toBeGreaterThan(15);
  expect((await installed(page))?.ptz).toEqual(initialHead);
  await page.mouse.up();
  await expect
    .poll(async () => (await installed(page))?.ptz?.zoom ?? 0)
    .toBeGreaterThan(15);
  await undo.click();
  await expect(zoom).toHaveValue("1");
  await expect(undo).toBeDisabled();
});

test.describe("touch", () => {
  test.use({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 320, height: 675 },
  });
  test("PTZ remains usable in narrow fullscreen Camera POV", async ({
    page,
  }) => {
    const c = await openRoom(page, createCatalogRoom());
    const viewport = page.getByTestId("room-viewport");
    await viewport
      .getByRole("button", { name: "Layar penuh", exact: true })
      .tap();
    await c.getByRole("button", { name: "Tilt ke bawah" }).tap();
    await expect(
      c
        .locator("dt")
        .filter({ hasText: /^Tilt$/ })
        .locator("..")
        .locator("dd"),
    ).toHaveText("-13°");
    await c.getByRole("button", { name: "Perbesar zoom" }).tap();
    await expect(c.getByRole("slider", { name: "Zoom optik" })).toHaveValue(
      "2",
    );
    const canvas = (await viewport.locator("canvas").boundingBox())!,
      panel = (await c.boundingBox())!;
    expect(canvas.height).toBeGreaterThan(120);
    expect(canvas.y + canvas.height).toBeLessThanOrEqual(panel.y + 1);
    expect(panel.x + panel.width).toBeLessThanOrEqual(321);
    if (dir) {
      await mkdir(dir, { recursive: true });
      await viewport.screenshot({ path: join(dir, "ptz-mobile.png") });
    }
    await viewport.getByRole("button", { name: "Keluar layar penuh" }).tap();
    await viewport.getByRole("button", { name: "Exit POV" }).tap();
    await expect(c).toHaveCount(0);
  });
});

test("a fresh room exposes generic PTZ and the analysis follows its effective zoom", async ({
  page,
}) => {
  const controls = await openRoom(page);
  await expect(controls).toContainText("Kamera generik");
  await controls.getByRole("button", { name: "Perbesar zoom" }).click();
  await expect(
    controls.getByRole("slider", { name: "Zoom simulasi" }),
  ).toHaveValue("2");
  await expect(controls).toContainText("53,13°");
  const inspector = page.locator(".ap-panel");
  await inspector
    .getByRole("button", { name: "Analysis", exact: true })
    .click();
  await inspector.getByLabel("Bidang analisis").selectOption("camera");
  await expect(inspector.locator(".ap-finding")).toContainText("53,1°");
  await controls.getByText("Atur sudut", { exact: true }).click();
  await controls.getByRole("slider", { name: "Pan", exact: true }).press("End");
  await expect(inspector.locator(".ap-finding")).toContainText("0 / 8");
  await controls.getByRole("button", { name: "Home PTZ" }).click();
  await expect(
    controls.getByRole("slider", { name: "Pan", exact: true }),
  ).toHaveValue("0");
});


test("a camera drags to the side wall, flips its mount and keeps an upright POV", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await probe(page);
  const controls = await openRoom(page, createCatalogRoom());
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  await button("Top view").click();
  await button("Layar penuh").click();
  const floor = page.getByTestId("plan-floor");
  const camera = floor.locator('[data-entity-id="camera-1"]');
  const points = await camera.evaluate((element) => {
    const start = new DOMPoint(0, 0).matrixTransform((element as unknown as SVGGraphicsElement).getScreenCTM()!);
    const end = new DOMPoint(2.95, 4).matrixTransform(element.closest("svg")!.getScreenCTM()!);
    return { start: { x: start.x, y: start.y }, end: { x: end.x, y: end.y } };
  });
  await page.mouse.move(points.start.x, points.start.y);
  await page.mouse.down();
  await page.mouse.move(points.end.x, points.end.y, { steps: 12 });
  await page.mouse.up();
  await expect.poll(async () => (await installed(page))!.z).toBeCloseTo(4, 1);
  await expect.poll(async () => (await installed(page))!.x).toBeGreaterThan(2.7);
  const rotation = page.getByRole("spinbutton", { name: /^Rotasi/ });
  await rotation.fill("-90");
  await rotation.press("Enter");
  const mount = page.getByLabel("Pemasangan kamera");
  await mount.selectOption("inverted");
  await expect.poll(async () => (await installed(page))?.inverted).toBe(true);
  if (dir) {
    await page.screenshot({ path: join(dir, "side-mount.png") });
    await button("Perspective").click();
    await page.screenshot({ path: join(dir, "side-perspective.png") });
  }
  await button("Camera POV").click();
  await expect(controls.getByText("Terbalik · gambar dikoreksi")).toBeVisible();
  await expect.poll(async () => (await page.evaluate(observed))?.imageUp[1]).toBeGreaterThan(0.97);
  await expect.poll(async () => (await page.evaluate(observed))?.forward[0]).toBeLessThan(-0.97);
  await controls.getByText("Atur sudut", { exact: true }).click();
  const tilt = controls.getByRole("slider", { name: "Tilt", exact: true });
  await expect(tilt).toHaveAttribute("min", "-90");
  await expect(tilt).toHaveAttribute("max", "30");
  if (dir) await page.screenshot({ path: join(dir, "side-pov.png") });
  await button("Keluar layar penuh").click();
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect.poll(async () => (await installed(page))?.inverted).toBe(true);
  await button("Room summary").click();
  await expect(page.getByRole("dialog")).toContainText("Pemasangan kamera terbalik 180°");
});
