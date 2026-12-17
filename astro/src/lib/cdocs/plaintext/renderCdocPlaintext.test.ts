import { describe, it, expect } from "vitest";
import { renderCdocPlaintext } from "./renderCdocPlaintext";
import { useTranslations } from "@lib/i18n/i18n";
import { IMAGES_URL } from "@config/images";
import Markdoc from "@markdoc/markdoc";
import { FIXTURE_SDK_VERSIONS } from "../../../../tests/fixtures/api/sdkVersions";

// The product page plaintext renderer: parse the `.mdoc` body, evaluate
// `if`/`else` against the resolved filter variables (dropping non-matching
// branches, the same server-side dropping the HTML page uses), inline partials,
// rebuild tags through their component plaintext twins, then format the AST
// back to Markdoc text. Tags without a twin round-trip via the formatter.
const render = (
  body: string,
  variables: Record<string, string>,
  opts: Partial<Parameters<typeof renderCdocPlaintext>[0]> = {},
) => renderCdocPlaintext({ body, variables, ...opts });

describe("renderCdocPlaintext", () => {
  it("renders whats-next as its lead-in and a list of .md links", () => {
    const body = [
      '{% whats-next desc="General guides:" %}',
      '{% next-link href="/logs/explorer/" %}Log Explorer{% /next-link %}',
      '{% if equals($prog_lang, "java") %}',
      '{% next-link href="/tracing/java/" tag="guide" %}Java tracing{% /next-link %}',
      "{% /if %}",
      '{% if equals($prog_lang, "python") %}',
      '{% next-link href="/tracing/python/" %}Python tracing{% /next-link %}',
      "{% /if %}",
      "{% /whats-next %}",
    ].join("\n");
    const out = render(body, { prog_lang: "java" });

    expect(out).toBe(
      [
        "General guides:",
        "",
        "- [Log Explorer](/logs/explorer.md)",
        "- [Java tracing](/tracing/java.md)",
        "",
      ].join("\n"),
    );
  });

  it("writes whats-next's default lead-in in the page's locale", () => {
    const body = [
      "{% whats-next %}",
      '{% next-link href="/logs/explorer/" %}Log Explorer{% /next-link %}',
      "{% /whats-next %}",
    ].join("\n");
    const out = render(body, {}, { lang: "fr" });

    expect(out).toBe(
      [
        `${useTranslations("fr")("additional_sentence")}:`,
        "",
        "- [Log Explorer](/logs/explorer.md)",
        "",
      ].join("\n"),
    );
    expect(out).not.toContain(useTranslations("en")("additional_sentence"));
  });

  it("keeps only the matching if branch", () => {
    const body = [
      '{% if equals($prog_lang, "java") %}',
      "Java content",
      "{% /if %}",
      '{% if equals($prog_lang, "python") %}',
      "Python content",
      "{% /if %}",
    ].join("\n");
    const out = render(body, { prog_lang: "java" });
    expect(out).toContain("Java content");
    expect(out).not.toContain("Python content");
  });

  it("evaluates includes() and not()", () => {
    const body = [
      '{% if includes($prog_lang, ["java", "go"]) %}',
      "JVM-ish",
      "{% /if %}",
      '{% if not(equals($prog_lang, "java")) %}',
      "Not java",
      "{% /if %}",
    ].join("\n");
    const out = render(body, { prog_lang: "java" });
    expect(out).toContain("JVM-ish");
    expect(out).not.toContain("Not java");
  });

  it("evaluates nested conditionals", () => {
    const body = [
      '{% if equals($api_type, "otel_api") %}',
      '{% if equals($prog_lang, "java") %}',
      "otel java",
      "{% /if %}",
      '{% if equals($prog_lang, "python") %}',
      "otel python",
      "{% /if %}",
      "{% /if %}",
    ].join("\n");
    const out = render(body, { api_type: "otel_api", prog_lang: "python" });
    expect(out).toContain("otel python");
    expect(out).not.toContain("otel java");
    expect(
      render(body, { api_type: "dd_api", prog_lang: "python" }),
    ).not.toContain("otel python");
  });

  it("supports an else branch", () => {
    const body = [
      '{% if equals($prog_lang, "java") %}',
      "Java",
      "{% else /%}",
      "Other",
      "{% /if %}",
    ].join("\n");
    expect(render(body, { prog_lang: "go" })).toContain("Other");
    expect(render(body, { prog_lang: "go" })).not.toContain("Java");
    expect(render(body, { prog_lang: "java" })).toContain("Java");
    expect(render(body, { prog_lang: "java" })).not.toContain("Other");
  });

  it("inlines partials and evaluates conditionals inside them", () => {
    const body = '{% partial file="@partials/x.mdoc" /%}';
    const resolvePartial = (file: string) =>
      file === "@partials/x.mdoc"
        ? '{% if equals($prog_lang, "java") %}\nfrom partial java\n{% /if %}'
        : null;
    const out = render(body, { prog_lang: "java" }, { resolvePartial });
    expect(out).toContain("from partial java");
    expect(
      render(body, { prog_lang: "python" }, { resolvePartial }),
    ).not.toContain("from partial java");
  });

  it("drops a partial that cannot be resolved without throwing", () => {
    const body = '{% partial file="@partials/missing.mdoc" /%}\n\nAfter';
    const out = render(body, {}, { resolvePartial: () => null });
    expect(out).toContain("After");
  });

  it("preserves alert tags and standard markdown", () => {
    const body = [
      "## Heading",
      "",
      '{% alert level="danger" %}',
      "Be careful",
      "{% /alert %}",
      "",
      "A [link](/x) and **bold**.",
    ].join("\n");
    const out = render(body, {});
    expect(out).toContain("## Heading");
    expect(out).toContain('{% alert level="danger" %}');
    expect(out).toContain("Be careful");
    // Internal doc links are rewritten to their `.md` twin.
    expect(out).toContain("[link](/x.md)");
    expect(out).toContain("**bold**");
  });

  it("rewrites internal doc links to .md, leaving external links alone", () => {
    const body = [
      "See [the agent guide](/agent/guide/) for setup.",
      "",
      "See [the spec](https://example.com/spec) for details.",
    ].join("\n");
    const out = render(body, {});
    expect(out).toContain("[the agent guide](/agent/guide.md)");
    expect(out).toContain("[the spec](https://example.com/spec)");
  });

  it("applies the caller's href rewrite before the .md rewrite, in partials too", () => {
    const body = [
      "See [the agent guide](/agent/guide/).",
      "",
      '{% partial file="@partials/x.mdoc" /%}',
    ].join("\n");
    const out = render(
      body,
      {},
      {
        resolvePartial: () => "See [the install guide](/agent/install/).",
        rewriteHref: (href) => `${href}?os=windows`,
      },
    );
    expect(out).toContain("[the agent guide](/agent/guide.md?os=windows)");
    expect(out).toContain("[the install guide](/agent/install.md?os=windows)");
  });

  it("strips HTML comments", () => {
    const body = "Before\n\n<!-- an authoring note -->\n\nAfter";
    const out = render(body, {});
    expect(out).not.toContain("<!--");
    expect(out).not.toContain("authoring note");
    expect(out).toContain("Before");
    expect(out).toContain("After");
  });

  it("strips inline HTML comments mid-sentence", () => {
    const out = render("Some text <!-- hidden note --> and more.", {});
    expect(out).not.toContain("<!--");
    expect(out).not.toContain("hidden note");
    expect(out).toContain("Some text");
    expect(out).toContain("and more.");
  });

  it("strips multi-line HTML comments (spanning softbreaks)", () => {
    const body = [
      "Before",
      "",
      "<!-- these lines",
      "are all",
      "internal -->",
      "",
      "After",
    ].join("\n");
    const out = render(body, {});
    expect(out).not.toContain("<!--");
    expect(out).not.toContain("-->");
    expect(out).not.toContain("internal");
    expect(out).not.toContain("are all");
    expect(out).toContain("Before");
    expect(out).toContain("After");
  });

  it("does not strip <!-- --> inside a fenced code block", () => {
    const body = ["```html", "<!-- a real HTML example -->", "```"].join("\n");
    const out = render(body, {});
    expect(out).toContain("<!-- a real HTML example -->");
  });

  it("drops orphaned link reference definitions", () => {
    // In the real fixtures, definition lines are glued under an HTML comment
    // (no blank line), so markdown-it never treats them as definitions — they
    // survive as dead `[id]: url` text once filtering drops their usages.
    const body = [
      "Some intro text.",
      "",
      "<!-- internal marker -->",
      "[100]: /tracing/setup/java/",
      "[200]: /other/",
    ].join("\n");
    const out = render(body, {});
    expect(out).toContain("Some intro text.");
    expect(out).not.toContain("[100]:");
    expect(out).not.toContain("[200]:");
    expect(out).not.toContain("/tracing/setup/java/");
  });

  it("keeps a paragraph that only looks partly like a reference definition", () => {
    const out = render("Real prose with [a link](/x) inline.", {});
    expect(out).toContain("Real prose with [a link](/x.md) inline.");
  });

  it("strips explicit heading IDs ({% #id %}) from headings", () => {
    const body = [
      "## Standard logging {% #standard-logging-python %}",
      "",
      "Body text.",
    ].join("\n");
    const out = render(body, {});
    expect(out).toContain("## Standard logging");
    expect(out).not.toContain("#standard-logging-python");
    expect(out).not.toContain("{%");
    expect(out).toContain("Body text.");
  });

  it("strips text-form heading IDs ({#id}) from headings", () => {
    const out = render("## Standard logging {#standard-logging-python}", {});
    expect(out).toContain("## Standard logging");
    expect(out).not.toContain("{#standard-logging-python}");
  });

  it("numbers ordered lists sequentially even when authored as all 1.", () => {
    const body = ["1. First", "1. Second", "1. Third"].join("\n");
    const out = render(body, {});
    expect(out).toContain("1. First");
    expect(out).toContain("2. Second");
    expect(out).toContain("3. Third");
  });

  it("prepends the title as an H1", () => {
    const out = render("Body text", {}, { title: "My Doc" });
    expect(out.startsWith("# My Doc\n")).toBe(true);
    expect(out).toContain("Body text");
  });
});

