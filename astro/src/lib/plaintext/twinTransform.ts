/**
 * Render an authored `.mdoc` body to plaintext by routing each Markdoc tag
 * through its component's plaintext twin.
 *
 * The `.md.ts` routes for the API pages build their plaintext from view data
 * via the twins directly. The Markdoc component *test pages*, by contrast, are
 * authored as free-form `.mdoc`, so there's no view model to hand a twin. This
 * module bridges that gap: it parses the source, walks the AST, and for every
 * tag that has a registered twin it rebuilds the node via that twin. The result
 * is a faithful preview of what each twin emits — which can differ from a naive
 * `format(parse())` round-trip (for example, the twins drop attributes that
 * equal their schema defaults).
 *
 * Tags without a twin (and all plain markdown) round-trip through `format()`
 * unchanged.
 */

import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { nodesFromMd, parse, plaintext } from "@lib/plaintext/helpers";
import type { HeadingLevel } from "@lib/componentUtils/headingLevels";
import { collapseContentNode } from "@components/CollapseContent/plaintext/CollapseContent";
import { alertNode, type AlertLevel } from "@components/Alert/plaintext/Alert";
import { agentOnlyNode } from "@components/AgentOnly/plaintext/AgentOnly";
import { checkmarkNode } from "@components/Checkmark/plaintext/Checkmark";
import { uiNode } from "@components/Ui/plaintext/Ui";
import { kbdNode } from "@components/Kbd/plaintext/Kbd";
import { underlineNodes } from "@components/Underline/plaintext/Underline";
import { nbspNode } from "@components/Nbsp/plaintext/Nbsp";
import { calloutNode } from "@components/Callout/plaintext/Callout";
import {
  stepperNodes,
  type StepInput,
} from "@components/Stepper/plaintext/Stepper";
import { imgNode } from "@components/Img/plaintext/Img";
import {
  cardGridNode,
  type PlaintextCard,
} from "@components/CardGrid/plaintext/CardGrid";
import {
  nextLinkChildren,
  nextLinkTags,
  whatsNextNodes,
} from "@components/WhatsNext/plaintext/WhatsNext";
import { resolvePlaintextDocHref } from "@lib/plaintext/rewriteDocLink";
import { IMAGES_URL } from "@config/images";
import type { Locale } from "@lib/i18n/locale";

/**
 * Adapts a parsed Markdoc tag node into its plaintext-twin equivalent. Most
 * twins map one tag to one node, but some (the stepper) expand to a sequence of
 * sibling nodes, so an adapter may return an array.
 */
type TwinAdapter = (node: MarkdocNode) => MarkdocNode | MarkdocNode[];

export interface TwinRenderOptions {
  /**
   * Astro's `site`, used to make authored hrefs absolute. Threaded from the
   * route rather than derived here: the `.md` route is SSR (`prerender = false`),
   * so reading the environment at module load would bake a build-time value
   * into the server bundle.
   *
   * Omitted in tests that don't care about URLs, which leaves hrefs relative.
   */
  site?: string | URL;
  /** The page's locale, for the text the twins add. Defaults to `en`. */
  lang?: Locale;
  /**
   * Rewrites each href a twin builds itself, such as to add the page's
   * offered filter params, before it's pointed at its `.md` twin.
   */
  rewriteHref?: (href: string) => string;
}

const attr = (node: MarkdocNode, name: string): unknown =>
  node.attributes?.[name];

/**
 * Yield a node's children, replacing paragraph and inline wrappers with the
 * nodes they contain. Markdoc only makes a tag a direct child when it sits
 * alone on its line; inline siblings end up nested inside a paragraph.
 */
function* unwrapChildParagraphs(node: MarkdocNode): Generator<MarkdocNode> {
  for (const child of node.children) {
    if (child.type === "paragraph" || child.type === "inline") {
      yield* unwrapChildParagraphs(child);
    } else {
      yield child;
    }
  }
}

// MISSING_TRANSLATION_LABEL: the table hint is not in the i18n file yet.
const MARKDOC_TABLE_HINT =
  "The next table uses Markdoc table syntax: the first row is the header, `---` separates rows, and each list item is one cell, in column order.";

