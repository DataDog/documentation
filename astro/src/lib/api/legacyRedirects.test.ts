import { describe, it, expect } from "vitest";
import { LEGACY_REDIRECTS, legacyRedirectStaticPaths } from "./legacyRedirects";
import { DEFAULT_LOCALE, LOCALES } from "@lib/i18n/locale";

describe("LEGACY_REDIRECTS", () => {
  it("has no duplicate `from` entries", () => {
    const froms = LEGACY_REDIRECTS.map((r) => r.from);
    expect(new Set(froms).size).toBe(froms.length);
  });

  // `/api/` is a real page (`[...lang]/api/index.astro`), not a redirect stub,
  // so Hugo-to-Astro view transitions survive the jump to the API root.
  it("leaves the bare /api/ root to its own page", () => {
    expect(LEGACY_REDIRECTS.map((r) => r.from)).not.toContain("/api/");
  });

  it("sends removed per-product hourly usage pages to the product-family endpoint", () => {
    const lambda = LEGACY_REDIRECTS.find(
      (r) =>
        r.from === "/api/latest/usage-metering/get-hourly-usage-for-lambda/",
    );
    expect(lambda?.to).toBe(
      "/api/latest/usage-metering/get-hourly-usage-by-product-family/",
    );
  });

  it("sends removed custom reports pages to the Usage Metering category", () => {
    const monthly = LEGACY_REDIRECTS.find(
      (r) =>
        r.from ===
        "/api/latest/usage-metering/get-specified-monthly-custom-reports/",
    );
    expect(monthly?.to).toBe("/api/latest/usage-metering/");
  });
});

const NO_BUILT_PAGES: ReadonlySet<string> = new Set();

describe("legacyRedirectStaticPaths", () => {
  it("emits every redirect in every built locale", () => {
    expect(legacyRedirectStaticPaths(NO_BUILT_PAGES)).toHaveLength(
      LOCALES.length * LEGACY_REDIRECTS.length,
    );
  });

  // A stale spec regeneration can bring a removed operation back for a while.
  // Its real page wins until the operation is gone again.
  it("skips a redirect whose `from` page the site builds", () => {
    const builtPagePaths = new Set(["/api/screenboards/"]);

    const legacyPaths = legacyRedirectStaticPaths(builtPagePaths).map(
      (entry) => entry.params.legacyPath,
    );

    expect(legacyPaths).not.toContain("screenboards");
    expect(legacyPaths).toContain("latest/downtimes/s");
  });

  it("matches a built page whether or not the row has a trailing slash", () => {
    const builtPagePaths = new Set(["/api/latest/downtimes/s/"]);

    const legacyPaths = legacyRedirectStaticPaths(builtPagePaths).map(
      (entry) => entry.params.legacyPath,
    );

    expect(legacyPaths).not.toContain("latest/downtimes/s");
  });

  it("uses the empty `[...lang]` segment for English and a prefix for the rest", () => {
    const langs = new Set(
      legacyRedirectStaticPaths(NO_BUILT_PAGES).map(
        (entry) => entry.params.lang,
      ),
    );

    expect(langs).toContain(undefined);
    expect(langs).not.toContain(DEFAULT_LOCALE);
    for (const locale of LOCALES.filter((l) => l !== DEFAULT_LOCALE)) {
      expect(langs).toContain(locale);
    }
  });

  // The route lives at `[...lang]/api/[...legacyPath]`, so the param carries
  // only what follows `/api`.
  it("strips the /api prefix off the legacyPath param", () => {
    const english = legacyRedirectStaticPaths(NO_BUILT_PAGES).filter(
      (entry) => entry.params.lang === undefined,
    );
    const paths = english.map((entry) => entry.params.legacyPath);

    expect(paths).toContain("screenboards");
    expect(paths).toContain("latest/downtimes/s");
    // Every param is a bare relative path, with no leading slash, no `api`
    // segment, and no trailing slash.
    for (const path of paths) {
      expect(path).toBeDefined();
      expect(path).not.toMatch(/^\/|^api\b|\/$/);
    }
  });

  it("carries each destination through as a prop", () => {
    const entry = legacyRedirectStaticPaths(NO_BUILT_PAGES).find(
      (candidate) =>
        candidate.params.lang === "ja" &&
        candidate.params.legacyPath === "screenboards",
    );

    expect(entry?.props.to).toBe("/api/latest/dashboards/");
  });
});
