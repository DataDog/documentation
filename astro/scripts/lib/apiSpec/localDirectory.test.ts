import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { stageLocalDirectory } from "./localDirectory.ts";

describe("stageLocalDirectory", () => {
  let workDir: string;
  let fromDir: string;
  let committedDir: string;
  let destDir: string;

  beforeEach(async () => {
    workDir = await mkdtemp(path.join(tmpdir(), "api-spec-local-dir-test-"));
    fromDir = path.join(workDir, "from");
    committedDir = path.join(workDir, "hugo-data-api");
    destDir = path.join(workDir, "dest");
    for (const version of ["v1", "v2"]) {
      await mkdir(path.join(fromDir, version), { recursive: true });
      await writeFile(
        path.join(fromDir, version, "full_spec.yaml"),
        `spec ${version}`,
      );
      await mkdir(path.join(committedDir, version), { recursive: true });
      await writeFile(
        path.join(committedDir, version, "CodeExamples.json"),
        `{"committed":"${version}"}`,
      );
      await writeFile(
        path.join(committedDir, version, "translate_tags.ja.json"),
        "{}",
      );
      await writeFile(
        path.join(committedDir, version, "full_spec.yaml"),
        "stale",
      );
    }
    await writeFile(
      path.join(fromDir, "v1", "CodeExamples.json"),
      '{"from":1}',
    );
    await writeFile(path.join(fromDir, "stray.sh"), "echo nope");
  });

  afterEach(async () => {
    await rm(workDir, { recursive: true, force: true });
  });

  async function listStaged(): Promise<string[]> {
    const entries = await readdir(destDir, { recursive: true });
    return entries.map((entry) => entry.split(path.sep).join("/")).sort();
  }

  it("stages the directory's specs, fills CodeExamples.json and translations from the committed tree, and nothing else", async () => {
    const fileCount = await stageLocalDirectory(fromDir, destDir, committedDir);

    expect(fileCount).toBe(6);
    expect(await listStaged()).toEqual([
      "v1",
      "v1/CodeExamples.json",
      "v1/full_spec.yaml",
      "v1/translate_tags.ja.json",
      "v2",
      "v2/CodeExamples.json",
      "v2/full_spec.yaml",
      "v2/translate_tags.ja.json",
    ]);
    // The spec always comes from --from, never the committed tree.
    expect(
      await readFile(path.join(destDir, "v2/full_spec.yaml"), "utf8"),
    ).toBe("spec v2");
    // A CodeExamples.json in --from wins over the committed one.
    expect(
      await readFile(path.join(destDir, "v1/CodeExamples.json"), "utf8"),
    ).toBe('{"from":1}');
    expect(
      await readFile(path.join(destDir, "v2/CodeExamples.json"), "utf8"),
    ).toBe('{"committed":"v2"}');
  });

  it("fails, naming the file, when the directory lacks a spec", async () => {
    await rm(path.join(fromDir, "v2", "full_spec.yaml"));
    await expect(
      stageLocalDirectory(fromDir, destDir, committedDir),
    ).rejects.toThrow(/v2\/full_spec\.yaml/);
  });
});