/** Every `th` and `td` under `node`. */
function* tableCells(node: MarkdocNode): Generator<MarkdocNode> {
  for (const child of node.children) {
    if (child.type === "th" || child.type === "td") {
      yield child;
    } else {
      yield* tableCells(child);
    }
  }
}

function containsNodeType(node: MarkdocNode, type: string): boolean {
  return node.children.some(
    (child) => child.type === type || containsNodeType(child, type),
  );
}

/**
 * A pipe-table row can't span lines, so a table fits one only when every cell
 * is inline content with no hard line break. A soft break is just authored
 * line wrapping, so it becomes a space.
 */
function fitsPipeTable(table: MarkdocNode): boolean {
  for (const cell of tableCells(table)) {
    const isInlineOnly = cell.children.every(
      (child) => child.type === "inline",
    );
    if (!isInlineOnly || containsNodeType(cell, "hardbreak")) return false;
  }
  return true;
}

function replaceSoftBreaksWithSpaces(node: MarkdocNode): void {
  node.children = node.children.map((child) =>
    child.type === "softbreak" ? plaintext(" ") : child,
  );
  node.children.forEach(replaceSoftBreaksWithSpaces);
}

/**
 * A title attribute's inline Markdown as inline nodes, as the HTML component
 * renders it. Markdown that isn't a single paragraph (a title starting with
 * `#` or `- `) stays as plain text.
 */
function inlineNodesFromTitle(title: string): MarkdocNode[] {
  const [block, ...rest] = parse(title).children;
  const inlineNode = block?.children[0];
  if (
    block?.type !== "paragraph" ||
    rest.length > 0 ||
    block.children.length !== 1 ||
    inlineNode?.type !== "inline"
  ) {
    return [plaintext(title)];
  }
  return inlineNode.children;
}

/**
 * Apply `resolve` to the href of every link under `nodes`. Attribute values
 * aren't parsed as Markdown, so links in a title never reach the pipeline's
 * own link rewrite.
 */
function rewriteLinkHrefs(
  nodes: MarkdocNode[],
  resolve: (href: string) => string,
): void {
  for (const node of nodes) {
    if (node.type === "link" && typeof node.attributes?.href === "string") {
      node.attributes.href = resolve(node.attributes.href);
    }
    rewriteLinkHrefs(node.children, resolve);
  }
}

