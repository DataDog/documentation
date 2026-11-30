/**
 * Shared locators and actions for the Cdocs syntax specs, which each test one
 * page in `src/content/en/dd_e2e/cdocs/syntax/`.
 */
import { expect, type Page } from "@playwright/test";

export const syntaxPageUrl = (slug: string) => `/dd_e2e/cdocs/syntax/${slug}/`;

export const content = (page: Page) => page.locator(".cdoc__content");

export const pill = (page: Page, traitId: string, optionId: string) =>
  page.locator(
    `.cdocs-filter-bar__pill[data-trait-id="${traitId}"][data-option-id="${optionId}"]`,
  );

/** Every pill for a filter, which the bar only renders while it's shown. */
export const pills = (page: Page, traitId: string) =>
  page.locator(`.cdocs-filter-bar__pill[data-trait-id="${traitId}"]`);

export const filterLabel = (page: Page, traitId: string) =>
  page.locator(`#cdocs-filter-${traitId}-label`);

/** The option IDs a filter offers, in order. */
export async function optionIds(page: Page, traitId: string) {
  return pills(page, traitId).evaluateAll((buttons) =>
    buttons.map((button) => button.getAttribute("data-option-id")),
  );
}

export async function expectSelected(
  page: Page,
  traitId: string,
  optionId: string,
) {
  await expect(pill(page, traitId, optionId)).toHaveAttribute(
    "aria-checked",
    "true",
  );
}

/**
 * Click a pill after the filter bar hydrates (an earlier click is silently
 * dropped), and wait for the variant it navigates to.
 */
export async function clickPill(page: Page, traitId: string, optionId: string) {
  await expect(
    page.locator('.cdocs-filter-bar[data-hydrated="true"]'),
  ).toBeAttached();
  await pill(page, traitId, optionId).click();
  await expect(page).toHaveURL(new RegExp(`[?&]${traitId}=${optionId}(&|$)`));
  await expectSelected(page, traitId, optionId);
}
