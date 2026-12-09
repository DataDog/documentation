import { describe, it, expect } from "vitest";
import { furtherReadingNodes } from "../FurtherReading";
import { buildMarkdocStr } from "@lib/plaintext/helpers";

const items = [
  {
    link: "/api/latest/scopes/",
    text: "Authorization Scopes",
    tag: "Documentation",
  },
  { link: "https://learn.datadoghq.com/courses/x", text: "A course" },
];

describe("furtherReadingNodes", () => {
  it("returns no nodes without items", () => {
    expect(furtherReadingNodes(undefined, { lang: "en" })).toHaveLength(0);
  });

  it("renders a heading, the lead sentence, and a list of .md links", () => {
    const md = buildMarkdocStr(furtherReadingNodes(items, { lang: "en" }));

    expect(md).toBe(
      "## Further reading\n\n" +
        "Additional helpful documentation, links, and articles:\n\n" +
        "- [Authorization Scopes](/api/latest/scopes.md)\n" +
        "- [A course](https://learn.datadoghq.com/courses/x)\n",
    );
  });

  it("adds the locale prefix and resolves against the site", () => {
    const md = buildMarkdocStr(
      furtherReadingNodes(items, {
        lang: "fr",
        site: "https://docs.datadoghq.com",
      }),
    );

    expect(md).toContain(
      "[Authorization Scopes](https://docs.datadoghq.com/fr/api/latest/scopes.md)",
    );
  });
});
