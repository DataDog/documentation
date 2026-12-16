export const prerender = true;
/**
 * The whole main docs menu, for the mobile nav to render on the client when a
 * section is expanded. See `productDocsNavData.ts`. Excluded from the sitemap.
 *
 * Outside `/api/`, so production routing needs a rule sending it to Astro, as
 * the root `Caddyfile` does locally.
 */

import type { APIRoute, GetStaticPaths } from "astro";
import {
  getDocsNavTree,
  resolveDocsNavHref,
} from "@lib/componentUtils/docsNavMenu";
import { getAstroPagePaths } from "@lib/componentUtils/astroPagePaths";
import { buildProductDocsNavData } from "@lib/componentUtils/productDocsNavData";
import { LOCALES, parseLangParam } from "@lib/i18n/locale";
import { HUGO_ORIGIN } from "@config/origins";

export const getStaticPaths: GetStaticPaths = () =>
  LOCALES.map((lang) => ({
    params: { lang: lang === "en" ? undefined : lang },
  }));

export const GET: APIRoute = async ({ params, site }) => {
  const lang = parseLangParam(params.lang);
  if (!lang) {
    return new Response(null, { status: 404 });
  }

  const astroPagePaths = await getAstroPagePaths();
  const data = buildProductDocsNavData(getDocsNavTree(lang), (href) =>
    resolveDocsNavHref(href, { astroPagePaths, site, hugoOrigin: HUGO_ORIGIN }),
  );
  return new Response(JSON.stringify(data), {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
};
