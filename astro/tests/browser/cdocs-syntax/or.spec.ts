import { test, expect } from "@playwright/test";
import { content, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("or");

const OR_LINE = "The or function returned true";

// or(equals($prog_lang, "go"), equals($prog_lang, "ruby"), equals($prog_lang, "python"))
const IS_TRUE_BY_LANGUAGE: Record<string, boolean> = {
  go: true,
  ruby: true,
  python: true,
  javascript: false,
  java: false,
};

test.describe("Cdocs syntax: the or function", () => {
  for (const [language, isTrue] of Object.entries(IS_TRUE_BY_LANGUAGE)) {
    test(`${language} ${isTrue ? "renders" : "drops"} the content`, async ({
      page,
    }) => {
      await page.goto(`${PAGE_URL}?prog_lang=${language}`);
      await expect(content(page)).toContainText("Select Go, Ruby, or Python");
      if (isTrue) {
        await expect(content(page)).toContainText(OR_LINE);
      } else {
        await expect(content(page)).not.toContainText(OR_LINE);
      }
    });
  }
});