describe("renderCdocPlaintext fence variables", () => {
  it("resolves SDK versions and filter variables inside code fences", () => {
    // The HTML page resolves both (global variables plus the filter values),
    // so the .md twin must too, or it prints the variable syntax literally.
    const body = [
      "```text",
      "{% $prog_lang %} uses {% $sdkVersions.datadog-api-client-java %}",
      "```",
    ].join("\n");

    const out = render(body, { prog_lang: "java" });

    expect(out).toContain(
      `java uses ${FIXTURE_SDK_VERSIONS["datadog-api-client-java"]}`,
    );
    expect(out).not.toContain("{% $");
  });
});

describe("renderCdocPlaintext component twins", () => {
  const site = "https://docs.example.com/";

  it("rebuilds tags through their twins after filtering", () => {
    const body = [
      '{% if equals($prog_lang, "java") %}',
      '{% img src="tracing/java.png" alt="Java setup" /%}',
      "",
      '{% collapse-content title="Details" %}',
      "Java details.",
      "{% /collapse-content %}",
      "{% /if %}",
      '{% if equals($prog_lang, "python") %}',
      '{% img src="tracing/python.png" alt="Python setup" /%}',
      "{% /if %}",
    ].join("\n");
    const out = render(body, { prog_lang: "java" }, { site });

    expect(out).toContain(`${IMAGES_URL}/images/tracing/java.png`);
    expect(out).not.toContain("python.png");
    expect(out).not.toContain("{% collapse-content");
    expect(out).toContain("Java details.");
  });

  it("renders inline tags as their Markdown equivalents", () => {
    const body = [
      "Click {% ui %}Save{% /ui %}, press {% kbd %}Ctrl{% /kbd %},",
      "copy it {% u %}exactly{% /u %}, then read the Datadog{% nbsp /%}Agent docs.",
      "",
      '{% placeholder name="site-region: us" /%}',
      "",
      "{% region-selector /%}",
    ].join("\n");
    const out = render(body, {});

    expect(out).toContain("Click **Save**, press `Ctrl`,");
    expect(out).toContain(
      "copy it exactly, then read the Datadog&nbsp;Agent docs.",
    );
    expect(out).not.toContain("{%");
  });

  it("keeps tags with no Markdown equivalent", () => {
    const body = [
      "E = mc{% sup %}2{% /sup %}",
      "",
      "{% tabs %}",
      '{% tab label="One" %}',
      "First.",
      "{% /tab %}",
      "{% /tabs %}",
    ].join("\n");
    const out = render(body, {});

    expect(out).toContain("{% sup %}2{% /sup %}");
    expect(out).toContain("{% tabs %}");
    expect(out).toContain('{% tab label="One" %}');
  });

  it("makes authored doc links absolute against the site", () => {
    const out = render(
      "See [Logs](/logs/explorer/) and [Example](https://example.com/).",
      {},
      { site },
    );

    expect(out).toContain("[Logs](https://docs.example.com/logs/explorer.md)");
    expect(out).toContain("[Example](https://example.com/)");
  });

  it("gives whats-next links the caller's href rewrite and a single .md", () => {
    const body = [
      "{% whats-next %}",
      '{% next-link href="/tracing/java/" %}Java tracing{% /next-link %}',
      "{% /whats-next %}",
    ].join("\n");
    const out = render(
      body,
      {},
      { site, rewriteHref: (href) => `${href}?prog_lang=java` },
    );

    expect(out).toContain(
      "[Java tracing](https://docs.example.com/tracing/java.md?prog_lang=java)",
    );
    expect(out).not.toContain(".md.md");
  });

  it("expands partials on a page without filters", () => {
    const out = render(
      '{% partial file="@partials/intro.mdoc" /%}',
      {},
      { resolvePartial: () => "Shared {% ui %}intro{% /ui %}." },
    );

    expect(out).toBe("Shared **intro**.\n");
  });

  it("emits output that Markdoc parses without errors", () => {
    const body = [
      "Click {% ui %}Save{% /ui %}.",
      "",
      '{% alert level="warning" %}',
      "Careful.",
      "{% /alert %}",
      "",
      "{% stepper %}",
      '{% step title="Install" %}',
      "Run it.",
      "{% /step %}",
      "{% /stepper %}",
      "",
      "{% table %}",
      "* A",
      "* B",
      "---",
      "* {% x /%}",
      "* two",
      "{% /table %}",
    ].join("\n");
    const out = render(body, {}, { site });

    const errors = Markdoc.validate(Markdoc.parse(out)).filter(
      (error) => error.error.id === "syntax-error",
    );
    expect(errors).toEqual([]);
  });
});
