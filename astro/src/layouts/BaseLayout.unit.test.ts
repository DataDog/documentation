import { describe, it, expect } from "vitest";
import { Window } from "happy-dom";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
// @ts-ignore — Preact renderer is registered for SSR of islands rendered in the layout.
import preactRenderer from "@astrojs/preact/server.js";
import BaseLayout from "./BaseLayout.astro";

const parserWindow = new Window();

async function renderBaseLayout(
  props: Record<string, unknown> = {},
): Promise<Document> {
  const container = await AstroContainer.create();
  container.addServerRenderer({
    renderer: preactRenderer,
    name: "@astrojs/preact",
  });
  const html = await container.renderToString(BaseLayout, {
    props: { title: "Test page", ...props },
  });
  return new parserWindow.DOMParser().parseFromString(
    html,
    "text/html",
  ) as unknown as Document;
}

describe("BaseLayout.astro", () => {
  it("renders the main docs mobile nav by default", async () => {
    const doc = await renderBaseLayout();
    expect(
      doc.querySelector(".mobile-nav__list:not(.mobile-nav__list--api)"),
    ).not.toBeNull();
    expect(doc.querySelector(".mobile-nav__list--api")).toBeNull();
  });

  it("renders the API mobile nav for the api nav variant", async () => {
    const doc = await renderBaseLayout({ navVariant: "api" });
    expect(doc.querySelector(".mobile-nav__list--api")).not.toBeNull();
    expect(
      doc.querySelector(".mobile-nav__list:not(.mobile-nav__list--api)"),
    ).toBeNull();
  });

  it("renders <html> without a data-commit-ref attribute", async () => {
    // pageTextLoader.ts and other consumers work off Astro.url.pathname, which
    // this design keeps prefix-free by design (the branch prefix lives in
    // `site` and in `pathPrefix()`, never mutated into the page's own DOM).
    // Adding a data-commit-ref attribute here would signal a design change
    // that ripples into those call sites — pin that it doesn't exist.
    const doc = await renderBaseLayout();
    const html = doc.querySelector("html");
    expect(html).not.toBeNull();
    expect(html?.getAttribute("data-commit-ref")).toBeNull();
  });

  it("adds announcement--hide-mobile to <body> for a hide_on_mobile banner", async () => {
    // The body class zeroes the banner offset below 768px (tokens/hugo.css).
    const doc = await renderBaseLayout({
      announcementBanner: {
        desktop_message: "Desktop only",
        hide_on_mobile: true,
      },
    });
    const bodyClasses = doc.body.classList;
    expect(bodyClasses.contains("announcement")).toBe(true);
    expect(bodyClasses.contains("announcement--hide-mobile")).toBe(true);
  });

  it("omits announcement--hide-mobile for a banner shown everywhere", async () => {
    const doc = await renderBaseLayout({
      announcementBanner: { desktop_message: "Everywhere" },
    });
    expect(doc.body.classList.contains("announcement")).toBe(true);
    expect(doc.body.classList.contains("announcement--hide-mobile")).toBe(
      false,
    );
  });
});
