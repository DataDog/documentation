// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/preact";
import userEvent from "@testing-library/user-event";
import { h } from "preact";
import type { ComponentType } from "preact";
import ProductMegaMenu, { type MegaCategory } from "../ProductMegaMenu";

const ProductMegaMenuComponent = ProductMegaMenu as ComponentType<any>;

afterEach(cleanup);

const categories: MegaCategory[] = [
  {
    identifier: "observability",
    label: "Observability",
    descriptionLabel: "Observe everything",
    gradient: ["#111", "#222"],
    iconHtml: '<svg data-testid="obs-icon"></svg>',
    subcategories: [
      {
        identifier: "obs-sub",
        label: "Obs Sub",
        related: false,
        sections: [
          {
            label: "Core",
            products: [{ identifier: "apm", label: "APM", url: "/apm" }],
          },
        ],
      },
    ],
  },
  {
    identifier: "security",
    label: "Security",
    descriptionLabel: "Secure everything",
    gradient: ["#333", "#444"],
    ctaHref: "https://www.datadoghq.com/products/security/",
    ctaHoverGradient: ["#555", "#666", "#777"],
    iconHtml: '<svg data-testid="sec-icon"></svg>',
    subcategories: [
      {
        identifier: "sec-sub",
        label: "Sec Sub",
        related: true,
        sections: [
          {
            label: "Threats",
            products: [{ identifier: "csm", label: "CSM", url: "/csm" }],
          },
        ],
      },
    ],
  },
];

const renderMenu = (
  props: Partial<Parameters<typeof ProductMegaMenu>[0]> = {},
) =>
  render(
    h(ProductMegaMenuComponent, {
      labels: {
        trigger: "Product",
        pricing: "Pricing",
        hype: "Hype!",
        learnMore: "Learn more",
      },
      hrefs: { product: "/product", pricing: "/pricing" },
      categories,
      svgs: { carrot: '<svg data-testid="carrot"></svg>' },
      ...props,
    }),
  );

function getTrigger() {
  return document.querySelector<HTMLLIElement>(".product-dropdown")!;
}
function getDropdown() {
  return document.querySelector<HTMLElement>(".product-menu")!;
}
function getToggle(identifier: string) {
  return document.querySelector<HTMLButtonElement>(
    `.product-menu__category-toggle--${identifier}`,
  )!;
}
function getDetail(identifier: string) {
  return document.querySelector<HTMLElement>(
    `.product-menu__category--${identifier}`,
  )!;
}

describe("ProductMegaMenu — static render", () => {
  it("renders the trigger and dropdown with all categories", () => {
    renderMenu();

    expect(getTrigger()).toBeTruthy();
    expect(getDropdown()).toBeTruthy();
    expect(getToggle("observability")).toBeTruthy();
    expect(getToggle("security")).toBeTruthy();
  });

  it("is closed by default (no open BEM modifiers applied)", () => {
    renderMenu();

    expect(getTrigger().classList.contains("header__menu-item--open")).toBe(
      false,
    );
    expect(
      getDropdown().classList.contains("header__dropdown-menu--open"),
    ).toBe(false);
  });
});

describe("ProductMegaMenu — interactivity (open/close)", () => {
  it("hovering the trigger applies open BEM modifiers", async () => {
    const user = userEvent.setup();
    renderMenu();

    const trigger = getTrigger();
    await user.hover(trigger);

    expect(trigger.classList.contains("header__menu-item--open")).toBe(true);
    expect(
      getDropdown().classList.contains("header__dropdown-menu--open"),
    ).toBe(true);
  });

  it("first category detail is visible on open; others are hidden", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.hover(getTrigger());

    const obsDetail = getDetail("observability");
    const secDetail = getDetail("security");

    expect(obsDetail.classList.contains("product-menu__category--active")).toBe(
      true,
    );
    expect(secDetail.classList.contains("product-menu__category--active")).toBe(
      false,
    );
  });
});

