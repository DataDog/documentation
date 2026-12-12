/// <reference types="astro/client" />

declare const __CI_ENV__: string;

/**
 * What this branch changed in `.mdoc` content, or `null` when diff highlights
 * are off. Set by `astro.config.mjs`; read it through
 * `src/lib/diffHighlights/fileDiffs.ts`.
 */
declare const __DIFF_HIGHLIGHTS__:
  import("./lib/diffHighlights/parseUnifiedDiff").FileDiffsByPath | null;

/**
 * Telemetry's build-time constants, republished under Astro's `PUBLIC_` prefix
 * by `astro.config.mjs`, which assigns every one of them unconditionally and
 * documents what each carries. Empty string when CI did not provide the
 * underlying variable — never undefined, so consumers need no fallback.
 */
interface ImportMetaEnv {
  readonly PUBLIC_CI_ENV: string;
  readonly PUBLIC_CI_COMMIT_REF_NAME: string;
  readonly PUBLIC_CI_COMMIT_SHORT_SHA: string;
  readonly PUBLIC_IA_SUBDOMAIN: string;
  /** "true" when this build marks changed content; see `__DIFF_HIGHLIGHTS__`. */
  readonly PUBLIC_DIFF_HIGHLIGHTS: string;
}

/**
 * The Datadog SDK globals, assigned by `Telemetry.astro` because the planned
 * shared Ask AI package reads them rather than importing the SDKs itself.
 * Optional because they do not exist until that deferred script runs.
 */
interface Window {
  DD_RUM?: typeof import("@datadog/browser-rum").datadogRum;
  DD_LOGS?: typeof import("@datadog/browser-logs").datadogLogs;
}

declare module "*.astro" {
  import type { AstroComponentFactory } from "astro/runtime/server";
  const Component: AstroComponentFactory;
  export default Component;
}

/**
 * The built URL of the chunk a dynamic `import()` of the specifier loads,
 * relative to the importing chunk. Provided by `chunkUrlPlugin`; `null` under
 * the dev server and in server builds.
 */
declare module "chunk-url:*" {
  const url: string | null;
  export default url;
}

declare module "*?raw" {
  const content: string;
  export default content;
}
