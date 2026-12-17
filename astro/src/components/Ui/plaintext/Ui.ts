import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { bold } from "@lib/plaintext/helpers";

/**
 * Build the plaintext (Markdoc AST) representation of a `{% ui %}` label: its
 * contents in bold, the Markdown convention for UI element names.
 */
export function uiNode(children: MarkdocNode[]): MarkdocNode {
  return bold(children);
}
