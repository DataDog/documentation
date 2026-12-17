/**
 * Rewrites an internal documentation link to point at its plaintext (`.md`)
 * twin, mirroring what the Copy-page loader does for the current page.
 *
 * In plaintext output, a link to another doc should resolve to that doc's
 * plaintext version (so an agent/LLM following the link stays in plaintext),
 * while external URLs, mail/anchor links, and asset links are left untouched.
 *
 * A link is rewritten only when it is site-internal (relative or root-absolute,
 * no URL scheme) and its final path segment has no file extension (so real docs
 * like `/agent/guide` are rewritten, but `/images/x.png`, `#section`, and
 * `https://…` are not). Any query string or fragment is preserved after `.md`.
 *
 * The cdocs pipeline (`filterMarkdocAst`, for every authored link it walks) and
 * twins that build link nodes themselves reach it through
 * `resolvePlaintextDocHref`, which also makes the link absolute.
 */
import { siteBase } from "@lib/site/siteUrl";

const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:/i;

/**
 * Whether an href points off this site — it carries a URL scheme
 * (`https:`, `mailto:`, ...) or is protocol-relative (`//cdn...`).
 *
 * These are the hrefs `rewriteInternalDocLink` returns untouched, and also the
 * ones a caller must not resolve against this site's own origin.
 */
export function isExternalHref(href: string): boolean {
  return HAS_SCHEME.test(href) || href.startsWith("//");
}

export function rewriteInternalDocLink(href: string): string {
  if (!href) return href;
  // Pure fragment or query: no path to rewrite.
  if (href.startsWith("#") || href.startsWith("?")) return href;
  // Absolute URL (http:, https:, mailto:, tel:, …) or protocol-relative.
  if (isExternalHref(href)) return href;

  // Split off the query/fragment suffix so `.md` lands on the path.
  const suffixStart = href.search(/[?#]/);
  const path = suffixStart === -1 ? href : href.slice(0, suffixStart);
  const suffix = suffixStart === -1 ? "" : href.slice(suffixStart);

  // The bare site root has no doc of its own to point at.
  if (path === "" || path === "/") return href;

  const cleanPath = path.endsWith("/") ? path.slice(0, -1) : path;
  const lastSegment = cleanPath.slice(cleanPath.lastIndexOf("/") + 1);
  // A dot in the last segment means an existing extension (asset, or already
  // `.md`): leave it alone rather than doubling up.
  if (lastSegment.includes(".")) return href;

  return `${cleanPath}.md${suffix}`;
}

/**
 * The href, pointed at the linked page's plaintext twin and made absolute when
 * a `site` is supplied. For twins that build link nodes themselves (such as
 * `CardGrid` and `FurtherReading`), so the cdocs AST walker never sees them.
 *
 * Plaintext is consumed away from the page it came from, where a root-relative
 * href has no origin to resolve against. Resolving against `siteBase` rather
 * than `site.origin` keeps the branch segment that preview builds carry.
 *
 * Not `absoluteUrl`: that helper rejects a path already carrying the deploy
 * prefix, which is the right guard for canonical page URLs it builds itself but
 * wrong for authored hrefs, which may legitimately point anywhere.
 *
 * The leading slash is stripped before resolving: `new URL("/a/", base)` is
 * root-relative and would drop the branch segment from the base's path.
 *
 * An in-page href (`#section`, `?param`) stays as it is, since it points
 * within the same plaintext page.
 */
export function resolvePlaintextDocHref(
  href: string,
  site?: string | URL,
): string {
  const twin = rewriteInternalDocLink(href);
  if (
    !site ||
    isExternalHref(twin) ||
    twin.startsWith("#") ||
    twin.startsWith("?")
  ) {
    return twin;
  }
  return new URL(twin.replace(/^\//, ""), siteBase(site)).href;
}
