import { test, expect } from "@playwright/test";
import { clickPill, content, expectSelected, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("single_filter");

const LANGUAGE_LINES: Record<string, string> = {
  javascript: "The selected language is JavaScript.",
  python: "The selected language is Python.",
  ruby: "The selected language is Ruby.",
  go: "The selected language is Go.",
  java: "The selected language is Java.",
};

test.describe("Cdocs syntax: a single filter", () => {
  test("the bare URL renders the option group's default", async ({ page }) => {
    await page.goto(PAGE_URL);
    await expectSelected(page, "prog_lang", "javascript");
    await expect(content(page)).toContainText(LANGUAGE_LINES.javascript);
  });

  for (const [language, line] of Object.entries(LANGUAGE_LINES)) {
    test(`${language} renders only its content`, async ({ page }) => {
      await page.goto(`${PAGE_URL}?prog_lang=${language}`);
      await expectSelected(page, "prog_lang", language);
      await expect(content(page)).toContainText(line);
      for (const [otherLanguage, otherLine] of Object.entries(LANGUAGE_LINES)) {
        if (otherLanguage === language) continue;
        await expect(content(page)).not.toContainText(otherLine);
      }
    });
  }

  test("clicking a pill swaps the content", async ({ page }) => {
    await page.goto(`${PAGE_URL}?prog_lang=javascript`);
    await clickPill(page, "prog_lang", "python");
    await expect(content(page)).toContainText(LANGUAGE_LINES.python);
    await expect(content(page)).not.toContainText(LANGUAGE_LINES.javascript);
  });
});
