import { test, expect } from "@playwright/test";

// The unit tests cover the markup. This covers the rendered decoration, which
// a global text style could reset.

test.describe("Underline component — visual", () => {
  test("underlines its content below the descenders", async ({ page }) => {
    await page.goto("/dd_e2e/components/underline");

    const underline = page.locator("u").first();
    await expect(underline).toHaveCSS("text-decoration-line", "underline");
    await expect(underline).toHaveCSS("text-underline-position", "under");
  });
});
