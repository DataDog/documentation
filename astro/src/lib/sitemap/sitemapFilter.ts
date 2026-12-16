// Relative, not `@lib`: `astro.config.mjs` imports this file before aliases exist.
import { stripLocalePrefix } from "../i18n/locale";
import { CHANGELOG_ROOT_PATH } from "../api/changelogPaths";
import { ON_DEMAND_PAGES_INTERMEDIATE_FILE } from "./sitemapFiles";

export function isSitemapPage(url: string): boolean {
  const { pathname } = new URL(url);
  if (pathname.startsWith("/dd_e2e/")) return false;
  if (pathname === "/") return false;
  // Build-time intermediate files for pages.json and llms.txt; deleted after
  // the build.
  if (pathname === "/pages-index.json") return false;
  if (pathname === "/llms-index.json") return false;
  // Build-time intermediate file for the Cdocs traits list; moved after the
  // build.
  if (pathname === "/cdocs-traits-index.json") return false;
  // Build-time intermediate file for the sitemap's on-demand pages; deleted
  // after the build.
  if (pathname === `/${ON_DEMAND_PAGES_INTERMEDIATE_FILE}`) return false;
  // Client-side data for the mobile nav, not a page.
  if (pathname.endsWith("/api/mobile-nav.json")) return false;
  if (pathname.endsWith("/product-docs-nav.json")) return false;
  if (isSecondaryChangelogPage(pathname)) return false;
  return true;
}

/**
 * Filtered and later changelog pages are thin slices of the landing page, so
 * only the landing page is listed.
 */
function isSecondaryChangelogPage(pathname: string): boolean {
  const { rest } = stripLocalePrefix(pathname);
  return rest.startsWith(CHANGELOG_ROOT_PATH) && rest !== CHANGELOG_ROOT_PATH;
}
