import { test, expect } from "@playwright/test";

// The unit tests cover the markup. These cover how the icon sits in a table
// cell, which depends on the inherited font size and text color.

test.describe("Checkmark component — visual", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dd_e2e/components/checkmark");
  });

  test("sizes the icon to the surrounding text", async ({ page }) => {
    const checkmark = page.locator(".checkmark").first();
    const { iconHeight, fontSize } = await checkmark.evaluate((element) => ({
      iconHeight: element.querySelector("svg")!.getBoundingClientRect().height,
      fontSize: parseFloat(getComputedStyle(element).fontSize),
    }));

    expect(iconHeight).toBeCloseTo(fontSize, 0);
  });

  test("support table matches screenshot", async ({ page }) => {
    await expect(page.locator("table").first()).toHaveScreenshot(
      "checkmark-table.png",
    );
  });
});
