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

Datadog Test Optimization for Rust (`dd-test-rs`) distributes a single `dd-test-wrapper` binary that Cargo runs as `RUSTC_WORKSPACE_WRAPPER`. The wrapper instruments tests at compile time, so you do not need to change `Cargo.toml` or your test source code.

## Compatibility

Supported test frameworks:

| Test framework | Version |
| --- | --- |
| The standard Rust test harness, run with `cargo test`. | Rust `1.81` or later |
| [`cargo-nextest`][1] | Any version (`0.9.130` or later recommended) |

`dd-test-rs` requires Cargo and runs on Linux and macOS on `amd64` and `arm64` architectures. Windows and build systems other than Cargo, such as Bazel, are not supported.

## Set up Test Optimization for Rust

Both setup methods send test results directly to Datadog without the Datadog Agent. Agent-based reporting is not supported, and `dd-test-rs` does not read `DD_CIVISIBILITY_AGENTLESS_ENABLED`.

Both manual and automatic setup replace any existing `RUSTC_WORKSPACE_WRAPPER` value.

### Set up with CI auto-instrumentation

1. Add the Datadog setup step for your CI provider after the job checks out the repository and provides a Rust toolchain. Set `site` (`SITE` in GitLab) to {{< region-param key="dd_site" code="true" >}}.

   | CI Provider | Integration and minimum version | Rust and API key settings |
   | --- | --- | --- |
   | GitHub Actions | [Datadog Test Visibility GitHub Action][11], `v3.5.0` or later | Pass `languages: rust` and `api_key`. |
   | GitLab | [Datadog Test Optimization GitLab Script][12], `v1.4.0` or later | Set `LANGUAGES="rust"` and `API_KEY`, or `DD_API_KEY`. |
   | CircleCI | [Datadog Test Optimization CircleCI Orb][13], `2.5.0` or later | Add `DD_API_KEY` to the project settings or an organization context, and set `languages: rust` in the `autoinstrument` step. |

