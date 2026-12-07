/**
 * Shared by `FurtherReading.astro` and its plaintext twin, which both render a
 * page's `further_reading` frontmatter at the end of the page.
 */

import type { CollectionEntry } from "astro:content";
import { isExternalHref } from "@lib/plaintext/rewriteDocLink";
import { localePrefix, type Locale } from "@lib/i18n/locale";

export type FurtherReadingItem = NonNullable<
  CollectionEntry<"en">["data"]["further_reading"]
>[number];

export const FURTHER_READING_ID = "further-reading";

// MISSING_TRANSLATION_LABEL: Hugo has no i18n key for "Further reading" yet.
export const FURTHER_READING_HEADING = "Further reading";

/**
 * The item's link with the locale prefix, like Hugo's `absLangURL`. External
 * links pass through. Writers sometimes leave off the leading slash
 * (`tracing/guide/...`), but they still mean a root-relative link.
 *
 * The deploy path prefix is left to the caller: the HTML page adds it with
 * `prefixed()`, and the plaintext twin resolves against `siteBase`.
 */
export function furtherReadingPath(link: string, lang: Locale): string {
  if (isExternalHref(link)) {
    return link;
  }
  const rooted = link.startsWith("/") ? link : `/${link}`;
  return `${localePrefix(lang)}${rooted}`;
}
