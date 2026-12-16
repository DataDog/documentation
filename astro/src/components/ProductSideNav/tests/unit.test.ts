import { describe, it, expect } from "vitest";
import { Window } from "happy-dom";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
// @ts-ignore — Preact renderer is registered for SSR of the search island.
import preactRenderer from "@astrojs/preact/server.js";
import ProductSideNav from "../ProductSideNav.astro";
import { getDocsNavTree } from "@lib/componentUtils/docsNavMenu";
import { HUGO_ORIGIN } from "@config/origins";
import { iconfontGlyph } from "@lib/componentUtils/iconfont";

const parserWindow = new Window();

async function renderProductSideNav(pathname: string): Promise<Document> {
  const container = await AstroContainer.create();
  container.addServerRenderer({
    renderer: preactRenderer,
    name: "@astrojs/preact",
  });
  const html = await container.renderToString(ProductSideNav, {
    request: new Request(`https://docs.datadoghq.com${pathname}`),
  });
  return new parserWindow.DOMParser().parseFromString(
    html,
    "text/html",
  ) as unknown as Document;
}

function linkTo(doc: Document, path: string): Element | null {
  return doc.querySelector(
    `.product-side-nav__link[href="${HUGO_ORIGIN}${path}"]`,
  );
}

function itemOf(link: Element | null): Element | null | undefined {
  return link?.closest(".product-side-nav__item");
}

const DBM_POSTGRES_PAGE = "/database_monitoring/setup_postgres/selfhosted/";

describe("ProductSideNav.astro", () => {
  it("renders the title, a search box, and the nav", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    expect(
      doc.querySelector(".product-side-nav__title")?.textContent?.trim(),
    ).toBe("Datadog Docs");
    expect(doc.querySelector(".product-side-nav__search")).not.toBeNull();
    expect(doc.querySelector(".product-side-nav__nav")).not.toBeNull();
  });

  it("renders one heading per menu section that has children", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    const expectedHeadings = getDocsNavTree()
      .filter((heading) => heading.children.length > 0)
      .map((heading) => heading.label);
    const headings = [
      ...doc.querySelectorAll(".product-side-nav__heading"),
    ].map((heading) => heading.textContent?.trim());
    expect(headings).toEqual(expectedHeadings);
  });

  it("gives level-1 links an icon and deeper links none", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    const dbmLink = linkTo(doc, "/database_monitoring/");
    expect(dbmLink?.classList.contains("product-side-nav__link--level-1")).toBe(
      true,
    );
    // Drawn from the websites-modules icon font, like Hugo, not inline SVG.
    const icon = dbmLink?.querySelector(".product-side-nav__icon");
    expect(icon?.getAttribute("style")).toContain(
      `--product-side-nav-icon-glyph: "${iconfontGlyph("database-2")}"`,
    );
    expect(dbmLink?.querySelector("svg")).toBeNull();
    expect(
      linkTo(doc, "/database_monitoring/setup/")?.querySelector(
        ".product-side-nav__icon",
      ),
    ).toBeNull();
  });

  it("top-aligns only the icons Hugo top-aligns for the locale", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    const isTopAligned = (path: string) =>
      linkTo(doc, path)
        ?.querySelector(".product-side-nav__icon")
        ?.classList.contains("product-side-nav__icon--top-aligned");
    // APM's label wraps between 992px and 1199px in English.
    expect(isTopAligned("/tracing/")).toBe(true);
    expect(isTopAligned("/database_monitoring/")).toBe(false);
  });

  it("opens and activates the trail down to the current page", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    const trail = [
      "/database_monitoring/",
      "/database_monitoring/setup/",
      "/database_monitoring/setup_postgres/",
      "/database_monitoring/setup_postgres/selfhosted",
    ].map((path) => linkTo(doc, path));

    for (const link of trail) {
      expect(link?.classList.contains("product-side-nav__link--active")).toBe(
        true,
      );
    }
    for (const link of trail.slice(0, 3)) {
      expect(
        itemOf(link)?.classList.contains("product-side-nav__item--open"),
      ).toBe(true);
    }
    expect(
      itemOf(trail[3])?.classList.contains("product-side-nav__item--open"),
    ).toBe(false);
  });

  it("marks nothing active outside the trail", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    expect(doc.querySelectorAll(".product-side-nav__link--active").length).toBe(
      4,
    );
    expect(doc.querySelectorAll(".product-side-nav__item--open").length).toBe(
      3,
    );
  });

  it("renders sub-lists only for open items", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    expect(linkTo(doc, "/logs/")).not.toBeNull();
    expect(linkTo(doc, "/logs/explorer/")).toBeNull();
    for (const list of doc.querySelectorAll(".product-side-nav__sub-list")) {
      expect(
        list.parentElement?.classList.contains("product-side-nav__item--open"),
      ).toBe(true);
    }
  });

  it("never renders level 5, and matches its page to the nearest rendered parent path", async () => {
    const doc = await renderProductSideNav(
      "/cicd/features/test_impact_analysis/setup/dotnet/",
    );
    expect(
      linkTo(doc, "/cicd/features/test_impact_analysis/setup/dotnet/"),
    ).toBeNull();
    expect(
      linkTo(
        doc,
        "/cicd/features/test_impact_analysis/setup/",
      )?.classList.contains("product-side-nav__link--active"),
    ).toBe(true);
    expect(doc.querySelector(".product-side-nav__link--level-5")).toBeNull();
  });

  it("shows level-4 lists under an allow-listed level-3 parent", async () => {
    const doc = await renderProductSideNav("/agent/configuration/proxy_squid/");
    expect(linkTo(doc, "/agent/configuration/proxy_squid")).not.toBeNull();
  });

  it("hides level-4 lists under any other level-3 parent, but still opens the trail", async () => {
    const page =
      "/error_tracking/backend/getting_started/single_step_instrumentation/";
    const doc = await renderProductSideNav(page);
    const parentLink = linkTo(doc, "/error_tracking/backend/getting_started");
    expect(
      parentLink?.classList.contains("product-side-nav__link--active"),
    ).toBe(true);
    expect(
      itemOf(parentLink)?.classList.contains("product-side-nav__item--open"),
    ).toBe(true);
    expect(itemOf(parentLink)?.querySelector("ul")).toBeNull();
  });

  it("underlines only the open level-1 label", async () => {
    const doc = await renderProductSideNav(DBM_POSTGRES_PAGE);
    const openTopLevelItems = doc.querySelectorAll(
      ".product-side-nav__item--level-1.product-side-nav__item--open",
    );
    expect(openTopLevelItems.length).toBe(1);
  });
});
