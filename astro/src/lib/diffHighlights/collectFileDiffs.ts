import { execFileSync } from "node:child_process";
import { resolveSiteEnv } from "../site/siteEnv";
import { parseUnifiedDiff, type FileDiffsByPath } from "./parseUnifiedDiff";

const DEFAULT_BASE_REF = "origin/master";
// English content only: partials lose their file path when inlined, and
// translations come from external tooling.
const CONTENT_PATHSPEC = "src/content/en";

/**
 * Whether this build marks changed content. On for preview builds, or locally
 * with `DOCS_DIFF_HIGHLIGHTS=1`. Never on for live builds.
 */
export function diffHighlightsEnabled(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  const siteEnv = resolveSiteEnv(env.CI_ENVIRONMENT_NAME);
  if (siteEnv === "live") return false;
  return siteEnv === "preview" || env.DOCS_DIFF_HIGHLIGHTS === "1";
}

/**
 * What this branch changed in `.mdoc` content since it left the base branch,
 * keyed by path relative to `astroRoot` (the same shape as an entry's
 * `filePath`).
 *
 * Never fails the build: a missing base ref (for example a shallow CI clone)
 * or any git error logs a warning and returns no changes.
 */
export function collectFileDiffs(
  astroRoot: string,
  baseRef: string = process.env.DIFF_HIGHLIGHTS_BASE || DEFAULT_BASE_REF,
): FileDiffsByPath {
  const git = (args: string[]) =>
    execFileSync("git", args, {
      cwd: astroRoot,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 64 * 1024 * 1024,
    });

  try {
    git(["rev-parse", "--verify", "--quiet", `${baseRef}^{commit}`]);
  } catch {
    console.warn(
      `[diff-highlights] Base ref ${baseRef} not found, so no changes are marked. Fetch it (and enough history for a merge base) before building.`,
    );
    return {};
  }

  try {
    // Three dots: diff against the merge base, so commits that landed on the
    // base branch after this branch was cut are not marked.
    const diffText = git([
      "diff",
      "--unified=0",
      "--no-color",
      "--no-ext-diff",
      "--relative",
      `${baseRef}...HEAD`,
      "--",
      CONTENT_PATHSPEC,
    ]);
    return Object.fromEntries(
      Object.entries(parseUnifiedDiff(diffText)).filter(([path]) =>
        path.endsWith(".mdoc"),
      ),
    );
  } catch (error) {
    console.warn(
      `[diff-highlights] git diff against ${baseRef} failed, so no changes are marked: ${(error as Error).message}`,
    );
    return {};
  }
}
