import { test, expect } from "@playwright/test";
import { content, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("nested_conditions");

const OUTER_LINE = "The outer condition is true: the language is Java.";
const INNER_LINE =
  "The inner condition is true: the language is Java, and the database is MySQL.";

test.describe("Cdocs syntax: nested conditions", () => {
  test("both conditions true render both blocks", async ({ page }) => {
    await page.goto(`${PAGE_URL}?database=mysql&prog_lang=java`);
    await expect(content(page)).toContainText(OUTER_LINE);
    await expect(content(page)).toContainText(INNER_LINE);
  });

  test("a false inner condition drops only the inner block", async ({
    page,
  }) => {
    await page.goto(`${PAGE_URL}?database=postgres&prog_lang=java`);
    await expect(content(page)).toContainText(OUTER_LINE);
    await expect(content(page)).not.toContainText(INNER_LINE);
  });

  test("a false outer condition drops the inner block, even when it's true", async ({
    page,
  }) => {
    await page.goto(`${PAGE_URL}?database=mysql&prog_lang=python`);
    await expect(content(page)).not.toContainText(OUTER_LINE);
    await expect(content(page)).not.toContainText(INNER_LINE);
  });
});
