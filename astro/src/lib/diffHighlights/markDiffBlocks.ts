import { Markdoc } from "@astrojs/markdoc/config";
import type {
  Config,
  Node,
  RenderableTreeNode,
  Schema,
} from "@markdoc/markdoc";
import type { FileDiff } from "./parseUnifiedDiff";

/** The Markdoc variable a route sets to the rendered entry's `FileDiff`. */
export const DIFF_HIGHLIGHTS_VARIABLE = "__diffHighlights";

const DIFF_MARK_TAG = "diff-mark";

type RemovedPosition = "before" | "after";

interface DiffMark {
  added?: true;
  removed?: RemovedPosition;
}

type Span = [start: number, endExclusive: number];

// Containers whose children render through Markdoc's generic transformer, so a
// child can be swapped for a `diff-mark` wrapper without breaking the parent.
const WRAPPABLE_CHILDREN_NODE_TYPES = new Set(["list", "item", "blockquote"]);
const WRAPPABLE_CHILDREN_TAGS = new Set([
  "alert",
  "tab",
  "step",
  "stepper-finished",
  "collapse-content",
  "agent-only",
  "if",
]);
// Containers whose transforms read their children directly (`tabs` looks for
// `tab`, `stepper` for `step`). Their children must stay as they are, but the
// grandchildren can still be wrapped.
const PASS_THROUGH_TAGS = new Set(["tabs", "stepper"]);
// `if` finds its branches by looking for `else` children.
const NEVER_WRAPPED_TAGS = new Set(["else"]);
// Not blocks. `document` here is an inlined partial: @astrojs/markdoc replaces
// the partial tag with the partial's own document, whose lines are relative to
// the partial file, so they cannot be matched against this page's diff.
const SKIPPED_NODE_TYPES = new Set([
  "document",
  "inline",
  "text",
  "softbreak",
  "hardbreak",
  "comment",
]);

/**
 * A copy of `document` in which every block the diff touched is wrapped in a
 * `diff-mark` tag node:
 *
 * - A block with an added line gets `added`. Containers (lists, alerts, tabs)
 *   are descended into, so only the changed child is marked. A container is
 *   marked itself only when one of its own lines changed (`{% alert %}`).
 * - The first block at or after a deletion point gets `removed: "before"`.
 *   A deletion at the end of the file marks the last block `"after"`.
 *
 * Never changes `document`: callers pass the AST the integration parsed once
 * per entry.
 */
export function markDiffBlocks(document: Node, fileDiff: FileDiff): Node {
  const copy = Markdoc.Ast.fromJSON(JSON.stringify(document)) as Node;
  const marksByNode = new Map<Node, DiffMark>();
  const parentsByNode = new Map<Node, Node>();
  const wrappableNodes: Node[] = [];

  collectAddedMarks(copy, true, fileDiff, marksByNode, {
    parentsByNode,
    wrappableNodes,
  });
  collectRemovedMarks(wrappableNodes, fileDiff.removedAt, marksByNode);
  wrapMarkedNodes(marksByNode, parentsByNode);

  return copy;
}

/**
 * Markdoc config pieces that apply the marks at render time. The `document`
 * transform reads the route's `DIFF_HIGHLIGHTS_VARIABLE`; without it, the
 * page renders as it would without this config.
 *
 * A function, not a module-level object, so a live build that never calls it
 * can drop this module from the server bundle.
 */
export function createDiffHighlightsMarkdocConfig(): {
  nodes: Record<string, Schema>;
  tags: Record<string, Schema>;
} {
  return {
    nodes: {
      document: {
        ...Markdoc.nodes.document,
        transform(document: Node, config: Config) {
          const fileDiff = config.variables?.[DIFF_HIGHLIGHTS_VARIABLE];
          const source = isFileDiff(fileDiff)
            ? markDiffBlocks(document, fileDiff)
            : document;
          return new Markdoc.Tag(
            Markdoc.nodes.document.render,
            source.transformAttributes(config),
            source.transformChildren(config) as RenderableTreeNode[],
          );
        },
      },
    },
    tags: {
      [DIFF_MARK_TAG]: {
        attributes: {
          added: { type: Boolean },
          removed: { type: String },
        },
        transform(node: Node, config: Config) {
          return renderDiffMark(
            diffAttributes(node.attributes as DiffMark),
            node.transformChildren(config) as RenderableTreeNode[],
          );
        },
      },
    },
  };
}

interface Collected {
  parentsByNode: Map<Node, Node>;
  wrappableNodes: Node[];
}

function collectAddedMarks(
  container: Node,
  canWrapChildren: boolean,
  fileDiff: FileDiff,
  marksByNode: Map<Node, DiffMark>,
  collected: Collected,
) {
  for (const child of container.children) {
    const span = blockSpan(child);
    if (!span) continue;

    const canWrap = canWrapChildren && !isNeverWrapped(child);
    if (canWrap) {
      collected.parentsByNode.set(child, container);
      collected.wrappableNodes.push(child);
    }

    const changedLines = isContainer(child)
      ? ownLines(child, span)
      : linesIn(span);
    if (isContainer(child)) {
      collectAddedMarks(
        child,
        wrapsChildren(child),
        fileDiff,
        marksByNode,
        collected,
      );
    }
    if (canWrap && changedLines.some((line) => isAdded(line, fileDiff))) {
      marksByNode.set(child, { ...marksByNode.get(child), added: true });
    }
  }
}

