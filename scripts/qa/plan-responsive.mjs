import { chromium, webkit, expect } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const base = process.env.PLAYWRIGHT_BASE_URL || "http://127.0.0.1:3246";
const output = process.env.PLAN_EVIDENCE_DIR || "docs/plan/evidence";
await mkdir(output, { recursive: true });
const report = [];
for (const engine of (process.env.PLAN_BROWSERS || "chromium,webkit").split(
  ",",
)) {
  const browser = await (engine === "webkit" ? webkit : chromium).launch(
    engine === "webkit"
      ? {}
      : { channel: "chrome", args: ["--enable-unsafe-swiftshader","--disable-crashpad-for-testing"] },
  );
  try {
    const sizes =
      engine === "webkit"
        ? [[390, 844]]
        : [
            [1440, 900],
            [1024, 768],
            [768, 1024],
            [390, 844],
            [320, 740],
          ];
    for (const [width, height] of sizes) {
      const ctx = await browser.newContext({
        viewport: { width, height },
        hasTouch: width <= 768,
        reducedMotion: "reduce",
        colorScheme: "light",
      });
      try {
        const errors = [];
        await ctx.route("**/*", (r) =>
          !["GET", "HEAD", "OPTIONS"].includes(r.request().method()) ||
          /google-analytics\.com|googletagmanager\.com/.test(r.request().url()) ||
          new URL(r.request().url()).hostname === "wa.me"
            ? r.abort()
            : r.continue(),
        );
        const p = await ctx.newPage();
        p.on("pageerror", (e) => errors.push(e.message));
        p.setDefaultTimeout(60000);
        p.setDefaultNavigationTimeout(120000);
        await p.goto(base + "/plan", { waitUntil: "domcontentloaded" });
        const viewport = p.getByTestId("room-viewport");
        await expect(viewport).toBeVisible({ timeout: 60000 });
        await p.waitForFunction(
          () =>
            document.querySelector('[data-testid="room-viewport"] canvas') ||
            document.querySelector(
              '[data-view="top"] [data-testid="plan-floor"]',
            ),
        );
        await p.evaluate(() => document.fonts.ready);
        await p.waitForTimeout(350);
        const result = {
          engine,
          version: browser.version(),
          buildId: process.env.PLAN_BUILD_ID,
          width,
          height,
          view: await viewport.getAttribute("data-view"),
          errors,
        };
        const screenshot = path.join(output, engine + "-" + width + ".png");
        await p.screenshot({ path: screenshot });
        const overflow = await p.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
        if (width === 390) {
          await p.getByRole("button",{name:"Ringkas panel"}).click();
          await expect(p.getByRole("heading",{name:"Ukuran ruang"})).toBeHidden();
          await p.getByRole("button",{name:"Buka panel"}).click();
          await expect(p.getByRole("heading",{name:"Ukuran ruang"})).toBeVisible();
        }
        if (width === 1024) {
          const toggle = p.getByRole("button",{name:"Ganti tema"});
          await toggle.click();
          await expect(p.locator("html")).toHaveClass(/dark/);
          await p.screenshot({path:path.join(output,"dark-1024.png")});
          await toggle.click();
          result.themeSwitch = true;
        }
        const panel = p.getByRole("navigation", { name: "Panel editor" });
        const analysis = panel.getByRole("button", { name: "Analysis" });
        if (width <= 768) await analysis.tap();
        else {
          await analysis.focus();
          await analysis.press("Enter");
        }
        await expect(
          p.getByRole("heading", { name: "Jarak pandang" }),
        ).toBeVisible();
        await panel.getByRole("button", { name: "Room", exact: true }).click();
        const participants = p.getByRole("spinbutton", {
          name: "Peserta",
          exact: true,
        });
        await participants.fill("7");
        await participants.press("Tab");
        await expect(p.locator(".ap-drawing")).toContainText("7 peserta");
        result.interaction =
          width <= 768
            ? "touch panel + numeric edit"
            : "keyboard panel + numeric edit";
        result.overflow = overflow;
        if (width === 1440 && engine === "chromium") {
          await p.getByRole("button", { name: "Room summary" }).click();
          await expect(p.getByRole("dialog")).toContainText("7 peserta");
          await p.pdf({
            path: path.join(output, "room-summary.pdf"),
            format: "A4",
            printBackground: true,
          });
          await p
            .getByRole("dialog")
            .getByRole("button", { name: /Request System Design/ })
            .click();
          await p.screenshot({ path: path.join(output, "inquiry-review.png") });
        }
        expect(errors).toEqual([]);
        report.push({ ...result, status: "PASS" });
      } catch (e) {
        report.push({
          engine,
          width,
          height,
          status: "FAIL",
          reason: String(e),
        });
      } finally {
        await ctx.close();
      }
    }
  } finally {
    await browser.close();
  }
}
await writeFile(
  path.join(output, "responsive.json"),
  JSON.stringify(report, null, 2) + "\n",
);
console.log(JSON.stringify(report, null, 2));
if (report.some((r) => r.status === "FAIL")) process.exitCode = 1;
