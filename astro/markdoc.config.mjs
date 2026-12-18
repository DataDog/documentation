import {
  defineMarkdocConfig,
  component,
  nodes,
  Markdoc,
} from "@astrojs/markdoc/config";
import schema from "./markdoc.schema.mjs";
import {
  markdocIdScope,
  nextElementId,
} from "./src/lib/componentUtils/elementIds.ts";
import { syncKeyFromLabel } from "./src/components/Tabs/tabSync.ts";
import { resolveFenceContent } from "./src/lib/markdoc/resolveFenceContent.ts";
import { SDK_VERSIONS } from "./src/lib/site/sdkVersions.ts";

/**
 * Yield a tag's children, replacing any paragraph with the nodes inside it.
 *
 * Markdoc only makes a tag a direct child when it sits alone on its line.
 * Two self-closing tags on one line are inline siblings, so Markdoc wraps
 * them in a paragraph. A transform reading `node.children` directly would
 * not see them and would silently render nothing, so container tags that
 * only accept tag children walk through paragraphs instead.
 *
 * This works on AST nodes, before `transformChildren`, so callers can still
 * read raw attributes off each child (`card-grid` needs that for its
 * `image_width` inheritance).
 */
function* unwrapChildParagraphs(node) {
  for (const child of node.children) {
    if (child.type === "paragraph") {
      yield* unwrapChildParagraphs(child);
    } else if (child.type === "inline") {
      // Paragraphs hold their content in an `inline` wrapper node.
      yield* unwrapChildParagraphs(child);
    } else {
      yield child;
    }
  }
}

