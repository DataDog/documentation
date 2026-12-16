/**
 * `LEGACY_REDIRECTS` checked against the pages the live spec actually builds.
 *
 * This lives in `tests/integration/` because a category rename in the spec is
 * what breaks a redirect, and the unit config redirects `@api-spec` to a frozen
 * fixture that never changes.
 */
import { describe, expect, it } from "vitest";
import { builtApiPagePaths } from "@lib/api/builtPagePaths";
import { legacyRedirectStaticPaths } from "@lib/api/legacyRedirects";

describe("LEGACY_REDIRECTS against the live spec", () => {
  // A renamed target operation falls back to its category page, so only a
  // missing category page fails here.
  it("points every emitted redirect at a page the site builds", async () => {
    const paths = await builtApiPagePaths();
    for (const { params, props } of legacyRedirectStaticPaths(paths)) {
      if (params.lang !== undefined) continue;
      expect(
        paths,
        `/api/${params.legacyPath} redirects to unbuilt page ${props.to}`,
      ).toContain(props.to);
    }
  });
});
