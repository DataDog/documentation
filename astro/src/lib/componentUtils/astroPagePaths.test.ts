import { describe, it, expect } from "vitest";
import { getAstroPagePaths } from "./astroPagePaths";

describe("getAstroPagePaths", () => {
  it("lists each `en` entry as a prefix-free path with slashes on both ends", async () => {
    const paths = await getAstroPagePaths();
    expect(paths.has("/api/latest/")).toBe(true);
    expect(paths.has("/api/latest/scopes/")).toBe(true);
    for (const path of paths) {
      expect(path).toMatch(/^\/.+\/$/);
    }
  });

  it("builds the set once", async () => {
    expect(await getAstroPagePaths()).toBe(await getAstroPagePaths());
  });
});
