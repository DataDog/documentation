#!/usr/bin/env node
/**
 * Writes `astro/src/generated/fonts/nav-iconfont.woff2`: the websites-modules icon
 * font, cut down to the icons Hugo's main menus use (their `pre` names), plus
 * the search box's magnifier. The desktop product nav draws its icons with it
 * (`ProductSideNav.module.css`).
 *
 * The full font holds every websites-modules icon, about ten times what the
 * nav needs. The subset is derived from the font on every run, so the repo
 * keeps no copy of the icons, and code points stay the same, so
 * `iconfontGlyph()` still reads them from the full font's stylesheet.
 */
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import subsetFont from "subset-font";
import { parse as parseYaml } from "yaml";
import { resolveWebsitesModulesPath } from "../src/lib/site/websitesModulesPath.ts";
import { parseIconfontMap } from "../src/lib/componentUtils/iconfontMap.ts";

const ASTRO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);
const MENUS_DIR = path.resolve(ASTRO_ROOT, "../hugo/config/_default/menus");
const OUTPUT_FILE = path.join(
  ASTRO_ROOT,
  "src/generated/fonts/nav-iconfont.woff2",
);

interface MenuFile {
  menu?: { main?: Array<{ pre?: string }> };
}

/** Every `pre` icon name in the given menu files, once each, sorted. */
export function collectMenuIconNames(menuYamlTexts: string[]): string[] {
  const names = new Set<string>();
  for (const text of menuYamlTexts) {
    const menuFile = parseYaml(text) as MenuFile;
    for (const entry of menuFile.menu?.main ?? []) {
      if (entry.pre) names.add(entry.pre);
    }
  }
  return [...names].sort();
}

export interface IconfontSubset {
  fontBytes: Buffer;
  subsetBytes: Buffer;
  /** Requested names the font has no icon for. */
  missingNames: string[];
}

/** The websites-modules icon font, cut down to the named icons. */
export async function subsetIconfont(
  iconNames: string[],
): Promise<IconfontSubset> {
  const websitesModules = resolveWebsitesModulesPath(
    new URL("../astro.config.mjs", import.meta.url).href,
  );
  const [fontBytes, scss] = await Promise.all([
    readFile(path.join(websitesModules, "static/fonts/iconfont.woff2")),
    readFile(
      path.join(websitesModules, "assets/styles/base/_iconfont.scss"),
      "utf8",
    ),
  ]);
  const codePointsByName = parseIconfontMap(scss);

  const missingNames = iconNames.filter((name) => !codePointsByName.has(name));
  const characters = iconNames
    .filter((name) => codePointsByName.has(name))
    .map((name) => String.fromCodePoint(codePointsByName.get(name)!))
    .join("");
  const subsetBytes = await subsetFont(fontBytes, characters, {
    targetFormat: "woff2",
  });
  return { fontBytes, subsetBytes, missingNames };
}

async function readMenuFiles(): Promise<string[]> {
  const fileNames = (await readdir(MENUS_DIR)).filter((fileName) =>
    /^main\.[a-z]{2}\.yaml$/.test(fileName),
  );
  return Promise.all(
    fileNames.map((fileName) =>
      readFile(path.join(MENUS_DIR, fileName), "utf8"),
    ),
  );
}

/** Icons the product nav draws outside the menu, such as the search box's. */
export const EXTRA_ICON_NAMES = ["search"];

async function main() {
  const iconNames = [
    ...new Set([
      ...collectMenuIconNames(await readMenuFiles()),
      ...EXTRA_ICON_NAMES,
    ]),
  ];
  const { fontBytes, subsetBytes, missingNames } =
    await subsetIconfont(iconNames);
  if (missingNames.length > 0) {
    throw new Error(
      `The websites-modules icon font has no icon for: ${missingNames.join(", ")}`,
    );
  }
  await mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await writeFile(OUTPUT_FILE, subsetBytes);
  console.log(
    `subset:iconfont: ${iconNames.length} icons, ${fontBytes.length} -> ${subsetBytes.length} bytes`,
  );
}

// Guarded so the helpers can be imported by the test suite without the driver
// running.
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  main().catch((error: unknown) => {
    console.error(`subset:iconfont: ${(error as Error).message}`);
    process.exit(1);
  });
}
