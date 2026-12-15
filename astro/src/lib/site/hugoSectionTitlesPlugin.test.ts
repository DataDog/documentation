import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { readSectionTitles } from "./hugoSectionTitlesPlugin";

describe("readSectionTitles", () => {
  let contentDir: string;

  beforeEach(() => {
    contentDir = mkdtempSync(join(tmpdir(), "hugo-section-titles-test-"));
  });

  afterEach(() => {
    rmSync(contentDir, { recursive: true, force: true });
  });

  function write(relative: string, source: string) {
    const full = join(contentDir, relative);
    mkdirSync(join(full, ".."), { recursive: true });
    writeFileSync(full, source);
  }

  it("reads each _index.md title by its folder's path", () => {
    write("_index.md", "---\ntitle: Home\n---\n");
    write(
      "a/_index.md",
      "---\ntitle: A section\naliases:\n  - /old/\n---\nBody",
    );
    write("a/b/_index.md", '---\ntitle: "(LEGACY) B: the guides"\n---\n');
    write("a/page.md", "---\ntitle: Not a section\n---\n");
    write("c/_index.md", "---\ndescription: No title\n---\n");

    expect(readSectionTitles(contentDir)).toEqual({
      "": "Home",
      a: "A section",
      "a/b": "(LEGACY) B: the guides",
    });
  });

  it("returns no titles when the directory is missing", () => {
    expect(readSectionTitles(join(contentDir, "missing"))).toEqual({});
  });
});
