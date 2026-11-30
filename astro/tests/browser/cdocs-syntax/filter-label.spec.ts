import { test, expect } from "@playwright/test";
import { filterLabel, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("filter_label");

test.describe("Cdocs syntax: the label field", () => {
  test("a filter's label replaces its trait's label", async ({ page }) => {
    await page.goto(PAGE_URL);
    await expect(filterLabel(page, "prog_lang")).toHaveText("Backend language");
  });

  test("a filter without a label uses its trait's label", async ({ page }) => {
    await page.goto(PAGE_URL);
    await expect(filterLabel(page, "database")).toHaveText("Database");
  });
});
