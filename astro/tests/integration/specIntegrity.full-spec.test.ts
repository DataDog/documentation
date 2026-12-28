/**
 * Structural checks on the full staged spec, for the breakages the renderer
 * would otherwise absorb silently.
 *
 * `resolveRef` returns null for a missing component and the field builders
 * fall back to the unresolved node, so a dangling `$ref` doesn't fail the
 * build: it ships a page with fields missing. Likewise an operation whose tag
 * has no category, or a duplicated operationId, renders without error but
 * drops or shadows a page. These are the checks `yarn validate:spec` relies
 * on to block a spec change that would break the API docs.
 *
 * Picked up by `vitest.integration.config.ts`, which omits the frozen-fixture
 * plugin so `@api-spec` resolves to the live spec staged by `yarn fetch:spec`.
 */

import { describe, expect, it } from "vitest";
import { API_VERSIONS, getOpenApiDocument } from "@lib/api/specParser";
import { resolveRef } from "@lib/api/refResolver";

const HTTP_METHODS = [
  "get",
  "put",
  "post",
  "delete",
  "options",
  "head",
  "patch",
  "trace",
] as const;

/** Every local `$ref` string in the document, with one path where it appears. */
function localRefs(root: unknown): Map<string, string> {
  const found = new Map<string, string>();
  const seen = new Set<unknown>();
  const stack: Array<[unknown, string]> = [[root, "#"]];
  while (stack.length > 0) {
    const [node, where] = stack.pop()!;
    if (!node || typeof node !== "object" || seen.has(node)) continue;
    seen.add(node);
    for (const [key, value] of Object.entries(node)) {
      if (
        key === "$ref" &&
        typeof value === "string" &&
        value.startsWith("#/")
      ) {
        if (!found.has(value)) found.set(value, where);
      } else {
        stack.push([value, `${where}/${key}`]);
      }
    }
  }
  return found;
}

function operations(version: (typeof API_VERSIONS)[number]) {
  const spec = getOpenApiDocument(version);
  const result: Array<{
    where: string;
    operationId?: string;
    tags?: string[];
  }> = [];
  for (const [pathKey, pathItem] of Object.entries(spec.paths ?? {})) {
    for (const method of HTTP_METHODS) {
      const operation = (pathItem as Record<string, any> | undefined)?.[method];
      if (operation) {
        result.push({
          where: `${method.toUpperCase()} ${pathKey}`,
          operationId: operation.operationId,
          tags: operation.tags,
        });
      }
    }
  }
  return result;
}

describe.each(API_VERSIONS)("%s spec integrity", (version) => {
  it("every local $ref resolves", () => {
    const spec = getOpenApiDocument(version);
    const refs = localRefs(spec);
    const dangling = [...refs]
      .filter(([ref]) => resolveRef(spec, ref) == null)
      .map(([ref, where]) => `${ref} (at ${where})`);

    // Guard against a walk that finds nothing and passes vacuously.
    expect(refs.size).toBeGreaterThan(100);
    expect(dangling, `dangling $refs:\n${dangling.join("\n")}`).toEqual([]);
  });

  it("every operation has a unique operationId", () => {
    const seen = new Map<string, string>();
    const problems: string[] = [];
    for (const { where, operationId } of operations(version)) {
      if (!operationId) {
        problems.push(`${where} has no operationId`);
      } else if (seen.has(operationId)) {
        problems.push(
          `${operationId} is used by both ${seen.get(operationId)} and ${where}`,
        );
      } else {
        seen.set(operationId, where);
      }
    }
    expect(seen.size).toBeGreaterThan(50);
    expect(problems, problems.join("\n")).toEqual([]);
  });

  it("every operation is tagged with a declared tag, so it has a category page", () => {
    const declared = new Set(
      (getOpenApiDocument(version).tags ?? []).map((tag) => tag.name),
    );
    const problems = operations(version)
      .filter(({ tags }) => !tags?.length || !declared.has(tags[0]))
      .map(
        ({ where, tags }) =>
          `${where}: tag ${tags?.[0] ? `"${tags[0]}" is not declared` : "missing"}`,
      );
    expect(problems, problems.join("\n")).toEqual([]);
  });
});
