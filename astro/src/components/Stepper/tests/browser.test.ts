import { test, expect, type Locator } from "@playwright/test";

// The accordion stepper is the first one on the test page.
const accordion = ".stepper--collapsed";

test.describe("Stepper component", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/dd_e2e/components/stepper");
  });

  test("hydrates and becomes visible", async ({ page }) => {
    const stepper = page.locator(`${accordion}[data-hydrated="true"]`).first();
    await expect(stepper).toBeVisible();
    await expect(stepper).toHaveClass(/stepper--initialized/);
  });

  test("shows only the first step body initially", async ({ page }) => {
    const stepper = page.locator(`${accordion}[data-hydrated="true"]`).first();
    const steps = stepper.locator(".stepper__step");
    await expect(steps.first()).toHaveClass(/stepper__step--active/);
    await expect(steps.nth(0).locator(".stepper__step-content")).toBeVisible();
    await expect(steps.nth(1).locator(".stepper__step-content")).toBeHidden();
  });

  test("Next advances the active step and completes the previous", async ({
    page,
  }) => {
    const stepper = page.locator(`${accordion}[data-hydrated="true"]`).first();
    const steps = stepper.locator(".stepper__step");

    await steps.nth(0).locator(".stepper__next-btn").click();

    await expect(steps.nth(1)).toHaveClass(/stepper__step--active/);
    await expect(steps.nth(0)).toHaveClass(/stepper__step--completed/);
    await expect(steps.nth(1).locator(".stepper__step-content")).toBeVisible();
  });

  test("clicking a step title jumps to that step", async ({ page }) => {
    const stepper = page.locator(`${accordion}[data-hydrated="true"]`).first();
    const steps = stepper.locator(".stepper__step");

    await steps.nth(2).locator(".stepper__step-title").click();
    await expect(steps.nth(2)).toHaveClass(/stepper__step--active/);
  });

  // Progress is saved under the stepper's id, so the id must not change
  // between page loads.
  test("restores the active step after a reload", async ({ page }) => {
    const stepper = page.locator(`${accordion}[data-hydrated="true"]`).first();
    const id = await stepper.getAttribute("id");
    await stepper
      .locator(".stepper__step")
      .nth(0)
      .locator(".stepper__next-btn")
      .click();

    await page.reload();

    const reloaded = page.locator(`${accordion}[data-hydrated="true"]`).first();
    await expect(reloaded).toHaveAttribute("id", id!);
    await expect(reloaded.locator(".stepper__step").nth(1)).toHaveClass(
      /stepper__step--active/,
    );
  });

  test("expand all reveals every step body", async ({ page }) => {
    const stepper = page.locator(`${accordion}[data-hydrated="true"]`).first();

    await stepper.locator(".stepper__show-all-btn").click();
    await expect(stepper).toHaveClass(/stepper--all-expanded/);

    const contents = stepper.locator(".stepper__step-content");
    const count = await contents.count();
    for (let i = 0; i < count; i++) {
      await expect(contents.nth(i)).toBeVisible();
    }
  });

  test("finishing shows the finished message and reset control", async ({
    page,
  }) => {
    const stepper = page.locator(`${accordion}[data-hydrated="true"]`).first();
    const steps = stepper.locator(".stepper__step");

    await steps.nth(0).locator(".stepper__next-btn").click();
    await steps.nth(1).locator(".stepper__next-btn").click();
    await steps.nth(2).locator(".stepper__finish-btn").click();

    await expect(stepper.locator(".stepper__finished")).toBeVisible();
    await expect(stepper.locator(".stepper__reset-btn")).toBeVisible();

    await stepper.locator(".stepper__reset-btn").click();
    await expect(steps.nth(0)).toHaveClass(/stepper__step--active/);
    await expect(stepper.locator(".stepper__finished")).toBeHidden();
  });

  test.describe("scrolling", () => {
    // The long-steps stepper copies Hugo's closed-stepper test page: its
    // first step is long enough that Next sits far below step 2's title.
    const longStepper = `${accordion}:has-text("Install the database")`;

    // Where scrollIntoView should leave a title: the page's
    // scroll-padding-top (the fixed header) plus the title's own
    // scroll-margin-top.
    const titleLanding = (title: Locator) =>
      title.evaluate(
        (el) =>
          parseFloat(
            getComputedStyle(document.documentElement).scrollPaddingTop,
          ) + parseFloat(getComputedStyle(el).scrollMarginTop),
      );
    const titleTop = (title: Locator) =>
      title.evaluate((el) => el.getBoundingClientRect().top);

    test("Next on a long step scrolls the next title below the header", async ({
      page,
    }) => {
      const stepper = page
        .locator(`${longStepper}[data-hydrated="true"]`)
        .first();
      const steps = stepper.locator(".stepper__step");
      const nextTitle = steps.nth(1).locator(".stepper__step-title");

      await steps.nth(0).locator(".stepper__next-btn").click();

      const landing = await titleLanding(nextTitle);
      expect(landing).toBeGreaterThan(0);
      await expect.poll(() => titleTop(nextTitle)).toBeCloseTo(landing, 0);
    });

    test("Next doesn't scroll when the next title is already in view", async ({
      page,
    }) => {
      const stepper = page
        .locator(`${accordion}[data-hydrated="true"]`)
        .first();
      const steps = stepper.locator(".stepper__step");
      await steps.nth(0).locator(".stepper__next-btn").scrollIntoViewIfNeeded();
      const before = await page.evaluate(() => window.scrollY);

      await steps.nth(0).locator(".stepper__next-btn").click();
      await expect(steps.nth(1)).toHaveClass(/stepper__step--active/);
      await page.waitForTimeout(500);

      expect(await page.evaluate(() => window.scrollY)).toBe(before);
    });
  });
});
