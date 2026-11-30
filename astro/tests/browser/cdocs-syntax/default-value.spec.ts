import { test, expect } from "@playwright/test";
import {
  clickPill,
  content,
  expectSelected,
  optionIds,
  syntaxPageUrl,
} from "./helpers";

const PAGE_URL = syntaxPageUrl("default_value");

const canonical = (page: import("@playwright/test").Page) =>
  page.locator('link[rel="canonical"]');

test.describe("Cdocs syntax: the default_value field", () => {
  test("the bare URL renders the default_value, not the group's default", async ({
    page,
  }) => {
    await page.goto(PAGE_URL);
    await expect(page).toHaveURL(/\?database=mysql$/);
    await expectSelected(page, "database", "mysql");
    await expect(content(page)).toContainText(
      "The selected database is MySQL.",
    );
  });

  test("the options keep their order in the group", async ({ page }) => {
    await page.goto(PAGE_URL);
    expect(await optionIds(page, "database")).toEqual([
      "postgres",
      "mysql",
      "mongo_db",
    ]);
  });

  test("the default_value variant's canonical URL is the bare URL", async ({
    page,
  }) => {
    await page.goto(`${PAGE_URL}?database=mysql`);
    await expect(canonical(page)).toHaveAttribute(
      "href",
      new RegExp(`${PAGE_URL}$`),
    );
  });

  test("the group's default is a variant like any other", async ({ page }) => {
    await page.goto(`${PAGE_URL}?database=mysql`);
    await clickPill(page, "database", "postgres");
    await expect(content(page)).toContainText(
      "The selected database is Postgres.",
    );
    await expect(canonical(page)).toHaveAttribute(
      "href",
      new RegExp(`${PAGE_URL}\\?database=postgres$`),
    );
  });
});
