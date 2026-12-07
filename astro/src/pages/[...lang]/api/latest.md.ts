export const prerender = true;
/**
 * Plaintext rendering of the API Reference landing page.
 *
 * Mirrors the HTML landing page (`latest/[...page].astro` for the root entry)
 * and Hugo's `/api/latest.md`: the title, then the hand-written `index.mdoc`
 * content (getting started, client libraries), then its further reading.
 */

import { docTypeStaticPaths } from "@lib/site/skippedDocTypes";
import type { Node as MarkdocNode } from "@markdoc/markdoc";
import type { CollectionEntry } from "astro:content";
import type { APIRoute, GetStaticPaths } from "astro";
import { getEntry } from "astro:content";
import { API_CONTENT_DIR } from "@lib/api/overviewPages";
import { apiBreadcrumbs } from "@lib/api/pageMeta";
import type { Locale } from "@lib/i18n/locale";
import { LOCALES, parseLangParam } from "@lib/i18n/locale";
import { siteSupportNoteNodes } from "@lib/plaintext/siteSupportNote";
import { buildPlaintextPage, heading } from "@lib/plaintext/helpers";
import { transformMdocWithTwins } from "@lib/plaintext/twinTransform";
import { furtherReadingNodes } from "@components/WhatsNext/plaintext/FurtherReading";

function apiLandingBody(
  rootEntry: CollectionEntry<"en">,
  lang: Locale,
  pathname: string,
  site: URL | undefined,
): MarkdocNode[] {
  return [
    heading(1, rootEntry.data.title),
    ...siteSupportNoteNodes(pathname, lang, rootEntry.data.site_support_id),
    ...transformMdocWithTwins(rootEntry.body ?? "", { site }),
    ...furtherReadingNodes(rootEntry.data.further_reading, { lang, site }),
  ];
}

export const getStaticPaths: GetStaticPaths = docTypeStaticPaths("api", () => {
  return LOCALES.map((lang) => ({
    params: { lang: lang === "en" ? undefined : lang },
  }));
});

export const GET: APIRoute = async ({ params, url, site }) => {
  const lang = parseLangParam(params.lang);
  if (!lang) {
    return new Response(null, { status: 404 });
  }

  const rootEntry = await getEntry("en", API_CONTENT_DIR);
  if (!rootEntry) {
    return new Response(null, { status: 404 });
  }

  const body = buildPlaintextPage(
    apiLandingBody(rootEntry, lang, url.pathname, site),
    {
      title: rootEntry.data.title,
      description: rootEntry.data.description ?? "",
      breadcrumbs: apiBreadcrumbs(lang),
    },
    site,
  );

  return new Response(body, {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
};
