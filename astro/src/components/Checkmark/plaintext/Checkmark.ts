import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { plaintext } from "@lib/plaintext/helpers";

/**
 * Build the plaintext (Markdoc AST) representation of an `{% x /%}` check
 * mark: a check mark character, which reads correctly in a pipe-table cell.
 */
export function checkmarkNode(): MarkdocNode {
  return plaintext("✓");
}
