/**
 * The `/api/latest/...` pages the spec builds: the API root, one page per
 * category, and one per operation. Every path ends in a slash.
 *
 * The legacy redirect route reads this to skip any redirect whose `from` page
 * still exists, and its integration test reads it to check redirect targets.
 */
import { getCategoriesView } from "./viewsBuilder";

export async function builtApiPagePaths(): Promise<Set<string>> {
  const categories = await getCategoriesView();
  const paths = new Set(["/api/latest/"]);
  for (const category of categories) {
    paths.add(`/api/latest/${category.slug}/`);
    for (const operation of category.operations) {
      paths.add(`/api/latest/${category.slug}/${operation.slug}/`);
    }
  }
  return paths;
}
