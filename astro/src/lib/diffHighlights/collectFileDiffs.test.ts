import { describe, it, expect, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { collectFileDiffs, diffHighlightsEnabled } from "./collectFileDiffs";

describe("diffHighlightsEnabled", () => {
  it("is on for preview builds", () => {
    expect(diffHighlightsEnabled({ CI_ENVIRONMENT_NAME: "preview" })).toBe(
      true,
    );
  });

  it("is off locally unless opted in", () => {
    expect(diffHighlightsEnabled({})).toBe(false);
    expect(diffHighlightsEnabled({ DOCS_DIFF_HIGHLIGHTS: "1" })).toBe(true);
  });

  it("is never on for live builds, even when opted in", () => {
    expect(
      diffHighlightsEnabled({
        CI_ENVIRONMENT_NAME: "live",
        DOCS_DIFF_HIGHLIGHTS: "1",
      }),
    ).toBe(false);
  });
});

describe("collectFileDiffs", () => {
  it("warns and returns no changes when the base ref is missing", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const astroRoot = fileURLToPath(new URL("../../..", import.meta.url));

    expect(collectFileDiffs(astroRoot, "refs/heads/no-such-base-ref")).toEqual(
      {},
    );
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("no-such-base-ref not found"),
    );
    warn.mockRestore();
  });
});
