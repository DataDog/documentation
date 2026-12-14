---
title: Install Supply Chain Firewall on Developer Machines
description: Install and configure the Supply Chain Firewall CLI on laptops and workstations to block malicious packages at install time.
disable_toc: false
further_reading:
- link: "/security/code_security/software_composition_analysis/supply_chain_firewall/"
  tag: "Documentation"
  text: "Supply Chain Firewall"
- link: "/security/code_security/software_composition_analysis/supply_chain_firewall/github_action/"
  tag: "Documentation"
  text: "Protect CI pipelines with the Supply Chain Firewall GitHub Action"
- link: "https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/"
  tag: "Blog"
  text: "Introducing Supply-Chain Firewall: Protecting Developers from Malicious Open Source Packages"
---

## Quick start on a developer machine

To protect a developer workstation, block your first malicious package in four steps:

1. [Install the CLI](#install-the-cli).
1. Run `scfw configure --alias-npm --alias-pip --alias-poetry` and restart your shell. To add Datadog credentials, see [Configure your environment](#configure-your-environment).
1. Run `scfw doctor` to confirm your setup.
1. Run `npm install <PACKAGE_NAME>`, `pip install <PACKAGE_NAME>`, or `poetry add <PACKAGE_NAME>`. SCFW inspects the command and blocks it if the package is known to be malicious.

To inspect uv, pnpm, Yarn, or Bun commands, also enable [proxy mode](#proxy-mode).

## Install the CLI

Install the SCFW CLI locally so package manager commands can be inspected before packages are installed. 

SCFW is distributed as a single Go binary with no runtime dependencies, and runs on macOS and common Linux distributions. Windows is not supported.

You can install SCFW 4.0.0 and later with Go or with a GitHub release. 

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

The Datadog options are optional. Without them, SCFW runs in [local evaluation mode](/security/code_security/software_composition_analysis/supply_chain_firewall/#how-it-works). The example enables aliases for npm, pip, and poetry. To inspect uv, pnpm, Yarn, or Bun, set `SCFW_PROXY_ENABLED` to `1` and add `--alias-uv`, `--alias-pnpm`, `--alias-yarn`, or `--alias-bun`. See [Proxy mode](#proxy-mode).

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

## Inspect a package during install

SCFW inspects package manager commands in one of two modes. Wrapper mode is the default. Proxy mode is opt-in and is required for some package managers.

| Mode | How it works | Package managers | How to enable |
|------|--------------|------------------|---------------|
| [Wrapper mode](#wrapper-mode) | SCFW inspects the installation command before the package manager runs it. | npm, pip, poetry | Default |
| [Proxy mode](#proxy-mode) | SCFW evaluates each package as the package manager downloads it. | uv, pnpm, Yarn, and Bun (required); npm, pip, and poetry (optional) | Set `SCFW_PROXY_ENABLED` to `1` |

### Wrapper mode

After you install and configure SCFW, `npm`, `pip`, and `poetry` commands are automatically routed through SCFW. SCFW inspects the installation subcommands listed in [Compatibility](/security/code_security/software_composition_analysis/supply_chain_firewall/#compatibility) before the package manager runs them. Subcommands that don't install packages run without inspection.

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

For SCFW CLIs connected to Datadog, the organization policy setting `behaviours.non_interactive_block_on_warning` takes precedence over these options in non-interactive contexts. See the [Policy schema](/security/code_security/software_composition_analysis/supply_chain_firewall/#policy-schema) section.

## Troubleshoot

| Symptom | Resolution |
|---------|------------|
| Package manager commands aren't inspected. | Run `scfw doctor` to check your credentials and aliases. Restart your shell, or source your shell profile, after running `scfw configure`. To inspect one command, prepend `scfw run --`. |
| An error says a command requires proxy mode. | Set `SCFW_PROXY_ENABLED` to `1` in the environment where you run the command. See [Proxy mode](#proxy-mode). |
| SCFW refuses to run an inspected subcommand. | Your package manager version is below the minimum in [Compatibility](/security/code_security/software_composition_analysis/supply_chain_firewall/#compatibility). Upgrade the package manager. |
| SCFW reports that it is verifying packages locally. | SCFW found no Datadog API and application keys. To use organization policies and the SCFW Explorer, run `scfw configure` with `--dd-api-key`, `--dd-app-key`, and `--dd-site`, or set `DD_API_KEY`, `DD_APP_KEY`, and `DD_SITE`. |
| A command with warnings is blocked in CI or a script. | SCFW can't prompt without a terminal, so it blocks warning-level results by default. See [Command options](#command-options) and the `behaviours.non_interactive_block_on_warning` [policy field](/security/code_security/software_composition_analysis/supply_chain_firewall/#policy-schema). |
| Aliases stop applying inside a Python virtual environment. | Activating a virtual environment can shadow the aliases. Use `scfw run -- pip install ...`. |
| A package SCFW blocked is one your team needs. | Review the outcome in the [SCFW Explorer](/security/code_security/software_composition_analysis/supply_chain_firewall/#investigate-installation-outcomes), then add an allow rule to your [organization policy](/security/code_security/software_composition_analysis/supply_chain_firewall/#organization-policies). |

## Upgrade SCFW

To upgrade, install the latest version with the method you used originally: run the `go install` command again, or download the binary from the [latest GitHub release][2] and verify its checksum. Then run `scfw doctor` to confirm your configuration.

## Uninstall SCFW

Uninstalling SCFW removes the CLI and the configuration it manages from your environment.

Before removing the binary, run `scfw configure --remove` to remove SCFW-managed configuration from your environment:

```bash
scfw configure --remove
```

Then remove the `scfw` binary, for example by deleting it from `/usr/local/bin`, or from `$(go env GOPATH)/bin` if you installed it with `go install`.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://github.com/DataDog/supply-chain-firewall/releases/latest
[4]: /integrations/supply-chain-firewall/
