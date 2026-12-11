/**
 * The open and active state of the desktop product nav, computed on the server.
 *
 * Hugo renders its main left nav closed, then sets `.open` and `.active` in the
 * browser (`getPathElement` and `hasParentLi` in `datadog-docs.js`). This
 * module reproduces the state Hugo ends up in, so the Astro nav renders it
 * directly, with no client JS and no flash.
 *
 * Levels follow Hugo's template: level 0 is a section heading, level 1 an
 * item with an icon, and levels 2 to 4 its descendants. Level 5 never renders.
 */
import type { DocsNavNode } from "./docsNavMenu";

export interface ProductSideNavState {
  /** Links Hugo marks `.active`: the current page's link and its ancestors. */
  activeIds: ReadonlySet<string>;
  /** List items Hugo marks `.open`, which shows their sub-list. */
  openIds: ReadonlySet<string>;
}

export interface ProductSideNavStateOptions {
  /**
   * Hugo highlights the Integrations item on any page with integration labels.
   * Astro has no such pages yet, so the caller says when it's on one.
   */
  isIntegrationPage?: boolean;
}

/** The deepest level Hugo renders. */
export const MAX_RENDERED_LEVEL = 4;

// HUGO_DUPLICATE: hugo/layouts/partials/nav/left-nav.html hides the sub-list of
// a level-1 or level-2 item with one of these names (`d-none`). Keep in sync.
const HIDDEN_SUB_MENU_LABELS = new Set([
  "Guides",
  "Widget Types",
  "Monitor Types",
]);

