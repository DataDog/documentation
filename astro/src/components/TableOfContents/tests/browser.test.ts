import { test, expect } from "@playwright/test";

const TOC_PAGE = "/dd_e2e/components/table-of-contents/";
const toc = "[data-toc]";
const toggle = "button[popovertarget=toc-panel]:not([popovertargetaction])";

test.describe("TableOfContents — desktop", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({ width: 1400, height: 900 });
    await page.goto(TOC_PAGE);
  });

  test("lists the h2s with ids, each with its h3s", async ({ page }) => {
    const hrefs = await page
      .locator(`${toc} a`)
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    expect(hrefs).toEqual([
      "#overview",
      "#setup",
      "#install-the-agent",
      "#configure-the-agent",
      "#a-long-heading-that-wraps-onto-more-than-one-line",
      "#a-short-h3",
      "#troubleshooting",
      "#set-dd-env",
    ]);
    await expect(page.locator(`${toc} a[href='#set-dd-env'] code`)).toHaveText(
      "DD_ENV",
    );
    await expect(page.locator(toc)).toBeVisible();
    await expect(page.locator(toggle)).toBeHidden();
  });

  test("marks the section the reader is in and shows its h3s", async ({
    page,
  }) => {
    const install = page.locator(`${toc} a[href='#install-the-agent']`);
    await expect(install).toBeHidden();
    await expect(page.locator(`${toc} a[aria-current]`)).toHaveCount(0);

    await page.locator(`${toc} a[href='#setup']`).click();
    await expect(page.locator(`${toc} a[href='#setup']`)).toHaveAttribute(
      "aria-current",
      "location",
    );
    await expect(install).toBeVisible();

    await page.evaluate(() => {
      document.getElementById("configure-the-agent")!.scrollIntoView({
        behavior: "instant",
      });
    });
    await expect(page.locator(`${toc} a[aria-current]`)).toHaveAttribute(
      "href",
      "#configure-the-agent",
    );
    await expect(page.locator(`${toc} a[aria-current]`)).toHaveCount(1);
  });
});

test.describe("TableOfContents — phone", () => {
  test("opens as a panel and closes when the reader picks a link", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(TOC_PAGE);
    await expect(page.locator(toc)).toBeHidden();

    await page.locator(toggle).click();
    await expect(page.locator(toc)).toBeVisible();

    await page.locator(`${toc} a[href='#troubleshooting']`).click();
    await expect(page.locator(toc)).toBeHidden();
    await expect(page).toHaveURL(/#troubleshooting$/);
  });

  test("closes with its close button and with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(TOC_PAGE);

    await page.locator(toggle).click();
    await page.locator(`${toc} button[popovertargetaction=hide]`).click();
    await expect(page.locator(toc)).toBeHidden();

    await page.locator(toggle).click();
    await expect(page.locator(toc)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(toc)).toBeHidden();
  });
});
