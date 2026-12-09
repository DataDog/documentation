/**
 * Hugo-owned `/api` paths that Astro's route tree doesn't cover: the alias
 * redirects, originally copied from
 * `hugo/content/en/api/_index.md`'s cascade. Astro must emit these itself —
 * once its upload deletes stale keys under `api/latest/**`, these paths would
 * otherwise 404.
 *
 * Nothing keeps this table in sync with Hugo's cascade. When the spec renames
 * or moves a category, add a row for the old URL here.
 * `tests/integration/legacyRedirects.full-spec.test.ts` checks that every row
 * still points at a built page, but it can't tell when a row is missing.
 *
 * Kept as one exported table so a single prerendered route
 * (`src/pages/[...lang]/api/[...legacyPath].astro`) can generate every entry in
 * every locale. Adding a redirect means adding a row here — no new page file.
 */
import { DEFAULT_LOCALE, LOCALES } from "@lib/i18n/locale";

export interface LegacyRedirect {
  /** Path, without the locale/branch prefix, that must keep working. */
  from: string;
  /** Path, without the locale/branch prefix, to redirect to. */
  to: string;
}

export const LEGACY_REDIRECTS: LegacyRedirect[] = [
  // The bare `/api/` root isn't here: it's a real page
  // (`src/pages/[...lang]/api/index.astro`) so view transitions survive.
  { from: "/api/screenboards/", to: "/api/latest/dashboards/" },
  { from: "/api/latest/downtimes/s", to: "/api/latest/downtimes/" },
  {
    from: "/api/latest/ci-visibility",
    to: "/api/latest/ci-visibility-pipelines/",
  },
  {
    from: "/api/latest/cloud-workload-security",
    to: "/api/latest/csm-threats/",
  },
  { from: "/api/latest/service-scorecards", to: "/api/latest/scorecards/" },
  {
    from: "/api/latest/dora-metrics",
    to: "/api/latest/delivery-performance/",
  },
  { from: "/api/latest/ai-impact", to: "/api/latest/delivery-performance/" },
  {
    from: "/api/latest/change-management",
    to: "/api/latest/case-management/",
  },
];

export interface LegacyRedirectStaticPath {
  params: {
    /** Empty `[...lang]` segment for English, the code for every other locale. */
    lang: string | undefined;
    /** Everything after `/api`. */
    legacyPath: string | undefined;
  };
  props: { to: string };
}

/**
 * `getStaticPaths` entries for the one redirect route,
 * `src/pages/[...lang]/api/[...legacyPath].astro` — the cross product of every
 * redirect with every built locale, since Hugo's cascade applies to all
 * languages, not just English.
 *
 * The destination rides along as a prop so the page never has to reverse the
 * param back into a table lookup.
 */
export function legacyRedirectStaticPaths(): LegacyRedirectStaticPath[] {
  return LOCALES.flatMap((lang) =>
    LEGACY_REDIRECTS.map(({ from, to }) => ({
      params: {
        lang: lang === DEFAULT_LOCALE ? undefined : lang,
        legacyPath: toLegacyPathParam(from),
      },
      props: { to },
    })),
  );
}

/**
 * `/api/screenboards/` → `screenboards`, `/api/latest/downtimes/s` →
 * `latest/downtimes/s`. A bare `/api/` would map to `undefined` (an empty rest
 * param), but that path belongs to `[...lang]/api/index.astro`.
 */
function toLegacyPathParam(from: string): string | undefined {
  const rest = from.replace(/^\/api\b/, "").replace(/^\/+|\/+$/g, "");
  return rest === "" ? undefined : rest;
}
