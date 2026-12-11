/**
 * Page-time view helpers for the API docs. These convert the API spec
 * data into the shapes needed by the rendering components.
 *
 * Walks the parsed OpenAPI specs directly and assembles the `EndpointData`
 * and `ApiCategory` view shapes that rendering components consume. Results
 * are memoized per-locale (categories) and per `(locale, slug)` pair
 * (endpoints) to avoid re-walking on each call within a build.
 *
 * The private helpers below follow a naming convention designed to make
 * the spec-to-view relationships explicit:
 *
 *   - `collect<Entity>From<Source>` — walks `<Source>` to produce a list
 *     of `<Entity>`. The looped entity is `<Source>`; the entity being
 *     built is `<Entity>`. e.g. `collectCategoryMetadataFromSpecTags` walks
 *     a spec's `tags[]` and builds `CategoryMetadata` records.
 *
 *   - `group<Entity>By<Key>` — walks `<Entity>` once and returns a
 *     `<Key> -> <Entity>[]` map. e.g. `groupOperationStubsByCategorySlug`
 *     walks every raw operation and groups stubs by their category slug.
 *
 *   - `build<View>` / `extract<X>For<Y>` — single-record assembly.
 */

import { DEFAULT_LOCALE, LOCALES, type Locale } from "@lib/i18n/locale";
import { API_VERSIONS, getOpenApiDocument } from "./specParser";
import type { OpenAPIV3 } from "openapi-types";
import {
  getRegions,
  getRegionHosts,
  buildApiUrlFromServers,
} from "./regionResolver";
import {
  getTranslationOverlay,
  translateAction,
  translateTag,
} from "./translationsLoader";
import {
  splitParameters,
  extractCurlExamples,
  type CurlExample,
  extractRequestBody,
  extractResponses,
  extractPermissions,
  extractPermissionsMatch,
  extractOauthScopes,
  extractOauthScopesMatch,
  buildCurlByRegion,
  buildPlaintextCurl,
  buildRunCommandByRegion,
} from "./operationBuilder";
import { paramsToFields } from "./refResolver";
import { toCategorySlug, toOperationSlug } from "./categorySlug";
import {
  getDisplayNames,
  relabelCaption,
  resolveLabel,
  toOperationKey,
} from "./displayNames";
import { toScopeAnchor } from "./scopesBuilder";
import {
  getCodeExamplesForOperation,
  getLanguageRunInfo,
} from "./codeExampleLoader";
import {
  getRequestFileExamples,
  type RequestFileExamples,
} from "./requestFileLoader";
import type { CodeExampleEntry, CodeExampleSet } from "./schemas/codeExamples";
import type { ApiVersion } from "./schemas/version";
import type { ActionTranslation } from "./schemas/translation";
import type { SplitParams } from "./schemas/params";
import type { SchemaField } from "./schemas/schemaField";
import {
  API_BASE_VERSION,
  diffVersionedSchemaFields,
  getOperationDateVersions,
  projectOperationForDateVersion,
  versionSdkCodeExamples,
} from "./apiVersioning";
import type {
  ApiOperationStub,
  ApiOperationView,
  ApiCategory,
  ApiCategoryStub,
  EndpointData,
  RequestBodyData,
  EndpointVersionContent,
} from "./schemas/views";

const HTTP_METHODS = [
  "get",
  "post",
  "put",
  "patch",
  "delete",
  "head",
  "options",
] as const;

const categoriesCache = new Map<Locale, ApiCategory[]>();
const operationViewCache = new Map<string, ApiOperationView>();

let _allOperations: RawOperation[] | null = null;
let _logicalGroups: Map<string, RawOperation[]> | null = null;

/**
 * Aggregates categories from these OpenAPI spec keys:
 *   - `tags[].name`
 *   - `tags[].description`
 *   - `paths.{path}.{method}.tags` (first tag → category slug)
 *   - `paths.{path}.{method}.operationId`
 *   - `paths.{path}.{method}.summary`
 *   - `paths.{path}.{method}.x-menu-order`
 */
export async function getCategoriesView(
  lang: Locale = DEFAULT_LOCALE,
): Promise<ApiCategory[]> {
  if (!LOCALES.includes(lang)) lang = DEFAULT_LOCALE;
  const cached = categoriesCache.get(lang);
  if (cached) return cached;
  const built = buildCategories(lang);
  categoriesCache.set(lang, built);
  return built;
}

