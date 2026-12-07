/**
 * AST twin of `FurtherReading.astro`: a heading, the lead sentence, and a flat
 * list of links to each item's plaintext twin, as in Hugo's `.md` pages. Tags
 * are dropped, as Hugo does.
 */

import type { Node as MarkdocNode } from "@markdoc/markdoc";
import {
  heading,
  inline,
  link,
  list,
  listItem,
  paragraphFromText,
} from "@lib/plaintext/helpers";
import { resolveHref } from "@components/CardGrid/plaintext/CardGrid";
import { useTranslations } from "@lib/i18n/i18n";
import type { Locale } from "@lib/i18n/locale";
import {
  FURTHER_READING_HEADING,
  furtherReadingPath,
  type FurtherReadingItem,
} from "../furtherReading";

/** The section's block nodes, or none when the page has no items. */
export function furtherReadingNodes(
  items: FurtherReadingItem[] | undefined,
  options: { lang: Locale; site?: string | URL },
): MarkdocNode[] {
  if (!items?.length) return [];

  const translate = useTranslations(options.lang);
  return [
    heading(2, FURTHER_READING_HEADING),
    paragraphFromText(`${translate("additional_sentence")}:`),
    list(
      "unordered",
      items.map((item) =>
        listItem([
          inline([
            link(
              resolveHref(
                furtherReadingPath(item.link, options.lang),
                options.site,
              ),
              item.text,
            ),
          ]),
        ]),
      ),
    ),
  ];
}
