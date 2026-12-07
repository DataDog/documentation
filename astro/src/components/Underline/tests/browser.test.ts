import { test, expect } from "@playwright/test";

// The unit tests cover the markup. This covers the rendered decoration, which
// a global text style could reset.

test.describe("Underline component — visual", () => {
  test("underlines its content", async ({ page }) => {
    await page.goto("/dd_e2e/components/underline");

    await expect(page.locator("u").first()).toHaveCSS(
      "text-decoration-line",
      "underline",
    );
  });
});