/**
 * Lightweight variant of `getCategoriesView` that drops each category's
 * `operations` array. Use for callers that render only the category list
 * (e.g. the side nav on pages outside any category, or the side nav's
 * always-visible category links). Reads the same memoized result as
 * `getCategoriesView`, so calling both in the same build is free.
 */
export async function getCategoryStubsView(
  lang: Locale = DEFAULT_LOCALE,
): Promise<ApiCategoryStub[]> {
  const all = await getCategoriesView(lang);
  return all.map(({ operations: _operations, ...stub }) => stub);
}

/**
 * Filters the category list from `getCategoriesView` by slug. Reads the
 * same OpenAPI keys as `getCategoriesView`.
 */
export async function getCategoryViewBySlug(
  slug: string,
  lang: Locale = DEFAULT_LOCALE,
): Promise<ApiCategory | undefined> {
  const all = await getCategoriesView(lang);
  return all.find((c) => c.slug === slug);
}

/**
 * Aggregates one logical operation's detail. A logical operation collapses
 * every API version that shares a `(category, summary)` (e.g. v1 and v2 of
 * `list-all-aws-integrations`) into a single view with one variant per
 * version, ordered newest-first. The same OpenAPI keys feed each variant:
 *
 *   - `servers` (top-level, fallback for region URLs)
 *   - `paths.{path}.parameters` and `paths.{path}.{method}.parameters`
 *     (with `in`, `name`, `required`, `schema`, `example`, `$ref`)
 *   - `paths.{path}.{method}.operationId`
 *   - `paths.{path}.{method}.summary`
 *   - `paths.{path}.{method}.description`
 *   - `paths.{path}.{method}.deprecated`
 *   - `paths.{path}.{method}.tags` (first tag → category slug)
 *   - `paths.{path}.{method}.servers`
 *   - `paths.{path}.{method}.security` (AuthZ → OAuth scopes)
 *   - `paths.{path}.{method}.x-unstable`
 *   - `paths.{path}.{method}.x-permission.permissions`
 *   - `paths.{path}.{method}.requestBody`
 *     (`content['application/json'].{schema, example, examples}`,
 *      `required`, `description`)
 *   - `paths.{path}.{method}.responses.{statusCode}`
 *     (`description`, `content['application/json'].{schema, example, examples}`)
 */
export async function getOperationView(
  catSlug: string,
  opSlug: string,
  lang: Locale = DEFAULT_LOCALE,
): Promise<ApiOperationView | undefined> {
  if (!LOCALES.includes(lang)) lang = DEFAULT_LOCALE;
  const key = `${lang}:${catSlug}:${opSlug}`;
  const cached = operationViewCache.get(key);
  if (cached) return cached;

  const group = getLogicalOperationGroups().get(`${catSlug}:${opSlug}`);
  if (!group || group.length === 0) return undefined;

  const variants = group.map((op) => buildEndpoint(op, lang));
  const view: ApiOperationView = {
    slug: opSlug,
    summary: variants[0].summary,
    deprecated: variants.every((v) => v.deprecated),
    variants,
  };
  operationViewCache.set(key, view);
  return view;
}

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

/**
 * Operation extensions used to drive the docs UI. None are part of the
 * OpenAPI 3.x base type, so we widen `OperationObject` here. `operationId`
 * is also narrowed to required because `getAllOperations` filters out any
 * operation that lacks one.
 */
type ApiOperationObject = Omit<OpenAPIV3.OperationObject, "operationId"> & {
  operationId: string;
  "x-permission"?: { permissions?: string[]; operator?: string };
  "x-unstable"?: boolean | string;
  "x-menu-order"?: number;
};

interface RawOperation {
  version: ApiVersion;
  pathStr: string;
  method: string;
  operation: ApiOperationObject;
  pathItem: OpenAPIV3.PathItemObject;
  primaryTag: string;
  categorySlug: string;
}

interface CategoryMetadata {
  name: string;
  slug: string;
  description: string;
}

/* ------------------------------------------------------------------ */
/*  Raw operation collection                                           */
/* ------------------------------------------------------------------ */

/**
 * Memoized entry point. Returns every operation across every version of
 * the spec as a flat list of `RawOperation` records.
 */
function getAllOperations(): RawOperation[] {
  if (_allOperations) return _allOperations;
  _allOperations = collectRawOperationsFromAllSpecs();
  return _allOperations;
}

