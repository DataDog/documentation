// @vitest-environment happy-dom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, cleanup } from "@testing-library/preact";
import { h } from "preact";
import MobileNavDocsListLoader, {
  _resetProductDocsNavDataCache,
} from "../MobileNavDocsListLoader";
import type { ProductDocsNavData } from "@lib/componentUtils/productDocsNavData";

const DATA_URL = "/product-docs-nav.json";

const labels = {
  Loading: "Loading",
  "View section page": "View section page",
  "Couldn't load this section": "Couldn't load this section",
};

const data: ProductDocsNavData = {
  items: [
    {
      id: "essentials",
      label: "Essentials",
      href: null,
      children: [
        {
          id: "agent",
          label: "Agent",
          href: "https://hugo.example/agent/",
          children: [
            {
              id: "agent_config",
              label: "Configuration",
              href: "https://hugo.example/agent/configuration/",
              children: [],
            },
          ],
        },
        {
          id: "getting_started",
          label: "Getting Started",
          href: "https://hugo.example/getting_started/",
          children: [],
        },
      ],
    },
  ],
};

/** The server-rendered accordion: one collapsed section with a lazy list. */
const LIST_HTML = `
  <ul id="mobile-nav-docs-list">
    <li>
      <details data-level="0">
        <summary data-testid="essentials">Essentials</summary>
        <ul data-node-id="essentials"></ul>
      </details>
    </li>
  </ul>
`;

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

function stubViewport({ isDesktop }: { isDesktop: boolean }) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      matches: isDesktop,
      media: query,
      addEventListener: () => {},
      removeEventListener: () => {},
    })),
  );
}

function mountIsland() {
  render(
    h(MobileNavDocsListLoader, {
      dataUrl: DATA_URL,
      labels,
      svgs: { caret: '<svg data-testid="caret"></svg>' },
      externalContext: {
        scope: "mobile-nav-docs-list",
        entries: { list: "mobile-nav-docs-list" },
      },
    }),
  );
}

/** Expand a section as a user would: click its summary while it's closed. */
function expand(summary: Element) {
  (summary.parentElement as HTMLDetailsElement).open = false;
  (summary as HTMLElement).click();
}

function lazyList(id: string): HTMLUListElement {
  return document.querySelector(`ul[data-node-id="${id}"]`)!;
}

function linkHrefs(list: Element): string[] {
  return [...list.querySelectorAll("a")].map((link) =>
    link.getAttribute("href")!,
  );
}

async function settle() {
  for (let i = 0; i < 5; i++) await Promise.resolve();
  await new Promise((resolve) => setTimeout(resolve, 0));
}

beforeEach(() => {
  _resetProductDocsNavDataCache();
  document.body.innerHTML = LIST_HTML;
  stubViewport({ isDesktop: false });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("MobileNavDocsListLoader", () => {
  it("prefetches the data at mobile widths only", () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse(data));
    vi.stubGlobal("fetch", fetchMock);
    mountIsland();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toBe(DATA_URL);

    cleanup();
    _resetProductDocsNavDataCache();
    stubViewport({ isDesktop: true });
    const desktopFetch = vi.fn().mockResolvedValue(jsonResponse(data));
    vi.stubGlobal("fetch", desktopFetch);
    mountIsland();
    expect(desktopFetch).not.toHaveBeenCalled();
  });

  it("fills an expanded section synchronously once the data has loaded", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(data)));
    mountIsland();
    await settle();

    const list = lazyList("essentials");
    expand(document.querySelector('[data-testid="essentials"]')!);

    expect(list.dataset.lazyState).toBe("loaded");
    expect(linkHrefs(list)).toEqual(["https://hugo.example/getting_started/"]);
    // A child section ships its own lazy list, filled when it's expanded.
    expect(lazyList("agent")).not.toBeNull();
    expect(lazyList("agent").children.length).toBe(0);
  });

  it("fills nested sections at the next level down", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse(data)));
    mountIsland();
    await settle();
    expand(document.querySelector('[data-testid="essentials"]')!);

    const agentList = lazyList("agent");
    expand(agentList.parentElement!.querySelector("summary")!);

    expect(linkHrefs(agentList)).toEqual([
      "https://hugo.example/agent/",
      "https://hugo.example/agent/configuration/",
    ]);
    const childLink = agentList.querySelectorAll("a")[1] as HTMLElement;
    expect(childLink.style.getPropertyValue("--depth").trim()).toBe("2");
  });

  it("shows a loading row until the data arrives", async () => {
    stubViewport({ isDesktop: true });
    let resolveFetch!: (response: Response) => void;
    vi.stubGlobal(
      "fetch",
      vi.fn(
        () =>
          new Promise<Response>((resolve) => {
            resolveFetch = resolve;
          }),
      ),
    );
    mountIsland();
    const list = lazyList("essentials");
    expand(document.querySelector('[data-testid="essentials"]')!);

    expect(list.textContent).toContain("Loading");
    expect(list.getAttribute("aria-busy")).toBe("true");

    resolveFetch(jsonResponse(data));
    await settle();
    expect(list.hasAttribute("aria-busy")).toBe(false);
    expect(linkHrefs(list)).toEqual(["https://hugo.example/getting_started/"]);
  });

  it("says so when the data can't be fetched, and retries on the next expand", async () => {
    stubViewport({ isDesktop: true });
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}, 500))
      .mockResolvedValueOnce(jsonResponse(data));
    vi.stubGlobal("fetch", fetchMock);
    mountIsland();
    const summary = document.querySelector('[data-testid="essentials"]')!;
    const list = lazyList("essentials");

    expand(summary);
    await settle();
    expect(list.dataset.lazyState).toBe("failed");
    expect(list.textContent).toContain("Couldn't load this section");

    expand(summary);
    await settle();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(linkHrefs(list)).toEqual(["https://hugo.example/getting_started/"]);
  });

  it("links to the section's own page when it can't be fetched", async () => {
    document.body.innerHTML = `
      <ul id="mobile-nav-docs-list">
        <li>
          <details data-level="1">
            <summary data-testid="agent">Agent</summary>
            <ul data-node-id="agent" data-node-href="https://hugo.example/agent/"></ul>
          </details>
        </li>
      </ul>
    `;
    stubViewport({ isDesktop: true });
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(jsonResponse({}, 500)));
    mountIsland();
    expand(document.querySelector('[data-testid="agent"]')!);
    await settle();
    const fallback = lazyList("agent").querySelector("a");
    expect(fallback?.textContent).toBe("View section page");
    expect(fallback?.getAttribute("href")).toBe("https://hugo.example/agent/");
  });
});
