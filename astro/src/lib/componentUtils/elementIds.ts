// Element ids must stay the same from build to build: saved state (such as a
// stepper's progress) and deep links depend on them. An id may change when
// content above it changes, but never on its own.

// Per-scope counters, keyed by block name or base id. A scope is one page
// render, so counting restarts on every page.
const counters = new WeakMap<object, Map<string, number>>();

function count(scope: object, key: string): number {
  let scopeCounters = counters.get(scope);
  if (!scopeCounters) {
    scopeCounters = new Map();
    counters.set(scope, scopeCounters);
  }
  const n = (scopeCounters.get(key) ?? 0) + 1;
  scopeCounters.set(key, n);
  return n;
}

/**
 * Returns `<block>-1`, `<block>-2`, and so on, numbered in call order within
 * `scope`. Use it only where calls run in document order, such as Markdoc
 * transforms, with `markdocIdScope(config)` as the scope.
 */
export function nextElementId(scope: object, bemBlock: string): string {
  return `${bemBlock}-${count(scope, bemBlock)}`;
}

/**
 * The scope for `nextElementId` in a Markdoc transform. Markdoc copies the
 * config for each transform call and for partials, but the copies share
 * `ctx`, which Astro creates fresh for every page render.
 */
export function markdocIdScope(config: { ctx?: object }): object {
  return config.ctx ?? config;
}

/**
 * Returns `<block>-<hash of content>`. The second and later ids with the
 * same content in `scope` get `-2`, `-3`, and so on. Use it in Astro
 * components, whose render order can vary between builds, with
 * `Astro.locals` as the scope. Only identical content can trade ids, which
 * changes nothing on the page.
 */
export function contentElementId(
  scope: object,
  bemBlock: string,
  content: string,
): string {
  const id = `${bemBlock}-${hashContent(content)}`;
  const n = count(scope, id);
  return n === 1 ? id : `${id}-${n}`;
}

// 32-bit FNV-1a, as 8 hex digits. Not cryptographic: it only needs to be
// fast and spread similar content apart.
export function hashContent(content: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < content.length; i++) {
    h ^= content.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