export default defineMarkdocConfig({
  variables: {
    // `{% $sdkVersions.datadog-api-client-java %}` → "2.62.0".
    sdkVersions: SDK_VERSIONS,
  },
  // Custom Markdoc functions for cdocs conditionals. Markdoc's built-in
  // functions (equals, and, or, not) and the built-in `if`/`else`/`partial`
  // tags are already available, so only the cdocs-specific extras are declared
  // here. Unlike Hugo's cdocs-markdoc fork (which retained hidden content for
  // client-side toggling on a static site), vanilla Markdoc DROPS content whose
  // condition is false at transform time — exactly the SSR behavior we want.
  functions: {
    // includes($trait, ["a", "b"]) -> true when the trait value is in the list.
    includes: {
      transform(parameters) {
        const value = parameters[0];
        const list = parameters[1];
        return Array.isArray(list) ? list.includes(value) : false;
      },
    },
  },
  nodes: {
    // Spread the integration's heading node, not Markdoc's: config nodes merge
    // shallowly, so leaving out its transform would drop the generated ids.
    heading: {
      ...nodes.heading,
      render: component("./src/components/Heading/Heading.astro"),
    },
    fence: {
      render: component("./src/components/CodeBlock/CodeBlock.astro"),
      attributes: {
        ...nodes.fence.attributes,
        ...schema.nodes.fence.attributes,
      },
      // `CodeBlock` highlights the `content` attribute, which Markdoc fills
      // with the raw source; see `resolveFenceContent` for how variables are
      // resolved and when the raw source is kept.
      transform(node, config) {
        const attributes = node.transformAttributes(config);
        const children = node.transformChildren(config);
        return new Markdoc.Tag(
          config.nodes.fence.render,
          { ...attributes, content: resolveFenceContent(node, children) },
          children,
        );
      },
    },
  },
  tags: {
    alert: {
      render: component("./src/components/Alert/Alert.astro"),
      ...schema.tags.alert,
    },
    callout: {
      render: component("./src/components/Callout/Callout.astro"),
      ...schema.tags.callout,
    },
    placeholder: {
      render: component("./src/components/Placeholder/Placeholder.astro"),
      ...schema.tags.placeholder,
    },
    tabs: {
      render: component("./src/components/Tabs/Tabs.astro"),
      ...schema.tags.tabs,
      // Build labels + panel wrappers here instead of letting Tabs
      // do it by eager-rendering its slot. Calling Astro.slots.render()
      // and then extracting innerHTML with cheerio silently drops the
      // hydration-script prefix Astro emits on first island — leaving
      // <astro-island> custom elements unregistered in the prod build.
      //
      // The @astrojs/markdoc integration only resolves component imports
      // for tags that appear in the .mdoc AST. A wrapper component used
      // only by this transform wouldn't qualify, so emit panels as plain
      // divs and match them via :global(.tabs__panel) in Tabs.module.css.
      transform(node, config) {
        const tabsRender = config.tags.tabs.render;
        const groupId = nextElementId(markdocIdScope(config), "tabs");
        const labels = [];
        const panelIds = [];
        const panels = [];

        for (const child of node.children) {
          if (child.type !== "tag" || child.tag !== "tab") continue;
          const label = child.attributes.label ?? "";
          const panelId = `${groupId}-panel-${panels.length}`;
          const isActive = panels.length === 0;
          labels.push(label);
          panelIds.push(panelId);
          panels.push(
            new Markdoc.Tag(
              "div",
              {
                id: panelId,
                role: "tabpanel",
                class: isActive
                  ? "tabs__panel tabs__panel--active"
                  : "tabs__panel",
                hidden: !isActive,
              },
              child.transformChildren(config),
            ),
          );
        }

        return new Markdoc.Tag(
          tabsRender,
          {
            ...node.transformAttributes(config),
            id: groupId,
            labels,
            panelIds,
            // Sync by label with Hugo's `?tab=` rule;
            sync: { group: "tab", keys: labels.map(syncKeyFromLabel) },
          },
          panels,
        );
      },
    },
    tab: {
      // Consumed by the `tabs` transform; this schema only declares the
      // attribute shape for validation.
      ...schema.tags.tab,
    },
    stepper: {
      render: component("./src/components/Stepper/Stepper.astro"),
      ...schema.tags.stepper,
      // Like `tabs`, the transform assembles the children server-side rather
      // than letting Stepper.astro eager-render its slot. Each `step` /
      // `stepper-finished` child is a registered component tag, so it renders
      // with proper CSS-module classes; here we just inject the shared
      // attributes (stepper id, index, position, level) each child needs.
      transform(node, config) {
        const stepperRender = config.tags.stepper.render;
        const stepRender = config.tags.step.render;
        const finishedRender = config.tags["stepper-finished"].render;

        const stepperId = nextElementId(markdocIdScope(config), "stepper");
        const attributes = node.transformAttributes(config);
        const open = attributes.open ?? false;
        const level = attributes.level ?? "h3";

        const stepNodes = node.children.filter(
          (child) => child.type === "tag" && child.tag === "step",
        );
        const stepCount = stepNodes.length;

        const children = [];
        let stepIndex = 0;
        for (const child of node.children) {
          if (child.type !== "tag") continue;
          if (child.tag === "step") {
            const isLastStep = stepIndex === stepCount - 1;
            children.push(
              new Markdoc.Tag(
                stepRender,
                {
                  title: child.attributes.title ?? "",
                  stepperId,
                  stepIndex,
                  isLastStep,
                  open,
                  level,
                },
                child.transformChildren(config),
              ),
            );
            stepIndex++;
          } else if (child.tag === "stepper-finished") {
            children.push(
              new Markdoc.Tag(
                finishedRender,
                { stepperId },
                child.transformChildren(config),
              ),
            );
          }
        }

        return new Markdoc.Tag(
          stepperRender,
          { id: stepperId, open },
          children,
        );
      },
    },
    step: {
      // Rendered via the `stepper` transform; schema declares attributes only.
      render: component("./src/components/Stepper/Step.astro"),
      ...schema.tags.step,
    },
    "stepper-finished": {
      render: component("./src/components/Stepper/StepperFinished.astro"),
      ...schema.tags["stepper-finished"],
    },
    "card-grid": {
      render: component("./src/components/CardGrid/CardGrid.astro"),
      ...schema.tags["card-grid"],
      // Merges the grid's `image_width` down into each card, assigns per-card
      // ids, and collects which cards need a tooltip so the grid can decide
      // whether to hydrate.
      //
      // Same two constraints as the `tabs` transform above: do not eager-render
      // the slot (it drops Astro's hydration-script prefix), and re-emit each
      // card through its registered `render` so it keeps its CSS-module classes.
      transform(node, config) {
        const gridRender = config.tags["card-grid"].render;
        const cardRender = config.tags["image-card"].render;

        const attributes = node.transformAttributes(config);
        const gridId = nextElementId(markdocIdScope(config), "card-grid");
        const parentImageWidth = attributes.image_width;

        const cards = [];
        const tooltipCardIds = [];
        const tooltipLabelsByCardId = {};

        for (const child of unwrapChildParagraphs(node)) {
          if (child.type !== "tag" || child.tag !== "image-card") continue;

          const cardId = `${gridId}-card-${cards.length}`;
          const cardAttributes = child.transformAttributes(config);
          const tooltip = cardAttributes.tooltip;

          if (tooltip) {
            tooltipCardIds.push(cardId);
            tooltipLabelsByCardId[cardId] = tooltip;
          }

          cards.push(
            new Markdoc.Tag(cardRender, {
              ...cardAttributes,
              id: cardId,
              // Child wins, then the parent fills in. When neither is set this
              // stays undefined and ImageCard.astro applies the 150 default.
              // This works only because neither schema declares a default.
              image_width: child.attributes.image_width ?? parentImageWidth,
            }),
          );
        }

        return new Markdoc.Tag(
          gridRender,
          { ...attributes, id: gridId, tooltipCardIds, tooltipLabelsByCardId },
          cards,
        );
      },
    },
    "image-card": {
      // Rendered via the `card-grid` transform; the schema declares attributes
      // only. It still needs a `render` entry because `@astrojs/markdoc` only
      // resolves component imports for tags that appear in the .mdoc AST.
      render: component("./src/components/CardGrid/ImageCard.astro"),
      ...schema.tags["image-card"],
    },
    "region-selector": {
      render: component(
        "./src/components/RegionSelector/RegionSelectorIsland.astro",
      ),
      selfClosing: true,
    },
    "region-keys": {
      render: component(
        "./src/components/RegionSelector/RegionKeysTable.astro",
      ),
      selfClosing: true,
    },
    "api-scopes": {
      render: component("./src/components/ApiScopesTable/ApiScopesTable.astro"),
      ...schema.tags["api-scopes"],
    },
    "whats-next": {
      render: component("./src/components/WhatsNext/WhatsNext.astro"),
      ...schema.tags["whats-next"],
      // Markdoc groups consecutive next-link lines into a paragraph node,
      // which would render <ul><p><li>...</li></p></ul> — invalid HTML that
      // breaks :first-child / :last-child styling on whatsnext__item.
      // Unwrap any paragraph children so next-links become direct <ul> kids.
      transform(node, config) {
        const whatsNextRender = config.tags["whats-next"].render;
        const children = node
          .transformChildren(config)
          .flatMap((child) =>
            child instanceof Markdoc.Tag && child.name === "p"
              ? child.children
              : [child],
          );
        return new Markdoc.Tag(
          whatsNextRender,
          node.transformAttributes(config),
          children,
        );
      },
    },
    "next-link": {
      render: component("./src/components/WhatsNext/NextLink.astro"),
      ...schema.tags["next-link"],
    },
    "collapse-content": {
      render: component(
        "./src/components/CollapseContent/CollapseContent.astro",
      ),
      ...schema.tags["collapse-content"],
      // Number generated ids in document order, so they stay the same from
      // build to build. An author-provided `id` wins.
      transform(node, config) {
        const attributes = node.transformAttributes(config);
        return new Markdoc.Tag(
          config.tags["collapse-content"].render,
          {
            ...attributes,
            id:
              attributes.id ??
              nextElementId(markdocIdScope(config), "collapse-content"),
          },
          node.transformChildren(config),
        );
      },
    },
    ui: {
      render: component("./src/components/Ui/Ui.astro"),
      ...schema.tags.ui,
    },
    kbd: {
      render: component("./src/components/Kbd/Kbd.astro"),
      ...schema.tags.kbd,
    },
    sup: {
      render: component("./src/components/Sup/Sup.astro"),
      ...schema.tags.sup,
    },
    u: {
      render: component("./src/components/Underline/Underline.astro"),
      ...schema.tags.u,
    },
    nbsp: {
      render: component("./src/components/Nbsp/Nbsp.astro"),
      ...schema.tags.nbsp,
    },
    x: {
      render: component("./src/components/Checkmark/Checkmark.astro"),
      ...schema.tags.x,
    },
    "agent-only": {
      render: component("./src/components/AgentOnly/AgentOnly.astro"),
      ...schema.tags["agent-only"],
    },
    img: {
      render: component("./src/components/Img/Img.astro"),
      ...schema.tags.img,
    },
  },
});
