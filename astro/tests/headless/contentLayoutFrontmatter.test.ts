import { describe, it, expect } from "vitest";
import { getCollection } from "astro:content";
import { isApiContent } from "../../src/lib/api/overviewPages";

// Routing picks the layout by path, not by the `layout` key, so the key only
// records it. This keeps the two from drifting apart.
describe("content `layout` frontmatter", () => {
  it("is `api` exactly for the pages the API route serves", async () => {
    const entries = await getCollection("en");
    expect(entries.length).toBeGreaterThan(0);

    const mismatches = entries
      .filter(
        (entry) => (entry.data.layout === "api") !== isApiContent(entry.id),
      )
      .map((entry) => `${entry.id}: ${entry.data.layout}`);

    expect(mismatches).toEqual([]);
  });

  it("defaults to `product` when a page leaves it out", async () => {
    const entries = await getCollection(
      "en",
      (entry) => !isApiContent(entry.id),
    );
    expect(entries.length).toBeGreaterThan(0);
    expect(new Set(entries.map((entry) => entry.data.layout))).toEqual(
      new Set(["product"]),
    );
  });
});