/** Walks every API version's spec and collects their operations. */
function collectRawOperationsFromAllSpecs(): RawOperation[] {
  const result: RawOperation[] = [];
  for (const version of API_VERSIONS) {
    result.push(...collectRawOperationsFromSpec(version));
  }
  return result;
}

/**
 * Walks every `paths.{path}.{method}` in a single spec and emits a
 * `RawOperation` for each well-formed operation. Skips operations that
 * lack tags or an `operationId` (they can't be linked or categorized).
 */
function collectRawOperationsFromSpec(version: ApiVersion): RawOperation[] {
  const spec = getOpenApiDocument(version);
  const paths = spec.paths;
  if (!paths) return [];

  const result: RawOperation[] = [];
  for (const [pathStr, pathItem] of Object.entries(paths)) {
    if (!pathItem) continue;
    result.push(
      ...collectRawOperationsFromPathItem(version, pathStr, pathItem),
    );
  }
  return result;
}

/**
 * Walks the HTTP methods on a single path item and emits a `RawOperation`
 * for each one that's defined and well-formed.
 */
function collectRawOperationsFromPathItem(
  version: ApiVersion,
  pathStr: string,
  pathItem: OpenAPIV3.PathItemObject,
): RawOperation[] {
  const result: RawOperation[] = [];
  for (const method of HTTP_METHODS) {
    const operation = pathItem[method];
    if (!operation) continue;
    if (!operation.tags || operation.tags.length === 0) continue;
    if (!operation.operationId) continue;

    const primaryTag = operation.tags[0];
    const categorySlug = toCategorySlug(primaryTag);

    result.push({
      version,
      pathStr,
      method,
      operation: operation as ApiOperationObject,
      pathItem,
      primaryTag,
      categorySlug,
    });
  }
  return result;
}

/* ------------------------------------------------------------------ */
/*  Operation slug + grouping helpers                                  */
/* ------------------------------------------------------------------ */

/**
 * Returns the URL slug for an operation, derived from its summary
 * (e.g. `list-all-aws-integrations`). When two operations in the same
 * category share a summary across versions (e.g. v1 + v2 of "List all
 * AWS integrations"), both produce the same slug — they're variants of
 * one logical operation and render as version tabs on a single page.
 */
function getOpSlug(op: RawOperation): string {
  return toOperationSlug(op.operation.summary ?? "");
}

/** The operation's `x-displayName`, shared across its version variants. */
function getDisplaySummary(op: RawOperation): string | undefined {
  return getDisplayNames().operationSummariesByKey.get(
    toOperationKey(op.primaryTag, op.operation.summary ?? ""),
  );
}

/**
 * The operation's `x-unstable` value, or `undefined` when it has none or is
 * deprecated. The API team treats an operation with both flags as
 * deprecated, so it shows only the deprecation status, not Preview.
 */
function getUnstableValue(
  operation: ApiOperationObject,
): boolean | string | undefined {
  if (operation.deprecated === true) return undefined;
  return operation["x-unstable"];
}

/** Compare versions newest-first: `v2 < v1` returns -1. */
function compareVersionsNewestFirst(a: ApiVersion, b: ApiVersion): number {
  return versionOrdinal(b) - versionOrdinal(a);
}

function versionOrdinal(v: ApiVersion): number {
  return Number(v.slice(1));
}

/**
 * Groups every `RawOperation` by its logical `<categorySlug>:<opSlug>` key.
 * Each group's operations are ordered newest version first. A group with
 * a single member is the common case; multi-member groups (v1 + v2 of the
 * same logical operation) drive the version-tabs UI on the operation page.
 */
function getLogicalOperationGroups(): Map<string, RawOperation[]> {
  if (_logicalGroups) return _logicalGroups;
  const groups = new Map<string, RawOperation[]>();
  for (const op of getAllOperations()) {
    const key = `${op.categorySlug}:${getOpSlug(op)}`;
    const list = groups.get(key);
    if (list) {
      list.push(op);
    } else {
      groups.set(key, [op]);
    }
  }
  for (const list of groups.values()) {
    list.sort((a, b) => compareVersionsNewestFirst(a.version, b.version));
  }
  _logicalGroups = groups;
  return groups;
}

/* ------------------------------------------------------------------ */
/*  Category assembly                                                  */
/* ------------------------------------------------------------------ */

