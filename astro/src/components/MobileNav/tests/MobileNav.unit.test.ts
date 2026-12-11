import { describe, it, expect } from "vitest";
import { Window } from "happy-dom";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
// @ts-ignore — Preact renderer is registered for SSR of the toggle island.
import preactRenderer from "@astrojs/preact/server.js";
import MobileNav from "../MobileNav.astro";
import { getDocsNavTree } from "@lib/componentUtils/docsNavMenu";
import { getCategoriesView } from "@lib/api/viewsBuilder";
import { getOverviewPages } from "@lib/api/overviewPages";
import type { ApiCategory } from "@lib/api/schemas/views";
import { HUGO_ORIGIN } from "@config/origins";

// Astro 7's Vite plugin stubs out `.astro` imports in the `client` Vite
// environment, which is what the `happy-dom` vitest environment selects. So we
// keep this test in the default (node/ssr) environment — where the `.astro`
// import compiles — and parse the rendered HTML with a happy-dom `DOMParser`
// created programmatically instead of relying on a browser-like global.
const parserWindow = new Window();

// The layout picks the menu: API routes render `ApiLayout`, which passes
// `api`, and everything else passes `product`. Tests mirror that from the path
// unless they pass a variant explicitly.
async function renderMobileNav(
  pathname?: string,
  navVariant: "api" | "product" = pathname?.startsWith("/api/")
    ? "api"
    : "product",
): Promise<Document> {
  const container = await AstroContainer.create();
  container.addServerRenderer({
    renderer: preactRenderer,
    name: "@astrojs/preact",
  });
  // Without a client renderer the container omits islands' serialized props.
  container.addClientRenderer({
    name: "@astrojs/preact",
    entrypoint: "@astrojs/preact/client.js",
  });
  const html = await container.renderToString(MobileNav, {
    props: { navVariant },
    // When a pathname is given, drive Astro.url through a request so the
    // active-section logic can pick the section owning the current page.
    request: pathname
      ? new Request(`https://docs.datadoghq.com${pathname}`)
      : undefined,
  });
  return new parserWindow.DOMParser().parseFromString(
    html,
    "text/html",
  ) as unknown as Document;
}

function sectionByLabel(doc: Document, label: string): Element | undefined {
  return [...doc.querySelectorAll(".mobile-nav__section")].find((section) =>
    section.querySelector("summary")?.textContent?.includes(label),
  );
}

// API categories (from the frozen spec fixture) that have at least one
// operation, so tests can drive the active-category/operation rendering.
async function getCategoriesWithOperations(): Promise<ApiCategory[]> {
  const categories = await getCategoriesView();
  const withOps = categories.filter((cat) => cat.operations.length > 0);
  expect(withOps.length).toBeGreaterThan(0);
  return withOps;
}

