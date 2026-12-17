import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { Ast } from "@lib/plaintext/helpers";

/**
 * Build the plaintext (Markdoc AST) representation of a `{% kbd %}` key: its
 * text as inline code. A code span holds only a string, so any formatting
 * inside the tag is flattened to its text.
 */
export function kbdNode(children: MarkdocNode[]): MarkdocNode {
  return new Ast.Node("code", { content: textContent(children) });
}

function textContent(nodes: MarkdocNode[]): string {
  return nodes
    .map((node) =>
      typeof node.attributes?.content === "string"
        ? node.attributes.content
        : textContent(node.children ?? []),
    )
    .join("");
}