function buildCategories(lang: Locale): ApiCategory[] {
  const allMetadata = collectAllCategoryMetadata(lang);
  const stubsByCategorySlug = groupOperationStubsByCategorySlug(lang);

  const categories: ApiCategory[] = allMetadata.map((meta) => {
    const operations = stubsByCategorySlug.get(meta.slug) ?? [];
    operations.sort(compareOperationStubsByMenuOrder);
    return {
      name: meta.name,
      slug: meta.slug,
      description: meta.description,
      operations,
    };
  });
  categories.sort(compareCategoriesByName);
  return categories;
}

/**
 * Returns one `CategoryMetadata` per known category. The primary source is
 * `tags[]` across every spec; operations whose tag never appears in
 * `tags[]` produce a minimal implicit meta so they still get a category
 * page.
 */
function collectAllCategoryMetadata(lang: Locale): CategoryMetadata[] {
  const bySlug = new Map<string, CategoryMetadata>();

  for (const version of API_VERSIONS) {
    for (const meta of collectCategoryMetadataFromSpecTags(version, lang)) {
      if (!bySlug.has(meta.slug)) {
        bySlug.set(meta.slug, meta);
      }
    }
  }

  for (const meta of collectImplicitCategoryMetadataFromOperations(
    bySlug,
    lang,
  )) {
    bySlug.set(meta.slug, meta);
  }

  return Array.from(bySlug.values());
}

/**
 * Walks `tags[]` in one spec and emits a `CategoryMetadata` for each tag,
 * applying the translation overlay.
 */
function collectCategoryMetadataFromSpecTags(
  version: ApiVersion,
  lang: Locale,
): CategoryMetadata[] {
  const spec = getOpenApiDocument(version);
  const overlay = getTranslationOverlay(version, lang);
  const tags = spec.tags ?? [];

  const result: CategoryMetadata[] = [];
  for (const tag of tags) {
    const slug = toCategorySlug(tag.name);
    const translated = translateTag(overlay, slug, {
      name: getDisplayNames().categoryNamesBySlug.get(slug) ?? tag.name,
      description: tag.description,
    });
    result.push({
      name: translated.name,
      slug,
      description: translated.description ?? "",
    });
  }
  return result;
}

/**
 * Walks every operation and emits a minimal `CategoryMetadata` for any
 * category slug not already in `alreadyDefined`. This covers categories
 * referenced by an operation's first tag that have no matching entry in
 * any spec's `tags[]`.
 */
function collectImplicitCategoryMetadataFromOperations(
  alreadyDefined: Map<string, CategoryMetadata>,
  lang: Locale,
): CategoryMetadata[] {
  const seen = new Set<string>(alreadyDefined.keys());
  const result: CategoryMetadata[] = [];
  for (const op of getAllOperations()) {
    if (seen.has(op.categorySlug)) continue;
    seen.add(op.categorySlug);
    const overlay = getTranslationOverlay(op.version, lang);
    const translated = translateTag(overlay, op.categorySlug, {
      name:
        getDisplayNames().categoryNamesBySlug.get(op.categorySlug) ??
        op.primaryTag,
    });
    result.push({
      name: translated.name,
      slug: op.categorySlug,
      description: "",
    });
  }
  return result;
}

/**
 * Walks every logical operation group and groups stubs by category slug.
 * Each logical group becomes one stub regardless of how many version
 * variants it contains. Categories without operations don't appear as
 * keys. Caller is responsible for sorting each list.
 */
function groupOperationStubsByCategorySlug(
  lang: Locale,
): Map<string, ApiOperationStub[]> {
  const stubsByCategorySlug = new Map<string, ApiOperationStub[]>();
  for (const group of getLogicalOperationGroups().values()) {
    const stub = buildOperationStub(group, lang);
    const categorySlug = group[0].categorySlug;
    const list = stubsByCategorySlug.get(categorySlug);
    if (list) {
      list.push(stub);
    } else {
      stubsByCategorySlug.set(categorySlug, [stub]);
    }
  }
  return stubsByCategorySlug;
}

/**
 * Builds a stub for one logical operation. The latest variant supplies
 * the identifiers and labels; `versions` lists every variant ordered
 * newest-first. `menuOrder` takes the minimum across variants so a
 * lower-numbered v1 doesn't sink a v2-prominent operation in the nav.
 */
