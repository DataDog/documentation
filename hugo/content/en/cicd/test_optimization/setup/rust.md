---
title: Rust Tests
code_lang: rust
type: multi-code-lang
code_lang_weight: 55
aliases:
  - /continuous_integration/setup_tests/rust
  - /continuous_integration/tests/rust
  - /continuous_integration/tests/setup/rust
  - /tests/setup/rust/
further_reading:
    - link: "/continuous_integration/tests/containers/"
      tag: "Documentation"
      text: "Forwarding Environment Variables for Tests in Containers"
    - link: "/continuous_integration/tests"
      tag: "Documentation"
      text: "Explore Test Results and Performance"
    - link: "/tests/troubleshooting/"
      tag: "Documentation"
      text: "Troubleshooting Test Optimization"
---

<div class="alert alert-info">Rust Test Optimization is in Preview. Features, settings, and behavior can change before general availability. <a href="https://github.com/DataDog/dd-test-rs/issues/new/choose">Share feedback or report a problem</a>.</div>

## Compatibility

Supported test frameworks:

| Test framework | Version |
| --- | --- |
| The standard Rust test harness, run with `cargo test` | Rust `1.81` or later |
| [`cargo-nextest`][1] | `0.9.130` or later for single-session grouping. Earlier versions report one session per test process. |

Requirements:

- Rust 1.81 or later, with Cargo
- Linux or macOS, on `amd64` or `arm64`
- A Datadog API key

Windows and build systems other than Cargo, such as Bazel, are not supported.

## Configuring reporting method

To report test results to Datadog, configure how `dd-test-rs` sends them:

{{< tabs >}}

