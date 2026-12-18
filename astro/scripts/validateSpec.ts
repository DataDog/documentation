#!/usr/bin/env node
/**
 * Checks that an API spec bundle renders on the Astro API docs, without
 * publishing anything. The datadog-api-spec repository runs this on every
 * spec pull request, as a required check, against the bundle that change
 * would publish.
 *
 * The steps, failing fast:
 *
 *   stage the bundle (--from, never the network) -> build the Ask AI package
 *   -> stage the SDK examples -> run the full-spec integration tests -> build
 *   every API page -> verify the build output
 *
 * The build runs `astro build` directly rather than `yarn build:en`, whose
 * `yarn deps` would refetch the published spec over the one under test.
 * Translations are skipped: a spec that breaks a page breaks it in English.
 *
 * Usage: node scripts/validateSpec.ts --from <dir> [--tests-only]
 *
 *   --from <dir>   A directory laid out like the published documentation/
 *                  bundle (v1/full_spec.yaml, v2/full_spec.yaml, …).
 *   --tests-only   Stop after the integration tests; skip the page build.
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ASTRO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

export interface ValidateOptions {
  fromDir: string;
  testsOnly: boolean;
}

export interface ValidationStep {
  name: string;
  command: string;
  args: string[];
  env?: Record<string, string>;
}

export function validationSteps(options: ValidateOptions): ValidationStep[] {
  const node = process.execPath;
  const steps: ValidationStep[] = [
    {
      name: "stage spec",
      command: node,
      args: ["scripts/fetchApiSpec.ts", "--from", options.fromDir],
    },
    { name: "build ask-ai", command: "yarn", args: ["build:ask-ai"] },
    {
      name: "stage SDK examples",
      command: node,
      args: ["scripts/fetchApiCodeExamples.ts"],
    },
    {
      name: "full-spec tests",
      command: "npx",
      args: ["vitest", "run", "--project", "live"],
    },
  ];
  if (options.testsOnly) {
    return steps;
  }
  return [
    ...steps,
    {
      name: "build API pages",
      command: "npx",
      args: ["astro", "build"],
      env: {
        SKIP_TRANSLATIONS: "true",
        DOCS_SITE_URL: "http://localhost:4322",
      },
    },
    {
      name: "verify build output",
      command: node,
      args: ["scripts/verifyDist.mjs"],
    },
  ];
}

export function parseValidateArguments(
  argv: readonly string[],
): ValidateOptions {
  let fromDir: string | null = null;
  let testsOnly = false;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--tests-only") {
      testsOnly = true;
    } else if (argument.startsWith("--from=")) {
      fromDir = argument.slice("--from=".length);
    } else if (argument === "--from") {
      const value = argv[index + 1];
      if (value === undefined || value.startsWith("--")) {
        throw new Error(
          "--from needs a directory laid out like the documentation/ bundle.",
        );
      }
      fromDir = value;
      index += 1;
    } else {
      throw new Error(
        `Unrecognized argument \`${argument}\`. Valid flags are --from <dir> and --tests-only.`,
      );
    }
  }

  if (fromDir === null) {
    throw new Error(
      "--from <dir> is required: validation checks a given bundle, never the published spec.",
    );
  }
  return { fromDir: path.resolve(fromDir), testsOnly };
}

function run(options: ValidateOptions): number {
  const results: string[] = [];
  for (const step of validationSteps(options)) {
    console.log(`\n=== validate:spec: ${step.name}`);
    const started = Date.now();
    const result = spawnSync(step.command, step.args, {
      cwd: ASTRO_ROOT,
      stdio: "inherit",
      env: { ...process.env, ...step.env },
    });
    const seconds = ((Date.now() - started) / 1000).toFixed(0);
    if (result.status !== 0) {
      results.push(`FAIL  ${step.name} (${seconds}s)`);
      console.error(
        `\nvalidate:spec failed at "${step.name}".\n${results.join("\n")}`,
      );
      return 1;
    }
    results.push(`ok    ${step.name} (${seconds}s)`);
  }
  console.log(`\nvalidate:spec passed.\n${results.join("\n")}`);
  return 0;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  process.exit(run(parseValidateArguments(process.argv.slice(2))));
}
