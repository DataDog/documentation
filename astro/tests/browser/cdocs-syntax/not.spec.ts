import { test, expect } from "@playwright/test";
import { content, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("not");

const NOT_LINE = "The not function returned true";

// not(equals($prog_lang, "javascript"))
const IS_TRUE_BY_LANGUAGE: Record<string, boolean> = {
  javascript: false,
  python: true,
  ruby: true,
  go: true,
  java: true,
};

test.describe("Cdocs syntax: the not function", () => {
  for (const [language, isTrue] of Object.entries(IS_TRUE_BY_LANGUAGE)) {
    test(`${language} ${isTrue ? "renders" : "drops"} the content`, async ({
      page,
    }) => {
      await page.goto(`${PAGE_URL}?prog_lang=${language}`);
      await expect(content(page)).toContainText(
        "Select any language but JavaScript",
      );
      if (isTrue) {
        await expect(content(page)).toContainText(NOT_LINE);
      } else {
        await expect(content(page)).not.toContainText(NOT_LINE);
      }
    });
  }
});
