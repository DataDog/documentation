import { test, expect } from "@playwright/test";
import {
  clickPill,
  content,
  expectSelected,
  optionIds,
  syntaxPageUrl,
} from "./helpers";

const PAGE_URL = syntaxPageUrl("dynamic_options");

const LANGUAGES_BY_PLATFORM: Record<string, string[]> = {
  ios: ["swift", "objective_c"],
  android: ["kotlin", "java"],
};

const LANGUAGE_LINES: Record<string, string> = {
  swift: "The selected language is Swift.",
  objective_c: "The selected language is Objective-C.",
  kotlin: "The selected language is Kotlin.",
  java: "The selected language is Java.",
};

test.describe("Cdocs syntax: a placeholder in option_group_id", () => {
  for (const [platform, languages] of Object.entries(LANGUAGES_BY_PLATFORM)) {
    test(`${platform} offers its own languages`, async ({ page }) => {
      await page.goto(`${PAGE_URL}?platform=${platform}`);
      expect(await optionIds(page, "prog_lang")).toEqual(languages);
    });

    for (const language of languages) {
      test(`${platform} and ${language} render only that language's content`, async ({
        page,
      }) => {
        await page.goto(
          `${PAGE_URL}?platform=${platform}&prog_lang=${language}`,
        );
        await expectSelected(page, "prog_lang", language);
        for (const [otherLanguage, line] of Object.entries(LANGUAGE_LINES)) {
          if (otherLanguage === language) {
            await expect(content(page)).toContainText(line);
          } else {
            await expect(content(page)).not.toContainText(line);
          }
        }
      });
    }
  }

  test("changing the platform selects the new group's default", async ({
    page,
  }) => {
    await page.goto(`${PAGE_URL}?platform=ios&prog_lang=objective_c`);
    await clickPill(page, "platform", "android");
    await expect(page).toHaveURL(/\?platform=android&prog_lang=kotlin$/);
    await expectSelected(page, "prog_lang", "kotlin");
    expect(await optionIds(page, "prog_lang")).toEqual(["kotlin", "java"]);
    await expect(content(page)).toContainText(LANGUAGE_LINES.kotlin);
  });

  test("a language the platform doesn't offer redirects to its default", async ({
    request,
  }) => {
    const response = await request.get(
      `${PAGE_URL}?platform=android&prog_lang=swift`,
      { maxRedirects: 0 },
    );
    expect(response.status()).toBe(301);
    expect(response.headers().location).toBe(
      `${PAGE_URL}?platform=android&prog_lang=kotlin`,
    );
  });
});
