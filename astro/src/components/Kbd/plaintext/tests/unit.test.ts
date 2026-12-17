import { describe, it, expect } from "vitest";
import { kbdNode } from "../Kbd";
import {
  bold,
  buildMarkdocStr,
  inline,
  plaintext,
} from "@lib/plaintext/helpers";

describe("kbdNode", () => {
  it("emits its text as inline code", () => {
    const md = buildMarkdocStr([inline([kbdNode([plaintext("Ctrl")])])]);

    expect(md.trim()).toBe("`Ctrl`");
  });

  it("flattens formatting inside the tag to its text", () => {
    const md = buildMarkdocStr([
      inline([kbdNode([plaintext("Ctrl+"), bold([plaintext("C")])])]),
    ]);

    expect(md.trim()).toBe("`Ctrl+C`");
  });
});
