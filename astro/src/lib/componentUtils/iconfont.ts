/**
 * Characters in the websites-modules icon font, which Hugo draws its icons
 * with (`<i class="icon-NAME">`). Read from the font's generated stylesheet,
 * so the Astro site uses the font itself rather than a copy of its icons.
 */
import iconfontScss from "@websites-modules/assets/styles/base/_iconfont.scss?raw";
import { parseIconfontMap } from "./iconfontMap";

const codePointsByName = parseIconfontMap(iconfontScss);

/**
 * The icon's character as a CSS string escape (such as `\f10f`), for a
 * `content` value, or `undefined` if the font has no icon by that name.
 */
export function iconfontGlyph(name: string): string | undefined {
  const codePoint = codePointsByName.get(name);
  return codePoint === undefined ? undefined : `\\${codePoint.toString(16)}`;
}
