import { describe, it, expect } from "vitest";
import {
  buildProductDocsNavData,
  findTrailIdentifiers,
  productDocsNavDataUrl,
} from "./productDocsNavData";
import type { DocsNavNode } from "./docsNavMenu";

function node(
  identifier: string,
  href: string | null,
  children: DocsNavNode[] = [],
): DocsNavNode {
  return { identifier, label: identifier, href, menuUrl: href, children };
}

const tree: DocsNavNode[] = [
  node("heading", null, [
    node("logs", "/logs/", [node("log_explorer", "/logs/explorer/")]),
  ]),
];

describe("buildProductDocsNavData", () => {
  it("keeps the whole tree, with each href resolved", () => {
    const data = buildProductDocsNavData(tree, (href) =>
      href ? `https://hugo.example${href}` : "https://hugo.example/",
    );
    expect(data).toEqual({
      items: [
        {
          id: "heading",
          label: "heading",
          href: null,
          children: [
            {
              id: "logs",
              label: "logs",
              href: "https://hugo.example/logs/",
              children: [
                {
                  id: "log_explorer",
                  label: "log_explorer",
                  href: "https://hugo.example/logs/explorer/",
                  children: [],
                },
              ],
            },
          ],
        },
      ],
    });
  });
});

describe("findTrailIdentifiers", () => {
  it("lists the identifiers from the top of the tree down to the node", () => {
    expect(findTrailIdentifiers(tree, "log_explorer")).toEqual([
      "heading",
      "logs",
      "log_explorer",
    ]);
  });

  it("is empty for an identifier that isn't in the tree", () => {
    expect(findTrailIdentifiers(tree, "nope")).toEqual([]);
  });
});

describe("productDocsNavDataUrl", () => {
  it("localizes the endpoint's path", () => {
    expect(productDocsNavDataUrl("en")).toBe("/product-docs-nav.json");
    expect(productDocsNavDataUrl("ja")).toBe("/ja/product-docs-nav.json");
  });
});
