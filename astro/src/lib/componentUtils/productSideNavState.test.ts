import { describe, it, expect } from "vitest";
import { getDocsNavTree, type DocsNavNode } from "./docsNavMenu";
import {
  isSubMenuHidden,
  resolveProductSideNavState,
} from "./productSideNavState";

function node(
  identifier: string,
  menuUrl: string | null,
  children: DocsNavNode[] = [],
  label = identifier,
): DocsNavNode {
  return { identifier, label, href: menuUrl ?? "/", menuUrl, children };
}

// Heading > level 1 > level 2 > level 3 > level 4, as in Hugo's main menu.
const tree: DocsNavNode[] = [
  node("heading", null, [
    node("logs", "/logs/", [
      node("log_explorer", "/logs/explorer/", [
        node("log_explorer_search", "/logs/explorer/search/", [
          node("log_explorer_syntax", "/logs/explorer/search/syntax/"),
        ]),
      ]),
      node("log_guides", "/logs/guide/", [], "Guides"),
    ]),
    node("apm", "/tracing/", [node("apm_setup", "/tracing/setup/")]),
    node("childless", "/childless/"),
  ]),
  node("empty_heading", null),
];

describe("resolveProductSideNavState", () => {
  it("marks the exact match and every ancestor link active", () => {
    const state = resolveProductSideNavState(tree, "/logs/explorer/search/");
    expect([...state.activeIds].sort()).toEqual(
      ["log_explorer", "log_explorer_search", "logs"].sort(),
    );
  });

  it("opens each list item on the trail that has a rendered sub-list", () => {
    const state = resolveProductSideNavState(tree, "/logs/explorer/search/");
    expect([...state.openIds].sort()).toEqual(
      ["log_explorer", "log_explorer_search", "logs"].sort(),
    );
  });

  it("does not open a leaf", () => {
    const state = resolveProductSideNavState(
      tree,
      "/logs/explorer/search/syntax/",
    );
    expect(state.activeIds.has("log_explorer_syntax")).toBe(true);
    expect(state.openIds.has("log_explorer_syntax")).toBe(false);
  });

  it("always opens a level-1 item, which always renders a sub-list", () => {
    const state = resolveProductSideNavState(tree, "/childless/");
    expect(state.openIds.has("childless")).toBe(true);
  });

  it("falls back to the first four path segments, then fewer", () => {
    const state = resolveProductSideNavState(
      tree,
      "/logs/explorer/search/unlisted/deeper/",
    );
    expect(state.activeIds.has("log_explorer_search")).toBe(true);

    const shallower = resolveProductSideNavState(tree, "/tracing/unlisted/");
    expect([...shallower.activeIds]).toEqual(["apm"]);
  });

  it("marks nothing when no path segment matches", () => {
    const state = resolveProductSideNavState(tree, "/nowhere/at/all/");
    expect(state.activeIds.size).toBe(0);
    expect(state.openIds.size).toBe(0);
  });

  it("matches a `/guide` page to its section's guides link", () => {
    const state = resolveProductSideNavState(
      tree,
      "/logs/guide/some-unlisted-guide/",
    );
    expect(state.activeIds.has("log_guides")).toBe(true);
    expect(state.activeIds.has("logs")).toBe(true);
  });

  it("ignores the anchor in a menu URL", () => {
    const anchored = [
      node("heading", null, [
        node("rules", "/security/rules/#cat-one", [], "Rules"),
      ]),
    ];
    const state = resolveProductSideNavState(anchored, "/security/rules/");
    expect(state.activeIds.has("rules")).toBe(true);
  });

  it("picks the first match in document order for a duplicated URL", () => {
    const duplicated = [
      node("heading", null, [
        node("first", "/shared/", [node("first_child", "/shared/page/")]),
        node("second", "/other/", [node("second_child", "/shared/page/")]),
      ]),
    ];
    const state = resolveProductSideNavState(duplicated, "/shared/page/");
    expect(state.activeIds.has("first_child")).toBe(true);
    expect(state.activeIds.has("second_child")).toBe(false);
  });

  it("does not match levels 3 and 4 outside the current top-level section", () => {
    // Hugo renders levels 3 and 4 only under level-1 items whose subtree
    // matches the page. `alpha` doesn't match /beta/guide/page/, so its
    // level-3 link isn't in the DOM for the `/guide` lookup to find.
    const crossSection = [
      node("heading", null, [
        node("alpha", "/alpha/", [
          node("alpha_two", "/alpha/two/", [
            node("alpha_three", "/zeta/beta/guide/"),
          ]),
        ]),
        node("beta", "/beta/", [node("beta_guides", "/beta/guide/")]),
      ]),
    ];
    const state = resolveProductSideNavState(crossSection, "/beta/guide/page/");
    expect(state.activeIds.has("alpha_three")).toBe(false);
    expect(state.activeIds.has("beta_guides")).toBe(true);
  });

  it("matches localized pages against localized menu URLs", () => {
    const localized = [node("heading", null, [node("ja_logs", "/ja/logs/")])];
    const state = resolveProductSideNavState(localized, "/ja/logs/");
    expect(state.activeIds.has("ja_logs")).toBe(true);
  });

  it("matches a real page in the main menu", () => {
    const state = resolveProductSideNavState(
      getDocsNavTree(),
      "/logs/explorer/",
    );
    expect(state.activeIds.has("log_explorer")).toBe(true);
    expect(state.activeIds.has("log_management")).toBe(true);
    expect(state.openIds.has("log_management")).toBe(true);
  });
});

describe("isSubMenuHidden", () => {
  it("hides the level-1 and level-2 lists under Guides, Widget Types, and Monitor Types", () => {
    for (const label of ["Guides", "Widget Types", "Monitor Types"]) {
      expect(isSubMenuHidden(node("x", "/x/", [], label), 1)).toBe(true);
      expect(isSubMenuHidden(node("x", "/x/", [], label), 2)).toBe(true);
    }
    expect(isSubMenuHidden(node("x", "/x/", [], "Explorer"), 2)).toBe(false);
  });

  it("hides level-4 lists unless their level-3 parent is allow-listed", () => {
    expect(isSubMenuHidden(node("dbm_setup_postgres", "/x/"), 3)).toBe(false);
    expect(isSubMenuHidden(node("not_listed", "/x/"), 3)).toBe(true);
  });
});
