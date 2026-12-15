/**
 * AST twin of `{% whats-next %}` (`WhatsNext.astro`) and its
 * `{% next-link %}` rows: the lead-in sentence, then a flat list of links.
 * Tags are dropped, as in `FurtherReading`.
 *
 * The caller points each href where it should go (such as at the linked
 * page's plaintext twin); this only builds the nodes.
 */

import Markdoc from "@markdoc/markdoc";
import type { Node as MarkdocNode } from "@markdoc/markdoc";
import {
  inline,
  list,
  listItem,
  paragraphFromText,
} from "@lib/plaintext/helpers";
import { useTranslations } from "@lib/i18n/i18n";
import type { Locale } from "@lib/i18n/locale";

const { Ast } = Markdoc;

export interface PlaintextNextLink {
  href: string;
  /** The link text's inline nodes, so formatting such as code survives. */
  children: MarkdocNode[];
}

/**
 * The lead-in and the list. `desc` defaults to the component's sentence, and
 * an empty `desc` leaves the lead-in out, as in the HTML.
 */
export function whatsNextNodes(
  desc: string | undefined,
  links: PlaintextNextLink[],
  options: { lang?: Locale } = {},
): MarkdocNode[] {
  const translate = useTranslations(options.lang ?? "en");
  const leadIn = desc ?? `${translate("additional_sentence")}:`;
  return [
    ...(leadIn ? [paragraphFromText(leadIn)] : []),
    list(
      "unordered",
      links.map((nextLink) =>
        listItem([
          inline([
            new Ast.Node("link", { href: nextLink.href }, nextLink.children),
          ]),
        ]),
      ),
    ),
  ];
}

/**
 * The `{% next-link %}` tags inside a `{% whats-next %}` node, with the
 * paragraph and inline wrappers Markdoc adds around consecutive tags removed.
 */
export function nextLinkTags(whatsNext: MarkdocNode): MarkdocNode[] {
  const found: MarkdocNode[] = [];
  const visit = (nodes: MarkdocNode[]) => {
    for (const node of nodes) {
      if (node.type === "tag" && node.tag === "next-link") {
        found.push(node);
      } else if (node.type === "paragraph" || node.type === "inline") {
        visit(node.children);
      }
    }
  };
  visit(whatsNext.children);
  return found;
}

/** A next-link's text nodes, unwrapped from any paragraph or inline node. */
export function nextLinkChildren(nextLink: MarkdocNode): MarkdocNode[] {
  return nextLink.children.flatMap((child) =>
    child.type === "paragraph" || child.type === "inline"
      ? nextLinkChildren(child)
      : [child],
  );
}
