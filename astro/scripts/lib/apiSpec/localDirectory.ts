/**
 * Stages a spec from a local directory, for `yarn fetch:spec --from <dir>`,
 * which `yarn validate:spec` uses to check a spec change before it is
 * published.
 *
 * The directory holds `v1/full_spec.yaml` and `v2/full_spec.yaml`, and
 * optionally each version's `CodeExamples.json`. Anything it lacks that the
 * API loaders read comes from the committed `hugo/data/api` tree: the
 * `CodeExamples.json` files and the `translate_*.json` overlays. The spec
 * itself never does, so the staged spec is always the one under test.
 */

import { access, copyFile, mkdir, readdir } from "node:fs/promises";
import path from "node:path";

const API_VERSIONS = ["v1", "v2"] as const;

/** The overlays `translationsLoader.ts` globs for. */
const TRANSLATION_FILE_RE = /^translate_(tags|actions)(\.[a-z]{2})?\.json$/;

/** Returns the number of files staged into `destDir`. */
export async function stageLocalDirectory(
  fromDir: string,
  destDir: string,
  committedDir: string,
): Promise<number> {
  let fileCount = 0;
  for (const version of API_VERSIONS) {
    await mkdir(path.join(destDir, version), { recursive: true });

    const spec = path.join(fromDir, version, "full_spec.yaml");
    if (!(await exists(spec))) {
      throw new Error(
        `${spec} does not exist; --from needs v1/ and v2/full_spec.yaml.`,
      );
    }
    await copyFile(spec, path.join(destDir, version, "full_spec.yaml"));
    fileCount += 1;

    const localExamples = path.join(fromDir, version, "CodeExamples.json");
    await copyFile(
      (await exists(localExamples))
        ? localExamples
        : path.join(committedDir, version, "CodeExamples.json"),
      path.join(destDir, version, "CodeExamples.json"),
    );
    fileCount += 1;

    const committedNames = await readdir(path.join(committedDir, version));
    for (const name of committedNames.filter((n) =>
      TRANSLATION_FILE_RE.test(n),
    )) {
      await copyFile(
        path.join(committedDir, version, name),
        path.join(destDir, version, name),
      );
      fileCount += 1;
    }
  }
  return fileCount;
}

async function exists(file: string): Promise<boolean> {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}
