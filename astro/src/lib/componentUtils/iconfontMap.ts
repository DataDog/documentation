/**
 * Reads the icon map from the websites-modules icon font's generated
 * stylesheet (`assets/styles/base/_iconfont.scss`). No imports, so the build
 * script that subsets the font can use it too.
 */

// Entries in the stylesheet's `$iconfont-map`, such as `"apm": "\f10f",`.
const ICONFONT_MAP_ENTRY_RE = /^\s*"([^"]+)":\s*"\\([0-9a-f]+)",?$/gim;

/** Each icon's code point, by icon name. */
export function parseIconfontMap(scss: string): Map<string, number> {
  return new Map(
    [...scss.matchAll(ICONFONT_MAP_ENTRY_RE)].map(
      ([, name, hex]) => [name, parseInt(hex, 16)] as const,
    ),
  );
}
