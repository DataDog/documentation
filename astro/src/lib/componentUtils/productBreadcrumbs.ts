/**
 * The breadcrumb trail for a product doc: a port of Hugo's
 * `layouts/partials/breadcrumbs.html`. It starts at "Docs", lists each ancestor
 * section by its title, and ends at the page.
 */
import type { BreadcrumbItem } from "@components/Breadcrumbs/breadcrumbsTypes";

interface ProductBreadcrumbsOptions {
  /** The page's `en` entry id, such as "observability_pipelines/legacy/guide". */
  entryId: string;
  /** The page's own title. */
  title: string;
  /** The label of the first crumb, which links to the docs home. */
  docsLabel: string;
  /**
   * Section titles by path, from the section's Astro `index` entry, or from
   * Hugo's `_index.md` while the section is still on Hugo. A folder with
   * neither isn't a section, and Hugo leaves it out of the trail.
   */
  sectionTitles: ReadonlyMap<string, string>;
}

export function productBreadcrumbs({
  entryId,
  title,
  docsLabel,
  sectionTitles,
}: ProductBreadcrumbsOptions): BreadcrumbItem[] {
  const segments = entryId.split("/");
  const crumbs: BreadcrumbItem[] = [{ label: docsLabel, href: "/" }];
  for (let depth = 1; depth < segments.length; depth++) {
    const section = segments.slice(0, depth).join("/");
    const sectionTitle = sectionTitles.get(section);
    if (sectionTitle === undefined) continue;
    // Hugo shows underscores in section titles as spaces.
    crumbs.push({
      label: sectionTitle.replaceAll("_", " "),
      href: `/${section}/`,
    });
  }
  crumbs.push({ label: title, href: `/${entryId}/` });
  return crumbs;
}
