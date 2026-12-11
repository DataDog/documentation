import { describe, it, expect } from "vitest";
import Markdoc from "@markdoc/markdoc";
import type { Config } from "@markdoc/markdoc";
import schema from "../../../../markdoc.schema.mjs";

// See the note in CardGrid/tests/schema.unit.test.ts on this cast.
const config = { tags: schema.tags, nodes: schema.nodes } as unknown as Config;

function errorIds(source: string): string[] {
  return Markdoc.validate(Markdoc.parse(source), config).map(
    (entry) => entry.error.id,
  );
}

describe("api-scopes validation", () => {
  for (const level of [2, 3, 4, 5]) {
    it(`accepts headingLevel=${level}`, () => {
      expect(errorIds(`{% api-scopes headingLevel=${level} /%}`)).toEqual([]);
    });
  }

  // Heading links only h2–h5, so an h6 group heading couldn't be clickable.
  it("rejects headingLevel=6", () => {
    expect(errorIds(`{% api-scopes headingLevel=6 /%}`)).not.toEqual([]);
  });
});
