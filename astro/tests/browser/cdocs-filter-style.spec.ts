import { test, expect, type Page } from "@playwright/test";
import { chooseSelectOption } from "../../src/components/Select/tests/chooseSelectOption";

// Two independent filters, whose pills fit on one line at a desktop width but
// not at a phone width.
const AUTO_PAGE_URL = "/dd_e2e/cdocs/syntax/multiple_filters/";
// Sets `filter_style: dropdown`.
const DROPDOWN_PAGE_URL = "/dd_e2e/cdocs/filter_style/";

const WIDE = { width: 1440, height: 900 };
const NARROW = { width: 375, height: 800 };
// The pills would fit beside the left nav, but not between it and the right
// nav. Below 992px the right nav stacks above the content instead.
const MEDIUM = { width: 1100, height: 800 };

const pillsMenu = (page: Page) =>
  page.locator('.cdocs-filter-bar [data-cdocs-menu="pills"]');
const dropdownsMenu = (page: Page) =>
  page.locator('.cdocs-filter-bar [data-cdocs-menu="dropdowns"]');
const dropdown = (page: Page, traitId: string) =>
  dropdownsMenu(page).locator(
    `.cdocs-filter-bar__group[data-trait-id="${traitId}"]`,
  );

async function expectPills(page: Page) {
  await expect(pillsMenu(page)).toBeVisible();
  await expect(dropdownsMenu(page)).toBeHidden();
}

async function expectDropdowns(page: Page) {
  await expect(dropdownsMenu(page)).toBeVisible();
  await expect(pillsMenu(page)).toBeHidden();
}

async function waitForHydration(page: Page) {
  await expect(
    page.locator('.cdocs-filter-bar[data-hydrated="true"]'),
  ).toBeAttached();
}

/**
 * Records, on every frame, whether the pills are visible, so a test can check
 * that they never showed. A frame callback runs right before the frame paints.
 */
async function recordPillFrames(page: Page) {
  await page.addInitScript(() => {
    const frames: boolean[] = [];
    (window as unknown as { pillFrames: boolean[] }).pillFrames = frames;
    const record = () => {
      const pills = document.querySelector<HTMLElement>(
        '.cdocs-filter-bar [data-cdocs-menu="pills"]',
      );
      if (pills) frames.push(getComputedStyle(pills).visibility !== "hidden");
      requestAnimationFrame(record);
    };
    requestAnimationFrame(record);
  });
}

const pillFrames = (page: Page) =>
  page.evaluate(
    () => (window as unknown as { pillFrames: boolean[] }).pillFrames,
  );

test.describe("cdocs filter style", () => {
  test("shows pills when they fit", async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto(AUTO_PAGE_URL);
    await expectPills(page);
  });

  test("shows dropdowns when the pills don't fit", async ({ page }) => {
    await page.setViewportSize(NARROW);
    await page.goto(AUTO_PAGE_URL);
    await expectDropdowns(page);
  });

  test("switches menus when the window is resized", async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto(AUTO_PAGE_URL);
    await waitForHydration(page);
    await expectPills(page);

    await page.setViewportSize(NARROW);
    await expectDropdowns(page);

    await page.setViewportSize(WIDE);
    await expectPills(page);
  });

  test("never shows the pills on a narrow screen", async ({ page }) => {
    await recordPillFrames(page);
    await page.setViewportSize(NARROW);
    await page.goto(AUTO_PAGE_URL);
    await waitForHydration(page);

    await chooseSelectOption(dropdown(page, "prog_lang"), "python");
    await expect(page).toHaveURL(/[?&]prog_lang=python(&|$)/);
    await expect(
      dropdown(page, "prog_lang").locator(".select"),
    ).toHaveAttribute("data-value", "python");
    await expectDropdowns(page);

    const frames = await pillFrames(page);
    expect(frames.length).toBeGreaterThan(0);
    expect(frames).not.toContain(true);
  });

  test("shows dropdowns before the bar hydrates", async ({ page }) => {
    // Keep the bar from hydrating, so only the page's own script runs.
    await page.route("**/CdocsFilterBar.tsx*", (route) => route.abort());
    await page.setViewportSize(NARROW);
    await page.goto(AUTO_PAGE_URL);

    await expectDropdowns(page);
    await expect(
      page.locator('.cdocs-filter-bar[data-hydrated="true"]'),
    ).toHaveCount(0);
  });

  test("measures the bar beside the right nav before it hydrates", async ({
    page,
  }) => {
    // The page's script runs before the browser parses the right nav, so the
    // bar must already have its final width then.
    await page.route("**/CdocsFilterBar.tsx*", (route) => route.abort());
    await page.setViewportSize(MEDIUM);
    await page.goto(AUTO_PAGE_URL);

    await expectDropdowns(page);
  });

  test("choosing from a dropdown goes to the variant without a full reload", async ({
    page,
  }) => {
    await page.setViewportSize(NARROW);
    await page.goto(AUTO_PAGE_URL);
    await waitForHydration(page);
    await page.evaluate(() => {
      (window as unknown as { notReloaded: boolean }).notReloaded = true;
    });

    await chooseSelectOption(dropdown(page, "database"), "mongo_db");
    await expect(page).toHaveURL(/[?&]database=mongo_db(&|$)/);
    await expect(page.locator(".cdoc__content")).toContainText("MongoDB");
    expect(
      await page.evaluate(
        () => (window as unknown as { notReloaded?: boolean }).notReloaded,
      ),
    ).toBe(true);
  });

  test("Tab reaches only the shown menu", async ({ page }) => {
    await page.setViewportSize(NARROW);
    await page.goto(AUTO_PAGE_URL);
    await waitForHydration(page);

    // Start right before the bar.
    await page.locator("h1").evaluate((h1) => {
      h1.tabIndex = -1;
      h1.focus();
    });
    await page.keyboard.press("Tab");
    await expect(
      dropdown(page, "prog_lang").locator(".select__button"),
    ).toBeFocused();
  });

  test("the dropdown filter style shows dropdowns at any width", async ({
    page,
  }) => {
    await page.setViewportSize(WIDE);
    await page.goto(DROPDOWN_PAGE_URL);
    await waitForHydration(page);
    await expectDropdowns(page);

    await page.setViewportSize(NARROW);
    await page.setViewportSize(WIDE);
    await expectDropdowns(page);

    await chooseSelectOption(dropdown(page, "platform"), "android");
    await expect(page).toHaveURL(/[?&]platform=android(&|$)/);
    await expect(page.locator(".cdoc__content")).toContainText("Android");
    await expectDropdowns(page);
  });
});
