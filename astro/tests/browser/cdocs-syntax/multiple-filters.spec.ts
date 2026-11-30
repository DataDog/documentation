import { test, expect } from "@playwright/test";
import { clickPill, content, expectSelected, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("multiple_filters");

test.describe("Cdocs syntax: multiple filters", () => {
  test("the bare URL renders each filter's default", async ({ page }) => {
    await page.goto(PAGE_URL);
    await expectSelected(page, "prog_lang", "javascript");
    await expectSelected(page, "database", "postgres");
    await expect(content(page)).toContainText(
      "The selected language is JavaScript.",
    );
    await expect(content(page)).toContainText(
      "The selected database is Postgres.",
    );
  });

  test("each filter's value renders its own content", async ({ page }) => {
    await page.goto(`${PAGE_URL}?database=mongo_db&prog_lang=go`);
    await expect(content(page)).toContainText("The selected language is Go.");
    await expect(content(page)).toContainText(
      "The selected database is MongoDB.",
    );
    await expect(content(page)).not.toContainText("JavaScript");
    await expect(content(page)).not.toContainText("Postgres");
  });

  test("changing one filter keeps the other's value", async ({ page }) => {
    await page.goto(`${PAGE_URL}?database=postgres&prog_lang=go`);
    await clickPill(page, "database", "mysql");
    await expect(page).toHaveURL(/\?database=mysql&prog_lang=go$/);
    await expectSelected(page, "prog_lang", "go");
    await expect(content(page)).toContainText("The selected language is Go.");
    await expect(content(page)).toContainText(
      "The selected database is MySQL.",
    );
  });
});
