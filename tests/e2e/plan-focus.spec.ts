import { expect, test } from "@playwright/test";

test("Tab and Shift+Tab reveal Plan controls previously covered by the sticky navigation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.route("**/*", (route) =>
    ["GET", "HEAD", "OPTIONS"].includes(route.request().method())
      ? route.continue()
      : route.abort(),
  );
  await page.goto("/plan", { waitUntil: "domcontentloaded" });
  const file = ".ap-files > summary";
  const summary = ".ap-topbar > .ap-primary";
  const perspective = '[aria-label="Room view"] button:nth-child(1)';
  const top = '[aria-label="Room view"] button:nth-child(2)';
  await expect(page.locator(perspective)).toBeVisible();
  // Walk out of the keyboard-opened Products menu as a visitor arriving from the navbar.
  const products = page.locator('header nav a[href="/products"]').first();
  await products.focus();
  await expect(products).toHaveAttribute("aria-expanded", "true");
  for (let step = 0; step < 50; step++) {
    await page.keyboard.press("Tab");
    if (await page.locator(file).evaluate((el) => el === document.activeElement)) break;
  }
  await expect(page.locator(file)).toBeFocused();
  await expect(products).toHaveAttribute("aria-expanded", "false");
  for (const [start, target, key] of [
    [file, summary, "Tab"],
    [summary, perspective, "Tab"],
    [top, perspective, "Shift+Tab"],
    [summary, file, "Shift+Tab"],
  ] as const) {
    await page.locator(start).focus();
    // A visitor has scrolled until the next control sits inside the 73 px sticky header.
    await page
      .locator(target)
      .evaluate((el) =>
        window.scrollTo({
          top: scrollY + el.getBoundingClientRect().top - 14,
          behavior: "instant",
        }),
      );
    await page.keyboard.press(key);
    await expect(page.locator(target)).toBeFocused();
    await expect
      .poll(() =>
        page
          .locator(target)
          .evaluate(
            (el) =>
              el.getBoundingClientRect().top -
              document.querySelector("header.sticky")!.getBoundingClientRect()
                .bottom,
          ),
      )
      .toBeGreaterThanOrEqual(4);
  }
});
