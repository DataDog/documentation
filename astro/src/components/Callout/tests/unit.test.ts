import { describe, it, expect } from "vitest";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import Callout from "../Callout.astro";

const URL = "https://www.example.com/preview";

async function renderCallout(
  props: Record<string, unknown> = {},
  body = "Request access to the preview.",
): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(Callout, {
    props: { url: URL, ...props },
    slots: { default: body },
  });
}

describe("Callout component", () => {
  it("renders the body content", async () => {
    const html = await renderCallout({}, "<strong>Bold body</strong>");

    expect(html).toContain("callout__body");
    expect(html).toContain("<strong>Bold body</strong>");
  });

  it("defaults the header to Join the Preview!", async () => {
    const html = await renderCallout();

    expect(html).toContain("callout__header");
    expect(html).toContain("Join the Preview!");
  });

  it("renders a custom header", async () => {
    const html = await renderCallout({ header: "New Feature Available" });

    expect(html).toContain("New Feature Available");
    expect(html).not.toContain("Join the Preview!");
  });

  it('hides the header when it is "false"', async () => {
    const html = await renderCallout({ header: "false" });

    expect(html).not.toContain("callout__header");
  });

  it("links the button to the url in a new tab", async () => {
    const html = await renderCallout();

    expect(html).toContain("callout__button");
    expect(html).toContain(`href="${URL}"`);
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("Request Access");
  });

  it("renders without a url when the button is hidden", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Callout, {
      props: { btn_hidden: true },
      slots: { default: "No button here." },
    });

    expect(html).toContain("No button here.");
    expect(html).not.toContain("callout__button");
  });

  it("hides the button when btn_hidden is true", async () => {
    const html = await renderCallout({ btn_hidden: true });

    expect(html).not.toContain("callout__button");
    expect(html).not.toContain("Request Access");
  });
});
