import { test, expect } from "@playwright/test";

// The unit tests cover the markup. This covers the rendered weight, since the
// body text around the element is a light weight.

test.describe("Ui component — visual", () => {
  test("renders the UI element name in bold", async ({ page }) => {
    await page.goto("/dd_e2e/components/ui");

    await expect(page.locator(".ui").first()).toHaveCSS("font-weight", "700");
  });
});
