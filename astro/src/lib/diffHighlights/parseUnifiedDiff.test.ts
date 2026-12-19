import { describe, it, expect } from "vitest";
import { parseUnifiedDiff } from "./parseUnifiedDiff";

const DIFF = `diff --git a/src/content/en/api/latest/scopes.mdoc b/src/content/en/api/latest/scopes.mdoc
index 1111111..2222222 100644
--- a/src/content/en/api/latest/scopes.mdoc
+++ b/src/content/en/api/latest/scopes.mdoc
@@ -10,0 +11,2 @@ title: Scopes
+New line one
+New line two
@@ -20,3 +22 @@ Some context
-old
-old
-old
+replacement
@@ -40,2 +38,0 @@ More context
-gone
-gone
diff --git a/src/content/en/api/latest/index.mdoc b/src/content/en/api/latest/index.mdoc
index 3333333..4444444 100644
--- a/src/content/en/api/latest/index.mdoc
+++ b/src/content/en/api/latest/index.mdoc
@@ -1 +0,0 @@
-first line removed
`;

describe("parseUnifiedDiff", () => {
  it("converts added hunks to 0-based, end-exclusive line ranges", () => {
    const result = parseUnifiedDiff(DIFF);

    // `+11,2` → 1-based lines 11-12 → 0-based [10, 12).
    // `+22` (count omitted means 1) → 0-based [21, 22).
    expect(result["src/content/en/api/latest/scopes.mdoc"].added).toEqual([
      [10, 12],
      [21, 22],
    ]);
  });

  it("records a pure deletion as the 0-based index of the next surviving line", () => {
    const result = parseUnifiedDiff(DIFF);

    // `+38,0`: removed after new line 38, so the next line is 1-based 39 = index 38.
    expect(result["src/content/en/api/latest/scopes.mdoc"].removedAt).toEqual([
      38,
    ]);
    // `+0,0`: removed at the top of the file.
    expect(result["src/content/en/api/latest/index.mdoc"]).toEqual({
      added: [],
      removedAt: [0],
    });
  });

  it("skips deleted files", () => {
    const result = parseUnifiedDiff(`diff --git a/gone.mdoc b/gone.mdoc
deleted file mode 100644
--- a/gone.mdoc
+++ /dev/null
@@ -1,2 +0,0 @@
-a
-b
`);

    expect(result).toEqual({});
  });

  it("returns an empty map for empty output", () => {
    expect(parseUnifiedDiff("")).toEqual({});
  });
});
