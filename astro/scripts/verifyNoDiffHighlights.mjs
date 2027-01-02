#!/usr/bin/env node
/**
 * Fails if a build output contains staging diff highlight markup, styles, or
 * scripts. `build:live` runs it after `astro build`, so a regression in the
 * preview-only gates (`__DIFF_HIGHLIGHTS__`, `PUBLIC_DIFF_HIGHLIGHTS`) cannot
 * reach production.
 *
 * Usage: node scripts/verifyNoDiffHighlights.mjs [dist/client]
 */
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

// `data-diff` covers the attributes; `diff-highlights` covers the component's
// classes, storage key, and `<html>` class.
export const FORBIDDEN_PATTERN = /data-diff|diff-highlights/;
const TEXT_FILE = /\.(?:html|js|mjs|css|json|md|txt|xml)$/;

/** Relative paths of text files under `distDir` that contain the pattern. */
export async function findDiffHighlightFiles(distDir) {
  const entries = await readdir(distDir, {
    recursive: true,
    withFileTypes: true,
  });
  const offenders = [];
  for (const entry of entries) {
    if (!entry.isFile() || !TEXT_FILE.test(entry.name)) continue;
    const filePath = join(entry.parentPath, entry.name);
    if (FORBIDDEN_PATTERN.test(await readFile(filePath, "utf8"))) {
      offenders.push(filePath.slice(distDir.length + 1));
    }
  }
  return offenders.sort();
}

async function main() {
  const distDir = process.argv[2] ?? "dist/client";
  const offenders = await findDiffHighlightFiles(distDir);
  if (offenders.length > 0) {
    console.error(
      `verify:no-diff-highlights: ${offenders.length} file(s) in ${distDir} contain diff highlight output, which must never ship to live:\n${offenders.map((file) => `  ${file}`).join("\n")}`,
    );
    process.exit(1);
  }
  console.log(`verify:no-diff-highlights: ${distDir} is clean.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