2. Optionally, configure any additional [configuration settings](#configuration-settings).
3. Run `cargo test` or `cargo nextest run` in a later step of the same job.

Auto-instrumentation installs `dd-test-wrapper` and sets `RUSTC_WORKSPACE_WRAPPER`, `DD_SITE`, and `DD_ENV=ci` when `DD_ENV` is unset. Each integration repository provides a complete job example.

Auto-instrumentation runs on the CI executor and does not automatically apply to tests in a separate container. For containerized tests, see [Tests in Containers][14].

### Set up manually

1. Install `dd-test-wrapper` with the install script:

   {{< code-block lang="bash" >}}
   curl -fsSL https://github.com/DataDog/dd-test-rs/releases/latest/download/install.sh | bash
   {{< /code-block >}}

   The script detects Linux or macOS on `amd64` or `arm64`, verifies the archive against the release's `SHA256SUMS` file, and installs `dd-test-wrapper` in `$HOME/.local/bin`. In GitHub Actions, the script adds the install directory to `GITHUB_PATH` for later steps.

   To pin a release or install in another directory, pass `--version` or `--dir`. For example, to pin `v0.3.0`:

   {{< code-block lang="bash" >}}
   curl -fsSL https://github.com/DataDog/dd-test-rs/releases/latest/download/install.sh | bash -s -- --version v0.3.0
   {{< /code-block >}}

   Alternatively, you can [download a release archive manually](#manual-download).

2. Set `RUSTC_WORKSPACE_WRAPPER`, `DD_API_KEY`, and `DD_SITE` (set `DD_SITE` to {{< region-param key="dd_site" code="true" >}}). `RUSTC_WORKSPACE_WRAPPER` accepts the name of a binary on your `PATH` or a full path.
3. Optionally, configure any additional [configuration settings](#configuration-settings).
4. Run your tests with `cargo test` or `cargo nextest run`:

   {{< code-block lang="bash" >}}
   export RUSTC_WORKSPACE_WRAPPER="$HOME/.local/bin/dd-test-wrapper"
   export DD_API_KEY="<DATADOG_API_KEY>"
   # export DD_SITE="<DATADOG_SITE>" # Optional; defaults to datadoghq.com
   cargo test
   # Or, with cargo-nextest:
   # cargo nextest run
   {{< /code-block >}}

#### Manual download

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

For other platforms, replace `dd-test-wrapper-linux-amd64.tar.gz` with the archive for your platform. On macOS, use `shasum -a 256 --check` in place of `sha256sum --check`. To pin a release, replace `latest/download` in both URLs with `download/<TAG>`, for example `download/v0.3.0`.

## Verify your setup

After running your tests, verify that results appear in the [Test Optimization Explorer][15] in Datadog.

When `DD_API_KEY` is missing or Datadog is unreachable, the tests run as usual and print a warning.

The test binary prints a summary line to `stderr` when any of the following occur:

- Tests are retried, including by Early Flake Detection and Attempt to Fix
- Quarantined or Attempt to Fix tests fail
- Disabled tests are skipped

Example summary line: `Datadog Test Optimization: 2 retried executions, 1 quarantined failures ignored`

To inspect requests to Datadog, timings, and errors, run your tests with `DD_TRACE_DEBUG=true`.

## How dd-test-rs reports tests

### Test levels

`dd-test-rs` reports the following test levels:

| Datadog | Rust |
| --- | --- |
| Test session | One test binary, or one `cargo nextest run` |
| Test module | Cargo package |
| Test suite | Crate name and module path, for example `bytes::bytes_mut::tests` |
| Test | Function name, for example `test_original_capacity_to_repr` |

Under `cargo test`, each test binary reports its own session, so a workspace with several test binaries reports several sessions.

Under `cargo nextest run` with `cargo-nextest` `0.9.130` or later, the run reports one session with one module per Cargo package. Earlier `cargo-nextest` versions report one session per test process.

### Retries

Retries for Auto Test Retries, Early Flake Detection, and Attempt to Fix run in fresh child subprocesses so each retry starts with clean process state. Passing `--ensure-time` disables retries.

With `cargo nextest run --retries`, the second and later attempts of a test are tagged with `test.is_retry=true`, and `test.final_status` is set on the passing or final attempt. Suite, module, and session statuses use the last attempt of each test. These behaviors require:

- `cargo-nextest` `0.9.116` or later for per-test retry tagging
- `cargo-nextest` `0.9.130` or later for suite, module, and session statuses

### Ignored and filtered tests

Under `cargo test`, tests marked `#[ignore]` are reported as skipped, with the reason when you give one. Under `cargo nextest run`, ignored tests are not executed by default and are not reported. When you filter tests, a test binary without a matching test reports nothing.

### Code owners

`dd-test-rs` reads your repository's `CODEOWNERS` file and attaches matching owners to test and suite events in the `test.codeowners` tag for test source files inside the repository.

### Build cache

The first build with the wrapper recompiles the workspace crates, because Cargo includes the wrapper in its build fingerprint. Dependencies stay cached.

`RUSTC_WRAPPER` tools such as [sccache][3] continue to cache dependencies, but they do not cache workspace crates.

## Configuration settings

Set the following environment variables before starting the test process.

### Required settings

`RUSTC_WORKSPACE_WRAPPER` (Required)
: Name of the `dd-test-wrapper` binary on your `PATH`, or the full path to the installed binary.<br/>
**Default**: `(empty)`

`DD_API_KEY` (Required)
: The [Datadog API key][4] to authenticate test result uploads.<br/>
**Default**: `(empty)`

### Naming and tagging

`DD_SITE` (Optional)
: The [Datadog site][5] to upload test results to.<br/>
**Default**: `datadoghq.com`<br/>
**Selected site**: {{< region-param key="dd_site" code="true" >}}

`DD_SERVICE` (Optional)
: Name of the service or library under test.<br/>
**Default**: The repository name, or the test module when there is no repository URL<br/>
**Example**: `my-rust-app`

`DD_ENV` (Optional)
: Name of the environment where tests are run.<br/>
**Default**: `none` (`ci` with auto-instrumentation)<br/>
**Examples**: `local`, `ci`

For more information about the `service` and `env` reserved tags, see [Unified Service Tagging][6].

`DD_TEST_SESSION_NAME` (Optional)
: Identifies a group of tests, such as `unit-tests`, `integration-tests`, or `smoke-tests`.<br/>
**Default**: The CI job name and test command, or the test command if the CI job name is unavailable<br/>
**Examples**: `unit-tests`, `integration-tests`, `smoke-tests`

`DD_TAGS` (Optional)
: Custom tags for every test event, as `key:value` pairs separated by commas or by spaces. Do not mix the delimiters. Tags named `test.configuration.<name>` also add a [test configuration][7].<br/>
**Default**: `(empty)`

`DD_CIVISIBILITY_ENABLED` (Optional)
: Set this configuration to `false` to run the tests without reporting to Datadog. The tests do not need to be recompiled.<br/>
**Default**: `true`

`DD_TRACE_DEBUG` (Optional)
: Set this configuration to `true` to print debug logs, including requests to Datadog, their timings, and their errors.<br/>
**Default**: `false`

### Feature overrides

You enable Auto Test Retries, Early Flake Detection, and Flaky Test Management in your repository's {{< ui >}}CI/CD Optimization settings{{< /ui >}} in Datadog. The following environment variables override or turn off those settings. Boolean variables accept `true`, `false`, `1`, or `0`.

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
: Set this configuration to `false` to stop sending telemetry about the library itself. This setting is independent of your repository's Test Optimization settings.<br/>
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
: Absolute directory path where the test binaries of a run share Datadog responses and Git metadata.<br/>
**Default**: The user cache directory

## Collecting Git metadata

{{% ci-git-metadata %}}

`dd-test-rs` also reads `DD_GIT_PULL_REQUEST_BASE_BRANCH`, `DD_GIT_PULL_REQUEST_BASE_BRANCH_SHA`, and `DD_GIT_COMMIT_HEAD_SHA` when set, for example, on pull request builds.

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
- Test Impact Analysis, code coverage, and Agent-based reporting are not supported.
- Under `cargo-nextest`, a CI executor that terminates background processes immediately after the test command exits can drop session, module, and suite events. Stopping the run early (such as with fail-fast, a timeout, or a canceled run) can omit the final status of a retried test.
- Under `cargo-nextest`, because each test runs in its own process, Early Flake Detection does not automatically abort when a large percentage of tests in the run are new. (Normally, Early Flake Detection aborts a session if more than 30 tests and a configured percentage of the session are new, to avoid retrying an entire suite when a baseline is missing.)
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
[11]: https://github.com/DataDog/test-visibility-github-action
[12]: https://github.com/DataDog/test-optimization-gitlab-script
[13]: https://github.com/DataDog/test-optimization-circleci-orb
[14]: /tests/containers/#choose-an-instrumentation-method
[15]: https://app.datadoghq.com/ci/test-runs
