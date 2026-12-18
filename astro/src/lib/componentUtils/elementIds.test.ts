import { describe, it, expect } from "vitest";
import Markdoc from "@markdoc/markdoc";
import type { Config, RenderableTreeNode } from "@markdoc/markdoc";
import config from "../../../markdoc.config.mjs";
import { contentElementId, markdocIdScope, nextElementId } from "./elementIds";

// See `CardGrid/tests/transform.unit.test.ts` for why this cast is needed.
const markdocConfig = config as unknown as Config;

describe("nextElementId", () => {
  it("numbers each block from 1 in call order", () => {
    const scope = {};
    expect(nextElementId(scope, "tabs")).toBe("tabs-1");
    expect(nextElementId(scope, "stepper")).toBe("stepper-1");
    expect(nextElementId(scope, "tabs")).toBe("tabs-2");
  });

  it("restarts for each scope", () => {
    const first = {};
    const second = {};
    nextElementId(first, "tabs");
    expect(nextElementId(second, "tabs")).toBe("tabs-1");
  });
});

describe("markdocIdScope", () => {
  it("uses the config's ctx, which Markdoc's config copies share", () => {
    const ctx = {};
    const pageConfig = { ctx, variables: {} };
    const partialConfig = { ...pageConfig, variables: { file: "x" } };
    expect(markdocIdScope(pageConfig)).toBe(ctx);
    expect(markdocIdScope(partialConfig)).toBe(ctx);
  });

  it("falls back to the config itself without a ctx", () => {
    const bare = {};
    expect(markdocIdScope(bare)).toBe(bare);
  });
});

describe("contentElementId", () => {
  it("gives the same content the same id in every scope", () => {
    const id = contentElementId({}, "code-block", "echo hi");
    expect(id).toMatch(/^code-block-[0-9a-f]{8}$/);
    expect(contentElementId({}, "code-block", "echo hi")).toBe(id);
  });

  it("gives different content different ids", () => {
    const scope = {};
    expect(contentElementId(scope, "code-block", "echo hi")).not.toBe(
      contentElementId(scope, "code-block", "echo bye"),
    );
  });

  it("suffixes repeats of the same content in one scope", () => {
    const scope = {};
    const id = contentElementId(scope, "code-block", "echo hi");
    expect(contentElementId(scope, "code-block", "echo hi")).toBe(`${id}-2`);
    expect(contentElementId(scope, "code-block", "echo hi")).toBe(`${id}-3`);
  });
});

describe("Markdoc tag ids", () => {
  const source = `
{% stepper %}
{% step title="One" %}
First.
{% /step %}
{% /stepper %}

{% tabs %}
{% tab label="A" %}
Tab A.
{% /tab %}
{% /tabs %}

{% collapse-content title="Details" %}
Hidden.
{% /collapse-content %}

{% collapse-content title="Named" id="named-section" %}
Hidden.
{% /collapse-content %}

{% stepper %}
{% step title="Two" %}
Second.
{% /step %}
{% /stepper %}
`;

  // Astro gives every page render a fresh config with its own ctx.
  const renderIds = (): string[] => {
    const document = Markdoc.transform(Markdoc.parse(source), {
      ...markdocConfig,
      ctx: {},
    } as Config);
    const ids: string[] = [];
    const walk = (node: RenderableTreeNode): void => {
      if (!Markdoc.Tag.isTag(node)) return;
      if (typeof node.attributes.id === "string") ids.push(node.attributes.id);
      node.children.forEach(walk);
    };
    walk(document);
    return ids;
  };

  it("numbers each tag in document order, keeping author ids", () => {
    const ids = renderIds();
    expect(ids).toContain("stepper-1");
    expect(ids).toContain("stepper-2");
    expect(ids).toContain("tabs-1");
    expect(ids).toContain("collapse-content-1");
    expect(ids).toContain("named-section");
    expect(ids).not.toContain("collapse-content-2");
    expect(ids.indexOf("stepper-1")).toBeLessThan(ids.indexOf("stepper-2"));
  });

  it("gives the same ids on every render", () => {
    expect(renderIds()).toEqual(renderIds());
  });
});
