import { describe, it, expect } from "vitest";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import SiteRegion from "../SiteRegion.astro";

async function renderSiteRegion(
  region: string,
  body = "Content for these sites.",
): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(SiteRegion, {
    props: { region },
    slots: { default: body },
  });
}

describe("SiteRegion component", () => {
  it("renders the body content", async () => {
    const html = await renderSiteRegion("us", "<strong>Bold body</strong>");

    expect(html).toContain("site-region");
    expect(html).toContain("<strong>Bold body</strong>");
  });

  it("tags a single region", async () => {
    const html = await renderSiteRegion("eu");

    expect(html).toContain('data-region="eu"');
  });

  it("lists several regions as space-separated keys", async () => {
    // Space-separated, so the `[data-region~='<key>']` rules in BaseLayout
    // match each key.
    const html = await renderSiteRegion("us,us3,us5,uk1");

    expect(html).toContain('data-region="us us3 us5 uk1"');
  });

  it("ignores spaces and empty entries in the region list", async () => {
    const html = await renderSiteRegion(" us , eu ,");

    expect(html).toContain('data-region="us eu"');
  });
});
