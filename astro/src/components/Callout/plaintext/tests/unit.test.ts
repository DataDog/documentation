import { describe, it, expect } from "vitest";
import { buildMarkdocStr, nodesFromMd } from "@lib/plaintext/helpers";
import { calloutNodes } from "../Callout";

const URL = "https://www.example.com/preview";

function render(
  options: Parameters<typeof calloutNodes>[0],
  body = "Request access to the preview.",
): string {
  return buildMarkdocStr(calloutNodes(options, nodesFromMd(body))).trim();
}

describe("calloutNodes", () => {
  it("emits the header, the body, and the button as a link", () => {
    expect(render({ url: URL })).toBe(
      [
        "**Join the Preview!**",
        "",
        "Request access to the preview.",
        "",
        `[Request Access](${URL})`,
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
    expect(md.startsWith("Request access to the preview.")).toBe(true);
  });

  it("drops the button link when btnHidden is true", () => {
    const md = render({ url: URL, btnHidden: true });

    expect(md).not.toContain("Request Access");
    expect(md).not.toContain(URL);
  });

  it("needs no url when btnHidden is true", () => {
    const md = buildMarkdocStr(
      calloutNodes({ btnHidden: true }, nodesFromMd("No button here.")),
    ).trim();

    expect(md).toBe("**Join the Preview!**\n\nNo button here.");
  });

  it("does not emit a callout tag", () => {
    expect(render({ url: URL })).not.toContain("{% callout");
  });
});
