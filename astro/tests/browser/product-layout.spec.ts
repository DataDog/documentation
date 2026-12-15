import { test, expect } from "@playwright/test";

// Visual snapshots of `ProductLayout`, Hugo's three-column page grid, on the
// typography showcase: the left nav, the content column, and the right
// column on desktop, and the stacked single column on a phone.
const TYPOGRAPHY_URL = "/dd_e2e/integration/typography/";

test.describe("ProductLayout — visual", () => {
  test("desktop grid", async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(TYPOGRAPHY_URL);
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot("product-layout-desktop.png");
  });

  test("phone stacks one column", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(TYPOGRAPHY_URL);
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot("product-layout-phone.png");
  });
});
