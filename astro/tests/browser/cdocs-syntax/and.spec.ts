import { test, expect } from "@playwright/test";
import { content, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("and");

const AND_LINE = "The and function returned true";

// and(equals($prog_lang, "go"), equals($database, "mysql"))
const IS_TRUE_BY_QUERY: Record<string, boolean> = {
  "database=mysql&prog_lang=go": true,
  "database=postgres&prog_lang=go": false,
  "database=mysql&prog_lang=python": false,
  "database=postgres&prog_lang=python": false,
};

test.describe("Cdocs syntax: the and function", () => {
  for (const [query, isTrue] of Object.entries(IS_TRUE_BY_QUERY)) {
    test(`${query} ${isTrue ? "renders" : "drops"} the content`, async ({
      page,
    }) => {
      await page.goto(`${PAGE_URL}?${query}`);
      await expect(content(page)).toContainText("Select Go and MySQL");
      if (isTrue) {
        await expect(content(page)).toContainText(AND_LINE);
      } else {
        await expect(content(page)).not.toContainText(AND_LINE);
      }
    });
  }
});
