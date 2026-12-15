/**
 * `/api` paths that Astro's route tree doesn't cover: the alias redirects,
 * originally copied from `hugo/content/en/api/_index.md`'s cascade, and the
 * pages of operations removed from the spec. Astro must emit these itself —
 * once its upload deletes stale keys under `api/latest/**`, these paths would
 * otherwise 404.
 *
 * Nothing keeps this table in sync with Hugo's cascade. When the spec renames
 * or moves a category, or removes an operation, add a row for the old URL here.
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

/**
 * Per-product hourly usage operations removed from the spec. The product-family
 * endpoint replaces all of them.
 */
const REMOVED_HOURLY_USAGE_OPERATION_SLUGS = [
  "get-hourly-logs-usage-by-retention",
  "get-hourly-usage-for-analyzed-logs",
  "get-hourly-usage-for-application-security",
  "get-hourly-usage-for-audit-logs",
  "get-hourly-usage-for-ci-visibility",
  "get-hourly-usage-for-cloud-workload-security",
  "get-hourly-usage-for-csm-pro",
  "get-hourly-usage-for-custom-metrics",
  "get-hourly-usage-for-database-monitoring",
  "get-hourly-usage-for-fargate",
  "get-hourly-usage-for-hosts-and-containers",
  "get-hourly-usage-for-incident-management",
  "get-hourly-usage-for-indexed-spans",
  "get-hourly-usage-for-ingested-spans",
  "get-hourly-usage-for-iot",
  "get-hourly-usage-for-lambda",
  "get-hourly-usage-for-lambda-traced-invocations",
  "get-hourly-usage-for-logs",
  "get-hourly-usage-for-network-flows",
  "get-hourly-usage-for-network-hosts",
  "get-hourly-usage-for-observability-pipelines",
  "get-hourly-usage-for-online-archive",
  "get-hourly-usage-for-profiled-hosts",
  "get-hourly-usage-for-rum-sessions",
  "get-hourly-usage-for-rum-units",
  "get-hourly-usage-for-sensitive-data-scanner",
  "get-hourly-usage-for-snmp-devices",
  "get-hourly-usage-for-synthetics-api-checks",
  "get-hourly-usage-for-synthetics-browser-checks",
  "get-hourly-usage-for-synthetics-checks",
];

/** Custom reports operations removed from the spec, with no replacement. */
const REMOVED_CUSTOM_REPORTS_OPERATION_SLUGS = [
  "get-specified-daily-custom-reports",
  "get-specified-monthly-custom-reports",
  "get-the-list-of-available-daily-custom-reports",
  "get-the-list-of-available-monthly-custom-reports",
];

const USAGE_METERING = "/api/latest/usage-metering/";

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
  ...REMOVED_HOURLY_USAGE_OPERATION_SLUGS.map((slug) => ({
    from: `${USAGE_METERING}${slug}/`,
    to: `${USAGE_METERING}get-hourly-usage-by-product-family/`,
  })),
  ...REMOVED_CUSTOM_REPORTS_OPERATION_SLUGS.map((slug) => ({
    from: `${USAGE_METERING}${slug}/`,
    to: USAGE_METERING,
  })),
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
 * A row whose `from` page the site builds is skipped, so a real page always
 * wins. This matters for removed operations: a stale spec regeneration can
 * bring one back for a while, and its redirect takes over again when the
 * operation is removed again.
 *
 * A target operation page that the site doesn't build falls back to its
 * category page (see `resolveTarget`).
 *
 * The destination rides along as a prop so the page never has to reverse the
 * param back into a table lookup.
 */
export function legacyRedirectStaticPaths(
  builtPagePaths: ReadonlySet<string>,
  redirects: readonly LegacyRedirect[] = LEGACY_REDIRECTS,
): LegacyRedirectStaticPath[] {
  const activeRedirects = redirects
    .filter(({ from }) => !builtPagePaths.has(withTrailingSlash(from)))
    .map(({ from, to }) => ({ from, to: resolveTarget(to, builtPagePaths) }));
  return LOCALES.flatMap((lang) =>
    activeRedirects.map(({ from, to }) => ({
      params: {
        lang: lang === DEFAULT_LOCALE ? undefined : lang,
        legacyPath: toLegacyPathParam(from),
      },
      props: { to },
    })),
  );
}

/**
 * The target itself when the site builds it. Otherwise its category page, when
 * that is built: an edit to an operation's summary in the spec renames the
 * operation's slug, and the redirect should land near the right content rather
 * than on a 404, without blocking the deploy. A build warning names the row so
 * someone can update it.
 *
 * When neither page is built, the target is returned as written, and
 * `tests/integration/legacyRedirects.full-spec.test.ts` reports it.
 */
function resolveTarget(
  to: string,
  builtPagePaths: ReadonlySet<string>,
): string {
  if (builtPagePaths.has(to)) return to;
  const categoryPage = toCategoryPage(to);
  if (categoryPage && builtPagePaths.has(categoryPage)) {
    console.warn(
      `legacyRedirects: ${to} is not a built page; redirecting to ${categoryPage} instead. Update the row in LEGACY_REDIRECTS.`,
    );
    return categoryPage;
  }
  return to;
}

/** `/api/latest/usage-metering/some-op/` → `/api/latest/usage-metering/`. */
function toCategoryPage(path: string): string | undefined {
  const categorySlug = path.match(/^\/api\/latest\/([^/]+)\//)?.[1];
  return categorySlug ? `/api/latest/${categorySlug}/` : undefined;
}

function withTrailingSlash(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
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
