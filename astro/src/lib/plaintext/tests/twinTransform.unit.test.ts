import { describe, it, expect } from "vitest";
import {
  transformMdocWithTwins,
  type TwinRenderOptions,
} from "../twinTransform";
import { buildMarkdocStr } from "@lib/plaintext/helpers";

/** The source rendered to plaintext through the twins, as the `.md` route does. */
function renderMdocWithTwins(
  source: string,
  options: TwinRenderOptions = {},
): string {
  return buildMarkdocStr(transformMdocWithTwins(source, options));
}

describe("transformMdocWithTwins", () => {
  it("renders whats-next as the default lead-in and a list of links", () => {
    const source = [
      "{% whats-next %}",
      '{% next-link href="/tracing/" %}Trace your `apps`{% /next-link %}',
      '{% next-link href="/tracing/setup/" tag="setup" %}APM setup{% /next-link %}',
      "{% /whats-next %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain(
      [
        "Additional helpful documentation, links, and articles:",
        "",
        "- [Trace your `apps`](/tracing.md)",
        "- [APM setup](/tracing/setup.md)",
      ].join("\n"),
    );
    expect(out).not.toContain("{%");
  });

  it("leaves out the whats-next lead-in when desc is empty", () => {
    const out = renderMdocWithTwins(
      '{% whats-next desc="" %}\n{% next-link href="/tracing/" %}Tracing{% /next-link %}\n{% /whats-next %}',
    );

    expect(out.trim()).toBe("- [Tracing](/tracing.md)");
  });

  it("passes plain markdown through unchanged", () => {
    const out = renderMdocWithTwins("# Title\n\nA paragraph.\n");
    expect(out).toContain("# Title");
    expect(out).toContain("A paragraph.");
  });

  it("renders a checkmark as a check mark character in a pipe table", () => {
    const source = [
      "| Feature | Linux |",
      "| ------- | ----- |",
      "| Logs    | {% x /%} |",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("| Logs    | ✓     |");
    expect(out).not.toContain("{% x");
  });

  it("renders a callout as a bare callout tag around its header, body, and button link", () => {
    const source = [
      '{% callout url="https://www.example.com/preview" header="Join the Beta!" %}',
      "Request access to the beta.",
      "{% /callout %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("**Join the Beta!**");
    expect(out).toContain("Request access to the beta.");
    expect(out).toContain("[Request Access](https://www.example.com/preview)");
    expect(out).toContain("{% callout %}");
    expect(out).toContain("{% /callout %}");
  });

  it("renders a card grid as a flat link list", () => {
    const source = [
      "{% card-grid %}",
      '{% image-card href="/a/" title="A" /%}',
      '{% image-card href="/b/" title="B" /%}',
      "{% /card-grid %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("- [A](/a.md)");
    expect(out).toContain("- [B](/b.md)");
  });

  it("applies the caller's href rewrite to card links before the .md rewrite", () => {
    const source = [
      "{% card-grid %}",
      '{% image-card href="/a/" title="A" /%}',
      "{% /card-grid %}",
    ].join("\n");
    const out = renderMdocWithTwins(source, {
      rewriteHref: (href) => `${href}?prog_lang=java`,
    });

    expect(out).toContain("- [A](/a.md?prog_lang=java)");
  });

  it("drops a card's image, alt, tooltip, and width from the link list", () => {
    const source = [
      "{% card-grid %}",
      '{% image-card href="/a/" title="Alpha" src="logos/a.svg"',
      'alt="A logo" tooltip="Alpha tooltip" image_width=200 /%}',
      "{% /card-grid %}",
    ].join(" ");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("- [Alpha](/a.md)");
    expect(out).not.toContain("logos/a.svg");
    expect(out).not.toContain("A logo");
    expect(out).not.toContain("Alpha tooltip");
    expect(out).not.toContain("image_width");
  });

  it("renders card-grid cards that Markdoc grouped into a paragraph", () => {
    // Two self-closing tags on one line become inline siblings inside a
    // paragraph rather than direct children of the grid. Reading only direct
    // children would emit an empty list and silently lose both cards.
    const source = [
      "{% card-grid %}",
      '{% image-card href="/a/" title="A" /%} {% image-card href="/b/" title="B" /%}',
      "{% /card-grid %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("- [A](/a.md)");
    expect(out).toContain("- [B](/b.md)");
  });

  it("renders collapse-content as a heading, not tag markup", () => {
    const source = [
      '{% collapse-content title="Section" %}',
      "Body text.",
      "{% /collapse-content %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("### Section");
    expect(out).toContain("Body text.");
    expect(out).not.toContain("{% collapse-content");
    expect(out).not.toContain("{% /collapse-content");
  });

  it("uses the configured heading level for collapse-content", () => {
    const source = [
      '{% collapse-content title="Section" level="h4" %}',
      "Body text.",
      "{% /collapse-content %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("#### Section");
  });

  it("routes an alert through its twin", () => {
    const source = '{% alert level="warning" %}\nWatch out.\n{% /alert %}';
    const out = renderMdocWithTwins(source);
    expect(out).toContain("{% alert");
    expect(out).toContain('level="warning"');
    expect(out).toContain("Watch out.");
  });

  it("renders a stepper as numbered headings, not tag markup", () => {
    const source = [
      "{% stepper %}",
      '{% step title="First" %}',
      "Do the first thing.",
      "{% /step %}",
      '{% step title="Second" %}',
      "Do the second thing.",
      "{% /step %}",
      "{% /stepper %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("### Step 1: First");
    expect(out).toContain("Do the first thing.");
    expect(out).toContain("### Step 2: Second");
    expect(out).toContain("Do the second thing.");
    expect(out).not.toContain("{% stepper");
    expect(out).not.toContain("{% step");
  });

  it("routes an img through its twin, resolving src to the CDN URL", () => {
    const source =
      '{% img src="cicd_optimization/cicd_health.png" alt="CI/CD Health dashboard" /%}';
    const out = renderMdocWithTwins(source);

    expect(out).toContain("{% img");
    expect(out).toContain(
      'src="https://docs-staging.dd-static.net/images/cicd_optimization/cicd_health.png"',
    );
    expect(out).toContain('alt="CI/CD Health dashboard"');
  });

  it("drops inline images from the output", () => {
    const source =
      '{% img src="icons/pencil.png" inline=true width="22" height="22" /%}';
    const out = renderMdocWithTwins(source);

    expect(out).not.toContain("{% img");
  });

  it("drops layout-only attributes from img but keeps caption as an attribute", () => {
    const source = [
      "{% img",
      'src="synthetics/guide/otp-from-email-body/simple_otp.png"',
      'alt="Example of an OTP with a simple text field"',
      "widthPercent=40",
      'caption="Example of an OTP with a simple text field"',
      "/%}",
    ].join(" ");
    const out = renderMdocWithTwins(source);

    expect(out).not.toContain("widthPercent=");
    expect(out).toContain(
      'caption="Example of an OTP with a simple text field"',
    );
  });

  it("marks a video img with video=true", () => {
    const source =
      '{% img src="ci/custom-tags-create-facet.mp4" alt="Facet creation" video=true /%}';
    const out = renderMdocWithTwins(source);

    expect(out).toContain(
      'src="https://docs-staging.dd-static.net/images/ci/custom-tags-create-facet.mp4"',
    );
    expect(out).toContain("video=true");
  });

  it("points links in a collapse-content title at their absolute .md twin", () => {
    const source = [
      '{% collapse-content title="See [setup](/agent/setup/) and [Go](https://go.dev/)" %}',
      "Body text.",
      "{% /collapse-content %}",
    ].join("\n");
    const out = renderMdocWithTwins(source, {
      site: "https://docs.datadoghq.com",
      rewriteHref: (href) =>
        href.startsWith("/") ? `${href}?prog_lang=go` : href,
    });

    expect(out).toContain(
      "### See [setup](https://docs.datadoghq.com/agent/setup.md?prog_lang=go) and [Go](https://go.dev/)",
    );
  });

  it("keeps a collapse-content title that isn't inline Markdown as plain text", () => {
    const source = [
      '{% collapse-content title="- Not a list" %}',
      "Body text.",
      "{% /collapse-content %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("### - Not a list");
  });

  it("transforms tags nested inside another twin", () => {
    const source = [
      '{% collapse-content title="Outer" %}',
      '{% alert level="info" %}',
      "Nested note.",
      "{% /alert %}",
      "{% /collapse-content %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    // The collapse-content wrapper becomes a heading; its nested alert twin
    // still runs and round-trips its own tag markup.
    expect(out).toContain("### Outer");
    expect(out).toContain('{% alert level="info" %}');
    expect(out).toContain("Nested note.");
  });

  it("resolves card-grid hrefs against site when one is given", () => {
    const source = [
      "{% card-grid %}",
      '{% image-card href="/a/" title="A" /%}',
      "{% /card-grid %}",
    ].join("\n");
    const out = renderMdocWithTwins(source, {
      site: "https://docs.datadoghq.com",
    });

    expect(out).toContain("- [A](https://docs.datadoghq.com/a.md)");
  });

  it("still points card-grid hrefs at the .md twin when no site is given", () => {
    // The two rewrites are independent: the twin is where the content lives
    // either way, so only the origin is missing without a `site`.
    const source = [
      "{% card-grid %}",
      '{% image-card href="/a/" title="A" /%}',
      "{% /card-grid %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).toContain("- [A](/a.md)");
    expect(out).not.toContain("docs.datadoghq.com");
  });
});

describe("transformMdocWithTwins: tables", () => {
  it("writes a table of one-line cells as a Markdown pipe table", () => {
    const source = [
      "{% table %}",
      "* Header",
      "* Description",
      "---",
      "* `X-RateLimit-Limit`",
      "* number of requests allowed",
      "  in a time period.",
      "---",
      "{% /table %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    expect(out).not.toContain("{% table");
    expect(out).toMatch(/^\| Header +\| Description +\|$/m);
    expect(out).toMatch(
      /^\| `X-RateLimit-Limit` \| number of requests allowed in a time period\. \|$/m,
    );
  });

  it("keeps a table with block content in a cell as Markdoc, after a hint", () => {
    const source = [
      "{% table %}",
      "* Name",
      "* Steps",
      "---",
      "* Setup",
      "* First paragraph.",
      "",
      "  - step one",
      "  - step two",
      "---",
      "{% /table %}",
    ].join("\n");
    const out = renderMdocWithTwins(source);

    const hintIndex = out.indexOf("Markdoc table syntax");
    expect(hintIndex).toBeGreaterThan(-1);
    expect(out.indexOf("{% table %}")).toBeGreaterThan(hintIndex);
    expect(out).toContain("step two");
  });
});
