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

- The standard Rust test harness, run with `cargo test`
- [cargo-nextest][1]

Requirements:

- Rust 1.81 or later, with Cargo
- Linux or macOS, on `amd64` or `arm64`
- A Datadog API key

Windows and build systems other than Cargo, such as Bazel, are not supported.

## Configuring reporting method

To report test results to Datadog, configure how `dd-test-rs` sends them:

{{< tabs >}}

{{% tab "CI Provider with Auto-Instrumentation Support" %}}
Auto-instrumentation installs `dd-test-wrapper` and sets `RUSTC_WORKSPACE_WRAPPER`, `DD_API_KEY`, and `DD_SITE` for the later steps of the job. Run the setup step after the job checks out the repository and provides a Rust toolchain. Then run `cargo test` or `cargo nextest run` in a later step of the same job. With auto-instrumentation, skip [Installing dd-test-wrapper](#installing-dd-test-wrapper) and the manual `export` commands in [Instrumenting tests](#instrumenting-tests).

| CI Provider | Auto-Instrumentation method |
|---|---|
| GitHub Actions | [Datadog Test Visibility GitHub Action][1], `v3.5.0` or later |
| GitLab | [Datadog Test Optimization GitLab Script][2], `v1.4.0` or later |
| CircleCI | [Datadog Test Optimization CircleCI Orb][3], `2.5.0` or later |

In GitHub Actions, run the action before your test step:

{{< code-block lang="yaml" >}}
steps:
  - uses: actions/checkout@v4
  - uses: datadog/test-visibility-github-action@v3
    with:
      languages: rust
      api_key: ${{ secrets.DD_API_KEY }}
      site: datadoghq.com # Optional
  - run: cargo test
{{< /code-block >}}

The `site` input is optional and defaults to `datadoghq.com`. Set it to your [site][5] when your organization is not on US1. The GitLab script reads this value from `SITE`, and the CircleCI orb reads it from the `site` parameter.

For GitLab, set `LANGUAGES="rust"` in the environment of the script that the job sources. For CircleCI, add `DD_API_KEY` to the project settings or to an organization context, and set `languages: rust` in the `autoinstrument` step. Each repository has a complete job snippet.

Auto-instrumentation runs on the CI executor and does not automatically apply to tests in a separate container. For containerized tests, see [Tests in Containers][4].

[1]: https://github.com/DataDog/test-visibility-github-action
[2]: https://github.com/DataDog/test-optimization-gitlab-script
[3]: https://github.com/DataDog/test-optimization-circleci-orb
[4]: /tests/containers/#choose-an-instrumentation-method
[5]: /getting_started/site/
{{% /tab %}}

{{% tab "Manual Setup (Agentless)" %}}
Rust tests report to Datadog without the Datadog Agent. `dd-test-rs` does not read `DD_CIVISIBILITY_AGENTLESS_ENABLED`, and Agent-based reporting is not available. Set `DD_API_KEY`, and set `DD_SITE` if your organization is on a [site][1] other than US1.

[1]: /getting_started/site/
{{% /tab %}}

{{< /tabs >}}

## Installing dd-test-wrapper

<div class="alert alert-info">This section is only required when your CI provider does not support auto-instrumentation. If you use the GitHub Action, the GitLab script, or the CircleCI orb, run <code>cargo test</code> or <code>cargo nextest run</code> directly. Skip to <a href="#configuration-settings">Configuration settings</a> only if you want to set optional overrides.</div>

`dd-test-rs` distributes one `dd-test-wrapper` binary, and Cargo runs it as `RUSTC_WORKSPACE_WRAPPER`. The wrapper instruments tests at compile time, so you do not change `Cargo.toml` or your test source code.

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
mkdir -p bin
curl -fsSLO \
  https://github.com/DataDog/dd-test-rs/releases/latest/download/dd-test-wrapper-linux-amd64.tar.gz
curl -fsSLO \
  https://github.com/DataDog/dd-test-rs/releases/latest/download/SHA256SUMS
grep " dd-test-wrapper-linux-amd64.tar.gz$" SHA256SUMS | sha256sum --check
tar -xzf dd-test-wrapper-linux-amd64.tar.gz -C bin dd-test-wrapper
./bin/dd-test-wrapper --version
{{< /code-block >}}

On macOS, use `shasum -a 256 --check` in place of `sha256sum --check`. To pin a release, replace `latest/download` in both URLs with `download/<TAG>`, for example `download/v0.2.1`.

## Instrumenting tests

The following example shows manual setup. Set `RUSTC_WORKSPACE_WRAPPER` and `DD_API_KEY`, then run `cargo test`:

{{< code-block lang="bash" >}}
export RUSTC_WORKSPACE_WRAPPER="$PWD/bin/dd-test-wrapper"
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
cargo test
{{< /code-block >}}

If you use auto-instrumentation, the action, script, or orb sets these variables already. Run `cargo test` or `cargo nextest run` without setting them again.

`RUSTC_WORKSPACE_WRAPPER` accepts the name of a binary on your `PATH` or a full path. `DD_SITE` is optional and defaults to `datadoghq.com`.

To run the tests with cargo-nextest, keep the same environment variables and run:

{{< code-block lang="bash" >}}
cargo nextest run
{{< /code-block >}}

The first build with the wrapper recompiles the workspace crates, because Cargo includes the wrapper in its build fingerprint. Dependencies stay cached.

`RUSTC_WRAPPER` tools such as [sccache][3] keep working. Manual and automatic setup both replace any existing `RUSTC_WORKSPACE_WRAPPER` value. When `DD_API_KEY` is missing, or Datadog is unreachable, the tests run as usual and print a warning.

When a feature changes the outcome of a test, such as a failed test that passes on retry, the test binary prints a summary line. The line looks like `Datadog Test Optimization: 2 retried executions, 1 quarantined failures ignored`.

### Test sessions and modules

`dd-test-rs` reports the following test levels:

| Datadog | Rust |
| --- | --- |
| Test session | One test binary, or one `cargo nextest run` |
| Test module | Cargo package |
| Test suite | Crate name and module path, for example `bytes::bytes_mut::tests` |
| Test | Function name, for example `test_original_capacity_to_repr` |

Under `cargo test`, each test binary reports its own session, so a workspace with several test binaries reports several sessions. Under `cargo nextest run`, the whole run reports one session with one module per Cargo package. With `--retries`, cargo-nextest reports each attempt as a retry with one final status. The suite, module, and session statuses use the last attempt of each test.

Single-session grouping and `--retries` tracking for cargo-nextest require `dd-test-rs` `v0.2.1` or later and `cargo-nextest` `0.9.130` or later. Earlier cargo-nextest versions report one session per test process.

Under `cargo test`, tests marked `#[ignore]` are reported as skipped, with the reason when you give one. Under `cargo nextest run`, ignored tests are not executed by default and are not reported. When you filter tests, a test binary without a matching test reports nothing.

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
**Default**: `none`<br/>
**Examples**: `local`, `ci`

`DD_TEST_SESSION_NAME` (Optional)
: Identifies a group of tests, such as `unit-tests`, `integration-tests`, or `smoke-tests`.<br/>
**Default**: The CI job name and test command, or the test command if the CI job name is unavailable.<br/>
**Example**: `unit-tests`, `integration-tests`, `smoke-tests`

`DD_TAGS` (Optional)
: Custom tags for every test event, as `key:value` pairs separated by commas or by spaces. Do not mix the delimiters. Tags named `test.configuration.<name>` also add a [test configuration][6].<br/>
**Default**: `(empty)`

`DD_CIVISIBILITY_ENABLED` (Optional)
: Set this configuration to `false` to run the tests without reporting to Datadog. The tests do not need to be recompiled.<br/>
**Default**: `true`

`DD_TRACE_DEBUG` (Optional)
: Print debug logs, including the requests to Datadog, their timings, and their errors.<br/>
**Default**: `false`

`DD_INSTRUMENTATION_TELEMETRY_ENABLED` (Optional)
: Send telemetry about the library itself, independent of the Test Optimization settings of the repository.<br/>
**Default**: `true`

`DD_INSTRUMENTATION_TELEMETRY_URL` (Optional)
: URL that receives telemetry about the library itself, instead of the default one. Set this configuration when telemetry goes through a proxy.<br/>
**Default**: `DD_CIVISIBILITY_AGENTLESS_URL`, or the URL derived from `DD_SITE`

`DD_CIVISIBILITY_AGENTLESS_URL` (Optional)
: Base URL for requests to Datadog, such as a proxy.<br/>
**Default**: Derived from `DD_SITE`

`DD_TEST_AGENT` (Optional)
: Path of the `dd-test-wrapper` binary that test binaries start. Set this configuration when you run test binaries on another machine, or after you move the binary.<br/>
**Default**: The installed wrapper

`DD_TEST_MODULE` (Optional)
: The test module of every test. Set this configuration when you run test binaries without Cargo or cargo-nextest.<br/>
**Default**: The Cargo package name

`DD_TEST_READ_CACHE_DIR` (Optional)
: Absolute directory path where the test binaries of a run share Datadog responses and git metadata.<br/>
**Default**: The user cache directory

`DD_CIVISIBILITY_EARLY_FLAKE_DETECTION_ENABLED` (Optional)
: Set this configuration to `false` to turn off Early Flake Detection even when it is enabled in Datadog.<br/>
**Default**: `true`

`DD_TEST_MANAGEMENT_ENABLED` (Optional)
: Set this configuration to `false` to turn off Flaky Test Management even when it is enabled in Datadog.<br/>
**Default**: `true`

`DD_TEST_MANAGEMENT_ATTEMPT_TO_FIX_RETRIES` (Optional)
: Maximum number of retries after the first execution of a test in an Attempt to Fix run, as a positive integer.<br/>
**Default**: The repository setting in Datadog, or `20`

Auto Test Retries, Early Flake Detection, and Flaky Test Management are enabled in the Test Optimization settings of your repository in Datadog. The environment variables for these features only override or turn off those settings. For more information, see [Auto Test Retries][7], [Early Flake Detection][8], and [Flaky Test Management][9].

## Collecting Git metadata

{{% ci-git-metadata %}}

`dd-test-rs` also reads `DD_GIT_PULL_REQUEST_BASE_BRANCH` and `DD_GIT_PULL_REQUEST_BASE_BRANCH_SHA` on pull request builds.

## Known limitations

- Doctests and `--bench` benchmarks are not reported.
- Tests with a custom harness, such as `harness = false` or `#![test_runner]`, and test builds with `panic = "abort"` run as usual, but their results are not reported.
- Windows and build systems other than Cargo, such as Bazel, are not supported.
- Test Impact Analysis, code coverage, Agent-based reporting, and `CODEOWNERS` detection are not supported.
- In-process retries, such as Auto Test Retries, Early Flake Detection, and Attempt to Fix, run one after another in the same process. They share static and global state with earlier executions.
- Under cargo-nextest, a CI executor that terminates background processes immediately after the test command exits can drop session, module, and suite events. Stopping the run early, such as with fail-fast, a timeout, or a cancelled run, can omit the final status of a retried test.
- Under cargo-nextest, Early Flake Detection does not enforce the run-wide new-test threshold.
- Test results can be lost if the test process stops with `SIGKILL`, or if Ctrl-C reaches the whole process group.
- A test binary run outside Cargo or cargo-nextest reports the crate name as the test module. Set `DD_TEST_MODULE` to match the Early Flake Detection and Flaky Test Management baselines, and set `DD_TEST_AGENT` after you move the binary to another path or machine.

## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://nexte.st/
[2]: https://github.com/DataDog/dd-test-rs/releases
[3]: https://github.com/mozilla/sccache
[4]: https://app.datadoghq.com/organization-settings/api-keys
[5]: /getting_started/site/
[6]: /tests/#custom-configurations
[7]: /tests/flaky_test_management/auto_test_retries
[8]: /tests/flaky_test_management/early_flake_detection
[9]: /tests/flaky_management/