describe("MobileNav.astro", () => {
  it("renders the quick-links row with three icons", async () => {
    const doc = await renderMobileNav();
    const icons = doc.querySelectorAll(".mobile-nav__quicknav img");
    expect(icons.length).toBe(3);
    // Icons are now fingerprinted Vite assets (src/assets/images/nav-icons),
    // not root-absolute public/ paths, so a preview build under a branch
    // prefix doesn't 404 on them (Finding 5). Assert on the source file each
    // src resolves to, not an exact hashed URL.
    const srcs = [...icons].map((img) => img.getAttribute("src"));
    expect(srcs.map((src) => src?.includes("nav_home"))).toEqual([
      true,
      false,
      false,
    ]);
    expect(srcs.map((src) => src?.includes("nav_docs"))).toEqual([
      false,
      true,
      false,
    ]);
    expect(srcs.map((src) => src?.includes("nav_mobile_api"))).toEqual([
      false,
      false,
      true,
    ]);
  });

  it("renders the quick-links row with correct hrefs", async () => {
    const doc = await renderMobileNav();
    const links = doc.querySelectorAll(".mobile-nav__quicknav-link");
    expect(links.length).toBe(3);
    const [homeLink, docsLink, apiLink] = [...links];
    expect(homeLink?.getAttribute("href")).toBe("https://www.datadoghq.com");
    expect(docsLink?.getAttribute("href")).toBe(`${HUGO_ORIGIN}/`);
    expect(apiLink?.getAttribute("href")).toBe("/api/latest/");
  });

  it("renders the overlay shell (panel, backdrop, search)", async () => {
    // The hamburger toggle lives in the header's mobile row (see
    // MobileNavToggle.unit.test.ts), not here; this component renders only the
    // build-time overlay it manipulates.
    const doc = await renderMobileNav();
    expect(doc.querySelector("#mobile-nav")).not.toBeNull();
    expect(doc.querySelector("#mobile-nav-bg")).not.toBeNull();
    expect(doc.querySelector(".mobile-nav__search")).not.toBeNull();
  });

  it("groups the quick-links and search into a sticky header above the menu", async () => {
    // Quick-links and search live in a single header element that is made
    // sticky in CSS, so they stay pinned while the menu list scrolls beneath.
    const doc = await renderMobileNav();
    const header = doc.querySelector(".mobile-nav__header");
    expect(header).not.toBeNull();
    expect(header?.querySelector(".mobile-nav__quicknav")).not.toBeNull();
    expect(header?.querySelector(".mobile-nav__search")).not.toBeNull();
    // The scrolling menu list is a sibling after the header, not inside it.
    expect(header?.querySelector(".mobile-nav__list")).toBeNull();
    expect(
      header?.nextElementSibling?.classList.contains("mobile-nav__list"),
    ).toBe(true);
  });

  it("renders the functional SearchBar island inside the search slot", async () => {
    const doc = await renderMobileNav();
    // The dead placeholder <input> is replaced by the shared SearchBar island,
    // server-rendered to its static markup inside the search slot.
    const searchSlot = doc.querySelector(".mobile-nav__search");
    expect(searchSlot?.querySelector(".search-bar")).not.toBeNull();
    expect(searchSlot?.querySelector(".search-bar__input")).not.toBeNull();
  });

  it("renders the documentation menu as an accordion of sections", async () => {
    const doc = await renderMobileNav();
    // Top-level sections from main.en.yaml render as collapsible sections.
    expect(sectionByLabel(doc, "Essentials")).toBeDefined();
    expect(sectionByLabel(doc, "Infrastructure")).toBeDefined();
  });

  describe("lazy loading in the docs accordion", () => {
    it("renders only the sections and the current page's trail", async () => {
      const doc = await renderMobileNav("/getting_started/");
      // Essentials owns the page, so its links are in the HTML.
      const essentials = sectionByLabel(doc, "Essentials");
      expect(essentials?.querySelector(":scope > ul[data-node-id]")).toBeNull();
      expect(essentials?.querySelector("a")).not.toBeNull();
      // Infrastructure doesn't, so its list is empty until expanded.
      const infrastructure = sectionByLabel(doc, "Infrastructure");
      const lazyList = infrastructure?.querySelector(
        ":scope > ul[data-node-id]",
      );
      expect(lazyList).not.toBeNull();
      expect(lazyList?.children.length).toBe(0);
    });

    it("keeps the HTML to a small fraction of the menu's links", async () => {
      const doc = await renderMobileNav("/getting_started/");
      const linkCount = doc.querySelectorAll(".mobile-nav__list a").length;
      expect(linkCount).toBeGreaterThan(0);
      expect(linkCount).toBeLessThan(150);
    });

    it("renders no section links on a page no section owns", async () => {
      const doc = await renderMobileNav();
      expect(doc.querySelectorAll(".mobile-nav__sublist a").length).toBe(0);
    });

    it("mounts the lazy-loading island on the docs list, pointed at the localized JSON", async () => {
      const doc = await renderMobileNav("/getting_started/");
      const docsList = doc.querySelector(
        ".mobile-nav__list:not(.mobile-nav__list--api)",
      );
      expect(docsList?.id).toBeTruthy();
      const islands = [...doc.querySelectorAll("astro-island")].filter(
        (island) =>
          island
            .getAttribute("component-url")
            ?.includes("MobileNavDocsListLoader"),
      );
      expect(islands).toHaveLength(1);
      const props = islands[0].getAttribute("props") ?? "";
      expect(props).toContain("/product-docs-nav.json");
      expect(props).toContain(docsList!.id);
    });
  });

  it("renders all sections collapsed when no page owns a section", async () => {
    const doc = await renderMobileNav();
    expect(sectionByLabel(doc, "Essentials")?.hasAttribute("open")).toBe(false);
    expect(sectionByLabel(doc, "Infrastructure")?.hasAttribute("open")).toBe(
      false,
    );
  });

  it("picks the menu from the nav variant, not the URL", async () => {
    const [category] = await getCategoriesWithOperations();

    const productOnApiUrl = await renderMobileNav(
      `/api/latest/${category.slug}/`,
      "product",
    );
    expect(sectionByLabel(productOnApiUrl, "Essentials")).not.toBeUndefined();
    expect(productOnApiUrl.querySelector(".mobile-nav__list--api")).toBeNull();

    const apiOnDocsUrl = await renderMobileNav("/logs/explorer/", "api");
    expect(sectionByLabel(apiOnDocsUrl, "Essentials")).toBeUndefined();
    expect(apiOnDocsUrl.querySelector(".mobile-nav__list--api")).not.toBeNull();
  });

  it("replaces the main docs menu with the API nav on API pages", async () => {
    // On `/api/` pages the menu is the API category/operation tree, not the main docs accordion.
    const [category] = await getCategoriesWithOperations();
    const doc = await renderMobileNav(`/api/latest/${category.slug}/`);

    // No main-menu accordion sections (e.g. Essentials/Infrastructure): the
    // plain docs list (without the --api modifier) is absent entirely.
    expect(sectionByLabel(doc, "Essentials")).toBeUndefined();
    expect(
      doc.querySelector(".mobile-nav__list:not(.mobile-nav__list--api)"),
    ).toBeNull();
    // The API category list is present instead (expandable sections, reusing
    // the shared accordion classes).
    expect(doc.querySelector(".mobile-nav__list--api")).not.toBeNull();
    expect(
      doc.querySelectorAll(".mobile-nav__list--api .mobile-nav__section")
        .length,
    ).toBeGreaterThan(0);
  });

  it("expands the active category and highlights the active operation in the API nav", async () => {
    const [category] = await getCategoriesWithOperations();
    const operation = category.operations[0];
    const doc = await renderMobileNav(
      `/api/latest/${category.slug}/${operation.slug}/`,
    );

    // Only the active category is open (and the only one with operations).
    const openSections = doc.querySelectorAll(
      ".mobile-nav__list--api .mobile-nav__section[open]",
    );
    expect(openSections.length).toBe(1);

    // The active operation carries the active modifier and points at its page.
    const activeOp = doc.querySelector(
      ".mobile-nav__list--api .mobile-nav__link--active",
    );
    expect(activeOp).not.toBeNull();
    expect(activeOp?.getAttribute("href")).toBe(
      `/api/latest/${category.slug}/${operation.slug}/`,
    );
    expect(activeOp?.getAttribute("aria-current")).toBe("page");
  });

  it("marks the active category active on a category landing page", async () => {
    const [category] = await getCategoriesWithOperations();
    const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
    // The summary of the active section carries aria-current when there is no
    // active operation (category landing page). It is also the open section, so
    // the shared `[open]` accordion rule brand-colors it — no extra class needed.
    const activeSummary = doc.querySelector(
      '.mobile-nav__list--api summary[aria-current="page"]',
    );
    expect(activeSummary?.tagName.toLowerCase()).toBe("summary");
    expect(
      activeSummary?.closest(".mobile-nav__section")?.hasAttribute("open"),
    ).toBe(true);
  });

  it("highlights the active page link (purple + aria-current) in the docs accordion", async () => {
    // On a non-API page, the active page link itself — not just its expanded
    // section — is brand-colored. `/getting_started/` renders as a level-1 link
    // under the (expanded) Essentials section, so it appears in the DOM and is
    // the longest-prefix match for the page.
    const doc = await renderMobileNav("/getting_started/");
    const active = doc.querySelector(".mobile-nav__link--active");
    expect(active).not.toBeNull();
    expect(active?.getAttribute("href")).toBe(
      `${HUGO_ORIGIN}/getting_started/`,
    );
    expect(active?.getAttribute("aria-current")).toBe("page");
    // Exactly one link is active — not its ancestors or siblings.
    expect(doc.querySelectorAll(".mobile-nav__link--active").length).toBe(1);
  });

  it("highlights no docs link when no page matches", async () => {
    const doc = await renderMobileNav();
    expect(doc.querySelector(".mobile-nav__link--active")).toBeNull();
  });

  it("renders the current page's trail links pointing to Hugo at build time", async () => {
    const doc = await renderMobileNav("/getting_started/");
    // "Getting Started" is a Hugo docs page, so its link is absolute with HUGO_ORIGIN.
    const gettingStarted = doc.querySelector(
      `a[href="${HUGO_ORIGIN}/getting_started/"]`,
    );
    expect(gettingStarted).not.toBeNull();
    expect(gettingStarted?.textContent).toContain("Getting Started");
  });

  it("keeps API links relative (Astro) and makes non-API links absolute (Hugo)", async () => {
    // Essentials is on this page's trail, so its links are rendered.
    const doc = await renderMobileNav("/getting_started/");
    // The "API" child of Essentials has url /api/latest/..., so it stays relative.
    const apiLink = doc.querySelector('a[href^="/api/"]');
    expect(apiLink).not.toBeNull();
    // A non-API link like Getting Started must be absolute with HUGO_ORIGIN.
    const hugoLink = doc.querySelector(
      `a[href^="${HUGO_ORIGIN}/getting_started/"]`,
    );
    expect(hugoLink).not.toBeNull();
  });

  it("renders every top-level section from the menu tree", async () => {
    const doc = await renderMobileNav();
    const tree = getDocsNavTree();
    const topWithChildren = tree.filter((node) => node.children.length > 0);
    for (const node of topWithChildren) {
      expect(sectionByLabel(doc, node.label)).toBeDefined();
    }
  });

  it("renders API categories as expandable <details> sections with chevrons", async () => {
    const [category] = await getCategoriesWithOperations();
    const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
    const sections = doc.querySelectorAll(
      ".mobile-nav__list--api .mobile-nav__section",
    );
    expect(sections.length).toBeGreaterThan(0);
    for (const section of sections) {
      expect(section.tagName.toLowerCase()).toBe("details");
      expect(section.querySelector(".mobile-nav__caret")).not.toBeNull();
    }
  });

  it("starts the active API category expanded and collapses all others", async () => {
    const [category] = await getCategoriesWithOperations();
    const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
    const sections = [
      ...doc.querySelectorAll(".mobile-nav__list--api .mobile-nav__section"),
    ];
    const openSections = sections.filter((s) => s.hasAttribute("open"));
    expect(openSections.length).toBe(1);
    expect(
      openSections[0].querySelector('summary[aria-current="page"]'),
    ).not.toBeNull();
  });

  describe("lazy category operations", () => {
    // Only the active category's operations are server-rendered; every other
    // category ships an empty list that MobileNavApiListLoader fills on
    // expand from /api/mobile-nav.json, keeping the page HTML small.
    function categorySections(doc: Document): Element[] {
      return [
        ...doc.querySelectorAll(".mobile-nav__list--api .mobile-nav__section"),
      ].filter(
        (section) =>
          !section.querySelector("summary")?.textContent?.includes("Overview"),
      );
    }

    it("still renders a summary for every category", async () => {
      const categories = await getCategoriesView();
      const [category] = await getCategoriesWithOperations();
      const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
      const summaries = categorySections(doc).map((section) =>
        section.querySelector("summary")?.textContent?.trim(),
      );
      expect(summaries).toEqual(categories.map((cat) => cat.name));
    });

    it("renders operation links only inside the active category", async () => {
      const [category] = await getCategoriesWithOperations();
      const operation = category.operations[0];
      const doc = await renderMobileNav(
        `/api/latest/${category.slug}/${operation.slug}/`,
      );
      const sectionsWithLinks = categorySections(doc).filter(
        (section) => section.querySelector(".mobile-nav__link") !== null,
      );
      expect(sectionsWithLinks.length).toBe(1);
      const links = [
        ...sectionsWithLinks[0].querySelectorAll(".mobile-nav__link"),
      ];
      expect(links.map((link) => link.getAttribute("href"))).toEqual(
        category.operations.map(
          (op) => `/api/latest/${category.slug}/${op.slug}/`,
        ),
      );
      // The active category's list is complete, so it carries no lazy marker.
      expect(
        sectionsWithLinks[0].querySelector("ul[data-category-slug]"),
      ).toBeNull();
    });

    it("leaves every non-active category with an empty, lazily-fillable list", async () => {
      const categories = await getCategoriesView();
      const [category] = await getCategoriesWithOperations();
      const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
      const lazyLists = [
        ...doc.querySelectorAll(
          ".mobile-nav__list--api ul.mobile-nav__sublist[data-category-slug]",
        ),
      ];
      const otherCategories = categories.filter(
        (cat) => cat.slug !== category.slug,
      );
      expect(
        lazyLists.map((list) => list.getAttribute("data-category-slug")),
      ).toEqual(otherCategories.map((cat) => cat.slug));
      expect(
        lazyLists.map((list) => list.getAttribute("data-category-href")),
      ).toEqual(otherCategories.map((cat) => `/api/latest/${cat.slug}/`));
      for (const list of lazyLists) {
        expect(list.children.length).toBe(0);
      }
    });

    it("mounts the lazy-loading island on the API list, pointed at the localized JSON", async () => {
      const [category] = await getCategoriesWithOperations();
      const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
      const apiList = doc.querySelector(".mobile-nav__list--api");
      expect(apiList?.id).toBeTruthy();
      const islands = [...doc.querySelectorAll("astro-island")].filter(
        (island) =>
          island
            .getAttribute("component-url")
            ?.includes("MobileNavApiListLoader"),
      );
      expect(islands).toHaveLength(1);
      const props = islands[0].getAttribute("props") ?? "";
      expect(props).toContain("/api/mobile-nav.json");
      expect(props).toContain(apiList!.id);
    });

    it("renders no category operations on the API root or an overview page", async () => {
      const [page] = await getOverviewPages();
      for (const pathname of ["/api/latest/", `/api/latest/${page.slug}/`]) {
        const doc = await renderMobileNav(pathname);
        for (const section of categorySections(doc)) {
          expect(section.querySelector(".mobile-nav__link")).toBeNull();
          expect(
            section.querySelector("ul[data-category-slug]"),
          ).not.toBeNull();
        }
      }
    });
  });

  describe("Overview section", () => {
    async function getOverviewPagesWithContent() {
      const pages = await getOverviewPages();
      expect(pages.length).toBeGreaterThan(0);
      return pages;
    }

    it("renders an Overview section ahead of the spec categories", async () => {
      const [category] = await getCategoriesWithOperations();
      const pages = await getOverviewPagesWithContent();
      const doc = await renderMobileNav(`/api/latest/${category.slug}/`);

      const sections = [
        ...doc.querySelectorAll(".mobile-nav__list--api .mobile-nav__section"),
      ];
      expect(sections[0]?.querySelector("summary")?.textContent).toContain(
        "Overview",
      );

      const overviewLinks = [
        ...(sections[0]?.querySelectorAll(".mobile-nav__link") ?? []),
      ];
      expect(overviewLinks.map((link) => link.getAttribute("href"))).toEqual(
        pages.map((page) => `/api/latest/${page.slug}/`),
      );
    });

    it("leaves Overview collapsed on a spec category page", async () => {
      const [category] = await getCategoriesWithOperations();
      const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
      expect(sectionByLabel(doc, "Overview")?.hasAttribute("open")).toBe(false);
    });

    it("expands Overview and marks it current on the API root", async () => {
      const doc = await renderMobileNav("/api/latest/");
      const overview = sectionByLabel(doc, "Overview");
      expect(overview?.hasAttribute("open")).toBe(true);
      expect(
        overview?.querySelector('summary[aria-current="page"]'),
      ).not.toBeNull();
      // The root is the section itself, so no sub page is highlighted.
      expect(doc.querySelector(".mobile-nav__link--active")).toBeNull();
    });

    it("expands Overview and highlights the current hand-written page", async () => {
      const pages = await getOverviewPagesWithContent();
      const [page] = pages;
      const doc = await renderMobileNav(`/api/latest/${page.slug}/`);

      const overview = sectionByLabel(doc, "Overview");
      expect(overview?.hasAttribute("open")).toBe(true);
      // Only the section owning the page is open — no spec category opens too.
      expect(
        doc.querySelectorAll(
          ".mobile-nav__list--api .mobile-nav__section[open]",
        ).length,
      ).toBe(1);

      const active = doc.querySelector(".mobile-nav__link--active");
      expect(active?.getAttribute("href")).toBe(`/api/latest/${page.slug}/`);
      expect(active?.getAttribute("aria-current")).toBe("page");
      expect(active?.textContent).toContain(page.title);
    });
  });

  describe("Changelog link", () => {
    function topLevelLabels(doc: Document): string[] {
      return [...doc.querySelectorAll(".mobile-nav__list--api > li")].map(
        (item) =>
          (
            item.querySelector(":scope > a, :scope > details > summary")
              ?.textContent ?? ""
          ).trim(),
      );
    }

    function changelogLink(doc: Document): Element | null {
      return doc.querySelector(
        '.mobile-nav__list--api > li > a.mobile-nav__link[data-level="0"]',
      );
    }

    it("renders a top-level Changelog link right after Overview", async () => {
      const [category] = await getCategoriesWithOperations();
      const doc = await renderMobileNav(`/api/latest/${category.slug}/`);
      expect(topLevelLabels(doc).slice(0, 2)).toEqual([
        "Overview",
        "Changelog",
      ]);

      const link = changelogLink(doc);
      expect(link?.textContent?.trim()).toBe("Changelog");
      expect(link?.getAttribute("href")).toBe("/api/changelog/");
      expect(link?.classList.contains("mobile-nav__link--active")).toBe(false);
      expect(link?.hasAttribute("aria-current")).toBe(false);
    });

    for (const pathname of ["/api/changelog/", "/api/changelog/breaking/2/"]) {
      it(`is active and current on ${pathname}, with no section expanded`, async () => {
        const doc = await renderMobileNav(pathname);
        const link = changelogLink(doc);
        expect(link?.classList.contains("mobile-nav__link--active")).toBe(true);
        expect(link?.getAttribute("aria-current")).toBe("page");
        expect(
          doc.querySelectorAll(
            ".mobile-nav__list--api .mobile-nav__section[open]",
          ).length,
        ).toBe(0);
        expect(doc.querySelector('summary[aria-current="page"]')).toBeNull();
      });
    }
  });

  it("renders nested subsections with children as expandable <details> elements", async () => {
    const tree = getDocsNavTree();
    const sectionWithGrandchildren = tree.find((node) =>
      node.children.some((child) => child.children.length > 0),
    );
    expect(sectionWithGrandchildren).toBeDefined();

    const subsectionWithChildren = sectionWithGrandchildren!.children.find(
      (child) => child.children.length > 0,
    )!;

    // Render a page inside that section, so its children are on the trail.
    const pageInSection = sectionWithGrandchildren!.children.find(
      (child) => child.href,
    )!.href!;
    const doc = await renderMobileNav(pageInSection);
    const subsectionDetails = [...doc.querySelectorAll("details")].find((el) =>
      el
        .querySelector("summary")
        ?.textContent?.includes(subsectionWithChildren.label),
    );
    expect(subsectionDetails).toBeDefined();
  });
});
