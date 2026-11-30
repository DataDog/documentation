import { test, expect } from "@playwright/test";
import { filterLabel, syntaxPageUrl } from "./helpers";

const PAGE_URL = syntaxPageUrl("show_if_any_condition");

// The platform filter's show_if has two conditions: Java, or MongoDB.
const IS_SHOWN_BY_QUERY: Record<string, boolean> = {
  "database=postgres&prog_lang=javascript": false,
  "database=postgres&prog_lang=java": true,
  "database=mongo_db&prog_lang=javascript": true,
  "database=mongo_db&prog_lang=java": true,
};

test.describe("Cdocs syntax: show_if with several conditions", () => {
  for (const [query, isShown] of Object.entries(IS_SHOWN_BY_QUERY)) {
    test(`${query} ${isShown ? "shows" : "hides"} the filter`, async ({
      page,
    }) => {
      await page.goto(`${PAGE_URL}?${query}`);
      await expect(filterLabel(page, "platform")).toHaveCount(isShown ? 1 : 0);
    });
  }
});
