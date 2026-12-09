import { describe, it, expect } from "vitest";
import { buildMarkdocStr, nodesFromMd } from "@lib/plaintext/helpers";
import { calloutNode } from "../Callout";

const URL = "https://www.example.com/preview";

function render(
  options: Parameters<typeof calloutNode>[0],
  body = "Request access to the preview.",
): string {
  return buildMarkdocStr([calloutNode(options, nodesFromMd(body))]).trim();
}

describe("calloutNode", () => {
  it("wraps the header, the body, and the button link in a callout tag", () => {
    expect(render({ url: URL })).toBe(
      [
        "{% callout %}",
        "**Join the Preview!**",
        "",
        "Request access to the preview.",
        "",
        `[Request Access](${URL})`,
        "{% /callout %}",
      ].join("\n"),
    );
  });

  it("uses a custom header", () => {
    expect(render({ url: URL, header: "New Feature Available" })).toContain(
      "**New Feature Available**",
    );
  });

  it('drops the header when it is "false"', () => {
    const md = render({ url: URL, header: "false" });

    expect(md).not.toContain("**");
    expect(md.startsWith("{% callout %}\nRequest access to the preview.")).toBe(
      true,
    );
  });

  it("drops the button link when btnHidden is true", () => {
    const md = render({ url: URL, btnHidden: true });

    expect(md).not.toContain("Request Access");
    expect(md).not.toContain(URL);
  });

  it("needs no url when btnHidden is true", () => {
    const md = buildMarkdocStr([
      calloutNode({ btnHidden: true }, nodesFromMd("No button here.")),
    ]).trim();

    expect(md).toBe(
      "{% callout %}\n**Join the Preview!**\n\nNo button here.\n{% /callout %}",
    );
  });

  it("leaves the attributes off the callout tag", () => {
    const md = render({ url: URL, header: "New Feature Available" });

    expect(md.startsWith("{% callout %}")).toBe(true);
    expect(md).not.toContain("url=");
    expect(md).not.toContain("header=");
  });
});
