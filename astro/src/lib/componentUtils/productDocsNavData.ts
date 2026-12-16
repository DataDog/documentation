/**
 * The payload behind `/{locale}/product-docs-nav.json`: the whole main docs
 * menu, with every href resolved, which the mobile nav fetches at idle so it
 * can fill in a section's links on the client when the user expands it. Pages
 * render only the sections' summaries and the current page's trail on the
 * server; see `MobileNav.astro`.
 */
import type { DocsNavNode } from "./docsNavMenu";
import { localizedHref, type Locale } from "@lib/i18n/locale";

export interface ProductDocsNavItem {
  id: string;
  label: string;
  /** Resolved link target, or `null` for a heading with no page of its own. */
  href: string | null;
  children: ProductDocsNavItem[];
}

export interface ProductDocsNavData {
  items: ProductDocsNavItem[];
}

export function buildProductDocsNavData(
  tree: DocsNavNode[],
  hrefFor: (href: string | null) => string,
): ProductDocsNavData {
  return { items: toProductDocsNavItems(tree, hrefFor) };
}

/** `tree` as items, with each href resolved. */
export function toProductDocsNavItems(
  tree: DocsNavNode[],
  hrefFor: (href: string | null) => string,
): ProductDocsNavItem[] {
  return tree.map((node) => toItem(node, hrefFor));
}

function toItem(
  node: DocsNavNode,
  hrefFor: (href: string | null) => string,
): ProductDocsNavItem {
  return {
    id: node.identifier,
    label: node.label,
    href: node.href === null ? null : hrefFor(node.href),
    children: node.children.map((child) => toItem(child, hrefFor)),
  };
}

/**
 * Identifiers from the top of the tree down to `identifier`, inclusive, or an
 * empty list if it isn't in the tree.
 */
export function findTrailIdentifiers(
  tree: DocsNavNode[],
  identifier: string,
): string[] {
  for (const node of tree) {
    if (node.identifier === identifier) return [identifier];
    const trail = findTrailIdentifiers(node.children, identifier);
    if (trail.length > 0) return [node.identifier, ...trail];
  }
  return [];
}

/**
 * The localized URL of the endpoint, computed on the server and passed to the
 * client so it never duplicates the locale or preview-prefix logic.
 */
export function productDocsNavDataUrl(lang: Locale): string {
  return localizedHref(lang, "/product-docs-nav.json");
}
