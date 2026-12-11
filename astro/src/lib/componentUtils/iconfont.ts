/**
 * Characters in the websites-modules icon font, which Hugo draws its icons
 * with (`<i class="icon-NAME">`). Read from the font's generated stylesheet,
 * so the Astro site uses the font itself rather than a copy of its icons.
 */
import iconfontScss from "@websites-modules/assets/styles/base/_iconfont.scss?raw";

// Entries in the stylesheet's `$iconfont-map`, such as `"apm": "\f10f",`.
const ICONFONT_MAP_ENTRY_RE = /^\s*"([^"]+)":\s*"(\\[0-9a-f]+)",?$/gim;

const glyphsByName = new Map(
  [...iconfontScss.matchAll(ICONFONT_MAP_ENTRY_RE)].map(
    ([, name, glyph]) => [name, glyph] as const,
  ),
);

/**
 * The icon's character as a CSS string escape (such as `\f10f`), for a
 * `content` value, or `undefined` if the font has no icon by that name.
 */
export function iconfontGlyph(name: string): string | undefined {
  return glyphsByName.get(name);
}
