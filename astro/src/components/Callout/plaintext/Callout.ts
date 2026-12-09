/**
 * AST twin of the `{% callout %}` component (`Callout.astro`).
 *
 * The twin keeps a bare `{% callout %}` wrapper so AI agents can see where
 * the callout starts and ends. Its attributes are dropped: the header becomes
 * a bold paragraph, followed by the body content and the button as a plain
 * link.
 */

import type { Node as MarkdocNode } from "@markdoc/markdoc";
import {
  bold,
  inline,
  link,
  paragraph,
  plaintext,
  tag,
} from "@lib/plaintext/helpers";
import {
  CALLOUT_BUTTON_LABEL,
  DEFAULT_CALLOUT_HEADER,
  HIDDEN_HEADER,
} from "../calloutLabels";

export interface CalloutOptions {
  url?: string;
  header?: string;
  btnHidden?: boolean;
}

export function calloutNode(
  options: CalloutOptions,
  children: MarkdocNode[] = [],
): MarkdocNode {
  const { url, header = DEFAULT_CALLOUT_HEADER, btnHidden = false } = options;
  const nodes: MarkdocNode[] = [];

  if (header !== HIDDEN_HEADER) {
    nodes.push(paragraph([inline([bold([plaintext(header)])])]));
  }
  nodes.push(...children);
  if (!btnHidden && url) {
    nodes.push(paragraph([inline([link(url, CALLOUT_BUTTON_LABEL)])]));
  }

  return tag("callout", {}, nodes);
}
