import { test, expect } from "@playwright/test";

/**
 * Browser coverage for what the unit tests cannot reach: that the CSS in
 * BaseLayout shows a block only on the sites it lists, including a block that
 * lists several sites.
 */
const PAGE = "/dd_e2e/components/site-region";
const EU_BLOCK = '.site-region[data-region="eu"]';
const MULTI_SITE_BLOCK = '.site-region[data-region="us us3 us5 uk1"]';

test.describe("SiteRegion", () => {
  test.beforeEach(async ({ context }) => {
    await context.clearCookies();
  });

  test("shows only the blocks for the default site", async ({ page }) => {
    await page.goto(PAGE);

    await expect(page.locator(MULTI_SITE_BLOCK)).toBeVisible();
    await expect(page.locator(EU_BLOCK)).toBeHidden();
  });

  test("shows a multi-site block on each listed site", async ({ page }) => {
    for (const regionKey of ["us3", "us5", "uk1"]) {
      await page.goto(`${PAGE}?site=${regionKey}`);
      await expect(page.locator(MULTI_SITE_BLOCK)).toBeVisible();
      await expect(page.locator(EU_BLOCK)).toBeHidden();
    }
  });

  test("hides a multi-site block on an unlisted site", async ({ page }) => {
    await page.goto(`${PAGE}?site=eu`);

    await expect(page.locator(EU_BLOCK)).toBeVisible();
    await expect(page.locator(MULTI_SITE_BLOCK)).toBeHidden();
  });
});
