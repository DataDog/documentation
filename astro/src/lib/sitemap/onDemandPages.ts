/**
 * The pages that render on demand, for the sitemap: every product page that
 * isn't private. A Cdocs page lists each variant's canonical URL, the bare URL
 * for the default variant, and a page without filters lists its bare URL. The
 * variants come from the shared Cdocs page lists, which llms.txt and
 * pages.json read too, so the listings agree.
 */
import type { CdocsPage, PlainProductPage } from "@lib/cdocs/pageLists";

export function listOnDemandSitemapPaths(
  cdocsPages: CdocsPage[],
  plainPages: PlainProductPage[] = [],
): string[] {
  return [
    ...cdocsPages
      .filter((page) => !page.isPrivate)
      .flatMap((page) => page.variants.map((variant) => variant.canonicalUrl)),
    ...plainPages.filter((page) => !page.isPrivate).map((page) => page.bareUrl),
  ];
}
