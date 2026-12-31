#!/usr/bin/env node
/**
 * Builds ./data/reference/functions.json, the VRL/DPL function reference rendered by
 * layouts/shortcodes/vrl-functions.html.
 *
 * Upstream generates this documentation from the Rust function definitions and commits the
 * result, so this script reads those JSON files instead of exporting CUE:
 *
 *   vectordotdev/vrl    docs/generated/*.json   VRL stdlib
 *   vectordotdev/vector docs/generated/*.json   Vector-specific functions
 *
 * `make vector_data` sparse-clones both into ./integrations_data/extracted.
 */
const fs = require('fs');
const path = require('path');

const SOURCES = [
  {repo: 'vrl', dir: './integrations_data/extracted/vrl/docs/generated'},
  {repo: 'vector', dir: './integrations_data/extracted/vector/docs/generated'},
];
const OUTPUT = './data/reference/functions.json';
// Floor the number of functions so a partial or failed checkout can't quietly shrink the page.
const MIN_FUNCTIONS = 180;

function fail(message) {
  console.error(`build-vrl-functions: ${message}`);
  process.exit(1);
}

function readFunctions(source) {
  if (!fs.existsSync(source.dir)) {
    fail(`${source.dir} not found. Run 'make vector_data' so the ${source.repo} checkout exists.`);
  }
  const files = fs.readdirSync(source.dir).filter((f) => f.endsWith('.json')).sort();
  if (files.length === 0) {
    fail(`no JSON files in ${source.dir}`);
  }
  return files.map((file) => {
    const filePath = path.join(source.dir, file);
    let fn;
    try {
      fn = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    } catch (e) {
      fail(`${filePath} is not valid JSON - ${e.message}`);
    }
    if (!fn.name || !fn.category) {
      fail(`${filePath} is missing a name or category`);
    }
    return {source, fn};
  });
}

const byName = new Map();
SOURCES.flatMap(readFunctions).forEach(({source, fn}) => {
  const existing = byName.get(fn.name);
  if (existing) {
    console.warn(`build-vrl-functions: ${fn.name} is defined in both ${existing.source.repo} and ${source.repo}; using ${source.repo}`);
  }
  byName.set(fn.name, {source, fn});
});

if (byName.size < MIN_FUNCTIONS) {
  fail(`only found ${byName.size} functions, expected at least ${MIN_FUNCTIONS}`);
}

// Group by category and sort, so the output is stable and the diff is reviewable.
const funcsdata = {};
[...byName.keys()].sort().forEach((name) => {
  const fn = byName.get(name).fn;
  // The shortcode passes examples[].return to `highlight`, which takes a string.
  (fn.examples || []).forEach((ex) => {
    if ('return' in ex) {
      ex.return = JSON.stringify(ex.return);
    }
  });
  (funcsdata[fn.category] = funcsdata[fn.category] || []).push(fn);
});

const sorted = {};
Object.keys(funcsdata).sort().forEach((category) => {
  sorted[category] = funcsdata[category];
});

// Write to a temp file and move it into place, so a failure leaves the committed file intact.
const tmp = `${OUTPUT}.tmp`;
fs.writeFileSync(tmp, `${JSON.stringify(sorted, null, 2)}\n`, 'utf8');
fs.renameSync(tmp, OUTPUT);

console.log(`build-vrl-functions: wrote ${byName.size} functions in ${Object.keys(sorted).length} categories to ${OUTPUT}`);
