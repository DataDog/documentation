import { describe, it, expect } from "vitest";
import { checkmarkNode } from "../Checkmark";
import { buildMarkdocStr, inline } from "@lib/plaintext/helpers";

describe("checkmarkNode", () => {
  it("emits a check mark character", () => {
    const md = buildMarkdocStr([inline([checkmarkNode()])]);

    expect(md.trim()).toBe("✓");
  });
});
