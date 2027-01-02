#!/usr/bin/env node
/**
 * Formats `shared/site_support.yaml` into one standard form, so edits by
 * people and by automation produce small, predictable diffs:
 *
 * - IDs sorted by code point (not locale), so `-` sorts before `_`.
 * - Each entry's keys in the order `regions`, `description`, `url_paths`,
 *   then any other keys alphabetically.
 * - `regions` sorted by the region order in `shared/regions.yaml`, written as
 *   a flow list (`[gov, gov2]`).
 * - `url_paths` sorted by code point.
 * - `description` always double-quoted, never folded.
 *
 * The file must not contain comments, because a parse-and-rewrite formatter
 * cannot keep them in place. It also fails on a region that is not in
 * `shared/regions.yaml`, since such a region has no sort position and is
 * almost always a typo.
 *
 * The pre-commit hook runs this through lint-staged when the file is
 * staged, and the `site_support_format` GitHub workflow runs it with --check.
 *
 * Runs as TypeScript directly under Node 24's type-stripping.
 *
 * Usage: node scripts/formatSiteSupport.ts [--check] [<file>...]
 *
 *   --check  Write nothing. Exit 1 if any file is not formatted.
 *   <file>   Files to format. Defaults to shared/site_support.yaml.
 *
 * Exit codes: 0 formatted, 1 not formatted (--check only), 2 invalid input.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import { fileURLToPath } from "node:url";
import { Document, isNode, parseDocument, visit, type Scalar } from "yaml";

const SHARED_DIR = fileURLToPath(new URL("../../shared/", import.meta.url));
const REPO_ROOT = fileURLToPath(new URL("../../", import.meta.url));
const DEFAULT_FILE_PATH = `${SHARED_DIR}site_support.yaml`;
const REGIONS_FILE_PATH = `${SHARED_DIR}regions.yaml`;
const FIX_COMMAND = "cd astro && yarn format:site-support";

const LEADING_ENTRY_KEYS = ["regions", "description", "url_paths"];

type SiteSupportEntry = Record<string, unknown> & {
  regions: string[];
  description?: string;
  url_paths?: string[];
};

export class InvalidSiteSupportError extends Error {}

/** Returns the formatted text of a site_support.yaml file. */
export function formatSiteSupport(
  source: string,
  regionOrder: string[],
): string {
  const entriesById = parseSiteSupportEntries(source);
  const sortedEntriesById = sortEntries(entriesById, regionOrder);
  return serializeSiteSupport(sortedEntriesById);
}

/** Returns the region keys of a regions.yaml file, in file order. */
export function readRegionOrder(source: string): string[] {
  const parsed = parseDocument(source).toJS() as {
    regions?: { key: string }[];
  };
  if (!Array.isArray(parsed?.regions)) {
    throw new InvalidSiteSupportError("regions.yaml has no `regions` list.");
  }
  return parsed.regions.map((region) => region.key);
}

export function parseCommandLineArguments(argv: string[]): {
  check: boolean;
  filePaths: string[];
} {
  let check = false;
  const filePaths: string[] = [];
  for (const argument of argv) {
    if (argument === "--check") {
      check = true;
    } else if (argument.startsWith("--")) {
      throw new InvalidSiteSupportError(`Unknown option: ${argument}`);
    } else {
      filePaths.push(argument);
    }
  }
  return { check, filePaths };
}

function parseSiteSupportEntries(
  source: string,
): Record<string, SiteSupportEntry> {
  const document = parseDocument(source);
  if (document.errors.length > 0) {
    throw new InvalidSiteSupportError(document.errors[0].message);
  }
  assertNoComments(document);

  const parsed = document.toJS() as { site_support_ids?: unknown };
  const entriesById = parsed?.site_support_ids;
  if (!isPlainObject(entriesById)) {
    throw new InvalidSiteSupportError(
      "The file has no `site_support_ids` map.",
    );
  }
  for (const [id, entry] of Object.entries(entriesById)) {
    assertValidEntry(id, entry);
  }
  return entriesById as Record<string, SiteSupportEntry>;
}

function assertNoComments(document: Document): void {
  let hasComment = Boolean(document.commentBefore || document.comment);
  visit(document, (_key, node) => {
    if (isNode(node) && (node.commentBefore || node.comment)) {
      hasComment = true;
      return visit.BREAK;
    }
  });
  if (hasComment) {
    throw new InvalidSiteSupportError(
      "The file contains a YAML comment. Remove it: the formatter cannot keep comments. Use the `description` field instead.",
    );
  }
}

