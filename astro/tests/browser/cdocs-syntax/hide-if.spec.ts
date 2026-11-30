import { test, expect } from "@playwright/test";
import {
  clickPill,
  content,
  expectSelected,
  filterLabel,
  syntaxPageUrl,
} from "./helpers";

const PAGE_URL = syntaxPageUrl("hide_if");

test.describe("Cdocs syntax: hide_if", () => {
  test("the filter is shown when its condition doesn't match", async ({
    page,
  }) => {
    await page.goto(PAGE_URL);
    await expectSelected(page, "prog_lang", "javascript");
    await expectSelected(page, "database", "postgres");
    await expect(content(page)).toContainText(
      "The selected database is Postgres.",
    );
  });

  test("the filter is hidden when its condition matches", async ({ page }) => {
    await page.goto(`${PAGE_URL}?prog_lang=java`);
    await expect(filterLabel(page, "database")).toHaveCount(0);
    await expect(content(page)).not.toContainText("The selected database is");
  });

  test("clicking pills hides and shows the filter", async ({ page }) => {
    await page.goto(`${PAGE_URL}?database=postgres&prog_lang=javascript`);

    await clickPill(page, "prog_lang", "java");
    await expect(filterLabel(page, "database")).toHaveCount(0);

    await clickPill(page, "prog_lang", "javascript");
    await expect(filterLabel(page, "database")).toBeVisible();
  });
});
