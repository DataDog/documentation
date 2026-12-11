import { describe, it, expect } from "vitest";
import { collectMenuIconNames, subsetIconfont } from "./subsetIconfont.ts";

describe("collectMenuIconNames", () => {
  it("collects each `pre` icon name across menu files, once each, sorted", () => {
    const englishMenu = [
      "menu:",
      "  main:",
      "    - name: APM",
      "      pre: apm",
      "    - name: Logs",
      "      pre: log",
      "    - name: Explorer",
    ].join("\n");
    const japaneseMenu = [
      "menu:",
      "  main:",
      "    - name: APM",
      "      pre: apm",
      "    - name: Workflows",
      "      pre: workflows",
    ].join("\n");
    expect(collectMenuIconNames([englishMenu, japaneseMenu])).toEqual([
      "apm",
      "log",
      "workflows",
    ]);
  });
});

describe("subsetIconfont", () => {
  it("keeps only the named icons, so the font shrinks", async () => {
    const { fontBytes, subsetBytes, missingNames } = await subsetIconfont([
      "apm",
      "log",
    ]);
    expect(missingNames).toEqual([]);
    expect(subsetBytes.length).toBeGreaterThan(0);
    expect(subsetBytes.length).toBeLessThan(fontBytes.length / 4);
  });

  it("reports icon names the font doesn't have", async () => {
    const { missingNames } = await subsetIconfont(["apm", "no-such-icon"]);
    expect(missingNames).toEqual(["no-such-icon"]);
  });
});
