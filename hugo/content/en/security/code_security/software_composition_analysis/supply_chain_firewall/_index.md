---
title: Supply Chain Firewall
description: Block malicious and recently published open source packages at install time with Datadog's Supply Chain Firewall.
disable_toc: false
further_reading:
- link: "https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/"
  tag: "Blog"
  text: "Introducing Supply-Chain Firewall: Protecting Developers from Malicious Open Source Packages"
---

{{< callout url=https://docs.google.com/forms/d/1Xqh5h1n3-jC7au2t30fdTq732dkTJqt_cb7C7T-AkPc/viewform?edit_requested=true
 btn_hidden="false" header="Join the Preview!">}}
Supply Chain Firewall is in preview. Preview access is required to use the SCFW CLI, Explorer, and organization policies.
{{< /callout >}}

Supply Chain Firewall (SCFW) prevents malicious open source packages from entering your development environments at the point of installation, before they reach repositories or CI/CD pipelines.

SCFW wraps supported package manager commands (`npm`, `pip`, `poetry`, `uv`, `pnpm`, `yarn`, and `bun`). SCFW evaluates each package in an installation command in this order:

1. The [custom allow and block policies](#organization-policies) you configure for your organization.
1. The Datadog Security Research [threat intelligence feed][1] of known-malicious and compromised open source packages.
1. Vulnerability advisories, such as GitHub security advisories. Vulnerability advisories produce only warnings.

Based on these checks, SCFW produces one of three outcomes for the command:

- **Allow**: No issues are found, and the installation proceeds normally.
- **Warn**: Reports non-critical findings and prompts you to confirm whether to proceed.
- **Block**: Reports a critical finding, generally indicating that a package is known to be malicious, and blocks the installation with an actionable message explaining why.

## How it works

1. You run a package manager command, such as `npm install react`, directly or through a shell alias.
1. SCFW collects the packages the command would install. In [wrapper mode](#wrapper-mode), SCFW resolves them before the package manager runs. In [proxy mode](#proxy-mode), SCFW evaluates each package as the package manager downloads it.
1. SCFW evaluates the packages and reports Allow, Warn, or Block.
1. If the outcome is Allow, or you confirm a Warn, the installation proceeds. If the outcome is Block, no changes are made.
1. If your CLI is connected to Datadog, SCFW reports the outcome to the [SCFW Explorer](#investigate-installation-outcomes). SCFW sends only package metadata (ecosystem, name, version, and artifact source) and the command that ran, never package source code.

SCFW evaluates packages in one of two evaluation modes, which are separate from wrapper and proxy mode:

- **Datadog**: Used when your Datadog API and application keys are available. SCFW evaluates packages with Datadog, including the Datadog Security Research threat intelligence feed and your organization policy, and reports outcomes to Datadog.
- **Local**: Used when no Datadog keys are available. SCFW evaluates packages against public data sources, including the [malicious packages dataset][1] and OSV.dev, and doesn't report to Datadog. Organization policies and the SCFW Explorer are not available.

To select a mode explicitly, set the `SCFW_MODE` environment variable to `datadog` or `local`.

## Prerequisites

- macOS or a common Linux distribution. Windows is not supported.
- For Datadog evaluation mode, a Datadog API key and application key. See [Configure your environment](#configure-your-environment).
- Package manager versions listed in [Compatibility](#compatibility).
- SCFW 4.0.0 or later. Proxy mode requires SCFW 4.2.0 or later, and pnpm, Yarn, and Bun require SCFW 4.2.1 or later.

## Capabilities

SCFW includes the following capabilities:

{{< card-grid card_width="220px" >}}
  {{< image-card href="#install-the-cli" title="Block malicious packages" subtitle="Stop known-malicious and compromised packages before they are installed." >}}
  {{< image-card href="#policy-schema" title="Control recently published packages" subtitle="Block, warn about, or allow package versions published within a set time window." >}}
  {{< image-card href="#organization-policies" title="Set allow and block rules" subtitle="Apply organization-wide policies to specific packages and versions." >}}
  {{< image-card href="#install-the-cli" title="Allow, warn, or block installs" subtitle="Get an outcome and an actionable message for every install." >}}
  {{< image-card href="/security/code_security/dev_tool_int/scfw_github_action/" title="Protect CI pipelines" subtitle="Inspect package installs on CI runners with the GitHub Action." >}}
  {{< image-card href="#investigate-installation-outcomes" title="Audit every outcome" subtitle="Search installation outcomes across developer machines and CI in the SCFW Explorer." >}}
{{< /card-grid >}}

## Supported package managers

SCFW inspects installation commands for the following package managers:

{{< card-grid card_width="150px" >}}
  {{< image-card href="#compatibility" src="integrations_logos/npm_avatar.svg" alt="npm" title="npm" subtitle="7.0 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/pip_avatar.svg" alt="pip" title="pip" subtitle="22.2 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/poetry_avatar.svg" alt="Poetry" title="Poetry" subtitle="2.0 and later" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/uv_avatar.svg" alt="uv" title="uv" subtitle="0.13.4 tested (proxy mode)" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/pnpm_avatar.svg" alt="pnpm" title="pnpm" subtitle="10 to 12 (proxy mode)" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/yarn_avatar.svg" alt="Yarn" title="Yarn" subtitle="1.22 and later (proxy mode)" image_width="50" >}}
  {{< image-card href="#compatibility" src="integrations_logos/bun_avatar.svg" alt="Bun" title="Bun" subtitle="1.2 and later (proxy mode)" image_width="50" >}}
{{< /card-grid >}}

## Quick start

Block your first malicious package in four steps:

1. [Install the CLI](#install-the-cli).
1. Run `scfw configure --alias-npm --alias-pip --alias-poetry` and restart your shell. To add Datadog credentials, see [Configure your environment](#configure-your-environment).
1. Run `scfw doctor` to confirm your setup.
1. Run `npm install <PACKAGE_NAME>`, `pip install <PACKAGE_NAME>`, or `poetry add <PACKAGE_NAME>`. SCFW inspects the command and blocks it if the package is known to be malicious.

To inspect uv, pnpm, Yarn, or Bun commands, also enable [proxy mode](#proxy-mode).

## Install the CLI

Install the SCFW CLI locally so package manager commands can be inspected before packages are installed. 

SCFW is distributed as a single Go binary with no runtime dependencies, and runs on macOS and common Linux distributions. Windows is not supported.

You can install SCFW 4.0.0 and later with Go or with a GitHub release. 

To inspect package manager commands in CI instead of locally, see the [Supply Chain Firewall GitHub Action][3].

### Install with Go

Use `go install` if you have Go 1.26.5 or later and you want the fastest path to a working CLI.

```bash
go install github.com/DataDog/supply-chain-firewall/v4/scfw@latest
```

This installs the `scfw` binary to `$(go env GOPATH)/bin`. Add that directory to your `PATH` if it isn't already there.

To confirm the installation, run `scfw --help`.

### Install with a GitHub release

Install with a GitHub release if you don't have Go installed, or if you want to pin and verify a specific release.

Download the binary for your operating system and architecture from the [latest GitHub release][2]. Before running these commands, replace the value of `scfw_expected_checksum` with the checksum published for that binary on the release page.

```bash
# Replace this placeholder with the checksum from the release page.
scfw_expected_checksum="<expected-sha256-checksum>"

# Detect the operating system used in the release artifact name.
case "$(uname -s)" in
    Darwin) scfw_os=darwin ;;
    Linux)  scfw_os=linux ;;
    *) echo "Unsupported operating system: $(uname -s)" >&2; exit 1 ;;
esac

# Detect the CPU architecture used in the release artifact name.
case "$(uname -m)" in
    x86_64)        scfw_arch=amd64 ;;
    arm64|aarch64) scfw_arch=arm64 ;;
    *) echo "Unsupported architecture: $(uname -m)" >&2; exit 1 ;;
esac

# Download the binary for the detected platform.
scfw_binary="scfw-${scfw_os}-${scfw_arch}"
curl -fLO "https://github.com/DataDog/supply-chain-firewall/releases/latest/download/${scfw_binary}"

# Calculate the downloaded binary's checksum and compare it against the published value.
scfw_actual_checksum=$(sha256sum "${scfw_binary}" | awk '{print $1}')
if [ "${scfw_actual_checksum}" != "${scfw_expected_checksum}" ]; then
    echo "Checksum verification failed" >&2
    exit 1
fi

# Install the verified binary in a directory on PATH.
chmod +x "${scfw_binary}"
sudo install "${scfw_binary}" /usr/local/bin/scfw
```

## Configure your environment

Configure SCFW to store your Datadog credentials and set up shell aliases so that supported package manager commands are automatically routed through SCFW.

```bash
scfw configure \
    --dd-api-key=<DD_API_KEY> \
    --dd-app-key=<DD_APP_KEY> \
    --dd-site=<DD_SITE> \
    --alias-npm \
    --alias-pip \
    --alias-poetry
```

The Datadog options are optional. Without them, SCFW runs in [local evaluation mode](#how-it-works). The example enables aliases for npm, pip, and poetry. To inspect uv, pnpm, Yarn, or Bun, set `SCFW_PROXY_ENABLED` to `1` and add `--alias-uv`, `--alias-pnpm`, `--alias-yarn`, or `--alias-bun`. See [Proxy mode](#proxy-mode).

The configuration command performs several distinct steps:

- Stores your API and application keys securely in your system's keychain.

   <div class="alert alert-tip">You can provide your Datadog credentials and site with the <code>DD_API_KEY</code>, <code>DD_APP_KEY</code>, and <code>DD_SITE</code> environment variables instead of passing them as flags. Environment variables take precedence over credentials stored in the system keychain.</div>

- Adds SCFW's alias configuration to your shell's rc files (whichever of `.bashrc`, `.bash_profile`, `.zshrc`, and `.zprofile` already exist). Restart your shell, or source the relevant rc file, for the aliases to take effect.

   <div class="alert alert-tip">Alias options are additive: aliases added by an earlier run remain in place unless you pass the corresponding <code>--remove-alias-*</code> option. The command manages a clearly delimited, SCFW-managed block in your shell rc files, and doesn't touch anything else in those files.</div>

- Enables log forwarding to Datadog. See [Supply Chain Firewall integration][4] for details.

The configuration command accepts these options:

| Option | Description |
| --- | --- |
| `--dd-api-key` | Datadog API key used for policy evaluation and reporting. |
| `--dd-app-key` | Datadog application key used for policy evaluation and reporting. |
| `--dd-site` | Datadog site parameter used for policy evaluation and reporting (default: `datadoghq.com`). |
| `--alias-npm` | Add a shell alias to run all npm commands through SCFW. |
| `--remove-alias-npm` | Remove the npm shell alias managed by SCFW. |
| `--alias-pip` | Add shell aliases to run all pip/pip3 commands through SCFW. |
| `--remove-alias-pip` | Remove the pip/pip3 shell aliases managed by SCFW. |
| `--alias-poetry` | Add a shell alias to run all poetry commands through SCFW. |
| `--remove-alias-poetry` | Remove the poetry shell alias managed by SCFW. |
| `--alias-uv` | Add shell aliases to run uv and uvx commands through SCFW. Requires proxy mode. |
| `--remove-alias-uv` | Remove the uv and uvx shell aliases managed by SCFW. |
| `--alias-pnpm` | Add shell aliases to run pnpm, pnpx, pn, and pnx commands through SCFW. Requires proxy mode. |
| `--remove-alias-pnpm` | Remove the pnpm, pnpx, pn, and pnx shell aliases managed by SCFW. |
| `--alias-yarn` | Add a shell alias to run yarn commands through SCFW. Requires proxy mode. |
| `--remove-alias-yarn` | Remove the yarn shell alias managed by SCFW. |
| `--alias-bun` | Add shell aliases to run bun and bunx commands through SCFW. Requires proxy mode. |
| `--remove-alias-bun` | Remove the bun and bunx shell aliases managed by SCFW. |
| `--scfw-home` | Directory SCFW can use as a local cache. |
| `--remove` | Remove all SCFW-managed configuration. |

The `--alias-uv`, `--alias-pnpm`, `--alias-yarn`, and `--alias-bun` options appear in help output only when the `SCFW_PROXY_ENABLED` environment variable is set to `1`. Aliases for these package managers route commands through SCFW, but SCFW inspects those commands only when `SCFW_PROXY_ENABLED` is set to `1` in the environment where you run them.

To check whether your credentials and aliases are configured correctly, run:

```bash
scfw doctor
```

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

## Inspect a package during install

SCFW inspects package manager commands in one of two modes. Wrapper mode is the default. Proxy mode is opt-in and is required for some package managers.

| Mode | How it works | Package managers | How to enable |
|------|--------------|------------------|---------------|
| [Wrapper mode](#wrapper-mode) | SCFW inspects the installation command before the package manager runs it. | npm, pip, poetry | Default |
| [Proxy mode](#proxy-mode) | SCFW evaluates each package as the package manager downloads it. | uv, pnpm, Yarn, and Bun (required); npm, pip, and poetry (optional) | Set `SCFW_PROXY_ENABLED` to `1` |

### Wrapper mode

After you install and configure SCFW, `npm`, `pip`, and `poetry` commands are automatically routed through SCFW. SCFW inspects the installation subcommands listed in [Compatibility](#compatibility) before the package manager runs them. Subcommands that don't install packages run without inspection.

Wrapper mode fails closed for commands it can't inspect. Without proxy mode, SCFW refuses to run these commands and prints a message that proxy mode is required:

- npm commands that fetch packages other than `install`, such as `npm ci`, `npm update`, and `npm exec`, and `npx`.
- uv, pnpm, Yarn, and Bun package operations.

To inspect those commands, use [proxy mode](#proxy-mode).

To inspect a command manually instead, prepend `scfw run --`:

```bash
scfw run -- npm install react
scfw run -- pip install -r requirements.txt
```

### Proxy mode

In proxy mode, SCFW starts a proxy that exists only for the duration of the command and evaluates each package as the package manager downloads it. Proxy mode requires SCFW 4.2.0 or later (4.2.1 or later for pnpm, Yarn, and Bun). Proxy mode is required to inspect uv, pnpm, Yarn, and Bun commands, and npm commands other than `install`, such as `npx`. For npm, pip, and poetry, it also inspects downloads that wrapper mode doesn't cover, such as those made during `poetry lock`.

To enable proxy mode, set the `SCFW_PROXY_ENABLED` environment variable to `1`:

```bash
SCFW_PROXY_ENABLED=1 scfw run -- pnpm add react
SCFW_PROXY_ENABLED=1 scfw run -- uv pip install requests
```

To inspect commands without the `scfw run --` prefix, set `SCFW_PROXY_ENABLED` to `1` in your shell profile and configure the aliases for the package managers you use. For example, add the following line to `~/.zshrc` (zsh) or `~/.bashrc` (Bash):

```bash
export SCFW_PROXY_ENABLED=1
```

Then reload your shell profile and configure the aliases:

```bash
source ~/.zshrc
scfw configure --alias-uv --alias-pnpm
```

See [Configure your environment](#configure-your-environment).

In proxy mode, SCFW:

- Preserves your existing proxy, registry, credential, and TLS settings for the package manager.
- Doesn't write to package manager configuration files, such as `.npmrc` or `.yarnrc.yml`.
- Doesn't evaluate packages that are already in the package manager's cache, or Git dependencies (except for npm).
- Runs script commands, such as `npm run`, `uv run`, `pnpm run`, and `yarn run`, without inspection. Run package commands that scripts invoke through `scfw run --` or the shell aliases.

### Command options

The `scfw run` command supports these options:

| Option | Description |
| --- | --- |
| `--executable` | Package manager executable to use for running commands (default: environmentally determined). |
| `--error-on-block` | Treats blocked commands as errors, meaning exit non-zero. Useful for scripting and CI. |
| `--allow-on-warning` | Non-interactively allows commands with only warning-level findings. |
| `--block-on-warning` | Non-interactively blocks commands with only warning-level findings. |

The `SCFW_ON_WARNING` environment variable (`allow` or `block`) has the same effect as `--allow-on-warning` or `--block-on-warning`, and takes precedence when set. An environment variable is useful for enforcing a consistent policy across a CI environment without changing every invocation. In non-interactive contexts with no terminal, SCFW can't prompt for confirmation, so it blocks warning-level results by default unless `--allow-on-warning`, `--block-on-warning`, or `SCFW_ON_WARNING` is set.

For SCFW CLIs connected to Datadog, the organization policy setting `behaviours.non_interactive_block_on_warning` takes precedence over these options in non-interactive contexts. See the [Policy schema](#policy-schema) section.

## Protect CI pipelines

To inspect package manager commands in CI, use the [Supply Chain Firewall GitHub Action][3]. The action installs SCFW on Linux and macOS runners and routes later `npm`, `pip`, and `poetry` commands in the job through SCFW. To include uv, which requires SCFW 4.2.0 or later, add it to the action's `package-managers` input. The action requires your Datadog API and application keys, stored as repository secrets.

```yaml
steps:
  - uses: DataDog/supply-chain-firewall-action@main
    with:
      package-managers: npm,pip
      dd-api-key: ${{ secrets.DD_API_KEY }}
      dd-app-key: ${{ secrets.DD_APP_KEY }}

  - run: npm install
```

In non-interactive environments such as CI, SCFW can't prompt for confirmation. See [Command options](#command-options) for how SCFW handles warnings.

## Investigate installation outcomes

SCFW might block a package your team needs, or allow a package you expected SCFW to block. The SCFW Explorer shows which Datadog checks and organization policy rules decided each outcome.

The SCFW Explorer includes every installation command inspected by an SCFW CLI configured with Datadog credentials.

1. Open {{< ui >}}Code Security{{< /ui >}} > {{< ui >}}Supply Chain Firewall{{< /ui >}}.

   Each row shows the outcome, the time, the package name and version, the host, and the repository.

1. (Optional) Filter installations by {{< ui >}}Outcome{{< /ui >}}, {{< ui >}}Ecosystem{{< /ui >}}, {{< ui >}}Library name{{< /ui >}}, or {{< ui >}}Host name{{< /ui >}}.
1. Click an installation to open its details.
1. In {{< ui >}}Triggered policies{{< /ui >}}, review the result of each check SCFW ran on the package. Results come from two sources:
   - **Datadog checks**: Show whether Datadog flagged the package, and the advisory behind the flag. Warnings don't have their own outcome. When a Datadog check warns about a package, the outcome indicates whether SCFW allowed or blocked the installation.
   - **Organization policy**: Shows the rule or behavior that matched, such as `policies.block: pypi/pygame@2.6.1` or `behaviours.non_interactive_block_on_warning: false`.

## Compatibility

SCFW supports these package manager versions and subcommands:

| Package manager | Modes | Supported versions | Inspected subcommands |
|------------------|-------|--------------------|-------------------------|
| npm | Wrapper, proxy | 7.0 and later | `install` (including aliases) |
| pip | Wrapper, proxy | 22.2 and later | `install` |
| poetry | Wrapper, proxy | 2.0 and later | `add`, `install`, `sync`, `update` |
| uv | Proxy | Tested with 0.13.4 | `pip install`, `pip sync`, `pip compile`, `add`, `remove`, `sync`, `lock`, `export`, `tree`, `build`, `tool install`, `tool upgrade`, `tool run` (`uvx`) |
| pnpm | Proxy | 10, 11, and 12 | `install`, `add`, `update`, `remove`, `dedupe`, `fetch`, `import`, `deploy`, `dlx` (`pnpx`), `create` |
| yarn | Proxy | 1.22 and later 1.x releases, and 4.x | `install`, `add`, `upgrade`, `upgrade-interactive`, `create`, `global add`, `dlx`, `workspaces focus` |
| bun | Proxy | 1.2 and later 1.x releases | All commands, including `bunx`, `create`, and auto-install during `bun run` |

The inspected subcommands for npm, pip, and poetry apply in wrapper mode. See [Inspect a package during install](#inspect-a-package-during-install) for the differences between wrapper mode and proxy mode.

Subcommands that don't install packages always run without inspection. Without proxy mode, SCFW refuses to run commands that fetch packages but that it can't inspect. See [Wrapper mode](#wrapper-mode).

If a package manager version is below its minimum supported version, SCFW refuses to run inspected subcommands for it, rather than allowing them to run uninspected. This fail-closed behavior is intended to block known-malicious installs. Upgrade to a supported version to inspect commands normally.

## Troubleshoot

| Symptom | Resolution |
|---------|------------|
| Package manager commands aren't inspected. | Run `scfw doctor` to check your credentials and aliases. Restart your shell, or source your shell profile, after running `scfw configure`. To inspect one command, prepend `scfw run --`. |
| An error says a command requires proxy mode. | Set `SCFW_PROXY_ENABLED` to `1` in the environment where you run the command. See [Proxy mode](#proxy-mode). |
| SCFW refuses to run an inspected subcommand. | Your package manager version is below the minimum in [Compatibility](#compatibility). Upgrade the package manager. |
| SCFW reports that it is verifying packages locally. | SCFW found no Datadog API and application keys. To use organization policies and the SCFW Explorer, run `scfw configure` with `--dd-api-key`, `--dd-app-key`, and `--dd-site`, or set `DD_API_KEY`, `DD_APP_KEY`, and `DD_SITE`. |
| A command with warnings is blocked in CI or a script. | SCFW can't prompt without a terminal, so it blocks warning-level results by default. See [Command options](#command-options) and the `behaviours.non_interactive_block_on_warning` [policy field](#policy-schema). |
| Aliases stop applying inside a Python virtual environment. | Activating a virtual environment can shadow the aliases. Use `scfw run -- pip install ...`. |
| A package SCFW blocked is one your team needs. | Review the outcome in the [SCFW Explorer](#investigate-installation-outcomes), then add an allow rule to your [organization policy](#organization-policies). |

## Upgrade SCFW

To upgrade, install the latest version with the method you used originally: run the `go install` command again, or download the binary from the [latest GitHub release][2] and verify its checksum. Then run `scfw doctor` to confirm your configuration.

## Uninstall SCFW

Uninstalling SCFW removes the CLI and the configuration it manages from your environment.

Before removing the binary, run `scfw configure --remove` to remove SCFW-managed configuration from your environment:

```bash
scfw configure --remove
```

Then remove the `scfw` binary, for example by deleting it from `/usr/local/bin`, or from `$(go env GOPATH)/bin` if you installed it with `go install`.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/malicious-software-packages-dataset
[2]: https://github.com/DataDog/supply-chain-firewall/releases/latest
[3]: /security/code_security/dev_tool_int/scfw_github_action/
[4]: /integrations/supply-chain-firewall/
[5]: https://raw.githubusercontent.com/DataDog/schema/main/code-security/scfw/v1.0/schema.json
[6]: /account_management/rbac/permissions/
