import { test, expect } from "@playwright/test";

// Visual snapshots of `ProductLayout`, Hugo's three-column page grid, on the
// typography showcase: the left nav, the content column, and the right
// column on desktop, and the stacked single column on a phone.
const TYPOGRAPHY_URL = "/dd_e2e/integration/typography/";

test.describe("ProductLayout — visual", () => {
  test("desktop grid", async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(TYPOGRAPHY_URL);
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot("product-layout-desktop.png");
  });

  test("phone stacks one column", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(TYPOGRAPHY_URL);
    await page.evaluate(() => document.fonts.ready);

    await expect(page).toHaveScreenshot("product-layout-phone.png");
  });
});

test.describe("ProductLayout — private pages", () => {
  test("a private page asks search engines not to index it", async ({
    page,
  }) => {
    await page.goto("/observability_pipelines/legacy/guide/");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      "noindex, nofollow",
    );
  });

  test("a page that isn't private has no robots tag", async ({ page }) => {
    await page.goto(
      "/observability_pipelines/legacy/guide/control_log_volume_and_size/",
    );
    await expect(page.locator('meta[name="robots"]')).toHaveCount(0);
  });
});

test.describe("ProductLayout — edit link", () => {
  test("links to the page's source file on GitHub", async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto("/observability_pipelines/legacy/guide/");
    const edit = page.locator("[data-edit-page-link]");
    await expect(edit).toBeVisible();
    await expect(edit).toHaveText("Edit");
    await expect(edit).toHaveAttribute(
      "href",
      "https://github.com/DataDog/documentation/edit/master/astro/src/content/en/observability_pipelines/legacy/guide/index.mdoc",
    );
  });
});

test.describe("ProductLayout — smooth anchor jumps", () => {
  const TOC_PAGE = "/dd_e2e/components/table-of-contents/";

  /** Clicks a TOC link and returns the root's scroll-behavior at the jump. */
  async function scrollBehaviorAtJump(
    page: import("@playwright/test").Page,
  ): Promise<string> {
    await page.evaluate(() => {
      // Bubble phase, after the layout's capture listener has run.
      document.addEventListener(
        "click",
        () => {
          (window as unknown as { jumpBehavior: string }).jumpBehavior =
            document.documentElement.style.scrollBehavior;
        },
        { once: true },
      );
    });
    await page.locator("[data-toc] a[href='#troubleshooting']").click();
    return page.evaluate(
      () => (window as unknown as { jumpBehavior: string }).jumpBehavior,
    );
  }

  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
  });

  test("other scrolling isn't smooth, so Back and reload land in place", async ({
    page,
  }) => {
    await page.goto(TOC_PAGE);
    const behavior = await page.evaluate(
      () => getComputedStyle(document.documentElement).scrollBehavior,
    );
    expect(behavior).toBe("auto");
  });

  test("picking a heading link scrolls smoothly, then turns it off", async ({
    page,
  }) => {
    await page.goto(TOC_PAGE);
    expect(await scrollBehaviorAtJump(page)).toBe("smooth");
    await expect(page).toHaveURL(/#troubleshooting$/);
    await expect
      .poll(() =>
        page.evaluate(() => document.documentElement.style.scrollBehavior),
      )
      .toBe("");
  });

  test("jumps without animation when the reader prefers reduced motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(TOC_PAGE);
    expect(await scrollBehaviorAtJump(page)).toBe("");
    await expect(page).toHaveURL(/#troubleshooting$/);
  });
});
