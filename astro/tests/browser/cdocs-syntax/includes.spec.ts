import { test, expect } from "@playwright/test";
import { content, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("includes");

const INCLUDES_LINE = "The includes function returned true";

// includes($prog_lang, ["go", "ruby", "python"])
const IS_TRUE_BY_LANGUAGE: Record<string, boolean> = {
  go: true,
  ruby: true,
  python: true,
  javascript: false,
  java: false,
};

test.describe("Cdocs syntax: the includes function", () => {
  for (const [language, isTrue] of Object.entries(IS_TRUE_BY_LANGUAGE)) {
    test(`${language} ${isTrue ? "renders" : "drops"} the content`, async ({
      page,
    }) => {
      await page.goto(`${PAGE_URL}?prog_lang=${language}`);
      await expect(content(page)).toContainText("Select Go, Ruby, or Python");
      if (isTrue) {
        await expect(content(page)).toContainText(INCLUDES_LINE);
      } else {
        await expect(content(page)).not.toContainText(INCLUDES_LINE);
      }
    });
  }
});
