import type { Node as MarkdocNode } from "@markdoc/markdoc";

/**
 * Build the plaintext (Markdoc AST) representation of a `{% u %}` span: its
 * contents unwrapped. Markdown has no underline, and the emphasis is visual.
 */
export function underlineNodes(children: MarkdocNode[]): MarkdocNode[] {
  return children;
}
