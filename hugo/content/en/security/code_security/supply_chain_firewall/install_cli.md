---
title: Protect Developer Machines with the Supply Chain Firewall CLI
description: Install and configure the Supply Chain Firewall CLI on laptops and workstations to block malicious packages at install time.
disable_toc: false
further_reading:
- link: "/security/code_security/supply_chain_firewall/"
  tag: "Documentation"
  text: "Supply Chain Firewall"
- link: "/security/code_security/supply_chain_firewall/github_action/"
  tag: "Documentation"
  text: "Protect CI pipelines with the Supply Chain Firewall GitHub Action"
- link: "https://securitylabs.datadoghq.com/articles/introducing-supply-chain-firewall/"
  tag: "Blog"
  text: "Introducing Supply-Chain Firewall: Protecting Developers from Malicious Open Source Packages"
---

The Supply Chain Firewall (SCFW) CLI inspects package manager commands on developer machines and blocks malicious packages before they are installed.

## Prerequisites

- macOS or a common Linux distribution. Windows is not supported.
- SCFW 4.0.0 or later.
- A supported package manager version. See [Compatibility](/security/code_security/supply_chain_firewall/#compatibility).
- (Optional) A Datadog API key and application key, for Datadog evaluation mode. Without them, SCFW runs in local evaluation mode.

## Quick start on a developer machine

To set up SCFW on a developer machine:

1. [Install the CLI](#install-the-cli).
1. Run `scfw configure --alias-npm --alias-pip --alias-poetry` and restart your shell. To add Datadog credentials, see [Configure your environment](#configure-your-environment).
1. Run `scfw doctor` to confirm your setup.
1. Run `npm install <PACKAGE_NAME>`, `pip install <PACKAGE_NAME>`, or `poetry add <PACKAGE_NAME>`. SCFW inspects the command and blocks it if the package is known to be malicious.

## Install the CLI

SCFW is distributed as a single Go binary with no runtime dependencies. Install it with Go or from a GitHub release.

### Install with Go

Use `go install` if you have Go 1.26.5 or later and you want the fastest path to a working CLI.

```bash
go install github.com/DataDog/supply-chain-firewall/v4/scfw@latest
```

The command installs the `scfw` binary to `$(go env GOPATH)/bin`. Add that directory to your `PATH` if it is not already there.

To confirm the installation, run `scfw --help`.

### Install with a GitHub release

Install with a GitHub release if you don't have Go installed, or if you want to pin and verify a specific release.

Download the binary for your operating system and architecture from the [latest GitHub release][2]. Before running these commands, replace the value of `scfw_expected_checksum` with the checksum published for that binary on the release page.

```bash
# Replace this placeholder with the checksum from the release page.
scfw_expected_checksum="<EXPECTED_SHA256_CHECKSUM>"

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

The `--dd-*` options are optional. Without them, SCFW runs in [local evaluation mode](/security/code_security/supply_chain_firewall/#how-scfw-inspects-an-installation). The preceding example enables aliases for npm, pip, and poetry.

The configuration command does the following:

- Stores your API and application keys securely in your system's keychain. You can also provide your credentials and site with the `DD_API_KEY`, `DD_APP_KEY`, and `DD_SITE` environment variables instead of flags. Environment variables take precedence over credentials stored in the keychain.
- Adds SCFW's alias configuration to your shell's rc files (whichever of `.bashrc`, `.bash_profile`, `.zshrc`, and `.zprofile` already exist). SCFW manages a delimited block in these files and does not change anything else in them. Alias options are additive: aliases from an earlier run remain in place unless you pass the corresponding `--remove-alias-*` option.

Restart your shell, or source the relevant rc file, for the aliases to take effect.

The configuration command accepts the following options:

| Option | Description |
| --- | --- |
| `--dd-api-key` | Sets the Datadog API key used for policy evaluation and reporting. |
| `--dd-app-key` | Sets the Datadog application key used for policy evaluation and reporting. |
| `--dd-site` | Sets the Datadog site used for policy evaluation and reporting. Default: `datadoghq.com`. |
| `--alias-npm` | Adds a shell alias that runs all npm commands through SCFW. |
| `--remove-alias-npm` | Removes the npm shell alias managed by SCFW. |
| `--alias-pip` | Adds shell aliases that run all pip and pip3 commands through SCFW. |
| `--remove-alias-pip` | Removes the pip and pip3 shell aliases managed by SCFW. |
| `--alias-poetry` | Adds a shell alias that runs all Poetry commands through SCFW. |
| `--remove-alias-poetry` | Removes the Poetry shell alias managed by SCFW. |
| `--scfw-home` | Sets the directory SCFW uses as a local cache. |
| `--remove` | Removes all SCFW-managed configuration. |

To check whether your credentials and aliases are configured correctly, run:

```bash
scfw doctor
```

## Inspect a package during install

After you install and configure SCFW, `npm`, `pip`, and `poetry` commands are automatically routed through SCFW. SCFW inspects the installation subcommands listed in [Compatibility](/security/code_security/supply_chain_firewall/#compatibility) before the package manager runs them. Subcommands that don't install packages run without inspection.

To inspect a command manually instead, prepend `scfw run --`:

```bash
scfw run -- npm install react
scfw run -- pip install -r requirements.txt
```

### Control how SCFW handles warnings

The `SCFW_ON_WARNING` environment variable has the same effect as the `--allow-on-warning` and `--block-on-warning` options, and takes precedence over them. Set it to `allow` or `block`. Use the environment variable to enforce a consistent policy across a CI environment without changing every invocation.

In non-interactive contexts with no terminal, SCFW cannot prompt for confirmation, so it blocks warning-level results by default unless `--allow-on-warning`, `--block-on-warning`, or `SCFW_ON_WARNING` is set.

For SCFW CLIs connected to Datadog, the organization policy setting `behaviours.non_interactive_block_on_warning` takes precedence over these options in non-interactive contexts. See the [Policy schema](/security/code_security/supply_chain_firewall/#policy-schema) section.

### Command options

The `scfw run` command supports the following options:

| Option | Description |
| --- | --- |
| `--executable` | Sets the package manager executable SCFW uses to run commands. Default: the first matching executable on your `PATH`. |
| `--error-on-block` | Exits with a non-zero code when SCFW blocks a command. Use this option in scripts and CI. |
| `--allow-on-warning` | Allows commands that have only warning-level findings, without prompting. |
| `--block-on-warning` | Blocks commands that have only warning-level findings, without prompting. |

## Upgrade SCFW

To upgrade, install the latest version with the method you used originally: run the [`go install` command](#install-with-go) again, or [download the binary from the latest GitHub release](#install-with-a-github-release) and verify its checksum. Then run `scfw doctor` to confirm your configuration.

## Uninstall SCFW

Uninstalling SCFW removes the CLI and the configuration it manages from your environment.

Before removing the binary, run `scfw configure --remove` to remove SCFW-managed configuration from your environment:

```bash
scfw configure --remove
```

Then remove the `scfw` binary, for example by deleting it from `/usr/local/bin`, or from `$(go env GOPATH)/bin` if you installed it with `go install`.

## Troubleshoot

| Symptom | Resolution |
|---------|------------|
| Package manager commands are not inspected. | Run `scfw doctor` to check your credentials and aliases. Restart your shell, or source your shell rc file, after running `scfw configure`. To inspect one command, prepend `scfw run --`. |
| SCFW refuses to run an inspected subcommand. | Your package manager version is below the minimum in [Compatibility](/security/code_security/supply_chain_firewall/#compatibility). Upgrade the package manager. |
| SCFW reports that it is verifying packages locally. | SCFW found no Datadog API and application keys. To use organization policies and the SCFW Explorer, run `scfw configure` with `--dd-api-key`, `--dd-app-key`, and `--dd-site`, or set `DD_API_KEY`, `DD_APP_KEY`, and `DD_SITE`. |
| A command with warnings is blocked in CI or a script. | SCFW can't prompt without a terminal, so it blocks warning-level results by default. See [Control how SCFW handles warnings](#control-how-scfw-handles-warnings) and the `behaviours.non_interactive_block_on_warning` [policy field](/security/code_security/supply_chain_firewall/#policy-schema). |
| Aliases stop applying inside a Python virtual environment. | Activating a virtual environment can shadow the aliases. Use `scfw run -- pip install ...`. |
| A package SCFW blocked is one your team needs. | Review the outcome in the [SCFW Explorer](/security/code_security/supply_chain_firewall/#investigate-installation-outcomes), then add an allow rule to your [organization policy](/security/code_security/supply_chain_firewall/#organization-policies). |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://github.com/DataDog/supply-chain-firewall/releases/latest
