/**
 * Section titles for product page breadcrumbs (see `productBreadcrumbs`).
 */
import { getCollection } from "astro:content";
import hugoSectionTitles from "virtual:hugo-section-titles";

let sectionTitlesPromise: Promise<ReadonlyMap<string, string>> | undefined;

/**
 * Every section's title, by its path under `content/en`. A section on Astro
 * (a folder with an `index` entry) uses that entry's title, and one still on
 * Hugo uses its `_index.md` title. Built once per server process.
 */
export function getSectionTitles(): Promise<ReadonlyMap<string, string>> {
  sectionTitlesPromise ??= loadSectionTitles();
  return sectionTitlesPromise;
}

async function loadSectionTitles(): Promise<ReadonlyMap<string, string>> {
  const titles = new Map(Object.entries(hugoSectionTitles));
  for (const entry of await getCollection("en")) {
    if (entry.filePath && /\/index\.mdoc$/.test(entry.filePath)) {
      titles.set(entry.id, entry.data.title);
    }
  }
  return titles;
}
