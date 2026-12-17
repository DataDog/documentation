import { describe, it, expect } from "vitest";
import { underlineNodes } from "../Underline";
import { buildMarkdocStr, inline, plaintext } from "@lib/plaintext/helpers";

describe("underlineNodes", () => {
  it("emits its contents unwrapped", () => {
    const md = buildMarkdocStr([
      inline(underlineNodes([plaintext("exactly")])),
    ]);

    expect(md.trim()).toBe("exactly");
  });
});
