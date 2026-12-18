import { describe, expect, it } from "vitest";
import { builtApiPagePaths } from "./builtPagePaths";

describe("builtApiPagePaths", () => {
  it("includes the API root, category pages, and operation pages", async () => {
    const paths = await builtApiPagePaths();

    expect(paths).toContain("/api/latest/");
    expect(paths).toContain("/api/latest/dashboards/");
    expect(paths).toContain("/api/latest/dashboards/get-a-dashboard/");
  });

  it("writes every path with a trailing slash", async () => {
    for (const path of await builtApiPagePaths()) {
      expect(path).toMatch(/^\/api\/latest\/.*\/$|^\/api\/latest\/$/);
    }
  });
});
