import { test, expect } from "@playwright/test";
import {
  clickPill,
  content,
  expectSelected,
  filterLabel,
  syntaxPageUrl,
} from "./helpers";

const PAGE_URL = syntaxPageUrl("show_if");

test.describe("Cdocs syntax: show_if", () => {
  test("the filter is hidden when its condition doesn't match", async ({
    page,
  }) => {
    await page.goto(`${PAGE_URL}?prog_lang=javascript`);
    await expect(filterLabel(page, "prog_lang")).toBeVisible();
    await expect(filterLabel(page, "database")).toHaveCount(0);
    await expect(content(page)).not.toContainText("The selected database is");
  });

  test("the filter is shown when its condition matches", async ({ page }) => {
    await page.goto(`${PAGE_URL}?prog_lang=java`);
    await expectSelected(page, "database", "postgres");
    await expect(content(page)).toContainText(
      "The selected database is Postgres.",
    );
  });

  test("a hidden filter's value in the URL doesn't render its content", async ({
    page,
    request,
  }) => {
    const url = `${PAGE_URL}?database=mysql&prog_lang=javascript`;
    const response = await request.get(url, { maxRedirects: 0 });
    expect(response.status()).toBe(200);

    await page.goto(url);
    await expect(filterLabel(page, "database")).toHaveCount(0);
    await expect(content(page)).not.toContainText("MySQL");
  });

  test("clicking pills shows and hides the filter", async ({ page }) => {
    await page.goto(`${PAGE_URL}?prog_lang=javascript`);

    await clickPill(page, "prog_lang", "java");
    await expect(page).toHaveURL(/\?database=postgres&prog_lang=java$/);
    await expect(filterLabel(page, "database")).toBeVisible();

    await clickPill(page, "prog_lang", "javascript");
    await expect(filterLabel(page, "database")).toHaveCount(0);
  });
});
