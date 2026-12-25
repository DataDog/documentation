import { describe, it, expect } from "vitest";
import {
  formatSiteSupport,
  parseCommandLineArguments,
  readRegionOrder,
} from "./formatSiteSupport.ts";

const REGION_ORDER = ["us", "us3", "eu", "gov", "gov2"];

describe("formatSiteSupport", () => {
  it("sorts IDs, regions, and url_paths, and keeps regions as a flow list", () => {
    const input = [
      "site_support_ids:",
      "  zeta:",
      "    regions: [gov2, us, gov]",
      "  alpha:",
      "    url_paths:",
      "      - /b/**",
      "      - /a/**",
      "    description: docs page",
      "    regions:",
      "      - eu",
      "      - us3",
      "",
    ].join("\n");

    expect(formatSiteSupport(input, REGION_ORDER)).toBe(
      [
        "site_support_ids:",
        "  alpha:",
        "    regions: [us3, eu]",
        '    description: "docs page"',
        "    url_paths:",
        "      - /a/**",
        "      - /b/**",
        "  zeta:",
        "    regions: [us, gov, gov2]",
        "",
      ].join("\n"),
    );
  });

  it("sorts IDs by code point, so '-' comes before '_'", () => {
    const input = [
      "site_support_ids:",
      "  agentless_scanning:",
      "    regions: [gov]",
      "  agentless-scanning:",
      "    regions: [gov]",
      "",
    ].join("\n");

    const output = formatSiteSupport(input, REGION_ORDER);
    expect(output.indexOf("agentless-scanning")).toBeLessThan(
      output.indexOf("agentless_scanning"),
    );
  });

  it("does not fold long descriptions or escape non-ASCII characters", () => {
    const description = `${"long text ".repeat(20)}— with an em dash`;
    const input = [
      "site_support_ids:",
      "  feature:",
      "    regions: [gov]",
      `    description: "${description}"`,
      "",
    ].join("\n");

    expect(formatSiteSupport(input, REGION_ORDER)).toContain(
      `    description: "${description}"\n`,
    );
  });

  it("makes no change when run on its own output", () => {
    const input = [
      "site_support_ids:",
      "  b:",
      "    regions: [gov2, gov]",
      "    url_paths: [/z, /y]",
      "  a:",
      "    regions: [us]",
      "",
    ].join("\n");

    const once = formatSiteSupport(input, REGION_ORDER);
    expect(formatSiteSupport(once, REGION_ORDER)).toBe(once);
  });

  it("rejects a region that is not in regions.yaml", () => {
    const input = "site_support_ids:\n  feature:\n    regions: [gov, mars]\n";
    expect(() => formatSiteSupport(input, REGION_ORDER)).toThrow(
      /feature.*mars/,
    );
  });

  it("rejects comments, because the formatter would drop them", () => {
    const input =
      "site_support_ids:\n  # why\n  feature:\n    regions: [gov]\n";
    expect(() => formatSiteSupport(input, REGION_ORDER)).toThrow(/comment/i);
  });

  it("rejects a file without a site_support_ids map", () => {
    expect(() => formatSiteSupport("other: {}\n", REGION_ORDER)).toThrow(
      /site_support_ids/,
    );
  });

  it("rejects an entry without a regions list", () => {
    const input = "site_support_ids:\n  feature:\n    url_paths: [/a]\n";
    expect(() => formatSiteSupport(input, REGION_ORDER)).toThrow(
      /feature.*regions/,
    );
  });
});

describe("readRegionOrder", () => {
  it("returns region keys in file order", () => {
    const source = "regions:\n  - key: us\n  - key: eu\n  - key: gov\n";
    expect(readRegionOrder(source)).toEqual(["us", "eu", "gov"]);
  });
});

describe("parseCommandLineArguments", () => {
  it("defaults to write mode on the shared file", () => {
    expect(parseCommandLineArguments([])).toEqual({
      check: false,
      filePaths: [],
    });
  });

  it("accepts --check and file paths in any order", () => {
    expect(parseCommandLineArguments(["/tmp/a.yaml", "--check"])).toEqual({
      check: true,
      filePaths: ["/tmp/a.yaml"],
    });
  });

  it("rejects unknown flags", () => {
    expect(() => parseCommandLineArguments(["--fix"])).toThrow(/--fix/);
  });
});
