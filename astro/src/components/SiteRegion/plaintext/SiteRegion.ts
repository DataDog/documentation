/**
 * AST twin of the `{% site-region %}` component (`SiteRegion.astro`).
 *
 * The twin keeps the tag and its region list, so AI agents can tell which
 * Datadog sites the content applies to. The rendered page hides the content
 * on other sites, but the twin has no active site, so it keeps every block.
 */

import type { Node as MarkdocNode } from "@markdoc/markdoc";
import { tag } from "@lib/plaintext/helpers";
import { parseRegionKeys } from "../regionKeys";

export function siteRegionNode(
  region: string,
  children: MarkdocNode[] = [],
): MarkdocNode {
  return tag(
    "site-region",
    { region: parseRegionKeys(region).join(",") },
    children,
  );
}