function assertValidEntry(id: string, entry: unknown): void {
  if (!isPlainObject(entry)) {
    throw new InvalidSiteSupportError(`\`${id}\` is not a map.`);
  }
  if (!isStringList(entry.regions)) {
    throw new InvalidSiteSupportError(
      `\`${id}\` needs a \`regions\` list of strings.`,
    );
  }
  if (entry.url_paths !== undefined && !isStringList(entry.url_paths)) {
    throw new InvalidSiteSupportError(
      `\`${id}\`: \`url_paths\` must be a list of strings.`,
    );
  }
  if (
    entry.description !== undefined &&
    typeof entry.description !== "string"
  ) {
    throw new InvalidSiteSupportError(
      `\`${id}\`: \`description\` must be a string.`,
    );
  }
}

function sortEntries(
  entriesById: Record<string, SiteSupportEntry>,
  regionOrder: string[],
): Record<string, SiteSupportEntry> {
  const sortedEntriesById: Record<string, SiteSupportEntry> = {};
  for (const id of Object.keys(entriesById).sort(compareCodePoints)) {
    sortedEntriesById[id] = sortEntry(id, entriesById[id], regionOrder);
  }
  return sortedEntriesById;
}

function sortEntry(
  id: string,
  entry: SiteSupportEntry,
  regionOrder: string[],
): SiteSupportEntry {
  const sortedFields: Record<string, unknown> = {
    ...entry,
    regions: sortRegions(id, entry.regions, regionOrder),
  };
  if (entry.url_paths) {
    sortedFields.url_paths = [...entry.url_paths].sort(compareCodePoints);
  }

  const otherKeys = Object.keys(entry)
    .filter((key) => !LEADING_ENTRY_KEYS.includes(key))
    .sort(compareCodePoints);
  const orderedKeys = [
    ...LEADING_ENTRY_KEYS.filter((key) => key in entry),
    ...otherKeys,
  ];
  return Object.fromEntries(
    orderedKeys.map((key) => [key, sortedFields[key]]),
  ) as SiteSupportEntry;
}

function sortRegions(
  id: string,
  regions: string[],
  regionOrder: string[],
): string[] {
  const unknownRegions = regions.filter(
    (region) => !regionOrder.includes(region),
  );
  if (unknownRegions.length > 0) {
    throw new InvalidSiteSupportError(
      `\`${id}\` lists regions that are not in shared/regions.yaml: ${unknownRegions.join(", ")}`,
    );
  }
  return [...regions].sort(
    (left, right) => regionOrder.indexOf(left) - regionOrder.indexOf(right),
  );
}

function serializeSiteSupport(
  entriesById: Record<string, SiteSupportEntry>,
): string {
  const document = new Document({ site_support_ids: entriesById });
  for (const [id, entry] of Object.entries(entriesById)) {
    const entryPath = ["site_support_ids", id];
    const regionsNode = document.getIn([...entryPath, "regions"], true) as {
      flow: boolean;
    };
    regionsNode.flow = true;
    if (entry.description !== undefined) {
      const descriptionNode = document.getIn(
        [...entryPath, "description"],
        true,
      ) as Scalar;
      descriptionNode.type = "QUOTE_DOUBLE";
    }
  }
  return document.toString({
    indent: 2,
    lineWidth: 0,
    flowCollectionPadding: false,
  });
}

/**
 * Compares by UTF-16 code unit, like the default `Array.prototype.sort`.
 * `localeCompare` would make the order depend on the machine's locale.
 */
function compareCodePoints(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringList(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

function main(argv: string[]): number {
  const { check, filePaths } = parseCommandLineArguments(argv);
  const regionOrder = readRegionOrder(readFileSync(REGIONS_FILE_PATH, "utf8"));
  let allFormatted = true;

  for (const filePath of filePaths.length > 0
    ? filePaths
    : [DEFAULT_FILE_PATH]) {
    const displayPath = relative(REPO_ROOT, filePath) || filePath;
    const source = readFileSync(filePath, "utf8");
    const formatted = formatSiteSupport(source, regionOrder);
    if (formatted === source) continue;

    if (check) {
      allFormatted = false;
      console.error(`${displayPath} is not formatted. Run: ${FIX_COMMAND}`);
    } else {
      writeFileSync(filePath, formatted);
      console.log(`Formatted ${displayPath}`);
    }
  }
  return allFormatted ? 0 : 1;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    process.exit(main(process.argv.slice(2)));
  } catch (error) {
    if (!(error instanceof InvalidSiteSupportError)) throw error;
    console.error(`site_support.yaml: ${error.message}`);
    process.exit(2);
  }
}
