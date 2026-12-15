import { describe, expect, it } from "vitest";
import { extractTocHeadings } from "../tocHeadings";

describe("extractTocHeadings", () => {
  it("nests each h3 under the h2 before it", () => {
    const html = [
      '<h2 id="overview"><a class="link" href="#overview">Overview</a></h2>',
      '<h2 id="setup"><a href="#setup">Setup</a></h2>',
      '<h3 id="install"><a href="#install">Install</a></h3>',
      '<h3 id="configure"><a href="#configure">Configure</a></h3>',
    ].join("\n");

    expect(extractTocHeadings(html)).toEqual([
      { id: "overview", html: "Overview", children: [] },
      {
        id: "setup",
        html: "Setup",
        children: [
          { id: "install", html: "Install", children: [] },
          { id: "configure", html: "Configure", children: [] },
        ],
      },
    ]);
  });

  it("keeps inline markup and entities, and skips headings without ids and other levels", () => {
    const html = [
      "<h1>Title</h1>",
      "<h2>No id</h2>",
      '<h2 class="x" id="use-code"><a href="#use-code">Use <code>dd-trace</code> &amp; more</a></h2>',
      '<h4 id="deep">Deep</h4>',
    ].join("");

    expect(extractTocHeadings(html)).toEqual([
      {
        id: "use-code",
        html: "Use <code>dd-trace</code> &amp; more",
        children: [],
      },
    ]);
  });

  it("puts an h3 before any h2 at the top level", () => {
    expect(extractTocHeadings('<h3 id="a">A</h3>')).toEqual([
      { id: "a", html: "A", children: [] },
    ]);
  });
});
