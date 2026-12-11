// @vitest-environment happy-dom
import { describe, it, expect, afterEach } from "vitest";
import { render, cleanup } from "@testing-library/preact";
import { h } from "preact";
import { MobileNavDocsItem } from "../MobileNavDocsItems";
import type { ProductDocsNavItem } from "@lib/componentUtils/productDocsNavData";

const CARET_SVG = '<svg data-testid="caret"></svg>';

const logs: ProductDocsNavItem = {
  id: "logs",
  label: "Logs",
  href: "https://hugo.example/logs/",
  children: [
    {
      id: "log_explorer",
      label: "Log Explorer",
      href: "https://hugo.example/logs/explorer/",
      children: [],
    },
  ],
};

function renderItem(props: Partial<Parameters<typeof MobileNavDocsItem>[0]>) {
  const { container } = render(
    h(
      "ul",
      null,
      h(MobileNavDocsItem, {
        item: logs,
        level: 1,
        caretSvg: CARET_SVG,
        ...props,
      }),
    ),
  );
  return container;
}

afterEach(() => cleanup());

describe("MobileNavDocsItem", () => {
  it("renders a leaf as a link at its depth", () => {
    const container = renderItem({ item: logs.children[0], level: 2 });
    const link = container.querySelector("a.mobile-nav__link");
    expect(link?.getAttribute("href")).toBe(
      "https://hugo.example/logs/explorer/",
    );
    expect(link?.getAttribute("data-level")).toBe("2");
    expect((link as HTMLElement).style.getPropertyValue("--depth").trim()).toBe(
      "2",
    );
  });

  it("renders an item with children as a section with a caret", () => {
    const container = renderItem({});
    const section = container.querySelector("details.mobile-nav__section");
    expect(section?.getAttribute("data-level")).toBe("1");
    expect(section?.querySelector("summary")?.textContent).toContain("Logs");
    expect(section?.querySelector('[data-testid="caret"]')).not.toBeNull();
  });

  it("leaves a collapsed section's list empty, tagged for lazy loading", () => {
    const container = renderItem({});
    const list = container.querySelector("ul.mobile-nav__sublist");
    expect(list?.getAttribute("data-node-id")).toBe("logs");
    expect(list?.getAttribute("data-node-href")).toBe(
      "https://hugo.example/logs/",
    );
    expect(list?.children.length).toBe(0);
  });

  it("renders an expanded section's own link, then its children", () => {
    const container = renderItem({ expandedIds: new Set(["logs"]) });
    const list = container.querySelector("ul.mobile-nav__sublist");
    expect(list?.hasAttribute("data-node-id")).toBe(false);
    const hrefs = [...list!.querySelectorAll("a")].map((link) =>
      link.getAttribute("href"),
    );
    expect(hrefs).toEqual([
      "https://hugo.example/logs/",
      "https://hugo.example/logs/explorer/",
    ]);
  });

  it("gives a heading with no page of its own no link", () => {
    const container = renderItem({
      item: { ...logs, href: null },
      level: 0,
      expandedIds: new Set(["logs"]),
    });
    expect(container.querySelectorAll("a").length).toBe(1);
  });

  it("marks the current page active", () => {
    const container = renderItem({
      expandedIds: new Set(["logs"]),
      activePageId: "log_explorer",
    });
    const active = container.querySelectorAll(".mobile-nav__link--active");
    expect(active.length).toBe(1);
    expect(active[0].getAttribute("aria-current")).toBe("page");
    expect(active[0].textContent).toBe("Log Explorer");
  });

  it("opens a section only when asked", () => {
    expect(renderItem({}).querySelector("details")?.hasAttribute("open")).toBe(
      false,
    );
    cleanup();
    expect(
      renderItem({ open: true }).querySelector("details")?.hasAttribute("open"),
    ).toBe(true);
  });
});