describe("ProductMegaMenu — interactivity (category switching)", () => {
  it("hovering a category toggle switches the visible detail after the 160ms debounce", async () => {
    const user = userEvent.setup();
    renderMenu();

    await user.hover(getTrigger());
    await user.hover(getToggle("security"));

    await new Promise((r) => setTimeout(r, 200));

    expect(
      getDetail("security").classList.contains(
        "product-menu__category--active",
      ),
    ).toBe(true);
    expect(
      getDetail("observability").classList.contains(
        "product-menu__category--active",
      ),
    ).toBe(false);
  });

  it("active category toggle receives the product-menu__category-toggle--active BEM modifier", async () => {
    const user = userEvent.setup();
    renderMenu();

    const obsToggle = getToggle("observability");
    const secToggle = getToggle("security");

    expect(
      obsToggle.classList.contains("product-menu__category-toggle--active"),
    ).toBe(true);
    expect(
      secToggle.classList.contains("product-menu__category-toggle--active"),
    ).toBe(false);

    await user.hover(getTrigger());
    await user.hover(secToggle);
    await new Promise((r) => setTimeout(r, 200));

    expect(
      secToggle.classList.contains("product-menu__category-toggle--active"),
    ).toBe(true);
    expect(
      obsToggle.classList.contains("product-menu__category-toggle--active"),
    ).toBe(false);
  });
});

describe("continuation columns", () => {
  // A subcategory with no `lang_key` upstream arrives here as a section with no
  // label. It renders a spacer in place of the heading so its product list stays
  // aligned with the headed columns beside it.
  const withContinuation: MegaCategory[] = [
    {
      ...categories[0],
      subcategories: [
        categories[0].subcategories[0],
        {
          identifier: "obs-sub-cont",
          related: false,
          sections: [
            {
              products: [
                { identifier: "profiler", label: "Profiler", url: "/profiler" },
              ],
            },
          ],
        },
      ],
    },
  ];

  it("renders a spacer instead of a header when a section has no label", async () => {
    renderMenu({ categories: withContinuation });
    await userEvent.hover(getTrigger());

    const sub = document.querySelector(".product-menu__subcategory-spacer");
    expect(sub).not.toBeNull();
  });

  it("still renders the continuation column's products", async () => {
    renderMenu({ categories: withContinuation });
    await userEvent.hover(getTrigger());

    const links = [...document.querySelectorAll(".product-menu__list a")].map(
      (a) => a.textContent,
    );
    expect(links).toContain("Profiler");
  });

  it("keeps the header for a labelled section", async () => {
    renderMenu({ categories: withContinuation });
    await userEvent.hover(getTrigger());

    const headers = [
      ...document.querySelectorAll(".product-menu__subcategory-header"),
    ].map((p) => p.textContent);
    expect(headers).toEqual(["Core"]);
  });
});

// Hugo renders the banner as a link when the category has a `cta_url`
// (websites-modules/layouts/partials/nav/main-nav.html).
describe("ProductMegaMenu — category banner link", () => {
  const banner = (identifier: string) =>
    document.querySelector<HTMLElement>(
      `#${identifier}-detail .product-menu__category-description`,
    )!;

  it("renders the banner as a link with a Learn more label when the category has a CTA", () => {
    renderMenu();
    const securityBanner = banner("security");

    expect(securityBanner.tagName).toBe("A");
    expect(securityBanner.getAttribute("href")).toBe(
      "https://www.datadoghq.com/products/security/",
    );
    expect(securityBanner.classList).toContain(
      "product-menu__category-description--cta",
    );
    expect(securityBanner.getAttribute("data-dd-action-name")).toBe(
      "Category Banner security",
    );
    expect(
      securityBanner.querySelector(".product-menu__category-cta-label")
        ?.textContent,
    ).toBe("Learn more");
  });

  it("passes the resting and hover gradients as CSS variables", () => {
    renderMenu();
    const style = banner("security").getAttribute("style") ?? "";

    expect(style).toContain(
      "--cta-bg: linear-gradient(90deg, #333 0%, #444 100%)",
    );
    expect(style).toContain(
      "--cta-bg-hover: linear-gradient(90deg, #555 0%, #666 50%, #777 100%)",
    );
  });

  it("spreads a 2-stop hover gradient evenly", () => {
    renderMenu({
      categories: categories.map((category) =>
        category.identifier === "security"
          ? { ...category, ctaHoverGradient: ["#555", "#666"] }
          : category,
      ),
    });
    const style = banner("security").getAttribute("style") ?? "";

    expect(style).toContain(
      "--cta-bg-hover: linear-gradient(90deg, #555 0%, #666 100%)",
    );
  });

  it("keeps the banner a plain block when the category has no CTA", () => {
    renderMenu();
    const observabilityBanner = banner("observability");

    expect(observabilityBanner.tagName).toBe("DIV");
    expect(
      observabilityBanner.querySelector(".product-menu__category-cta-label"),
    ).toBeNull();
  });
});
