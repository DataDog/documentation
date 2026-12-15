import { test, expect } from "@playwright/test";

// A level-4 page, so the trail opens three lists deep.
const JAVA_PATH = "/tracing/trace_collection/dd_libraries/java/";
const NAV_PAGE = `/dd_e2e/components/product-side-nav/?path=${JAVA_PATH}`;
// A real product page, long enough to scroll.
const LONG_PAGE = "/dd_e2e/integration/typography/";

test.describe("ProductSideNav — layout", () => {
  test("starts level with the content, under the header", async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(NAV_PAGE);

    const header = await page
      .locator(".header__wrapper .header__nav")
      .boundingBox();
    const nav = await page.locator(".product-side-nav").boundingBox();
    const main = await page.locator(".product-layout__main").boundingBox();
    expect(header).not.toBeNull();
    expect(nav).not.toBeNull();
    expect(main).not.toBeNull();

    // Hugo's container sits 1px into the header and pads 10px, so the nav
    // starts 9px below the header, the same as on docs.datadoghq.com.
    expect(header!.y).toBe(0);
    expect(nav!.y).toBe(header!.y + header!.height + 9);
    expect(nav!.y).toBe(main!.y);
  });

  test("sticks at Hugo's offset after scrolling", async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(LONG_PAGE);
    await page.mouse.wheel(0, 1500);
    await expect(page.locator("html[data-scrolled]")).toHaveCount(1);

    const sticky = await page
      .locator(".product-side-nav__sticky")
      .boundingBox();
    // Hugo's `.sticky { top: 98px }`, below the 65px scrolled header.
    expect(sticky!.y).toBe(98);
  });

  test("is hidden below 992px", async ({ page }) => {
    await page.setViewportSize({ width: 991, height: 900 });
    await page.goto(NAV_PAGE);
    await expect(page.locator(".product-side-nav")).toBeHidden();

    await page.setViewportSize({ width: 992, height: 900 });
    await expect(page.locator(".product-side-nav")).toBeVisible();
  });
});

test.describe("ProductSideNav — trail", () => {
  test("opens and marks the current page's trail", async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(NAV_PAGE);

    const nav = page.locator(".product-side-nav__nav");
    await expect(
      nav.locator(".product-side-nav__item--open > a"),
    ).toHaveText(["APM", "Application Instrumentation", "Manually managed SDKs"]);
    await expect(nav.locator(".product-side-nav__link--active")).toHaveText([
      "APM",
      "Application Instrumentation",
      "Manually managed SDKs",
      "Java",
    ]);
    // The current page's link is visible, so the trail's lists rendered open.
    await expect(
      nav.locator(".product-side-nav__link--active").last(),
    ).toBeVisible();
  });
});

test.describe("ProductSideNav — visual", () => {
  test("desktop nav opened to a level-4 page", async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(NAV_PAGE);
    await page.evaluate(() => document.fonts.ready);

    // The sticky part, since the nav itself runs the full column height.
    await expect(page.locator(".product-side-nav__sticky")).toHaveScreenshot(
      "product-side-nav-level-4.png",
    );
  });
});
