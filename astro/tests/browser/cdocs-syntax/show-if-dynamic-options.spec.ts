import { test, expect } from "@playwright/test";
import {
  clickPill,
  content,
  expectSelected,
  filterLabel,
  optionIds,
  syntaxPageUrl,
} from "./helpers";

const PAGE_URL = syntaxPageUrl("show_if_dynamic_options");

const RUNTIMES_BY_LANGUAGE: Record<string, string[]> = {
  java: ["openjdk", "graalvm"],
  python: ["cpython", "pypy"],
};

test.describe("Cdocs syntax: show_if on a filter with a placeholder", () => {
  // The other languages have no runtime option group at all.
  for (const language of ["javascript", "ruby", "go"]) {
    test(`${language} hides the runtime filter`, async ({ page }) => {
      await page.goto(`${PAGE_URL}?prog_lang=${language}`);
      await expect(filterLabel(page, "runtime")).toHaveCount(0);
      await expect(content(page)).not.toContainText("The selected runtime is");
    });
  }

  for (const [language, runtimes] of Object.entries(RUNTIMES_BY_LANGUAGE)) {
    test(`${language} offers its own runtimes`, async ({ page }) => {
      await page.goto(`${PAGE_URL}?prog_lang=${language}`);
      expect(await optionIds(page, "runtime")).toEqual(runtimes);
      await expectSelected(page, "runtime", runtimes[0]);
    });
  }

  test("the runtime renders its content", async ({ page }) => {
    await page.goto(`${PAGE_URL}?prog_lang=python&runtime=pypy`);
    await expect(content(page)).toContainText("The selected runtime is PyPy.");
    await expect(content(page)).not.toContainText("CPython");
  });

  test("changing the language resets the runtime to the new group's default", async ({
    page,
  }) => {
    await page.goto(`${PAGE_URL}?prog_lang=java&runtime=graalvm`);
    await clickPill(page, "prog_lang", "python");
    await expect(page).toHaveURL(/\?prog_lang=python&runtime=cpython$/);
    await expect(content(page)).toContainText(
      "The selected runtime is CPython.",
    );
  });
});
