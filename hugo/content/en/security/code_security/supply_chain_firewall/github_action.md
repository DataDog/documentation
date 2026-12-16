---
title: Protect CI Pipelines with the Supply Chain Firewall GitHub Action
description: Keep malicious packages out of your CI/CD runners with Datadog's GitHub Action for Supply Chain Firewall.
is_beta: true
disable_toc: false
aliases:
  - /security/code_security/dev_tool_int/scfw_github_action/
further_reading:
- link: "/security/code_security/supply_chain_firewall/"
  tag: "Documentation"
  text: "Supply Chain Firewall"
- link: "/security/code_security/supply_chain_firewall/install_cli/"
  tag: "Documentation"
  text: "Protect developer machines with the Supply Chain Firewall CLI"
- link: "https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/"
  tag: "Blog"
  text: "Introducing Supply-Chain Firewall: Protecting Developers from Malicious Open Source Packages"
- link: "https://www.datadoghq.com/blog/supply-chain-firewall-code-security/"
  tag: "Blog"
  text: "Block malicious packages across your organization with Supply Chain Firewall and Datadog Code Security"
---

The [Supply Chain Firewall GitHub Action][5] installs Datadog's [Supply Chain Firewall][1] (SCFW) and configures it to inspect supported package manager commands in all subsequent steps of a job. When the action is active, SCFW inspects each supported package manager command before it runs.

## Prerequisites

- A Datadog API key and application key, stored as [GitHub encrypted secrets][2].
- A Linux or macOS runner.
- A package manager listed in the `package-managers` input: `npm`, `pip`, `poetry`, `uv`, `yarn`, `pnpm`, or `bun`.

## Usage

Add the action to a job before the steps that install packages:

```yaml
steps:
  - uses: actions/checkout@9c091bb21b7c1c1d1991bb908d89e4e9dddfe3e0 # v7.0.0

  - uses: DataDog/supply-chain-firewall-action@0b13b8512cc027beefd27a97bbb175cd54e1a76b # v2.0.0
    with:
      package-managers: npm,pip
      dd-api-key: ${{ secrets.DD_API_KEY }}
      dd-app-key: ${{ secrets.DD_APP_KEY }}
      dd-site: {{< region-param key="dd_site" >}}

  # npm and pip commands are inspected by SCFW before they run.
  # Malicious packages are blocked; other installs proceed normally.
  - run: pip install -r requirements.txt
  - run: npm install
```

When SCFW blocks an installation, the step fails because `error-on-block` is `true` by default. To see blocked and allowed installations across your pipelines, open the [SCFW Explorer][3].

### Cache the `SCFW_HOME` directory

Caching `SCFW_HOME` avoids re-fetching verifier data on each run:

```yaml
steps:
  - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
    with:
      path: ~/.scfw
      key: scfw-${{ runner.os }}

  - uses: DataDog/supply-chain-firewall-action@0b13b8512cc027beefd27a97bbb175cd54e1a76b # v2.0.0
    with:
      scfw-home: ~/.scfw
      dd-api-key: ${{ secrets.DD_API_KEY }}
      dd-app-key: ${{ secrets.DD_APP_KEY }}
```

### Control how SCFW handles warnings

In CI, SCFW can't prompt for confirmation, so it blocks warning-level findings by default. To change this for a workflow, set the `SCFW_ON_WARNING` environment variable to `allow` or `block` on the step that runs the package manager command:

```yaml
steps:
  - run: npm install
    env:
      SCFW_ON_WARNING: allow
```

To change this for your organization, set `behaviours.non_interactive_block_on_warning` in your [organization policy][4]. In non-interactive environments, the organization policy takes precedence over `SCFW_ON_WARNING`.

## How it works

1. **Install**: The action downloads the SCFW binary for the runner's operating system and architecture from the SCFW GitHub release, and verifies it against the release's SHA-256 checksum manifest.

2. **Wrap**: For each package manager in `package-managers`, the action writes a thin wrapper script to a temporary directory and prepends that directory to `PATH`. All subsequent steps that invoke those package managers are routed through SCFW.

   Activating a Python virtual environment, such as with `source .venv/bin/activate`, takes precedence over the SCFW wrappers for the remainder of that step. Use `scfw run -- pip install ...` explicitly for commands that run inside virtual environments.

3. **Configure**: Environment variables such as `DD_API_KEY`, `DD_APP_KEY`, `DD_SITE`, and `SCFW_HOME` are written to `GITHUB_ENV` so they are available to subsequent steps.

   Environment variables written to `GITHUB_ENV` are accessible to all subsequent steps in the job, including third-party actions that run after this one. If you supply `dd-api-key` or `dd-app-key`, audit the actions that follow in your workflow.

## Inputs

| Input | Description | Default |
|-------|-------------|---------|
| `version` | The SCFW release to install. Use `"latest"` or pin to a specific v4 or later release (for example, `"4.0.0"`). | `latest` |
| `package-managers` | Comma-separated list of package managers to inspect. Supported: `npm`, `pip`, `poetry`, `uv` (SCFW 4.2.0 or later), `yarn`, `pnpm`, and `bun` (SCFW 4.2.1 or later). | `npm,pip,poetry` |
| `error-on-block` | Fail the workflow step with a non-zero exit code when an installation is blocked. | `true` |
| `dd-api-key` | Datadog API key used for policy evaluation and reporting. Use `${{ secrets.DD_API_KEY }}`. | Required |
| `dd-app-key` | Datadog application key used for policy evaluation and reporting. Use `${{ secrets.DD_APP_KEY }}`. | Required |
| `dd-site` | Your Datadog site ({{< region-param key="dd_site" code="true" >}}). | `datadoghq.com` |
| `scfw-home` | Directory for SCFW's local cache. Point this at a cached directory to speed up verifier data fetches across runs. | Temporary directory |
| `debug` | When `"true"`, enables local SCFW debug logs. Debug logs can include API request and response bodies, so review workflow logs before sharing them. | `false` |

## Outputs

| Output | Description |
|--------|-------------|
| `scfw-version` | The installed version of Supply Chain Firewall. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/supply-chain-firewall
[2]: https://docs.github.com/en/actions/security-for-github-actions/security-guides/using-secrets-in-github-actions
[3]: /security/code_security/supply_chain_firewall/#investigate-installation-outcomes
[4]: /security/code_security/supply_chain_firewall/#policy-schema
[5]: https://github.com/DataDog/supply-chain-firewall-action