{{% tab "CI Provider with Auto-Instrumentation Support" %}}
Auto-instrumentation installs `dd-test-wrapper` and sets `RUSTC_WORKSPACE_WRAPPER`, `DD_SITE`, and `DD_ENV=ci` when `DD_ENV` is unset. Run the setup step after the job checks out the repository and provides a Rust toolchain. Then run `cargo test` or `cargo nextest run` in a later step of the same job. With auto-instrumentation, skip [Installing dd-test-wrapper](#installing-dd-test-wrapper) and the manual `export` commands in [Instrumenting tests](#instrumenting-tests).

| CI Provider | Auto-Instrumentation method |
|---|---|
| GitHub Actions | [Datadog Test Visibility GitHub Action][1], `v3.5.0` or later |
| GitLab | [Datadog Test Optimization GitLab Script][2], `v1.4.0` or later |
| CircleCI | [Datadog Test Optimization CircleCI Orb][3], `2.5.0` or later |

Configure Rust and your API key for your provider:

- In GitHub Actions, pass `languages: rust` and `api_key`.
- In GitLab, set `LANGUAGES="rust"` and `API_KEY`, or `DD_API_KEY`.
- In CircleCI, add `DD_API_KEY` to the project settings or to an organization context, and set `languages: rust` in the `autoinstrument` step.

Set `site` (`SITE` in GitLab) if your organization is on a [site][5] other than US1, which is the default `datadoghq.com`. Each repository provides a complete job example.

Auto-instrumentation runs on the CI executor and does not automatically apply to tests in a separate container. For containerized tests, see [Tests in Containers][4].

[1]: https://github.com/DataDog/test-visibility-github-action
[2]: https://github.com/DataDog/test-optimization-gitlab-script
[3]: https://github.com/DataDog/test-optimization-circleci-orb
[4]: /tests/containers/#choose-an-instrumentation-method
[5]: /getting_started/site/
{{% /tab %}}

{{% tab "Manual Setup (Agentless)" %}}
`dd-test-rs` sends test results directly to Datadog without the Datadog Agent. It does not read `DD_CIVISIBILITY_AGENTLESS_ENABLED`, and Agent-based reporting is not supported.

`DD_API_KEY` (Required)
: The [Datadog API key][1] to authenticate test result uploads.<br/>
**Default**: `(empty)`

`DD_SITE` (Optional)
: The [Datadog site][2] to upload test results to. Set this configuration when using a site other than US1.<br/>
**Default**: `datadoghq.com`

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /getting_started/site/
{{% /tab %}}

{{< /tabs >}}

## Installing dd-test-wrapper

<div class="alert alert-info">This section is only required when your CI provider does not support auto-instrumentation. If you use the GitHub Action, the GitLab script, or the CircleCI orb, run <code>cargo test</code> or <code>cargo nextest run</code> directly. Skip to <a href="#configuration-settings">Configuration settings</a> only if you want to set optional overrides.</div>

`dd-test-rs` distributes one `dd-test-wrapper` binary, and Cargo runs it as `RUSTC_WORKSPACE_WRAPPER`. The wrapper instruments tests at compile time, so you do not change `Cargo.toml` or your test source code.

Install the latest release with the install script, available in `dd-test-rs` `v0.3.0` or later:

{{< code-block lang="bash" >}}
curl -fsSL https://github.com/DataDog/dd-test-rs/releases/latest/download/install.sh | bash
{{< /code-block >}}

The script detects Linux or macOS on `amd64` or `arm64`, checks the archive against the `SHA256SUMS` file of the release, and installs `dd-test-wrapper` in `$HOME/.local/bin/dd-test-wrapper`.

Add the install directory (by default `$HOME/.local/bin`) to your `PATH` to use `RUSTC_WORKSPACE_WRAPPER=dd-test-wrapper`, or set `RUSTC_WORKSPACE_WRAPPER` to the full path of the installed binary. In GitHub Actions, the script adds the install directory to `GITHUB_PATH` for later steps.

To pin a release or install in another directory, pass `--version` or `--dir`:

{{< code-block lang="bash" >}}
curl -fsSL https://github.com/DataDog/dd-test-rs/releases/latest/download/install.sh | bash -s -- --version v0.3.0
{{< /code-block >}}

### Manual download

Each [release][2] provides an archive for every supported platform and a `SHA256SUMS` file:

| Platform | Archive |
| --- | --- |
| Linux x86-64 | `dd-test-wrapper-linux-amd64.tar.gz` |
| Linux ARM64 | `dd-test-wrapper-linux-arm64.tar.gz` |
| macOS x86-64 | `dd-test-wrapper-darwin-amd64.tar.gz` |
| macOS ARM64 | `dd-test-wrapper-darwin-arm64.tar.gz` |

The Linux binaries are statically linked. To install the latest release on Linux x86-64, run:

{{< code-block lang="bash" >}}
set -euo pipefail
mkdir -p "$HOME/.local/bin"
curl -fsSLO \
  https://github.com/DataDog/dd-test-rs/releases/latest/download/dd-test-wrapper-linux-amd64.tar.gz
curl -fsSLO \
  https://github.com/DataDog/dd-test-rs/releases/latest/download/SHA256SUMS
grep " dd-test-wrapper-linux-amd64.tar.gz$" SHA256SUMS | sha256sum --check
tar -xzf dd-test-wrapper-linux-amd64.tar.gz -C "$HOME/.local/bin" dd-test-wrapper
"$HOME/.local/bin/dd-test-wrapper" --version
{{< /code-block >}}

For other platforms, replace `dd-test-wrapper-linux-amd64.tar.gz` with the archive for your platform. On macOS, also use `shasum -a 256 --check` in place of `sha256sum --check`. To pin a release, replace `latest/download` in both URLs with `download/<TAG>`, for example `download/v0.3.0`.

## Instrumenting tests

{{< tabs >}}
{{% tab "cargo test" %}}
Set `RUSTC_WORKSPACE_WRAPPER` and `DD_API_KEY`, then run `cargo test`:

{{< code-block lang="bash" >}}
export RUSTC_WORKSPACE_WRAPPER="$HOME/.local/bin/dd-test-wrapper"
export DD_API_KEY="<DATADOG_API_KEY>"
# export DD_SITE="<DATADOG_SITE>" # Optional
cargo test
{{< /code-block >}}

If you use auto-instrumentation, the action, script, or orb sets these variables already.
{{% /tab %}}

{{% tab "cargo-nextest" %}}
Set `RUSTC_WORKSPACE_WRAPPER` and `DD_API_KEY`, then run `cargo nextest run`:

{{< code-block lang="bash" >}}
export RUSTC_WORKSPACE_WRAPPER="$HOME/.local/bin/dd-test-wrapper"
export DD_API_KEY="<DATADOG_API_KEY>"
# export DD_SITE="<DATADOG_SITE>" # Optional
cargo nextest run
{{< /code-block >}}

If you use auto-instrumentation, the action, script, or orb sets these variables already.
{{% /tab %}}
{{< /tabs >}}

`RUSTC_WORKSPACE_WRAPPER` accepts the name of a binary on your `PATH` or a full path. If you installed `dd-test-wrapper` with `--dir`, use the path in that directory. `DD_SITE` is optional and defaults to `datadoghq.com`.

The first build with the wrapper recompiles the workspace crates, because Cargo includes the wrapper in its build fingerprint. Dependencies stay cached.

`RUSTC_WRAPPER` tools such as [sccache][3] continue caching dependencies, though workspace crates are not cached by `RUSTC_WRAPPER`. Manual and automatic setup both replace any existing `RUSTC_WORKSPACE_WRAPPER` value.

When `DD_API_KEY` is missing, or Datadog is unreachable, the tests run as usual and print a warning.

When retries run, including Early Flake Detection and Attempt to Fix, when quarantined or Attempt to Fix tests fail, or when disabled tests are skipped, the test binary prints a summary line to `stderr`, such as `Datadog Test Optimization: 2 retried executions, 1 quarantined failures ignored`.

### Test sessions and modules

`dd-test-rs` reports the following test levels:

| Datadog | Rust |
| --- | --- |
| Test session | One test binary, or one `cargo nextest run` |
| Test module | Cargo package |
| Test suite | Crate name and module path, for example `bytes::bytes_mut::tests` |
| Test | Function name, for example `test_original_capacity_to_repr` |

Under `cargo test`, each test binary reports its own session, so a workspace with several test binaries reports several sessions.

Under `cargo nextest run` with `dd-test-rs` `v0.2.1` or later and `cargo-nextest` `0.9.130` or later, the run reports one session with one module per Cargo package. Earlier `cargo-nextest` versions report one session per test process.

With `--retries`, retried attempts, which are attempt two and later, are tagged as retries with `test.is_retry=true`. `test.final_status` is set on the passing or final attempt. Suite, module, and session statuses use the last attempt of each test. Both require `dd-test-rs` `v0.2.1` or later: folded container statuses require `cargo-nextest` `0.9.130` or later, and per-test retry tagging requires `0.9.116` or later.

Under `cargo test`, tests marked `#[ignore]` are reported as skipped, with the reason when you give one. Under `cargo nextest run`, ignored tests are not executed by default and are not reported. When you filter tests, a test binary without a matching test reports nothing.

### Code owners

Starting in `dd-test-rs` `v0.3.0`, `dd-test-rs` reads the first readable `CODEOWNERS` file at `.github/CODEOWNERS`, `CODEOWNERS`, `docs/CODEOWNERS`, or `.gitlab/CODEOWNERS`, up to 3 MiB, relative to the detected workspace root (the CI workspace or Git repository root, falling back to the working directory).

It attaches matching owners to test and suite events in `test.codeowners` for test source files inside the repository.

## Configuration settings

Set the following environment variables before starting the test process:

`DD_API_KEY` (Required)
: The [Datadog API key][4] to authenticate test result uploads.<br/>
**Default**: `(empty)`

`DD_SITE` (Optional)
: The [Datadog site][5] to upload test results to. Set this configuration when using a site other than US1.<br/>
**Default**: `datadoghq.com`

`DD_SERVICE` (Optional)
: Name of the service or library under test.<br/>
**Default**: The repository name, or the test module when there is no repository URL<br/>
**Example**: `my-rust-app`

`DD_ENV` (Optional)
: Name of the environment where tests are run.<br/>
**Default**: `none`, or `ci` under auto-instrumentation when it is unset<br/>
**Examples**: `local`, `ci`

For more information about the `service` and `env` reserved tags, see [Unified Service Tagging][6].

`DD_TEST_SESSION_NAME` (Optional)
: Identifies a group of tests, such as `unit-tests`, `integration-tests`, or `smoke-tests`.<br/>
**Default**: The CI job name and test command, or the test command if the CI job name is unavailable.<br/>
**Example**: `unit-tests`, `integration-tests`, `smoke-tests`

`DD_TAGS` (Optional)
: Custom tags for every test event, as `key:value` pairs separated by commas or by spaces. Do not mix the delimiters. Tags named `test.configuration.<name>` also add a [test configuration][7].<br/>
**Default**: `(empty)`

`DD_CIVISIBILITY_ENABLED` (Optional)
: Set this configuration to `false` to run the tests without reporting to Datadog. The tests do not need to be recompiled.<br/>
**Default**: `true`

`DD_TRACE_DEBUG` (Optional)
: Print debug logs, including the requests to Datadog, their timings, and their errors.<br/>
**Default**: `false`

Auto Test Retries, Early Flake Detection, and Flaky Test Management are enabled in the Test Optimization settings of your repository in Datadog. The following environment variables override or turn off those settings. Boolean variables accept `true`, `false`, `1`, or `0`.

`DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` (Optional)
: Set this configuration to `false` to turn off [Auto Test Retries][8] even when it is enabled in Datadog.<br/>
**Default**: `true`

`DD_CIVISIBILITY_FLAKY_RETRY_COUNT` (Optional)
: Maximum number of retry attempts per failing test, as a non-negative 32-bit integer.<br/>
**Default**: `5`

`DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` (Optional)
: Maximum number of retried tests in one test binary process, as a non-negative 32-bit integer. Under `cargo-nextest`, this limit applies per test process.<br/>
**Default**: `1000`

`DD_CIVISIBILITY_EARLY_FLAKE_DETECTION_ENABLED` (Optional)
: Set this configuration to `false` to turn off [Early Flake Detection][9] even when it is enabled in Datadog.<br/>
**Default**: `true`

`DD_TEST_MANAGEMENT_ENABLED` (Optional)
: Set this configuration to `false` to turn off [Flaky Test Management][10] even when it is enabled in Datadog.<br/>
**Default**: `true`

`DD_TEST_MANAGEMENT_ATTEMPT_TO_FIX_RETRIES` (Optional)
: Maximum number of retries after the first execution of a test in an Attempt to Fix run, as a positive integer.<br/>
**Default**: The repository setting in Datadog, or `20`

### Advanced settings

`DD_CIVISIBILITY_AGENTLESS_URL` (Optional)
: Base URL for requests to Datadog, such as a proxy.<br/>
**Default**: Derived from `DD_SITE`

`DD_INSTRUMENTATION_TELEMETRY_ENABLED` (Optional)
: Send telemetry about the library itself, independent of the Test Optimization settings of the repository.<br/>
**Default**: `true`

`DD_INSTRUMENTATION_TELEMETRY_URL` (Optional)
: URL that receives telemetry about the library itself, instead of the default one. Set this configuration when telemetry goes through a proxy.<br/>
**Default**: `DD_CIVISIBILITY_AGENTLESS_URL`, or the URL derived from `DD_SITE`

`DD_TEST_AGENT` (Optional)
: Path of the `dd-test-wrapper` binary that test binaries start. Set this configuration when you move `dd-test-wrapper` and it is not on your `PATH`, or when you run test binaries on another machine.<br/>
**Default**: The installed wrapper

`DD_TEST_MODULE` (Optional)
: The test module of every test. Set this configuration when you run test binaries without Cargo or `cargo-nextest`.<br/>
**Default**: The Cargo package name

`DD_TEST_READ_CACHE_DIR` (Optional)
: Absolute directory path where the test binaries of a run share Datadog responses and git metadata.<br/>
**Default**: The user cache directory

## Collecting Git metadata

{{% ci-git-metadata %}}

`dd-test-rs` also reads `DD_GIT_PULL_REQUEST_BASE_BRANCH`, `DD_GIT_PULL_REQUEST_BASE_BRANCH_SHA`, and `DD_GIT_COMMIT_HEAD_SHA` when set, for example on pull request builds.

## Best practices

### Test session name `DD_TEST_SESSION_NAME`

Use `DD_TEST_SESSION_NAME` to define the name of the test session and the related group of tests. Example values are:

- `unit-tests`
- `integration-tests`
- `smoke-tests`
- `flaky-tests`
- `ui-tests`
- `backend-tests`

When `DD_TEST_SESSION_NAME` is not set, the default is the CI job name and test command. When the CI job name is unavailable, the default is the test command.

The test session name needs to be unique within a repository to help you distinguish different groups of tests.

#### When to use `DD_TEST_SESSION_NAME`

Datadog checks a set of parameters to establish correspondence between test sessions. The test command is one of them. When the test command contains a string that changes for every execution, such as a temporary directory, Datadog considers the sessions unrelated to each other. For example:

- `cargo test --target-dir=/tmp/run-12345`

Datadog recommends using `DD_TEST_SESSION_NAME` when your test commands vary between executions.

## Known limitations

- Doctests and `--bench` benchmarks are not reported.
- Tests with a custom harness (`harness = false` or `#![test_runner]`) run without reporting. Test builds compiled with `-C panic=abort` (such as nightly `-Z panic-abort-tests`) are not supported.
- Windows and build systems other than Cargo, such as Bazel, are not supported.
- Test Impact Analysis, code coverage, and Agent-based reporting are not supported.
- In `dd-test-rs` `v0.2.2` or later, retries for Auto Test Retries, Early Flake Detection, and Attempt to Fix run in fresh child subprocesses with `stdin` redirected from `/dev/null` and replayed output limited to 16 MiB unless `--nocapture` is set (earlier versions run retries in the same process). Retries fall back to running in the same process if a child subprocess cannot be prepared or started, and `--ensure-time` disables retries.
- Under `cargo-nextest`, a CI executor that terminates background processes immediately after the test command exits can drop session, module, and suite events. Stopping the run early (such as with fail-fast, a timeout, or a canceled run) can omit the final status of a retried test.
- Under `cargo-nextest`, Early Flake Detection does not enforce the run-wide new-test threshold.
- Test results can be lost if the test process stops with `SIGKILL` or if Ctrl-C reaches the whole process group.
- A test binary run outside Cargo or `cargo-nextest` reports the crate name as the test module. Set `DD_TEST_MODULE` to match Early Flake Detection and Flaky Test Management baselines. Set `DD_TEST_AGENT` when `dd-test-wrapper` is moved and not on `PATH`, or when running test binaries on another machine.

## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://nexte.st/
[2]: https://github.com/DataDog/dd-test-rs/releases
[3]: https://github.com/mozilla/sccache
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: /getting_started/site/
[6]: /getting_started/tagging/unified_service_tagging
[7]: /tests/#custom-configurations
[8]: /tests/flaky_test_management/auto_test_retries
[9]: /tests/flaky_test_management/early_flake_detection
[10]: /tests/flaky_management/
