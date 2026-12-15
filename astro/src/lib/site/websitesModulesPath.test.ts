import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  rmSync,
  realpathSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { resolveWebsitesModulesPath } from "./websitesModulesPath";

const ORIGINAL_ENV = { ...process.env };

function resetEnv() {
  for (const key of Object.keys(process.env)) {
    delete process.env[key];
  }
  Object.assign(process.env, ORIGINAL_ENV);
}

describe("resolveWebsitesModulesPath", () => {
  let tmpRoot: string;

  beforeEach(() => {
    resetEnv();
    // CI sets WEBSITES_MODULES_PATH, and the override beats every other
    // source. Clear it so each test sets it only when it means to.
    delete process.env.WEBSITES_MODULES_PATH;
    tmpRoot = mkdtempSync(join(tmpdir(), "websites-modules-test-"));
  });

  afterEach(() => {
    resetEnv();
    rmSync(tmpRoot, { recursive: true, force: true });
  });

  /**
   * A fake astro.config.mjs URL nested deep enough inside `tmpRoot` that both
   * paths `resolveWebsitesModulesPath` derives from it — `../hugo/go.mod` and
   * the six-level-up `../../../../../../dd/websites-modules` sibling checkout —
   * land inside the temp dir instead of escaping to a real location on this
   * machine. Without the nesting, the sibling path resolves to `/var/dd/
   * websites-modules`, and the test would silently depend on that not existing.
   */
  function fakeAstroConfigUrl(): string {
    return pathToFileURL(
      join(tmpRoot, "a", "b", "c", "d", "e", "astro", "astro.config.mjs"),
    ).href;
  }

  /** Point HUGO_CACHEDIR at a nonexistent dir so this machine's real Hugo
   * module cache can't satisfy the lookup and mask the branch under test. */
  function isolateHugoCache() {
    process.env.HUGO_CACHEDIR = join(tmpRoot, "no-such-hugo-cache");
  }

  function seedRequiredFiles(dir: string) {
    for (const relative of [
      "config/_default/menus/menus.en.yaml",
      "data/menu_data/menus.yaml",
      "data/menu_data/product_categories.yaml",
      "data/menu_data/products.yaml",
      "data/language_names.yaml",
      "assets/styles/base/_iconfont.scss",
      "static/fonts/iconfont.woff2",
    ]) {
      const full = join(dir, relative);
      mkdirSync(join(full, ".."), { recursive: true });
      writeFileSync(full, "");
    }
  }

  it("resolves WEBSITES_MODULES_PATH when it has every required file", () => {
    seedRequiredFiles(tmpRoot);
    process.env.WEBSITES_MODULES_PATH = tmpRoot;
    isolateHugoCache();
    // hugo/go.mod need not exist for this branch to win.
    expect(resolveWebsitesModulesPath(fakeAstroConfigUrl())).toBe(
      realpathSync(tmpRoot),
    );
  });

  it("throws when WEBSITES_MODULES_PATH has none of the required files and no fallback exists", () => {
    process.env.WEBSITES_MODULES_PATH = join(tmpRoot, "incomplete");
    mkdirSync(process.env.WEBSITES_MODULES_PATH, { recursive: true });
    isolateHugoCache();
    expect(() => resolveWebsitesModulesPath(fakeAstroConfigUrl())).toThrow(
      /WEBSITES_MODULES_PATH/,
    );
  });

  it("falls back to a partial WEBSITES_MODULES_PATH match with a warning, rather than throwing", () => {
    seedRequiredFiles(tmpRoot);
    // Remove one of the five so the directory is a real, but incomplete, checkout.
    rmSync(join(tmpRoot, "data", "language_names.yaml"));
    process.env.WEBSITES_MODULES_PATH = tmpRoot;
    isolateHugoCache();
    const warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
    expect(resolveWebsitesModulesPath(fakeAstroConfigUrl())).toBe(
      realpathSync(tmpRoot),
    );
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("language_names.yaml"),
    );
    warnSpy.mockRestore();
  });

  it("prefers the Hugo module cache over a partial WEBSITES_MODULES_PATH match", () => {
    // The partial-match fallback is a last resort: a complete cached module
    // must win over an incomplete override.
    seedRequiredFiles(tmpRoot);
    rmSync(join(tmpRoot, "data", "language_names.yaml"));
    process.env.WEBSITES_MODULES_PATH = tmpRoot;

    const cacheDir = join(tmpRoot, "hugo-cache");
    const cachedModule = join(
      cacheDir,
      "modules/filecache/modules/pkg/mod/github.com/ddoghq",
      "websites-modules@v1.4.317",
    );
    mkdirSync(cachedModule, { recursive: true });
    seedRequiredFiles(cachedModule);
    process.env.HUGO_CACHEDIR = cacheDir;

    expect(resolveWebsitesModulesPath(fakeAstroConfigUrl())).toBe(
      realpathSync(cachedModule),
    );
  });

  describe("pinned-version check", () => {
    let warnSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      warnSpy = vi.spyOn(console, "warn").mockImplementation(() => {});
      // The warning prints once per process; clear that state between cases.
      delete (globalThis as Record<symbol, unknown>)[
        Symbol.for("dd-docs.websitesModules.versionWarned")
      ];
    });

    afterEach(() => {
      warnSpy.mockRestore();
    });

    /** Writes the `hugo/go.mod` that `fakeAstroConfigUrl()` points at. */
    function pinVersion(version: string) {
      const goModPath = fileURLToPath(
        new URL("../hugo/go.mod", fakeAstroConfigUrl()),
      );
      mkdirSync(join(goModPath, ".."), { recursive: true });
      writeFileSync(
        goModPath,
        `require github.com/ddoghq/websites-modules ${version} // indirect\n`,
      );
    }

    /** Seeds a complete cached module for `version` and returns its path. */
    function cacheVersion(version: string): string {
      const cacheDir = join(tmpRoot, "hugo-cache");
      const cachedModule = join(
        cacheDir,
        "modules/filecache/modules/pkg/mod/github.com/ddoghq",
        `websites-modules@${version}`,
      );
      mkdirSync(cachedModule, { recursive: true });
      seedRequiredFiles(cachedModule);
      process.env.HUGO_CACHEDIR = cacheDir;
      return cachedModule;
    }

    it("warns when the pinned version isn't cached and another version is used", () => {
      pinVersion("v1.4.340");
      const olderModule = cacheVersion("v1.4.336");

      expect(resolveWebsitesModulesPath(fakeAstroConfigUrl())).toBe(
        realpathSync(olderModule),
      );
      expect(warnSpy).toHaveBeenCalledTimes(1);
      const message = String(warnSpy.mock.calls[0][0]);
      expect(message).toContain("v1.4.340");
      expect(message).toContain("v1.4.336");
    });

    it("warns only once when the config loads more than once", () => {
      pinVersion("v1.4.340");
      cacheVersion("v1.4.336");

      resolveWebsitesModulesPath(fakeAstroConfigUrl());
      resolveWebsitesModulesPath(fakeAstroConfigUrl());

      expect(warnSpy).toHaveBeenCalledTimes(1);
    });

    it("doesn't warn when the pinned version is cached", () => {
      pinVersion("v1.4.340");
      cacheVersion("v1.4.336");
      const pinnedModule = cacheVersion("v1.4.340");

      expect(resolveWebsitesModulesPath(fakeAstroConfigUrl())).toBe(
        realpathSync(pinnedModule),
      );
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it("doesn't warn when WEBSITES_MODULES_PATH is set", () => {
      pinVersion("v1.4.340");
      seedRequiredFiles(tmpRoot);
      process.env.WEBSITES_MODULES_PATH = tmpRoot;
      isolateHugoCache();

      expect(resolveWebsitesModulesPath(fakeAstroConfigUrl())).toBe(
        realpathSync(tmpRoot),
      );
      expect(warnSpy).not.toHaveBeenCalled();
    });

    it("warns when it falls back to the sibling checkout", () => {
      pinVersion("v1.4.340");
      isolateHugoCache();
      const sibling = fileURLToPath(
        new URL("../../../../../../dd/websites-modules", fakeAstroConfigUrl()),
      );
      seedRequiredFiles(sibling);

      expect(resolveWebsitesModulesPath(fakeAstroConfigUrl())).toBe(
        realpathSync(sibling),
      );
      expect(warnSpy).toHaveBeenCalledTimes(1);
      expect(String(warnSpy.mock.calls[0][0])).toContain("v1.4.340");
    });
  });
});
