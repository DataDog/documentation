import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { findDiffHighlightFiles } from "./verifyNoDiffHighlights.mjs";

describe("findDiffHighlightFiles", () => {
  let distDir: string;

  beforeEach(async () => {
    distDir = await mkdtemp(join(tmpdir(), "verify-no-diff-"));
    await mkdir(join(distDir, "api/latest"), { recursive: true });
    await mkdir(join(distDir, "_astro"), { recursive: true });
    await writeFile(join(distDir, "api/latest/index.html"), "<p>Clean</p>");
  });

  afterEach(async () => {
    await rm(distDir, { recursive: true, force: true });
  });

  it("passes clean output", async () => {
    expect(await findDiffHighlightFiles(distDir)).toEqual([]);
  });

  it("flags diff attributes in HTML and the component in bundles", async () => {
    await writeFile(
      join(distDir, "api/latest/scopes.html"),
      '<p data-diff="added">Changed</p>',
    );
    await writeFile(
      join(distDir, "_astro/page.js"),
      'localStorage.getItem("docs-diff-highlights")',
    );

    expect(await findDiffHighlightFiles(distDir)).toEqual([
      "_astro/page.js",
      "api/latest/scopes.html",
    ]);
  });
});
