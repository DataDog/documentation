import { test, expect } from "@playwright/test";

// The unit tests cover the markup. These cover the layout: the button sits at
// the right edge of the card, and the card's appearance with and without it.

test.describe("Callout component — visual", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dd_e2e/components/callout");
  });

  test("aligns the button to the right edge of the card", async ({ page }) => {
    const callout = page.locator(".callout").first();
    const { contentRight, buttonRight } = await callout.evaluate((element) => {
      const style = getComputedStyle(element);
      return {
        contentRight:
          element.getBoundingClientRect().right -
          parseFloat(style.borderRightWidth) -
          parseFloat(style.paddingRight),
        buttonRight: element
          .querySelector(".callout__button")!
          .getBoundingClientRect().right,
      };
    });

    expect(buttonRight).toBeCloseTo(contentRight, 0);
  });

  test("callout with button matches screenshot", async ({ page }) => {
    await expect(page.locator(".callout").first()).toHaveScreenshot(
      "callout-with-button.png",
    );
  });

  test("callout without button matches screenshot", async ({ page }) => {
    const callout = page.locator(".callout").filter({
      hasNot: page.locator(".callout__button"),
    });
    await expect(callout.first()).toHaveScreenshot(
      "callout-without-button.png",
    );
  });
});
