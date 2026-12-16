/**
 * The paths of the pages in the `en` content collection, which the nav links to
 * on the Astro site rather than on Hugo (see `resolveDocsNavHref`).
 *
 * TODO(WEB-11075): Consider marking Astro pages in the nav YAML instead, which
 * Hugo could also use to link to them.
 */
import { getCollection } from "astro:content";

let astroPagePathsPromise: Promise<ReadonlySet<string>> | undefined;

/** Built once per server process, since every page's nav reads it. */
export function getAstroPagePaths(): Promise<ReadonlySet<string>> {
  astroPagePathsPromise ??= loadAstroPagePaths();
  return astroPagePathsPromise;
}

async function loadAstroPagePaths(): Promise<ReadonlySet<string>> {
  // An entry id is its path under `content/en`, without the extension or a
  // trailing `/index`, which is the page's URL path.
  const entries = await getCollection("en");
  return new Set(entries.map((entry) => `/${entry.id}/`));
}