function buildOperationStub(
  group: RawOperation[],
  lang: Locale,
): ApiOperationStub {
  const latest = group[0];
  const overlay = getTranslationOverlay(latest.version, lang);
  const operationId: string = latest.operation.operationId;
  const action = translateAction(overlay, operationId);
  const menuOrder = group.reduce(
    (min, op) => Math.min(min, op.operation["x-menu-order"] ?? 999),
    Infinity,
  );
  // The category landing page summarizes each endpoint using its primary
  // (newest) version — the one shown as the active tab on the operation page.
  const spec = getOpenApiDocument(latest.version);
  return {
    operationId,
    summary: resolveLabel(
      action.summary,
      getDisplaySummary(latest),
      latest.operation.summary ?? "",
    ),
    slug: getOpSlug(latest),
    menuOrder: Number.isFinite(menuOrder) ? menuOrder : 999,
    versions: group.map((op) => op.version),
    method: latest.method.toUpperCase(),
    deprecated: latest.operation.deprecated === true,
    unstable: !!getUnstableValue(latest.operation),
    regionUrls: buildRegionUrlsForOperation(spec, latest),
  };
}

function compareOperationStubsByMenuOrder(
  a: ApiOperationStub,
  b: ApiOperationStub,
): number {
  return a.menuOrder - b.menuOrder || a.summary.localeCompare(b.summary);
}

function compareCategoriesByName(a: ApiCategory, b: ApiCategory): number {
  return a.name.localeCompare(b.name);
}

/* ------------------------------------------------------------------ */
/*  Endpoint assembly                                                  */
/* ------------------------------------------------------------------ */

function buildEndpoint(op: RawOperation, lang: Locale): EndpointData {
  const spec = getOpenApiDocument(op.version);
  const overlay = getTranslationOverlay(op.version, lang);
  const operationId: string = op.operation.operationId;
  const action = translateAction(overlay, operationId);

  const displaySummary = getDisplaySummary(op);
  const summary: string = resolveLabel(
    action.summary,
    displaySummary,
    op.operation.summary ?? "",
  );
  const description: string =
    action.description ?? op.operation.description ?? "";
  const deprecated: boolean = op.operation.deprecated === true;
  const unstableValue = getUnstableValue(op.operation);
  const unstable: boolean = !!unstableValue;
  const unstableMessage: string | undefined =
    typeof unstableValue === "string" ? unstableValue : undefined;

  const permissions = extractPermissions(op.operation);
  const permissionsMatch = extractPermissionsMatch(op.operation);
  const oauthScopes = extractOauthScopes(op.operation.security);
  const oauthScopesMatch = extractOauthScopesMatch(op.operation.security);
  // The scopes page anchors each API section by its raw tag name, not by
  // the (possibly overridden) category slug.
  const oauthScopesAnchor = oauthScopes
    ? toScopeAnchor(op.primaryTag)
    : undefined;

  const regionUrls = buildRegionUrlsForOperation(spec, op);

  const params = collectParametersForOperation(spec, op);
  const requestFileExamples = getRequestFileExamples(
    op.operation.operationId,
    op.version,
    op.categorySlug,
  );
  const apiVersions = getOperationDateVersions(spec, op.operation);
  const baseOperation = apiVersions.includes(API_BASE_VERSION)
    ? projectOperationForDateVersion(spec, op.operation, API_BASE_VERSION)
    : op.operation;
  const baseOp: RawOperation = {
    ...op,
    operation: baseOperation as ApiOperationObject,
  };
  const baseContent = buildEndpointVersionContent(
    spec,
    baseOp,
    params.split,
    action,
    requestFileExamples,
    summary,
    lang === DEFAULT_LOCALE ? displaySummary : undefined,
  );

  let previousContent = baseContent;
  const dateVersions = apiVersions
    .filter((apiVersion) => apiVersion !== API_BASE_VERSION)
    .map((apiVersion) => {
      const versionedOp = {
        ...op,
        operation: projectOperationForDateVersion(
          spec,
          op.operation,
          apiVersion,
        ) as ApiOperationObject,
      };
      const currentContent = buildEndpointVersionContent(
        spec,
        versionedOp,
        params.split,
        action,
        requestFileExamples,
        summary,
        lang === DEFAULT_LOCALE ? displaySummary : undefined,
        apiVersion,
      );
      const withDiff = withSchemaVersionDiff(
        currentContent,
        previousContent,
        apiVersion,
      );
      previousContent = currentContent;
      return { apiVersion, ...withDiff };
    });

  return {
    operationId,
    summary,
    slug: getOpSlug(op),
    method: op.method.toUpperCase(),
    path: op.pathStr,
    description,
    version: op.version,
    deprecated,
    unstable,
    unstableMessage,
    permissions,
    permissionsMatch,
    oauthScopes,
    oauthScopesMatch,
    oauthScopesAnchor,
    regionUrls,
    pathParams: params.pathFields,
    queryParams: params.queryFields,
    headerParams: params.headerFields,
    ...baseContent,
    ...(dateVersions.length > 0 && { dateVersions }),
  };
}

