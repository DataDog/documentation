import { test, expect } from "@playwright/test";
import {
  clickPill,
  content,
  expectSelected,
  optionIds,
  syntaxPageUrl,
} from "./helpers";

const PAGE_URL = syntaxPageUrl("multiple_placeholders");

const PACKAGE_MANAGERS_BY_COMBINATION: Record<string, string[]> = {
  "api_type=otel_api&platform=ios": ["spm", "cocoapods"],
  "api_type=dd_api&platform=ios": ["cocoapods", "carthage"],
  "api_type=otel_api&platform=android": ["gradle_kts", "gradle_groovy"],
  "api_type=dd_api&platform=android": ["gradle_groovy", "maven"],
};

test.describe("Cdocs syntax: two placeholders in one option_group_id", () => {
  for (const [query, packageManagers] of Object.entries(
    PACKAGE_MANAGERS_BY_COMBINATION,
  )) {
    test(`${query} offers its own package managers`, async ({ page }) => {
      await page.goto(`${PAGE_URL}?${query}`);
      expect(await optionIds(page, "package_manager")).toEqual(packageManagers);
      await expectSelected(page, "package_manager", packageManagers[0]);
    });
  }

  test("the package manager renders its content", async ({ page }) => {
    await page.goto(
      `${PAGE_URL}?api_type=dd_api&package_manager=carthage&platform=ios`,
    );
    await expect(content(page)).toContainText(
      "The selected package manager is Carthage.",
    );
    await expect(content(page)).not.toContainText("CocoaPods");
  });

  test("changing the second placeholder's filter resets the package manager", async ({
    page,
  }) => {
    await page.goto(
      `${PAGE_URL}?api_type=otel_api&package_manager=spm&platform=ios`,
    );
    await clickPill(page, "api_type", "dd_api");
    await expect(page).toHaveURL(
      /\?api_type=dd_api&package_manager=cocoapods&platform=ios$/,
    );
    expect(await optionIds(page, "package_manager")).toEqual([
      "cocoapods",
      "carthage",
    ]);
  });

  test("changing the first placeholder's filter resets the package manager", async ({
    page,
  }) => {
    await page.goto(
      `${PAGE_URL}?api_type=otel_api&package_manager=cocoapods&platform=ios`,
    );
    await clickPill(page, "platform", "android");
    await expect(page).toHaveURL(
      /\?api_type=otel_api&package_manager=gradle_kts&platform=android$/,
    );
    await expect(content(page)).toContainText(
      "The selected package manager is Gradle (Kotlin DSL).",
    );
  });

  test("a package manager both groups offer is kept", async ({ page }) => {
    // CocoaPods is in both iOS groups, so switching APIs keeps it.
    await page.goto(
      `${PAGE_URL}?api_type=otel_api&package_manager=cocoapods&platform=ios`,
    );
    await clickPill(page, "api_type", "dd_api");
    await expectSelected(page, "package_manager", "cocoapods");
  });
});
