import { describe, it, expect } from "vitest";
import Markdoc, { type Node, type RenderableTreeNode } from "@markdoc/markdoc";
import {
  DIFF_HIGHLIGHTS_VARIABLE,
  createDiffHighlightsMarkdocConfig,
  markDiffBlocks,
} from "./markDiffBlocks";
import type { FileDiff } from "./parseUnifiedDiff";

const { Tag } = Markdoc;

// Line numbers in comments are 0-based, matching Markdoc `node.lines`.
const SOURCE = [
  "# Title", // 0
  "", // 1
  "First paragraph.", // 2
  "", // 3
  "Second paragraph.", // 4
  "", // 5
  "- item one", // 6
  "- item two", // 7
  "", // 8
  '{% alert level="info" %}', // 9
  "Alert body.", // 10
  "{% /alert %}", // 11
  "", // 12
  "Last paragraph.", // 13
  "",
].join("\n");

function diff(partial: Partial<FileDiff>): FileDiff {
  return { added: [], removedAt: [], ...partial };
}

/** The `diff-mark` wrapper nodes in a marked document, in document order. */
function diffMarks(document: Node) {
  return [...document.walk()].filter(
    (node) => node.type === "tag" && node.tag === "diff-mark",
  );
}

/** The type of each wrapped node, with its diff attributes. */
function summarize(document: Node) {
  return diffMarks(document).map((mark) => ({
    wraps: mark.children[0].type,
    ...mark.attributes,
  }));
}

describe("markDiffBlocks", () => {
  it("marks the paragraph that contains an added line", () => {
    const marked = markDiffBlocks(
      Markdoc.parse(SOURCE),
      diff({ added: [[4, 5]] }),
    );

    expect(summarize(marked)).toEqual([
      { wraps: "paragraph", added: true, removed: undefined },
    ]);
    expect(diffMarks(marked)[0].children[0].lines[0]).toBe(4);
  });

  it("does not mutate the input AST", () => {
    const document = Markdoc.parse(SOURCE);
    const before = JSON.stringify(document);

    markDiffBlocks(document, diff({ added: [[2, 3]], removedAt: [4] }));

    expect(JSON.stringify(document)).toBe(before);
  });

  it("marks the list item, not the whole list", () => {
    const marked = markDiffBlocks(
      Markdoc.parse(SOURCE),
      diff({ added: [[7, 8]] }),
    );

    expect(summarize(marked)).toEqual([
      { wraps: "item", added: true, removed: undefined },
    ]);
  });

  it("descends into a container tag to mark the changed child", () => {
    const marked = markDiffBlocks(
      Markdoc.parse(SOURCE),
      diff({ added: [[10, 11]] }),
    );

    expect(summarize(marked)).toEqual([
      { wraps: "paragraph", added: true, removed: undefined },
    ]);
  });

  it("marks the container tag when only its own tag line changed", () => {
    const marked = markDiffBlocks(
      Markdoc.parse(SOURCE),
      diff({ added: [[9, 10]] }),
    );

    expect(summarize(marked)).toEqual([
      { wraps: "tag", added: true, removed: undefined },
    ]);
  });

  it("marks the next block after a deletion point", () => {
    // A deletion at line 3 (the blank line) lands on the paragraph at line 4.
    const marked = markDiffBlocks(
      Markdoc.parse(SOURCE),
      diff({ removedAt: [3] }),
    );

    expect(summarize(marked)).toEqual([
      { wraps: "paragraph", added: undefined, removed: "before" },
    ]);
    expect(diffMarks(marked)[0].children[0].lines[0]).toBe(4);
  });

  it("marks the last block when content was removed at the end", () => {
    const marked = markDiffBlocks(
      Markdoc.parse(SOURCE),
      diff({ removedAt: [99] }),
    );

    expect(summarize(marked)).toEqual([
      { wraps: "paragraph", added: undefined, removed: "after" },
    ]);
    expect(diffMarks(marked)[0].children[0].lines[0]).toBe(13);
  });

  it("combines added and removed marks on one block", () => {
    const marked = markDiffBlocks(
      Markdoc.parse(SOURCE),
      diff({ added: [[13, 14]], removedAt: [13] }),
    );

    expect(summarize(marked)).toEqual([
      { wraps: "paragraph", added: true, removed: "before" },
    ]);
  });

  it("leaves inlined partials unmarked", () => {
    const document = Markdoc.parse(SOURCE);
    // @astrojs/markdoc inlines a partial with `Object.assign(node, partialAst)`,
    // so the partial becomes a nested `document` whose lines are relative to
    // the partial file.
    const partial = Markdoc.parse("Partial paragraph.\n");
    document.children.splice(1, 0, partial);

    const marked = markDiffBlocks(document, diff({ added: [[0, 1]] }));

    expect(summarize(marked)).toEqual([
      { wraps: "heading", added: true, removed: undefined },
    ]);
  });

  it("returns an unmarked copy when there are no changes", () => {
    const document = Markdoc.parse(SOURCE);
    const marked = markDiffBlocks(document, diff({}));

    expect(marked).not.toBe(document);
    expect(diffMarks(marked)).toEqual([]);
  });
});

describe("createDiffHighlightsMarkdocConfig", () => {
  const diffHighlightsMarkdocConfig = createDiffHighlightsMarkdocConfig();
  const FakeComponent = () => null;

  function transform(source: string, fileDiff?: FileDiff) {
    return Markdoc.transform(Markdoc.parse(source), {
      ...diffHighlightsMarkdocConfig,
      nodes: {
        ...diffHighlightsMarkdocConfig.nodes,
        // A component-rendered node, like Heading.astro, whose output cannot
        // carry extra attributes.
        heading: { render: FakeComponent as unknown as string },
      },
      variables: fileDiff ? { [DIFF_HIGHLIGHTS_VARIABLE]: fileDiff } : {},
    });
  }

  function article(output: RenderableTreeNode) {
    if (!Tag.isTag(output)) throw new Error("expected an article tag");
    return output.children.filter(Tag.isTag);
  }

  it("puts the attribute on plain HTML output", () => {
    const [, paragraph] = article(
      transform("# Title\n\nChanged.\n", diff({ added: [[2, 3]] })),
    );

    expect(paragraph.name).toBe("p");
    expect(paragraph.attributes).toEqual({ "data-diff": "added" });
  });

  it("wraps component output in a div", () => {
    const [wrapper] = article(
      transform("# Title\n", diff({ added: [[0, 1]], removedAt: [0] })),
    );

    expect(wrapper.name).toBe("div");
    expect(wrapper.attributes).toEqual({
      "data-diff": "added",
      "data-diff-removed": "before",
    });
    expect((wrapper.children[0] as InstanceType<typeof Tag>).name).toBe(
      FakeComponent,
    );
  });

  it("renders unchanged output when the variable is absent", () => {
    const [, paragraph] = article(transform("# Title\n\nChanged.\n"));

    expect(paragraph.attributes).toEqual({});
  });
});
