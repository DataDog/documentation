import { describe, it, expect } from "vitest";
import { iconfontGlyph } from "./iconfont";
import { getDocsNavTree, type DocsNavNode } from "./docsNavMenu";

function collectIcons(nodes: DocsNavNode[]): string[] {
  return nodes.flatMap((node) => [
    ...(node.icon ? [node.icon] : []),
    ...collectIcons(node.children),
  ]);
}

describe("iconfontGlyph", () => {
  it("returns an icon's character as a CSS string escape", () => {
    expect(iconfontGlyph("abstract-1")).toBe("\\f101");
  });

  it("returns undefined for a name the font doesn't have", () => {
    expect(iconfontGlyph("no-such-icon")).toBeUndefined();
  });

  it("has every icon the main docs nav uses", () => {
    const missing = collectIcons(getDocsNavTree()).filter(
      (name) => iconfontGlyph(name) === undefined,
    );
    expect(missing).toEqual([]);
  });
});
