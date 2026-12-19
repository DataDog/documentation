import { DIFF_HIGHLIGHTS_VARIABLE } from "./markDiffBlocks";

// `astro.config.mjs` sets the `__DIFF_HIGHLIGHTS__` define to the branch's
// diff, or `null` when diff highlights are off (always on live). It is a
// define, not a file read, so the data is bundled into the server build for
// on-demand pages too.
//
// The define is read directly, rather than through a module-level constant, so on live the checks fold to constants and the bundler drops the
// code behind them. The `typeof` guard is for contexts with no define at all:
// @astrojs/markdoc bundles `markdoc.config.mjs` with esbuild at startup, and
// Vitest.

/**
 * Markdoc variables to spread onto an entry's `<Content>`, so the `document`
 * transform can mark what this branch changed. Empty when there is nothing to
 * mark. `filePath` is the entry's `filePath`, relative to the Astro root.
 */
export function diffHighlightsVariables(
  filePath: string | undefined,
): Record<string, unknown> {
  if (
    typeof __DIFF_HIGHLIGHTS__ === "undefined" ||
    __DIFF_HIGHLIGHTS__ === null
  ) {
    return {};
  }
  const fileDiff = filePath ? __DIFF_HIGHLIGHTS__[filePath] : undefined;
  return fileDiff ? { [DIFF_HIGHLIGHTS_VARIABLE]: fileDiff } : {};
}
