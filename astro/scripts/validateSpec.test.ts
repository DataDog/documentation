import { describe, expect, it } from "vitest";
import { parseValidateArguments, validationSteps } from "./validateSpec.ts";

describe("parseValidateArguments", () => {
  it("requires --from, since validation never reads the network spec", () => {
    expect(() => parseValidateArguments([])).toThrow(/--from/);
  });

  it("accepts --from <dir> and --from=<dir>", () => {
    expect(parseValidateArguments(["--from", "/tmp/bundle"])).toEqual({
      fromDir: "/tmp/bundle",
      testsOnly: false,
    });
    expect(parseValidateArguments(["--from=/tmp/bundle"])).toEqual({
      fromDir: "/tmp/bundle",
      testsOnly: false,
    });
  });

  it("accepts --tests-only", () => {
    expect(
      parseValidateArguments(["--tests-only", "--from", "/tmp/bundle"]),
    ).toEqual({ fromDir: "/tmp/bundle", testsOnly: true });
  });

  it("rejects an unknown flag by name", () => {
    expect(() =>
      parseValidateArguments(["--from", "/tmp/b", "--fast"]),
    ).toThrow(/--fast/);
  });
});

describe("validationSteps", () => {
  const names = (testsOnly: boolean) =>
    validationSteps({ fromDir: "/tmp/bundle", testsOnly }).map(
      (step) => step.name,
    );

  it("stages the spec under test before anything reads it, then tests, then builds", () => {
    expect(names(false)).toEqual([
      "stage spec",
      "build ask-ai",
      "stage SDK examples",
      "full-spec tests",
      "build API pages",
      "verify build output",
    ]);
  });

  it("stops after the tests with --tests-only", () => {
    expect(names(true)).toEqual([
      "stage spec",
      "build ask-ai",
      "stage SDK examples",
      "full-spec tests",
    ]);
  });

  it("stages the spec from --from, never the network, and never best-effort", () => {
    const [stage] = validationSteps({
      fromDir: "/tmp/bundle",
      testsOnly: false,
    });
    expect(stage.args).toEqual([
      "scripts/fetchApiSpec.ts",
      "--from",
      "/tmp/bundle",
    ]);
    for (const step of validationSteps({
      fromDir: "/tmp/b",
      testsOnly: false,
    })) {
      expect(step.args).not.toContain("--best-effort");
    }
  });

  it("builds with astro directly, so `yarn deps` can't refetch the spec over the one under test", () => {
    const build = validationSteps({ fromDir: "/tmp/b", testsOnly: false }).find(
      (step) => step.name === "build API pages",
    );
    expect(build?.command).not.toBe("yarn");
    expect(build?.args.join(" ")).toMatch(/astro.* build/);
  });
});
