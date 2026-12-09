import { describe, it, expect, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse as parseYaml } from "yaml";
import type { APIRoute } from "astro";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONTENT_DIR = path.resolve(__dirname, "../../src/content/en");
const COMPONENTS_DIR = path.join(CONTENT_DIR, "dd_e2e/components");
const SNAPSHOT_DIR = path.join(__dirname, "e2e-component-plaintext-snapshots");
const SITE = new URL("https://docs.datadoghq.com");

const FRONTMATTER_PATTERN = /^---\n([\s\S]*?)\n---\n?/;

// Serve the real `.mdoc` files, split the way the glob content loader splits
// them, so each snapshot tracks its test page.
vi.mock("astro:content", () => ({
  getEntry: async (_collection: string, id: string) => {
    const filePath = path.join(CONTENT_DIR, `${id}.mdoc`);
    if (!fs.existsSync(filePath)) return undefined;
    const source = fs.readFileSync(filePath, "utf8");
    const match = source.match(FRONTMATTER_PATTERN);
    return {
      data: match ? parseYaml(match[1]) : {},
      body: match ? source.slice(match[0].length) : source,
    };
  },
}));

const { GET } = await import("../../src/pages/[...lang]/[...slug].md");

const componentPageNames = fs
  .readdirSync(COMPONENTS_DIR)
  .filter((fileName) => fileName.endsWith(".mdoc"))
  .map((fileName) => fileName.replace(/\.mdoc$/, ""))
  .sort();

/** Calls the `.md` route the way a request for the page does. */
async function renderPlaintext(pageName: string): Promise<string> {
  const urlPath = `/dd_e2e/components/${pageName}.md`;
  const context = {
    params: { lang: "dd_e2e", slug: `components/${pageName}` },
    url: new URL(urlPath, SITE),
    site: SITE,
    redirect: () => {
      throw new Error(`Unexpected redirect for ${urlPath}`);
    },
  } as unknown as Parameters<APIRoute>[0];
  const response = (await GET(context)) as Response;
  expect(response.status).toBe(200);
  return response.text();
}

// The plaintext twins of the component test pages. A change to a twin shows
// up here as a diff in every page that uses the component.
describe("dd_e2e component page plaintext snapshots", () => {
  it("finds the component test pages", () => {
    expect(componentPageNames.length).toBeGreaterThan(0);
  });

  for (const pageName of componentPageNames) {
    it(`/dd_e2e/components/${pageName}.md matches snapshot`, async () => {
      const plaintext = await renderPlaintext(pageName);
      await expect(plaintext).toMatchFileSnapshot(
        path.join(SNAPSHOT_DIR, `${pageName}.md`),
      );
    });
  }
});