function buildTwinAdapters(
  options: TwinRenderOptions,
): Record<string, TwinAdapter> {
  const rewriteHref = options.rewriteHref ?? ((href: string) => href);

  // Bound to a name first so each adapter can recurse through `descend`, which
  // needs the very map being built. Safe because adapter bodies only run later,
  // during traversal.
  const adaptersByTag: Record<string, TwinAdapter> = {
    "collapse-content": (node) => {
      const title = inlineNodesFromTitle(String(attr(node, "title") ?? ""));
      rewriteLinkHrefs(title, (href) =>
        resolvePlaintextDocHref(rewriteHref(href), options.site),
      );
      return collapseContentNode(descend(title), descend(node.children), {
        level: attr(node, "level") as HeadingLevel | undefined,
      });
    },

    alert: (node) =>
      alertNode(
        (attr(node, "level") ?? "info") as AlertLevel,
        descend(node.children),
      ),

    callout: (node) =>
      calloutNode(
        {
          url: attr(node, "url") as string | undefined,
          header: attr(node, "header") as string | undefined,
          btnHidden: attr(node, "btn_hidden") as boolean | undefined,
        },
        descend(node.children),
      ),

    "agent-only": (node) => agentOnlyNode(descend(node.children)),

    "whats-next": (node) =>
      whatsNextNodes(
        attr(node, "desc") as string | undefined,
        nextLinkTags(node).map((nextLink) => ({
          href: resolvePlaintextDocHref(
            rewriteHref(String(attr(nextLink, "href") ?? "")),
            options.site,
          ),
          children: descend(nextLinkChildren(nextLink)),
        })),
        { lang: options.lang },
      ),

    x: () => checkmarkNode(),

    ui: (node) => uiNode(descend(node.children)),

    kbd: (node) => kbdNode(node.children),

    u: (node) => underlineNodes(descend(node.children)),

    nbsp: () => nbspNode(),

    // Both are interactive or visual-only on the HTML page, with nothing for
    // a plaintext reader to act on.
    "region-selector": () => [],
    placeholder: () => [],

    // Markdoc parses `{% table %}` as a tag around a real `table` node. A table
    // of one-line cells unwraps to that node, which `format()` writes as a
    // Markdown pipe table, as prod's `.md` has. A cell with block content
    // (a list, a code block, several paragraphs) can't fit a pipe table, so
    // that table stays in Markdoc syntax, after a hint that explains it.
    table: (node) => {
      node.children = descend(node.children);
      if (node.children.every(fitsPipeTable)) {
        node.children.forEach(replaceSoftBreaksWithSpaces);
        return node.children;
      }
      return [...nodesFromMd(MARKDOC_TABLE_HINT), node];
    },

    img: (node) => {
      if (attr(node, "inline")) return []; // Drop inline images from plaintext
      return imgNode({
        src: `${IMAGES_URL}/images/${String(attr(node, "src") ?? "")}`,
        alt: attr(node, "alt") as string | undefined,
        caption: attr(node, "caption") as string | undefined,
        video: attr(node, "video") as boolean | undefined,
      });
    },

    "card-grid": (node) => {
      const cards: PlaintextCard[] = [];
      // Markdoc wraps inline siblings (two self-closing tags on one line) in a
      // paragraph, so cards are not always direct children. This mirrors the
      // same unwrapping in markdoc.config.mjs; without it those cards would be
      // dropped from the plaintext twin while still rendering in HTML.
      for (const child of unwrapChildParagraphs(node)) {
        if (child.type !== "tag" || child.tag !== "image-card") continue;
        cards.push({
          href: rewriteHref(String(attr(child, "href") ?? "")),
          title: attr(child, "title") as string | undefined,
          subtitle: attr(child, "subtitle") as string | undefined,
        });
      }
      return cardGridNode(cards, options.site);
    },

    stepper: (node) => {
      const steps: StepInput[] = [];
      let finished: MarkdocNode[] | undefined;

      for (const child of node.children) {
        if (child.type !== "tag") continue;
        if (child.tag === "step") {
          steps.push({
            title: String(attr(child, "title") ?? ""),
            children: descend(child.children),
          });
        } else if (child.tag === "stepper-finished") {
          finished = descend(child.children);
        }
      }

      return stepperNodes(steps, {
        level: attr(node, "level") as HeadingLevel | undefined,
        finished,
      });
    },
  };

  function descend(nodes: MarkdocNode[]): MarkdocNode[] {
    return transformNodes(nodes, adaptersByTag);
  }

  return adaptersByTag;
}

/**
 * Transform one node: if it's a tag with a registered twin, rebuild it via the
 * twin (which recurses into its own kept children). Otherwise recurse into
 * children in place. Non-tag nodes are returned untouched so `format()` can
 * serialize them as authored.
 */
function transformNode(
  node: MarkdocNode,
  adaptersByTag: Record<string, TwinAdapter>,
): MarkdocNode | MarkdocNode[] {
  if (node.type === "tag" && node.tag && adaptersByTag[node.tag]) {
    return adaptersByTag[node.tag](node);
  }
  if (node.children && node.children.length > 0) {
    node.children = transformNodes(node.children, adaptersByTag);
  }
  return node;
}

// `flatMap` lets an adapter expand one tag into several sibling nodes (e.g. the
// stepper -> a run of headings and content).
function transformNodes(
  nodes: MarkdocNode[],
  adaptersByTag: Record<string, TwinAdapter>,
): MarkdocNode[] {
  return nodes.flatMap((node) => transformNode(node, adaptersByTag));
}

/** The nodes, with each tag that has a twin rebuilt by it. */
export function transformNodesWithTwins(
  nodes: MarkdocNode[],
  options: TwinRenderOptions = {},
): MarkdocNode[] {
  return transformNodes(nodes, buildTwinAdapters(options));
}

/** The body's top-level nodes, with each tag that has a twin rebuilt by it. */
export function transformMdocWithTwins(
  body: string,
  options: TwinRenderOptions = {},
): MarkdocNode[] {
  return transformNodesWithTwins(parse(body).children, options);
}