// HUGO_DUPLICATE: hugo/layouts/partials/nav/left-nav.html hides every level-4
// list unless its level-3 parent's identifier is in this list. Keep in sync.
const VISIBLE_LEVEL_4_PARENT_IDS = new Set([
  "automatic_instrumentation",
  "custom_instrumentation",
  "dyninst",
  "single_step_apm",
  "auto_dd_libraries",
  "observability_pipelines_reference_processing_language",
  "observability_pipelines_vector_configuration",
  "cloud_cost_container_cost_allocation",
  "cloud_cost_saas_cost_integrations",
  "csm_setup_enterprise",
  "csm_setup_pro",
  "csm_setup_cloud_workload_security",
  "cspm_frameworks_benchmarks",
  "cspm_findings_explorer",
  "cws_workload_security_rules",
  "otel_integrations",
  "otel_collector_configuration",
  "rum_dashboards",
  "rum_browser_setup",
  "rum_browser",
  "rum_session_replay_browser",
  "rum_session_replay_mobile",
  "rum_mobile_android",
  "rum_mobile_ios",
  "rum_mobile_flutter",
  "rum_mobile_kotlin",
  "rum_mobile_react_native",
  "rum_mobile_roku",
  "rum_mobile_unity",
  "rum_mobile_maui",
  "rum_cpp",
  "rum_electron",
  "rum_correlate_with_other_telemetry_profiling",
  "pa_analytics_explorer",
  "pa_session_replay_mobile",
  "pa_session_replay_browser",
  "cloudcraft_api_aws_accounts",
  "cloudcraft_api_azure_accounts",
  "cloudcraft_api_blueprints",
  "cloudcraft_api_budgets",
  "cloudcraft_api_users",
  "appsec_enabling_single_step",
  "appsec_enabling_tracing_libraries",
  "synthetics_platform_dashboards",
  "synthetics_private_location",
  "synthetics_results_explorer",
  "ndm_netflow",
  "dashboards_ddsql_editor_reference",
  "application_security_software_composition_analysis_setup",
  "cicd_features_tia",
  "cicd_features_parallelization",
  "application_security_code_security_setup",
  "tracing_proxies",
  "llm_obs_evaluations",
  "llm_obs_experiments",
  "llm_obs_instrumentation_agentic",
  "appsec_threats_management_setup",
  "observability_pipelines_log_volume_control",
  "observability_pipelines_dual_ship_logs",
  "observability_pipelines_archive_logs",
  "observability_pipelines_split_logs",
  "observability_pipelines_sensitive_data_redaction",
  "observability_pipelines_log_enrichment",
  "observability_pipelines_install_the_worker",
  "csm_setup_agentless_scanning",
  "observability_pipelines_generate_metrics",
  "log_explorer_calculated_fields",
  "dbm_setup_postgres",
  "dbm_setup_mysql",
  "dbm_setup_mariadb",
  "dbm_setup_sql_server",
  "dbm_setup_oracle",
  "dbm_setup_mongodb",
  "dbm_setup_clickhouse",
  "dbm_setup_documentdb",
  "sca_setup_runtime",
  "ndm_setup",
  "otel-setup-collector-exporter",
  "otel-setup-intake-endpoint",
  "otel_guides_migration",
  "otel-api-dd-sdk",
  "otel-setup-agent",
  "ide_plugins_idea",
  "ide_plugins_vscode",
  "agent_configuration_proxy",
  "catalog_set_up",
  "catalog_entity_model",
  "asm_serverless",
  "otel-setup-ddot",
  "otel-setup-other",
  "cloud_siem_custom_detection_rules",
  "cloud_siem_content_packs",
  "llm_obs_managed_evaluations",
  "llm_obs_external_evaluations",
  "cnm_analytics",
  "cloud_siem_open_cybersecurity_schema_framework",
  "cloud_siem_threat_intelligence",
  "infrastructure_livecontainers_explorer",
  "otel-dd-sdk-parent",
  "llm_obs_custom_llm_as_a_judge_evaluations",
  "ndm_profiles",
  "synthetics_notifications_template_variables",
  "dev_tool_int_mcp_server",
  "serverless_aws_lambda",
  "serverless_step_functions",
  "serverless_aws_fargate",
  "serverless_app_services",
  "serverless_container_apps",
  "serverless_azure_functions",
  "serverless_logic_apps",
  "serverless_gcr",
  "serverless_azure_database_messaging_services",
  "asm_api_security",
  "application_security_security_signals",
  "application_security_policies",
  "workload_protection_detect_and_monitor_agent_rules",
  "workload_protection_investigate_and_triage_security_signals",
  "workload_protection_detect_and_monitor_detection_and_finding_rules",
  "account_management_bill_overview",
  "account_management_partner_experience",
  "account_management_organization_groups",
]);

/**
 * True when Hugo renders `node`'s sub-list with `d-none`, so it never shows,
 * even when open.
 */
export function isSubMenuHidden(node: DocsNavNode, level: number): boolean {
  if (level === 1 || level === 2) {
    return HIDDEN_SUB_MENU_LABELS.has(node.label);
  }
  if (level === 3) {
    return !VISIBLE_LEVEL_4_PARENT_IDS.has(node.identifier);
  }
  return false;
}

export function resolveProductSideNavState(
  tree: DocsNavNode[],
  pathname: string,
  options: ProductSideNavStateOptions = {},
): ProductSideNavState {
  const path = trimSlashes(pathname);
  const renderedLinks = listRenderedLinks(tree, path);
  const match = findCurrentLink(renderedLinks, path, options);
  if (!match) {
    return { activeIds: new Set(), openIds: new Set() };
  }

  const trail = [...match.ancestors, match];
  return {
    activeIds: new Set(trail.map((link) => link.node.identifier)),
    openIds: new Set(
      trail
        .filter((link) => link.hasRenderedSubList)
        .map((link) => link.node.identifier),
    ),
  };
}

// ---------------------------------------------------------------------------
// The links Hugo renders, in document order
// ---------------------------------------------------------------------------

interface RenderedLink {
  node: DocsNavNode;
  level: number;
  /** Hugo's `data-path`: the localized URL without its anchor or edge slashes. */
  dataPath: string;
  hasRenderedSubList: boolean;
  /** Rendered links from level 1 down to this link's parent. */
  ancestors: RenderedLink[];
}

