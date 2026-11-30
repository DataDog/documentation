import { describe, it, expect } from "vitest";
import { resolvePageFilterValues, type CdocContentFilter } from "./filters";
import { buildPageFiltersManifest } from "./pageFiltersManifest";
import { customizationConfig as dependentFiltersConfig } from "../../../tests/fixtures/cdocsDependentFilters/customizationConfig";

// Exercises the real cdocs-data pipeline (buildFiltersManifest ->
// resolveFilters) against the checked-in customization_config YAML, which
// `cdocsConfigPlugin` loads into `virtual:cdocs-config`.
const contentFilters: CdocContentFilter[] = [
  {
    trait_id: "prog_lang",
    option_group_id: "custom_instrumentation_language_options",
    label: "Language",
  },
  {
    trait_id: "api_type",
    option_group_id: "custom_instrumentation_api_options",
    label: "API",
  },
];

const resolve = (query = "") =>
  resolvePageFilterValues({
    contentFilters,
    filtersManifest: buildPageFiltersManifest(contentFilters),
    searchParams: new URLSearchParams(query),
  });

describe("resolvePageFilterValues (backed by cdocs-data)", () => {
  it("falls back to option-group defaults when nothing is set", () => {
    expect(resolve()).toEqual({
      prog_lang: "java",
      api_type: "otel_api",
    });
  });

  it("reads filter values from the URL query string", () => {
    expect(resolve("prog_lang=python&api_type=dd_api")).toEqual({
      prog_lang: "python",
      api_type: "dd_api",
    });
  });

  it("uses the default for a filter the URL omits, and ignores other params", () => {
    expect(resolve("api_type=dd_api&foo=1")).toEqual({
      prog_lang: "java",
      api_type: "dd_api",
    });
  });

  it("ignores an invalid URL value and falls back to the default", () => {
    expect(resolve("prog_lang=cobol").prog_lang).toBe("java");
  });

  it("honors a frontmatter default_value override", () => {
    const overriddenFilters: CdocContentFilter[] = [
      {
        trait_id: "prog_lang",
        option_group_id: "custom_instrumentation_language_options",
        default_value: "python",
      },
    ];
    const valsByTraitId = resolvePageFilterValues({
      contentFilters: overriddenFilters,
      filtersManifest: buildPageFiltersManifest(overriddenFilters),
      searchParams: new URLSearchParams(),
    });
    expect(valsByTraitId.prog_lang).toBe("python");
  });

  it("settles a reset that changes whether an earlier filter is shown", () => {
    // `os` is checked first, while `database` is still aurora. Then the Azure
    // host resets `database` to Cosmos DB, which shows `os` after all.
    const chainedFilters: CdocContentFilter[] = [
      {
        trait_id: "os",
        option_group_id: "os_options",
        show_if: [{ database: ["cosmos_db"] }],
      },
      { trait_id: "host", option_group_id: "host_options" },
      { trait_id: "database", option_group_id: "<HOST>_database_options" },
    ];
    const valsByTraitId = resolvePageFilterValues({
      contentFilters: chainedFilters,
      filtersManifest: buildPageFiltersManifest(
        chainedFilters,
        dependentFiltersConfig,
      ),
      searchParams: new URLSearchParams("host=azure&database=aurora"),
    });

    expect(valsByTraitId).toEqual({
      os: "linux",
      host: "azure",
      database: "cosmos_db",
    });
  });

  it("uses the group default for a conditional filter the page's defaults hide", () => {
    // JavaScript, the default language, hides `runtime` and has no runtime
    // option group, so the manifest has no default for `runtime`.
    const conditionalFilters: CdocContentFilter[] = [
      {
        trait_id: "prog_lang",
        option_group_id: "dd_e2e_backend_prog_lang_options",
      },
      {
        trait_id: "runtime",
        option_group_id: "dd_e2e_<PROG_LANG>_runtime_options",
        show_if: [{ prog_lang: ["java", "python"] }],
      },
    ];
    const valsByTraitId = resolvePageFilterValues({
      contentFilters: conditionalFilters,
      filtersManifest: buildPageFiltersManifest(conditionalFilters),
      searchParams: new URLSearchParams("prog_lang=java"),
    });

    expect(valsByTraitId).toEqual({ prog_lang: "java", runtime: "openjdk" });
  });
});