type EndpointContent = Pick<
  EndpointData,
  "requestBody" | "responses" | "codeExamples"
>;

function buildEndpointVersionContent(
  spec: OpenAPIV3.Document,
  op: RawOperation,
  params: SplitParams,
  action: ActionTranslation,
  requestFileExamples: RequestFileExamples,
  summary: string,
  sdkCaptionLabel: string | undefined,
  apiVersionDate?: string,
): EndpointContent {
  return {
    requestBody: buildLocalizedRequestBodyForOperation(
      spec,
      op,
      action,
      requestFileExamples,
    ),
    responses: extractResponses(spec, op.operation),
    codeExamples: buildCodeExamplesForOperation(
      spec,
      op,
      params,
      extractCurlExamples(spec, op.operation, requestFileExamples),
      summary,
      sdkCaptionLabel,
      apiVersionDate,
    ),
  };
}

function withSchemaVersionDiff(
  current: EndpointContent,
  previous: EndpointContent,
  apiVersion: string,
): Omit<EndpointVersionContent, "apiVersion"> {
  const requestBody = current.requestBody
    ? {
        ...current.requestBody,
        schema: diffVersionedSchemaFields(
          current.requestBody.schema,
          previous.requestBody?.schema ?? [],
          apiVersion,
        ),
      }
    : undefined;
  const previousResponses = new Map(
    previous.responses.map((response) => [response.statusCode, response]),
  );
  const responses = current.responses.map((response) => {
    if (!response.schema) return response;
    return {
      ...response,
      schema: diffVersionedSchemaFields(
        response.schema,
        previousResponses.get(response.statusCode)?.schema ?? [],
        apiVersion,
      ),
    };
  });
  return { requestBody, responses, codeExamples: current.codeExamples };
}

/**
 * Walks the regions resolved for this operation and builds a `key -> URL`
 * map. Region resolution falls back to the spec's top-level `servers`
 * when the operation doesn't declare its own.
 */
function buildRegionUrlsForOperation(
  spec: OpenAPIV3.Document,
  op: RawOperation,
): Record<string, string> {
  const regions = getRegions(spec, op.operation);
  const hostsByRegion = getRegionHosts(spec, op.operation);
  const operationServers = op.operation?.servers ?? spec?.servers;
  const regionUrls: Record<string, string> = {};
  for (const region of regions) {
    regionUrls[region.key] = buildApiUrlFromServers(
      operationServers,
      hostsByRegion.get(region.key) ?? region.site,
      op.pathStr,
    );
  }
  return regionUrls;
}

/**
 * Merges `paths.{path}.parameters` with `paths.{path}.{method}.parameters`,
 * splits them by `in` location (path / query / header / cookie / body),
 * and converts each non-empty group into the field tree the renderer
 * consumes. Returns both forms because the split parameters are also
 * needed downstream for curl assembly.
 */
function collectParametersForOperation(
  spec: OpenAPIV3.Document,
  op: RawOperation,
): {
  split: SplitParams;
  pathFields: SchemaField[] | undefined;
  queryFields: SchemaField[] | undefined;
  headerFields: SchemaField[] | undefined;
} {
  const mergedParameters = [
    ...(op.pathItem.parameters ?? []),
    ...(op.operation.parameters ?? []),
  ];
  const split = splitParameters(spec, mergedParameters);
  return {
    split,
    pathFields:
      split.path.length > 0 ? paramsToFields(spec, split.path) : undefined,
    queryFields:
      split.query.length > 0 ? paramsToFields(spec, split.query) : undefined,
    headerFields:
      split.header.length > 0 ? paramsToFields(spec, split.header) : undefined,
  };
}

/**
 * Extracts the operation's request body and applies any `action`-level
 * translation overrides for the body description and the top-level
 * schema description.
 */
