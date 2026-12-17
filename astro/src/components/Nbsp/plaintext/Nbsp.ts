import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { plaintext } from "@lib/plaintext/helpers";

/**
 * Build the plaintext (Markdoc AST) representation of an `{% nbsp /%}`: a
 * non-breaking space character, which `format()` writes as `&nbsp;`.
 */
export function nbspNode(): MarkdocNode {
  return plaintext(" ");
}
