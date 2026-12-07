import { describe, it, expect } from "vitest";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import Checkmark from "../Checkmark.astro";

async function renderCheckmark(): Promise<string> {
  const container = await AstroContainer.create();
  return container.renderToString(Checkmark);
}

describe("Checkmark component", () => {
  it("inlines the check-bold icon", async () => {
    const html = await renderCheckmark();

    expect(html).toContain("<svg");
    expect(html).toContain("checkmark");
  });

  it("labels the icon for screen readers", async () => {
    const html = await renderCheckmark();

    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Yes"');
  });

  it("drops the icon's own title, which would override the label", async () => {
    const html = await renderCheckmark();

    expect(html).not.toContain("<title>");
  });
});
