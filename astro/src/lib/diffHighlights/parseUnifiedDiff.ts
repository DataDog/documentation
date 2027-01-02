/**
 * What a branch changed in one file, in the new file's line numbers.
 *
 * Lines are 0-based to match Markdoc `node.lines` (markdown-it token maps);
 * `git diff` lines are 1-based.
 */
export interface FileDiff {
  /** Added or changed lines, as `[start, endExclusive]` ranges. */
  added: [number, number][];
  /** For each pure deletion, the index of the first line after it. */
  removedAt: number[];
}

/** Keyed by the path `git diff` prints after `+++ b/`. */
export type FileDiffsByPath = Record<string, FileDiff>;

const NEW_FILE_HEADER = /^\+\+\+ (?:b\/)?(.+)$/;
// `@@ -oldStart[,oldCount] +newStart[,newCount] @@`; an omitted count is 1.
const HUNK_HEADER = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/;

/** Parse `git diff --unified=0` output into added ranges and deletion points. */
export function parseUnifiedDiff(diffText: string): FileDiffsByPath {
  const fileDiffsByPath: FileDiffsByPath = {};
  let current: FileDiff | undefined;

  for (const line of diffText.split("\n")) {
    if (line.startsWith("diff --git ")) {
      current = undefined;
      continue;
    }

    const fileHeader = NEW_FILE_HEADER.exec(line);
    if (fileHeader) {
      const path = fileHeader[1];
      // A deleted file has no new lines to mark.
      current =
        path === "/dev/null"
          ? undefined
          : (fileDiffsByPath[path] = { added: [], removedAt: [] });
      continue;
    }

    const hunkHeader = current && HUNK_HEADER.exec(line);
    if (!current || !hunkHeader) continue;

    const newStart = Number(hunkHeader[1]);
    const newCount = hunkHeader[2] === undefined ? 1 : Number(hunkHeader[2]);
    if (newCount === 0) {
      // A pure deletion after 1-based line `newStart`: the next line is
      // 1-based `newStart + 1`, which is 0-based `newStart`.
      current.removedAt.push(newStart);
    } else {
      current.added.push([newStart - 1, newStart - 1 + newCount]);
    }
  }

  return fileDiffsByPath;
}
