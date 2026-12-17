import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { tag } from "@lib/plaintext/helpers";

/**
 * Build the plaintext (Markdoc AST) representation of an `{% agent-only %}`
 * block.
 *
 * The rendered component is hidden from human readers (see ../AgentOnly.astro),
 * but the plaintext twin deliberately *keeps* the content so AI agents
 * consuming the page's `.md` still receive the instructions. It wraps the
 * content in the same labeled `{% section %}` tag that prod's `.md` uses for
 * Hugo's agent-only blocks, which tells the agent what the block is for.
 */
export function agentOnlyNode(children: MarkdocNode[] = []): MarkdocNode {
  return tag("section", { title: "Instructions for AI agents" }, children);
}