function collectRemovedMarks(
  wrappableNodes: Node[],
  removedAt: number[],
  marksByNode: Map<Node, DiffMark>,
) {
  for (const deletionPoint of removedAt) {
    const target = firstBlockAtOrAfter(wrappableNodes, deletionPoint);
    const [node, removed]: [Node | undefined, RemovedPosition] = target
      ? [target, "before"]
      : [lastBlock(wrappableNodes), "after"];
    if (node) marksByNode.set(node, { ...marksByNode.get(node), removed });
  }
}

/** Swap each marked node for a `diff-mark` tag node that holds it. */
function wrapMarkedNodes(
  marksByNode: Map<Node, DiffMark>,
  parentsByNode: Map<Node, Node>,
) {
  for (const [node, mark] of marksByNode) {
    const parent = parentsByNode.get(node);
    if (!parent) continue;
    const wrapper = new Markdoc.Ast.Node(
      "tag",
      { ...mark },
      [node],
      DIFF_MARK_TAG,
    );
    wrapper.lines = node.lines;
    parent.children[parent.children.indexOf(node)] = wrapper;
  }
}

/**
 * Put the diff attributes on the block itself when it renders as a plain HTML
 * element. A component (Heading, CodeBlock, Alert, ...) only passes through
 * the props it declares, so its output is wrapped in a `<div>` instead.
 */
function renderDiffMark(
  attributes: Record<string, string>,
  children: RenderableTreeNode[],
): RenderableTreeNode {
  const [only] = children;
  if (
    children.length === 1 &&
    Markdoc.Tag.isTag(only) &&
    typeof only.name === "string"
  ) {
    return new Markdoc.Tag(
      only.name,
      { ...only.attributes, ...attributes },
      only.children,
    );
  }
  return new Markdoc.Tag("div", attributes, children);
}

function diffAttributes(mark: DiffMark): Record<string, string> {
  return {
    ...(mark.added && { "data-diff": "added" }),
    ...(mark.removed && { "data-diff-removed": mark.removed }),
  };
}

/** `[first line, last line + 1)` of a block node, or undefined for non-blocks. */
function blockSpan(node: Node): Span | undefined {
  if (SKIPPED_NODE_TYPES.has(node.type) || node.inline) return undefined;
  if (node.lines.length === 0) return undefined;
  return [Math.min(...node.lines), Math.max(...node.lines)];
}

function isContainer(node: Node): boolean {
  return wrapsChildren(node) || isPassThrough(node);
}

function wrapsChildren(node: Node): boolean {
  return node.type === "tag"
    ? WRAPPABLE_CHILDREN_TAGS.has(node.tag ?? "")
    : WRAPPABLE_CHILDREN_NODE_TYPES.has(node.type);
}

function isPassThrough(node: Node): boolean {
  return node.type === "tag" && PASS_THROUGH_TAGS.has(node.tag ?? "");
}

function isNeverWrapped(node: Node): boolean {
  return node.type === "tag" && NEVER_WRAPPED_TAGS.has(node.tag ?? "");
}

/** The lines of a container that none of its block children cover. */
function ownLines(container: Node, span: Span): number[] {
  const childSpans = container.children
    .map(blockSpan)
    .filter((childSpan): childSpan is Span => childSpan !== undefined);
  return linesIn(span).filter(
    (line) => !childSpans.some(([start, end]) => line >= start && line < end),
  );
}

function linesIn([start, end]: Span): number[] {
  return Array.from({ length: end - start }, (_, offset) => start + offset);
}

function isAdded(line: number, fileDiff: FileDiff): boolean {
  return fileDiff.added.some(([start, end]) => line >= start && line < end);
}

/**
 * The earliest block starting at or after `line`. Among blocks with the same
 * start (a list and its first item), the deepest one, which comes last in
 * document order.
 */
function firstBlockAtOrAfter(nodes: Node[], line: number): Node | undefined {
  let best: Node | undefined;
  for (const node of nodes) {
    const start = blockSpan(node)![0];
    if (start < line) continue;
    if (!best || start <= blockSpan(best)![0]) best = node;
  }
  return best;
}

/** The block that starts last, preferring the deepest on a tie. */
function lastBlock(nodes: Node[]): Node | undefined {
  let best: Node | undefined;
  for (const node of nodes) {
    if (!best || blockSpan(node)![0] >= blockSpan(best)![0]) best = node;
  }
  return best;
}

function isFileDiff(value: unknown): value is FileDiff {
  return (
    typeof value === "object" &&
    value !== null &&
    Array.isArray((value as FileDiff).added) &&
    Array.isArray((value as FileDiff).removedAt)
  );
}
