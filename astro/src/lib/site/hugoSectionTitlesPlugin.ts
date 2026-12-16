import fs from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";
import type { Plugin } from "vite";

const VIRTUAL_ID = "virtual:hugo-section-titles";
const RESOLVED_VIRTUAL_ID = `\0${VIRTUAL_ID}`;
const FRONTMATTER_RE = /^---\r?\n([\s\S]*?)\r?\n---/;

interface HugoSectionTitlesPluginOptions {
  /** Hugo's `content/en` directory. */
  contentDir: string;
}

/**
 * `import titlesBySection from "virtual:hugo-section-titles"` gives the
 * frontmatter `title` of every Hugo section (each folder with an `_index.md`),
 * keyed by its path under `content/en`, such as "observability_pipelines/legacy".
 *
 * Product page breadcrumbs name their ancestors with these titles, as Hugo's
 * do, while those sections are still on Hugo. Only the titles reach the server
 * bundle, so it never reads Hugo's content.
 *
 * TODO: Confirm with the infrastructure team that the Astro build can rely on
 * Hugo's `content/en`. If it can't, set the missing ancestor titles in each
 * page's frontmatter instead.
 */
export function hugoSectionTitlesPlugin(
  options: HugoSectionTitlesPluginOptions,
): Plugin {
  const contentDir = path.resolve(options.contentDir);

  return {
    name: "hugo-section-titles",

    resolveId(source) {
      return source === VIRTUAL_ID ? RESOLVED_VIRTUAL_ID : null;
    },

    load(id) {
      if (id !== RESOLVED_VIRTUAL_ID) return null;
      const titlesBySection = readSectionTitles(contentDir);
      return `export default JSON.parse(${JSON.stringify(JSON.stringify(titlesBySection))});`;
    },
  };
}

/** The title of each `_index.md` under `contentDir`, by its folder's path. */
export function readSectionTitles(contentDir: string): Record<string, string> {
  if (!fs.existsSync(contentDir)) return {};
  const titlesBySection: Record<string, string> = {};
  for (const entry of fs.readdirSync(contentDir, {
    recursive: true,
    withFileTypes: true,
  })) {
    if (!entry.isFile() || entry.name !== "_index.md") continue;
    const filePath = path.join(entry.parentPath, entry.name);
    const title = readTitle(fs.readFileSync(filePath, "utf8"));
    if (title === undefined) continue;
    const section = path
      .relative(contentDir, entry.parentPath)
      .split(path.sep)
      .join("/");
    titlesBySection[section] = title;
  }
  return titlesBySection;
}

function readTitle(source: string): string | undefined {
  const match = source.match(FRONTMATTER_RE);
  if (!match) return undefined;
  const frontmatter: unknown = parseYaml(match[1]);
  if (typeof frontmatter !== "object" || frontmatter === null) return undefined;
  const { title } = frontmatter as { title?: unknown };
  return typeof title === "string" ? title : undefined;
}
