import { describe, it, expect } from "vitest";
import { nbspNode } from "../Nbsp";
import { buildMarkdocStr, inline, plaintext } from "@lib/plaintext/helpers";

describe("nbspNode", () => {
  it("emits a non-breaking space", () => {
    const md = buildMarkdocStr([
      inline([plaintext("Datadog"), nbspNode(), plaintext("Agent")]),
    ]);

    expect(md.trim()).toBe("Datadog&nbsp;Agent");
  });
});
