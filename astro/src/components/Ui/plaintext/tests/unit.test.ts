import { describe, it, expect } from "vitest";
import { uiNode } from "../Ui";
import { buildMarkdocStr, inline, plaintext } from "@lib/plaintext/helpers";

describe("uiNode", () => {
  it("emits its contents in bold", () => {
    const md = buildMarkdocStr([inline([uiNode([plaintext("Save")])])]);

    expect(md.trim()).toBe("**Save**");
  });
});
