import { describe, it, expect } from "vitest";
import { experimental_AstroContainer as AstroContainer } from "astro/container";
import Underline from "../Underline.astro";

describe("Underline component", () => {
  it("wraps its slot content in a u element", async () => {
    const container = await AstroContainer.create();
    const html = await container.renderToString(Underline, {
      slots: { default: "exactly" },
    });

    expect(html).toContain("<u");
    expect(html).toContain("exactly");
    expect(html).toContain("</u>");
  });
});
