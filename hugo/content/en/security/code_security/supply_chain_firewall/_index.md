---
title: Supply Chain Firewall
description: Block malicious and recently published open source packages at install time with Datadog's Supply Chain Firewall.
disable_toc: false
aliases:
  - /security/code_security/software_composition_analysis/supply_chain_firewall/
further_reading:
- link: "https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/"
  tag: "Blog"
  text: "Introducing Supply-Chain Firewall: Protecting Developers from Malicious Open Source Packages"
---

Supply Chain Firewall (SCFW) prevents malicious open source packages from entering your development environments at the point of installation, before they reach repositories or CI/CD pipelines.

SCFW wraps supported package manager commands. The CLI supports `npm`, `pip`, and `poetry`, and the GitHub Action also supports `uv`, `pnpm`, `yarn`, and `bun`. SCFW evaluates each package in an installation command in this order:

1. The [custom allow and block policies](#organization-policies) you configure for your organization.
1. The Datadog Security Research [threat intelligence feed][1] of known-malicious and compromised open source packages.
1. Vulnerability advisories, such as GitHub security advisories. Vulnerability advisories produce only warnings.

Based on these checks, SCFW produces one of three outcomes for the command:

- **Allow**: No issues are found, and the installation proceeds normally.
- **Warn**: Reports non-critical findings and prompts you to confirm whether to proceed.
- **Block**: Reports a critical finding, generally indicating that a package is known to be malicious, and blocks the installation with an actionable message explaining why.

## How it works

1. You run a package manager command, such as `npm install react`, directly or through a shell alias.
1. SCFW collects the packages the command would install.
1. SCFW evaluates the packages and reports Allow, Warn, or Block.
1. If the outcome is Allow, or you confirm a Warn, the installation proceeds. If the outcome is Block, no changes are made.
1. If your CLI is connected to Datadog, SCFW reports the outcome to the [SCFW Explorer](#investigate-installation-outcomes). SCFW sends only package metadata (ecosystem, name, version, and artifact source) and the command that ran, never package source code.

SCFW evaluates packages in one of two evaluation modes:

- **Datadog**: Used when your Datadog API and application keys are available. SCFW evaluates packages with Datadog, including the Datadog Security Research threat intelligence feed and your organization policy, and reports outcomes to Datadog.
- **Local**: Used when no Datadog keys are available. SCFW evaluates packages against public data sources, including the [malicious packages dataset][1] and OSV.dev, and doesn't report to Datadog. Organization policies and the SCFW Explorer are not available.

## Prerequisites

- macOS or a common Linux distribution. Windows is not supported.
- For Datadog evaluation mode, a Datadog API key and application key. See [Configure your environment](/security/code_security/supply_chain_firewall/install_cli/#configure-your-environment).
- Package manager versions listed in [Compatibility](#compatibility).
- SCFW 4.0.0 or later.

## Capabilities

SCFW includes the following capabilities:

{{< card-grid card_width="220px" >}}
  {{< image-card href="/security/code_security/supply_chain_firewall/install_cli/#install-the-cli" title="Block malicious packages" subtitle="Stop known-malicious and compromised packages before they are installed." >}}
  {{< image-card href="#policy-schema" title="Control recently published packages" subtitle="Block, warn about, or allow package versions published within a set time window." >}}
  {{< image-card href="#organization-policies" title="Set allow and block rules" subtitle="Apply organization-wide policies to specific packages and versions." >}}
  {{< image-card href="/security/code_security/supply_chain_firewall/install_cli/#install-the-cli" title="Allow, warn, or block installs" subtitle="Get an outcome and an actionable message for every install." >}}
  {{< image-card href="/security/code_security/supply_chain_firewall/github_action/" title="Protect CI pipelines" subtitle="Inspect package installs on CI runners with the GitHub Action." >}}
  {{< image-card href="#investigate-installation-outcomes" title="Audit every outcome" subtitle="Search installation outcomes across developer machines and CI in the SCFW Explorer." >}}
{{< /card-grid >}}

## Supported package managers

SCFW inspects installation commands for the following package managers:

### CLI

{{< card-grid card_width="150px" >}}
  {{< image-card href="#compatibility" src="integrations_logos/npm_avatar.svg" alt="npm" title="npm" subtitle="7.0 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/pip_avatar.svg" alt="pip" title="pip" subtitle="22.2 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/poetry_avatar.svg" alt="Poetry" title="Poetry" subtitle="2.0 and later" image_width="50" >}}
{{< /card-grid >}}

### GitHub Action

{{< card-grid card_width="150px" >}}
  {{< image-card href="#compatibility" src="integrations_logos/npm_avatar.svg" alt="npm" title="npm" subtitle="7.0 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/pip_avatar.svg" alt="pip" title="pip" subtitle="22.2 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/poetry_avatar.svg" alt="Poetry" title="Poetry" subtitle="2.0 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/uv_avatar.svg" alt="uv" title="uv" subtitle="Tested with 0.13.4" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/pnpm_avatar.svg" alt="pnpm" title="pnpm" subtitle="10 to 12" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/yarn_avatar.svg" alt="Yarn" title="Yarn" subtitle="1.22 and later 1.x, and 4.x" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/bun_avatar.svg" alt="Bun" title="Bun" subtitle="1.2 and later 1.x" image_width="50" >}}
{{< /card-grid >}}

## Get started

Choose where to install SCFW:

{{< card-grid card_width="260px" >}}
  {{< image-card href="/security/code_security/supply_chain_firewall/github_action/" title="Protect CI pipelines" subtitle="Add the SCFW GitHub Action to your workflows." >}}
  {{< image-card href="/security/code_security/supply_chain_firewall/install_cli/" title="Protect developer machines" subtitle="Install the SCFW CLI on laptops and workstations." >}}
{{< /card-grid >}}

## Organization policies

Organization policies adapt SCFW to your security requirements. For example, a policy can block a package version your team doesn't trust, or allow a package your team has vetted.

Each Datadog organization has one organization policy, defined in the same organization as the SCFW API and application keys. Editing the organization policy is optional, and an admin typically sets the policy once for the whole organization.

The organization policy adds to the checks Datadog runs on each package. When the organization policy and a Datadog check disagree about a package, the organization policy takes precedence. For example, a Datadog check might flag a package as malicious while the organization policy has an allow rule for the package. In that case, SCFW allows the installation.

If a package matches both an allow rule and a block rule in the organization policy, SCFW blocks the installation.

Organization policies control two kinds of settings:

- **Behaviors**: How SCFW handles warning-level findings in non-interactive environments, and how SCFW treats recently published packages.
- **Rules**: Package versions SCFW blocks or allows, for npm and PyPI packages.

### Edit the organization policy

Edit the organization policy to block or allow specific package versions, and to change how SCFW handles warnings and recently published packages.

Editing the organization policy requires the {{< ui >}}Vulnerability Management Write{{< /ui >}} permission, `appsec_vm_write`. For more information, see [Datadog Role Permissions][6].

1. In the organization with your SCFW API and application keys, open {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Supply Chain Firewall Settings{{< /ui >}}.
1. In the {{< ui >}}Policy Configuration{{< /ui >}} editor, edit the policy YAML. For details about available fields, see the [Policy schema](#policy-schema) section.

   To discard your edits and restore the default policy, click {{< ui >}}Reset to Default{{< /ui >}}.

1. Click {{< ui >}}Save Configuration{{< /ui >}}.

### Policy schema

Organization policies follow the published [SCFW policy schema][5].

The `behaviours` and `recent_packages_behaviour` keys use British spelling.

| Field | Description |
| --- | --- |
| `schema-version` | Required. The schema version. Must be `1`. |
| `behaviours.non_interactive_block_on_warning` | (Default: `true`) Whether SCFW blocks commands with only warning-level findings in non-interactive environments, such as CI pipelines. Set to `false` to allow those commands. In non-interactive environments, this setting takes precedence over the `--allow-on-warning` and `--block-on-warning` options and the `SCFW_ON_WARNING` environment variable. |
| `behaviours.recent_packages_behaviour` | (Default: `block`) What SCFW does with packages published less than `recent_package_timeout` seconds ago. Accepts `block`, `warn`, or `allow`. |
| `behaviours.recent_package_timeout` | (Default: `86400`) Number of seconds after publication during which SCFW treats a package as recent. The default is 24 hours. |
| `policies.block` | List of rules for package versions SCFW blocks. |
| `policies.allow` | List of rules for package versions SCFW allows. |

Each rule in `policies.block` or `policies.allow` accepts these fields:

| Field | Description |
| --- | --- |
| `ecosystem` | Required. The package ecosystem. Accepts `npm` or `pypi`. |
| `package_name` | Required. The package name. |
| `package_version` | Required. A glob matching the package versions the rule applies to, such as `*` for all versions. |

### Example policy

An example policy shows how behaviors and rules fit together in one organization policy. Start from the example instead of an empty editor, and replace the placeholder package names with your own.

This example policy warns about packages published in the last 48 hours. The example also blocks every version of one npm package and allows a range of versions of one PyPI package:

```yaml
schema-version: 1
behaviours:
  non_interactive_block_on_warning: true
  recent_packages_behaviour: warn
  # 48 hours, in seconds
  recent_package_timeout: 172800
policies:
  block:
    - ecosystem: npm
      package_name: <NPM_PACKAGE_NAME>
      package_version: "*"
  allow:
    - ecosystem: pypi
      package_name: <PYPI_PACKAGE_NAME>
      package_version: "2.31.*"
```

## Investigate installation outcomes

SCFW might block a package your team needs, or allow a package you expected SCFW to block. The SCFW Explorer shows which Datadog checks and organization policy rules decided each outcome.

The SCFW Explorer includes every installation command inspected by an SCFW CLI configured with Datadog credentials.

1. Open {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Supply Chain Firewall{{< /ui >}}.

   Each row shows the outcome, the time, the package name and version, the host, and the repository.

1. (Optional) Filter installations by {{< ui >}}Outcome{{< /ui >}}, {{< ui >}}Ecosystem{{< /ui >}}, {{< ui >}}Library name{{< /ui >}}, or {{< ui >}}Host name{{< /ui >}}.
1. Click an installation to open its details.
1. In {{< ui >}}Triggered policies{{< /ui >}}, review the result of each check SCFW ran on the package. Results come from two sources:
   - **Datadog checks**: Show whether Datadog flagged the package, and the advisory behind the flag. SCFW resolves a Warn to Allow or Block before it reports the installation, so the SCFW Explorer shows only Allow and Block outcomes. A Datadog check that warns about a package still appears in {{< ui >}}Triggered policies{{< /ui >}}.
   - **Organization policy**: Shows the rule or behavior that matched, such as `policies.block: pypi/pygame@2.6.1` or `behaviours.non_interactive_block_on_warning: false`.

## Query SCFW with AI agents

The `security` toolset of the [Datadog MCP Server][7] gives AI clients access to your SCFW data. Use it to ask questions in natural language, such as which packages SCFW blocked this week or which rules your organization policy defines.

<div class="alert alert-info">The SCFW MCP tools are in Preview. Tools in Preview are available when you request the <code>security</code> toolset by name, and are not included in <code>toolsets=all</code>.</div>

To enable the tools, [set up the Datadog MCP Server][8] and add `security` to the `toolsets` parameter in the endpoint URL. For example:

```text
https://mcp.{{< region-param key="dd_site" >}}/v1/mcp?toolsets=core,security
```

The toolset includes these SCFW tools:

`search_datadog_supply_chain_firewall_reports`
: Searches installation reports, newest first. Use it to inspect allowed and blocked installations and their package, host, repository, warning, failure, and policy details. Filter with Datadog search syntax on fields such as `@outcome`, `@ecosystem`, `@package.name`, `@package.version`, `@package.manager`, `@host.name`, `@git.repository_id`, and `@has_warning`.
: *Permissions required: `Vulnerability Management Read`*

`get_datadog_supply_chain_firewall_policy`
: Returns your organization policy as YAML, including package allow and block rules and installation behavior settings.
: *Permissions required: `Vulnerability Management Read`*

For the other tools in the `security` toolset, see [Security MCP Tools][9].

## Compatibility

SCFW supports these package manager versions and subcommands:

| Package manager | Available in | Supported versions | Inspected subcommands |
|------------------|--------------|--------------------|-------------------------|
| npm | CLI, GitHub Action | 7.0 and later | `install` (including aliases) |
| pip | CLI, GitHub Action | 22.2 and later | `install` |
| Poetry | CLI, GitHub Action | 2.0 and later | `add`, `install`, `sync`, `update` |
| uv | GitHub Action | Tested with 0.13.4 | `pip install`, `pip sync`, `pip compile`, `add`, `remove`, `sync`, `lock`, `export`, `tree`, `build`, `tool install`, `tool upgrade`, `tool run` (`uvx`) |
| pnpm | GitHub Action | 10, 11, and 12 | `install`, `add`, `update`, `remove`, `dedupe`, `fetch`, `import`, `deploy`, `dlx` (`pnpx`), `create` |
| Yarn | GitHub Action | 1.22 and later 1.x releases, and 4.x | `install`, `add`, `upgrade`, `upgrade-interactive`, `create`, `global add`, `dlx`, `workspaces focus` |
| Bun | GitHub Action | 1.2 and later 1.x releases | All commands, including `bunx`, `create`, and auto-install during `bun run` |

Subcommands that don't install packages always run without inspection.

If a package manager version is below its minimum supported version, SCFW refuses to run inspected subcommands for it, rather than allowing them to run uninspected. This fail-closed behavior is intended to block known-malicious installs. Upgrade to a supported version to inspect commands normally.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/malicious-software-packages-dataset
[5]: https://raw.githubusercontent.com/DataDog/schema/main/code-security/scfw/v1.0/schema.json
[6]: /account_management/rbac/permissions/
[7]: /mcp_server/
[8]: /mcp_server/setup/
[9]: /security/mcp_server/
