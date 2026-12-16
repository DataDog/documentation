import { describe, expect, it } from "vitest";
import { editPageUrl } from "../editPageUrl";

describe("editPageUrl", () => {
  it("points at the source file under astro/ on master", () => {
    expect(
      editPageUrl(
        "src/content/en/observability_pipelines/legacy/guide/index.mdoc",
      ),
    ).toBe(
      "https://github.com/DataDog/documentation/edit/master/astro/src/content/en/observability_pipelines/legacy/guide/index.mdoc",
    );
  });

  it("drops a leading ./", () => {
    expect(editPageUrl("./src/content/en/a.mdoc")).toBe(
      "https://github.com/DataDog/documentation/edit/master/astro/src/content/en/a.mdoc",
    );
  });
});