function buildLocalizedRequestBodyForOperation(
  spec: OpenAPIV3.Document,
  op: RawOperation,
  action: ActionTranslation,
  requestFileExamples: RequestFileExamples,
): RequestBodyData | undefined {
  const requestBody = extractRequestBody(
    spec,
    op.operation,
    requestFileExamples,
  );
  if (!requestBody) return undefined;

  if (action.request_description !== undefined) {
    requestBody.description = action.request_description || undefined;
  }
  if (
    action.request_schema_description !== undefined &&
    requestBody.schema.length > 0
  ) {
    requestBody.schema[0].description = action.request_schema_description;
  }
  return requestBody;
}

/**
 * Assembles the code-examples panel: the curl entries (each with per-region
 * variants) followed by any SDK examples discovered for this operation.
 */
function buildCodeExamplesForOperation(
  spec: OpenAPIV3.Document,
  op: RawOperation,
  params: SplitParams,
  curlExamples: CurlExample[],
  summary: string,
  sdkCaptionLabel: string | undefined,
  apiVersionDate?: string,
): CodeExampleSet[] {
  const sdkExamples = getCodeExamplesForOperation(
    op.operation.operationId,
    op.version,
    op.categorySlug,
  )
    .map((set) =>
      withRelabeledCaptions(set, op.operation.summary ?? "", sdkCaptionLabel),
    )
    .map((set) => withSummaryFallbackCaptions(set, summary))
    .map((set) => withRunInstructions(spec, op.operation, set));

  const examples = [
    {
      language: "curl",
      label: "Curl",
      entries: curlExamples.map((curlExample) =>
        buildCurlEntry(spec, op, params, curlExample, summary, apiVersionDate),
      ),
    },
    ...sdkExamples,
  ];
  return apiVersionDate
    ? versionSdkCodeExamples(examples, apiVersionDate, op.version)
    : examples;
}

/**
 * One curl entry. An entry with several bodies shows their curls in one
 * block, separated by a blank line, as prod does.
 */
function buildCurlEntry(
  spec: OpenAPIV3.Document,
  op: RawOperation,
  params: SplitParams,
  curlExample: CurlExample,
  summary: string,
  apiVersionDate?: string,
): CodeExampleEntry {
  const curlsByRegion = curlExample.bodies.map((body) =>
    buildCurlByRegion(
      spec,
      op.method,
      op.pathStr,
      op.operation,
      params,
      body,
      apiVersionDate,
    ),
  );
  // The HTML renders `regionVariants`, so `code` only reaches the .md.
  const plaintextCurls = curlExample.bodies.map((body) =>
    buildPlaintextCurl(
      spec,
      op.method,
      op.pathStr,
      op.operation,
      params,
      body,
      apiVersionDate,
    ),
  );

  const regionVariants: Record<string, { code: string }> = {};
  for (const regionKey of Object.keys(curlsByRegion[0] ?? {})) {
    regionVariants[regionKey] = {
      code: curlsByRegion
        .map((curlByRegion) => curlByRegion[regionKey])
        .join("\n\n"),
    };
  }

  return {
    description: curlExample.title ?? summary,
    code: plaintextCurls.join("\n\n"),
    syntax: "bash",
    regionVariants,
  };
}

function withRelabeledCaptions(
  set: CodeExampleSet,
  canonicalSummary: string,
  displayName: string | undefined,
): CodeExampleSet {
  if (!displayName) return set;
  return {
    ...set,
    entries: set.entries.map((entry) => ({
      ...entry,
      description: relabelCaption(
        entry.description,
        canonicalSummary,
        displayName,
      ),
    })),
  };
}

/**
 * Titles untitled examples (no CodeExamples.json entry) with the operation
 * summary.
 */
function withSummaryFallbackCaptions(
  set: CodeExampleSet,
  summary: string,
): CodeExampleSet {
  return {
    ...set,
    entries: set.entries.map((entry) => ({
      ...entry,
      description: entry.description || summary,
    })),
  };
}

function withRunInstructions(
  spec: OpenAPIV3.Document,
  operation: OpenAPIV3.OperationObject,
  set: CodeExampleSet,
): CodeExampleSet {
  const runInfo = getLanguageRunInfo(set.language);
  if (!runInfo) return set;
  return {
    ...set,
    instructions: {
      exampleFile: runInfo.exampleFile,
      runCommandByRegion: buildRunCommandByRegion(spec, operation, runInfo),
    },
  };
}
