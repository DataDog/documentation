import { describe, it, expect } from "vitest";
import { productBreadcrumbs } from "./productBreadcrumbs";

describe("productBreadcrumbs", () => {
  it("lists Docs, each ancestor section by title, then the page", () => {
    const crumbs = productBreadcrumbs({
      entryId:
        "observability_pipelines/legacy/guide/control_log_volume_and_size",
      title: "(LEGACY) Control Log Volume and Size",
      docsLabel: "Docs",
      sectionTitles: new Map([
        ["observability_pipelines", "Observability Pipelines"],
        [
          "observability_pipelines/legacy",
          "(LEGACY) Observability Pipelines Documentation",
        ],
        [
          "observability_pipelines/legacy/guide",
          "(LEGACY) Observability Pipelines Guides",
        ],
      ]),
    });
    expect(crumbs).toEqual([
      { label: "Docs", href: "/" },
      { label: "Observability Pipelines", href: "/observability_pipelines/" },
      {
        label: "(LEGACY) Observability Pipelines Documentation",
        href: "/observability_pipelines/legacy/",
      },
      {
        label: "(LEGACY) Observability Pipelines Guides",
        href: "/observability_pipelines/legacy/guide/",
      },
      {
        label: "(LEGACY) Control Log Volume and Size",
        href: "/observability_pipelines/legacy/guide/control_log_volume_and_size/",
      },
    ]);
  });

  it("skips folders that aren't sections, as Hugo does", () => {
    const crumbs = productBreadcrumbs({
      entryId: "a/b/c",
      title: "C",
      docsLabel: "Docs",
      sectionTitles: new Map([["a", "A"]]),
    });
    expect(crumbs.map((crumb) => crumb.label)).toEqual(["Docs", "A", "C"]);
  });

  it("shows underscores in section titles as spaces", () => {
    const crumbs = productBreadcrumbs({
      entryId: "a/b",
      title: "B_page",
      docsLabel: "Docs",
      sectionTitles: new Map([["a", "service_level_objectives"]]),
    });
    expect(crumbs.map((crumb) => crumb.label)).toEqual([
      "Docs",
      "service level objectives",
      "B_page",
    ]);
  });
});
