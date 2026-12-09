import { describe, it, expect } from "vitest";
import { buildMarkdocStr, nodesFromMd } from "@lib/plaintext/helpers";
import { siteRegionNode } from "../SiteRegion";

describe("siteRegionNode", () => {
  it("keeps the site-region tag and its region list around the body", () => {
    const md = buildMarkdocStr([
      siteRegionNode("us,us3,us5,uk1", nodesFromMd("Content for these sites.")),
    ]).trim();

    expect(md).toBe(
      [
        '{% site-region region="us,us3,us5,uk1" %}',
        "Content for these sites.",
        "{% /site-region %}",
      ].join("\n"),
    );
  });

  it("normalizes spaces and empty entries in the region list", () => {
    const md = buildMarkdocStr([
      siteRegionNode(" us , eu ,", nodesFromMd("Body.")),
    ]).trim();

    expect(md.startsWith('{% site-region region="us,eu" %}')).toBe(true);
  });
});
