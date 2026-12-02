import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import type { RoomDocument } from "@/lib/plan/model";

test("named equipment retains factory specifications, project settings and inquiry quantities", async ({ page, context, baseURL }, testInfo) => {
  test.setTimeout(120_000);
  const origin = new URL(baseURL!).origin;
  await context.route("**/*", (route) => {
    const request = route.request();
    return new URL(request.url()).origin === origin && ["GET", "HEAD"].includes(request.method())
      ? route.continue()
      : route.abort();
  });
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  const panel = page.locator(".ap-panel");
  await panel.getByRole("button", { name: "Equipment", exact: true }).click();
  const selection = panel.getByLabel("Objek terpilih");
  const model = panel.getByLabel("Model perangkat");
  const parameters = panel.getByText("Ukuran & parameter", { exact: true });

  await selection.selectOption("display-1");
  await model.selectOption("samsung-wa75f");
  await parameters.click();
  await expect(panel.getByText("Diagonal panel", { exact: true })).toBeVisible();
  await expect(panel.getByRole("spinbutton", { name: /Diagonal panel/ })).toHaveCount(0);
  await panel.getByLabel("Rasio konten").selectOption("4x3");
  await panel.getByLabel("Model pandang").selectOption("adm");
  await expect(panel.getByRole("combobox", { name: /Resolusi vertikal/ })).toHaveCount(0);
  await expect(panel.getByRole("link", { name: "Spesifikasi produsen" })).toHaveAttribute("href", /^https:\/\//);
  await expect(panel.getByRole("link", { name: "Katalog ACTA" })).toHaveAttribute("href", /\/products\//);

  await selection.selectOption("camera-1");
  await model.selectOption("telycam-drive-se-hdmi");
  await parameters.click();
  await expect(panel.getByText("FoV horizontal", { exact: true })).toBeVisible();
  await expect(panel.getByRole("spinbutton", { name: /FoV horizontal/ })).toHaveCount(0);
  const horizontalFov = panel.getByText("FoV horizontal", { exact: true }).locator("..").locator("dd");
  const wide = await horizontalFov.innerText();
  await panel.getByLabel("Zoom optik").selectOption("tele");
  await expect(horizontalFov).not.toHaveText(wide);
  const yaw = panel.getByRole("spinbutton", { name: /^Rotasi/ });
  await yaw.fill("15");
  await yaw.press("Enter");

  const add = panel.getByText("Tambah objek", { exact: true });
  const kind = panel.getByLabel("Jenis objek");
  const newModel = panel.getByLabel("Model baru");
  await add.click();
  await kind.selectOption("ceilingMic");
  await newModel.selectOption("sennheiser-tcc2-white");
  await panel.getByRole("button", { name: "Tambah", exact: true }).click();
  const micId = await selection.inputValue();
  await expect(model).toHaveValue("sennheiser-tcc2-white");
  await parameters.click();
  await expect(panel.getByRole("spinbutton", { name: /Radius ilustratif/ })).toHaveCount(0);
  const mouthHeight = panel.getByRole("spinbutton", { name: /Tinggi mulut pembicara/ });
  await mouthHeight.fill("1.4");
  await mouthHeight.press("Enter");
  await expect(panel.getByRole("link", { name: "Spesifikasi produsen" })).toBeVisible();

  // A project may use a generic and a commercial display at the same time.
  await add.click();
  await kind.selectOption("display");
  await expect(newModel).toHaveValue("generic-display");
  await panel.getByRole("button", { name: "Tambah", exact: true }).click();
  const genericId = await selection.inputValue();
  await expect(model).toHaveValue("generic-display");

  const takeRoom = () => page.evaluate((): RoomDocument | null =>
    JSON.parse(localStorage.getItem("acta.plan.room.v1") ?? "null"),
  );
  await expect.poll(async () => (await takeRoom())?.entities.find((e) => e.id === genericId)?.profileId).toBe("generic-display");
  const saved = (await takeRoom())!;
  const display = saved.entities.find((e) => e.id === "display-1")!;
  const camera = saved.entities.find((e) => e.id === "camera-1")!;
  const mic = saved.entities.find((e) => e.id === micId)!;
  expect(display).toMatchObject({ profileId: "samsung-wa75f", profileVersion: 1, params: { aspect: "16x9", contentAspect: "4x3", model: "adm", resolution: 2160 } });
  expect(camera.profileId).toBe("telycam-drive-se-hdmi");
  expect(camera.params.zoomMode).toBe("tele");
  expect(camera.yaw).toBeCloseTo(Math.PI / 12);
  expect(mic.profileId).toBe("sennheiser-tcc2-white");
  expect(mic.params.maxTalkerDistance).toBe(5);
  expect(mic.params.talkerHeight).toBe(1.4);
  expect(mic.params).not.toHaveProperty("radius");

  await page.reload({ waitUntil: "domcontentloaded" });
  await panel.getByRole("button", { name: "Equipment", exact: true }).click();
  await expect(selection.locator('option[value="display-1"]')).toContainText("Samsung WA75F");
  await expect(selection.locator('option[value="camera-1"]')).toContainText("Telycam Drive+ SE HDMI");
  await expect(selection.locator(`option[value="${micId}"]`)).toContainText("Sennheiser TeamConnect Ceiling 2 White");
  await panel.getByRole("button", { name: "Analysis", exact: true }).click();
  const subject = panel.getByLabel("Bidang analisis");
  const result = (name: string) => panel.locator(".ap-finding").filter({ hasText: name });
  await subject.selectOption("display");
  await expect(result("Samsung WA75F").getByText("Gambar aktif", { exact: true })).toBeVisible();
  await subject.selectOption("camera");
  await expect(result("Telycam Drive+ SE HDMI").getByText("Bidang pada 3 m", { exact: true })).toBeVisible();
  await subject.selectOption("microphone");
  const ceiling = result("Sennheiser TeamConnect Ceiling 2 White");
  await expect(ceiling.getByText("Pembicara dalam jarak ideal", { exact: true })).toBeVisible();
  await expect(ceiling.getByText("Radius ideal / maksimum", { exact: true })).toBeVisible();
  await testInfo.attach("sennheiser-coverage", { body: await ceiling.screenshot(), contentType: "image/png" });

  const transfer = page.waitForEvent("download");
  await page.locator(".ap-files summary").click();
  await page.getByRole("button", { name: "Save Preset" }).click();
  const file = await transfer;
  expect(JSON.parse(await readFile((await file.path())!, "utf8"))).toEqual(saved);

  await page.getByRole("button", { name: "Room summary" }).click();
  const dialog = page.getByRole("dialog");
  const names = ["Samsung WA75F", "Telycam Drive+ SE HDMI", "Sennheiser TeamConnect Ceiling 2 White"];
  for (const name of names) {
    const quantity = dialog.locator("dl dt").filter({ hasText: name }).locator("..").locator("dd");
    await expect(quantity).toHaveText("1");
    await expect(page.locator(".ap-print")).toContainText(name);
  }
  const equipment = dialog.locator("dl").first();
  await testInfo.attach("named-equipment-quantities", { body: await equipment.screenshot(), contentType: "image/png" });
  await dialog.getByRole("button", { name: /Request System Design/ }).click();
  const handoff = dialog.getByRole("link", { name: /Buka draf/ });
  const message = new URL((await handoff.getAttribute("href"))!).searchParams.get("text")!;
  for (const name of names) {
    expect(message).toContain(`1 × ${name}`);
  }
});
