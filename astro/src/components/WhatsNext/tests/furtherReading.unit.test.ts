import { describe, it, expect } from "vitest";
import { furtherReadingPath } from "../furtherReading";

describe("furtherReadingPath", () => {
  it("leaves external links alone", () => {
    expect(furtherReadingPath("https://example.com/a", "fr")).toBe(
      "https://example.com/a",
    );
  });

  it("keeps a root-relative link for English", () => {
    expect(furtherReadingPath("/api/latest/scopes/", "en")).toBe(
      "/api/latest/scopes/",
    );
  });

  it("adds the leading slash when the link has none", () => {
    expect(furtherReadingPath("tracing/guide/", "en")).toBe("/tracing/guide/");
  });

  it("adds the locale prefix for other languages", () => {
    expect(furtherReadingPath("/api/latest/scopes/", "fr")).toBe(
      "/fr/api/latest/scopes/",
    );
  });
});
