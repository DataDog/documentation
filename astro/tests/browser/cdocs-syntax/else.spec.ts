import { test, expect } from "@playwright/test";
import { content, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("else");

const BRANCH_LINES = {
  if: "The if branch rendered: the language is Python.",
  elseIf: "The else-if branch rendered: the language is Go.",
  else: "The else branch rendered: the language is neither Python nor Go.",
};

const BRANCH_BY_LANGUAGE: Record<string, keyof typeof BRANCH_LINES> = {
  python: "if",
  go: "elseIf",
  ruby: "else",
  javascript: "else",
};

test.describe("Cdocs syntax: else tags", () => {
  for (const [language, branch] of Object.entries(BRANCH_BY_LANGUAGE)) {
    test(`${language} renders only the ${branch} branch`, async ({ page }) => {
      await page.goto(`${PAGE_URL}?prog_lang=${language}`);
      for (const [otherBranch, line] of Object.entries(BRANCH_LINES)) {
        if (otherBranch === branch) {
          await expect(content(page)).toContainText(line);
        } else {
          await expect(content(page)).not.toContainText(line);
        }
      }
    });
  }
});