/**
 * Every link in Hugo's rendered nav, in document order, which is the order
 * Hugo's `querySelector` lookups see them in.
 */
function listRenderedLinks(tree: DocsNavNode[], path: string): RenderedLink[] {
  const links: RenderedLink[] = [];

  const visit = (
    node: DocsNavNode,
    level: number,
    ancestors: RenderedLink[],
    isInCurrentTopSection: boolean,
  ) => {
    const rendersChildren =
      node.children.length > 0 &&
      level < MAX_RENDERED_LEVEL &&
      (level < 2 || isInCurrentTopSection);
    const link: RenderedLink = {
      node,
      level,
      dataPath: trimSlashes((node.menuUrl ?? "").split("#")[0]),
      // A level-1 item always renders its sub-list element, even when empty.
      hasRenderedSubList: level === 1 || rendersChildren,
      ancestors,
    };
    links.push(link);
    if (!rendersChildren) return;
    for (const child of node.children) {
      visit(child, level + 1, [...ancestors, link], isInCurrentTopSection);
    }
  };

  // Headings without children don't render at all.
  for (const heading of tree) {
    for (const topLevelNode of heading.children) {
      visit(topLevelNode, 1, [], isCurrentTopSection(topLevelNode, path));
    }
  }
  return links;
}

/**
 * True when any entry in `node`'s subtree has the page's URL or a parent path
 * of it. Hugo renders levels 3 and 4 only under these level-1 items
 * (`left-nav.html` and `flatten-subtree-entries.html`).
 */
function isCurrentTopSection(node: DocsNavNode, path: string): boolean {
  const url = trimSlashes(node.menuUrl ?? "");
  if (url && (path === url || path.startsWith(`${url}/`))) return true;
  return node.children.some((child) => isCurrentTopSection(child, path));
}

// ---------------------------------------------------------------------------
// Hugo's `getPathElement`
// ---------------------------------------------------------------------------

function findCurrentLink(
  links: RenderedLink[],
  path: string,
  { isIntegrationPage = false }: ProductSideNavStateOptions,
): RenderedLink | undefined {
  let match = findVisibleParentPathLink(links, path);

  if (path.includes("/guide")) {
    const section = path.slice(0, path.indexOf("/guide"));
    match = links.find((link) => link.dataPath.includes(`${section}/guide`));
  }

  if (path.includes("account_management/billing")) {
    match = links.find((link) =>
      link.dataPath.includes("account_management/billing"),
    );
  }

  if (isIntegrationPage) {
    match = links.find(
      (link) => link.level === 1 && link.dataPath.includes("integrations"),
    );
  }

  // Hugo matches `security/default_rules` pages by the URL hash, which the
  // server never sees. Those pages use the normal path match instead.

  if (path.includes("workflows/actions_catalog")) {
    const workflows = links.find(
      (link) => link.level === 1 && link.dataPath.includes("workflows"),
    );
    match = links.find(
      (link) =>
        workflows !== undefined &&
        link.ancestors.includes(workflows) &&
        link.dataPath.includes("workflows/actions_catalog"),
    );
  }

  return match;
}

/**
 * Hugo's `getVisibleParentPath`: the link for the exact path, or else for the
 * first four path segments, then three, two, and one.
 */
function findVisibleParentPathLink(
  links: RenderedLink[],
  path: string,
): RenderedLink | undefined {
  const linkFor = (dataPath: string) =>
    links.find((link) => link.dataPath === dataPath);

  let match = linkFor(path);
  const segments = path.split("/");
  for (let segmentCount = 4; !match && segmentCount > 0; segmentCount--) {
    match = linkFor(segments.slice(0, segmentCount).join("/"));
  }
  return match;
}

function trimSlashes(value: string): string {
  return value.replace(/^\/+|\/+$/g, "");
}
