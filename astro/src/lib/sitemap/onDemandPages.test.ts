import { describe, it, expect } from "vitest";
import { listOnDemandSitemapPaths } from "./onDemandPages";
import { buildCdocsPage } from "@lib/cdocs/pageLists";
import { GET as getOnDemandPagesRoute } from "../../pages/on-demand-pages-index.json";
import { customizationConfig } from "../../../tests/fixtures/cdocsDependentFilters/customizationConfig";

const page = buildCdocsPage({
  id: "guides/setup",
  title: "Setup",
  contentFilters: [
    { trait_id: "host", option_group_id: "host_options" },
    { trait_id: "database", option_group_id: "<HOST>_database_options" },
  ],
  customizationConfig,
});

describe("listOnDemandSitemapPaths", () => {
  it("lists each Cdocs variant's canonical URL, with the bare URL for the default variant", () => {
    expect(listOnDemandSitemapPaths([page])).toEqual([
      "/guides/setup/",
      "/guides/setup/?database=postgres&host=aws",
      "/guides/setup/?database=cosmos_db&host=azure",
      "/guides/setup/?database=postgres&host=azure",
    ]);
  });
});

describe("listOnDemandSitemapPaths with private and plain pages", () => {
  it("lists a page without filters by its bare URL, after the Cdocs variants", () => {
    expect(
      listOnDemandSitemapPaths(
        [page],
        [{ bareUrl: "/guides/overview/", isPrivate: false }],
      ).at(-1),
    ).toBe("/guides/overview/");
  });

  it("leaves out private pages, with or without filters", () => {
    expect(
      listOnDemandSitemapPaths(
        [{ ...page, isPrivate: true }],
        [{ bareUrl: "/guides/hidden/", isPrivate: true }],
      ),
    ).toEqual([]);
  });
});

describe("the on-demand pages intermediate file's route", () => {
  it("lists every Cdocs variant in the content collection", async () => {
    const response = await getOnDemandPagesRoute(
      {} as Parameters<typeof getOnDemandPagesRoute>[0],
    );
    const paths: string[] = JSON.parse(await response.text());
    const customInstrumentationPaths = paths.filter((path) =>
      path.startsWith("/dd_e2e/cdocs/custom_instrumentation/"),
    );

    // Four languages, two APIs.
    expect(customInstrumentationPaths).toHaveLength(8);
    expect(customInstrumentationPaths[0]).toBe(
      "/dd_e2e/cdocs/custom_instrumentation/",
    );
  });

  it("lists product pages without filters, but not private pages or the API docs", async () => {
    const response = await getOnDemandPagesRoute(
      {} as Parameters<typeof getOnDemandPagesRoute>[0],
    );
    const paths: string[] = JSON.parse(await response.text());

    expect(paths).toContain(
      "/observability_pipelines/legacy/guide/ingest_aws_s3_logs_with_the_observability_pipelines_worker/",
    );
    // Both are `private: true`, as in Hugo.
    expect(paths).not.toContain("/observability_pipelines/legacy/guide/");
    expect(paths).not.toContain(
      "/observability_pipelines/legacy/guide/set_quotas_for_data_sent_to_a_destination/",
    );
    expect(paths.filter((path) => path.startsWith("/api/"))).toEqual([]);
  });
});
