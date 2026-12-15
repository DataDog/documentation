/**
 * `LEGACY_REDIRECTS` checked against the pages the live spec actually builds.
 *
 * This lives in `tests/integration/` because a category rename in the spec is
 * what breaks a redirect, and the unit config redirects `@api-spec` to a frozen
 * fixture that never changes.
 */
import { describe, expect, it } from "vitest";
import { builtApiPagePaths } from "@lib/api/builtPagePaths";
import {
  LEGACY_REDIRECTS,
  legacyRedirectStaticPaths,
} from "@lib/api/legacyRedirects";

describe("LEGACY_REDIRECTS against the live spec", () => {
  it("points every redirect at a page the site builds", async () => {
    const paths = await builtApiPagePaths();
    for (const { from, to } of LEGACY_REDIRECTS) {
      expect(paths, `${from} redirects to unbuilt page ${to}`).toContain(to);
    }
  });

  // A row whose `from` page exists is allowed (a stale spec regeneration can
  // bring a removed operation back), but the route must not emit it.
  it("never emits a redirect over a page the site builds", async () => {
    const paths = await builtApiPagePaths();
    for (const { params } of legacyRedirectStaticPaths(paths)) {
      if (params.lang !== undefined) continue;
      const from = `/api/${params.legacyPath}/`;
      expect(paths, `${from} shadows a built page`).not.toContain(from);
    }
  });
});
