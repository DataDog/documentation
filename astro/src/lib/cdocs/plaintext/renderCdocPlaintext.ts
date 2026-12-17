/**
 * Renders a product page's `.mdoc` to plaintext Markdoc, resolved for a single
 * set of filter values. Pages without filters pass no variables.
 *
 * Pipeline: parse the body -> evaluate `if`/`else`, inline partials and clean
 * up links, comments and heading IDs (see `filterMarkdocAst`) -> rebuild each
 * tag that has a component plaintext twin (see `transformNodesWithTwins`) ->
 * format the AST back to text. Tags without a twin (`{% tabs %}`, `{% sup %}`,
 * ...) round-trip through the formatter as written.
 *
 * Pure when `resolvePartial` is injected, so it is unit-testable without disk
 * access; the `.md` route supplies a disk-backed resolver.
 */
import Markdoc from "@markdoc/markdoc";
import { buildPlaintextConfig } from "./plaintextConfig";
import {
  processNodes,
  type HrefRewriter,
  type PartialResolver,
} from "./filterMarkdocAst";
import { resolveFenceVariables } from "@lib/plaintext/resolveFenceVariables";
import { transformNodesWithTwins } from "@lib/plaintext/twinTransform";
import { SDK_VERSIONS } from "@lib/site/sdkVersions";
import type { Locale } from "@lib/i18n/locale";

const { parse, format, Ast } = Markdoc;

export interface RenderCdocPlaintextInput {
  /** The raw `.mdoc` body (frontmatter, if present, is ignored by parse). */
  body: string;
  /** Resolved trait values, e.g. { prog_lang: 'java', api_type: 'otel_api' }. */
  variables: Record<string, string>;
  /** Optional page title, emitted as a leading H1. */
  title?: string;
  /** Resolves `{% partial file=... /%}` refs to raw source. */
  resolvePartial?: PartialResolver;
  /** Rewrites each authored link, such as to add params, before the `.md` rewrite. */
  rewriteHref?: HrefRewriter;
  /** The page's locale, for the text the plaintext adds. Defaults to `en`. */
  lang?: Locale;
  /** Astro's `site`, used to make doc links and images absolute. */
  site?: string | URL;
}

export function renderCdocPlaintext(input: RenderCdocPlaintextInput): string {
  const { body, variables, title, resolvePartial, rewriteHref, lang, site } =
    input;

  const config = buildPlaintextConfig(variables);
  const ast = parse(body);
  const filtered = processNodes(
    ast.children ?? [],
    config,
    resolvePartial,
    new Set(),
    rewriteHref,
    site,
  );

  // Fences show their raw source unless resolved. Same variables as the HTML
  // page: the global ones, then the filter values (which win, as Astro merges
  // them over the config's variables).
  resolveFenceVariables(filtered, { sdkVersions: SDK_VERSIONS, ...variables });

  const transformed = transformNodesWithTwins(filtered, {
    site,
    lang,
    rewriteHref,
  });

  const document = new Ast.Node("document", {}, transformed);
  // `orderedListMode: 'increment'` numbers ordered lists sequentially. Authors
  // typically write every item as `1.` (letting the HTML renderer auto-number);
  // without this, `format()` would emit a flat run of `1.`s in the plaintext.
  const formatted = format(document, { orderedListMode: "increment" }).trim();

  const withTitle = title ? `# ${title}\n\n${formatted}` : formatted;
  // Collapse blank runs left where comment-only blocks were dropped.
  return withTitle.replace(/\n{3,}/g, "\n\n").trim() + "\n";
}
