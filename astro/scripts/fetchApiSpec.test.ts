import { describe, it, expect } from "vitest";
import { parseCommandLineArguments } from "./fetchApiSpec.ts";

describe("parseCommandLineArguments", () => {
  it("defaults to the network bundle, no forced refetch, and a fatal failure", () => {
    expect(parseCommandLineArguments([])).toEqual({
      bundlePath: null,
      fromDir: null,
      force: false,
      bestEffort: false,
    });
  });

  it("accepts --bundle as a separate argument", () => {
    expect(parseCommandLineArguments(["--bundle", "/tmp/api.tgz"])).toEqual({
      bundlePath: "/tmp/api.tgz",
      fromDir: null,
      force: false,
      bestEffort: false,
    });
  });

  it("accepts --bundle=<path>", () => {
    expect(parseCommandLineArguments(["--bundle=/tmp/api.tgz"])).toEqual({
      bundlePath: "/tmp/api.tgz",
      fromDir: null,
      force: false,
      bestEffort: false,
    });
  });

  it("combines flags", () => {
    expect(parseCommandLineArguments(["--best-effort", "--force"])).toEqual({
      bundlePath: null,
      fromDir: null,
      force: true,
      bestEffort: true,
    });
  });

  it("rejects --bundle with no value, rather than silently going to network", () => {
    expect(() => parseCommandLineArguments(["--bundle"])).toThrow(/--bundle/);
    expect(() => parseCommandLineArguments(["--bundle", "--force"])).toThrow(
      /--bundle/,
    );
  });

  it("rejects an unknown flag by name", () => {
    expect(() => parseCommandLineArguments(["--bundel", "x"])).toThrow(
      /--bundel/,
    );
  });

  it("accepts --from <dir> and --from=<dir>, for staging a spec under test", () => {
    const expected = {
      bundlePath: null,
      fromDir: "/tmp/documentation",
      force: false,
      bestEffort: false,
    };
    expect(parseCommandLineArguments(["--from", "/tmp/documentation"])).toEqual(
      expected,
    );
    expect(parseCommandLineArguments(["--from=/tmp/documentation"])).toEqual(
      expected,
    );
  });

  it("rejects --from with no value", () => {
    expect(() => parseCommandLineArguments(["--from"])).toThrow(/--from/);
    expect(() => parseCommandLineArguments(["--from", "--force"])).toThrow(
      /--from/,
    );
  });

  it("rejects --from together with --bundle, since each names the whole source", () => {
    expect(() =>
      parseCommandLineArguments(["--from", "/tmp/d", "--bundle", "/tmp/a.tgz"]),
    ).toThrow(/--from.*--bundle|--bundle.*--from/);
  });
});
