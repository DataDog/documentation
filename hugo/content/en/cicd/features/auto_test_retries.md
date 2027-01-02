---
title: Auto Test Retries
description: Retry failing test cases to avoid failing the build because of flaky tests.
aliases:
  - /tests/auto_test_retries
  - /tests/flaky_test_management/auto_test_retries
  - /tests/flaky_tests/auto_test_retries/
further_reading:
  - link: "/cicd/test_optimization/"
    tag: "Documentation"
    text: "Learn about Test Optimization"
  - link: "/cicd/features/flaky_tests/"
    tag: "Documentation"
    text: "Learn about Flaky Test Management"
---

## Overview

Test Optimization's Auto Test Retries feature allows retrying failing tests up to N times to avoid failing your build due to flaky tests:
a failing test case is retried either until it passes successfully or until there are no more retry attempts left (in which case the build fails).

Retries added by Auto Test Retries are not billed as test spans. For details, see [CI/CD Optimization Billing][9].

## Setup

Ensure [Test Optimization][1] is configured for your test runs.

{{< tabs >}}

{{% tab "Java" %}}

### Compatibility

`dd-trace-java >= 1.34.0`

The test framework compatibility is the same as [Test Optimization Compatibility][3], with the exception of `Scala Weaver`.

### Configuration
After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

The default behavior of the feature is to retry any failing test case up to 5 times.
This behavior can be fine-tuned with the following environment variables:

* `DD_CIVISIBILITY_FLAKY_RETRY_ONLY_KNOWN_FLAKES` - if this environment variable is set to `true`, only the test cases that Test Optimization considers [flaky][2] are retried.
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - can be set to any non-negative number to change the maximum number of retries per test case.

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[2]: /cicd/features/flaky_tests/
[3]: /cicd/test_optimization/setup/java/#compatibility
{{% /tab %}}

{{% tab "JavaScript" %}}

### Compatibility

`dd-trace-js >= v5.19.0`

### Configuration

After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

The default behavior of the feature is to retry any failing test case up to 5 times.
This behavior can be fine-tuned with the following environment variables:

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - set to 0 or false to explicitly disable retries even if the remote setting is enabled (default: true).
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - a non-negative number to change the maximum number of retries per test case (default: 5).

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories

{{% /tab %}}

{{% tab "Ruby" %}}

### Compatibility

`datadog-ci-rb >= 1.4.0`

### Configuration

After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

The default behavior of the feature is to retry any failing test case up to 5 times.
This behavior can be fine-tuned with the following environment variables:

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - set to 0 or false to explicitly disable retries even if the remote setting is enabled (default: true)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - a non-negative number to change the maximum number of retries per test case (default: 5).
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` - a non-negative number to set the maximum total number of failed tests to retry (default: 1000)


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{% tab ".NET" %}}

### Compatibility

`dd-trace-dotnet >= 3.4.0`

### Configuration

After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

By default, the feature retries any failing test case up to 5 times.
Customize the Auto Test Retries with the following environment variables:

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - set to `0` or `false` to explicitly disable retries even if the remote setting is enabled (default: true)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - a non-negative number to change the maximum number of retries per test case (default: 5).
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` - a non-negative number to set the maximum total number of failed tests to retry (default: 1000)


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{% tab "Go" %}}

### Compatibility

`ddtest >= 1.14.0`

### Configuration

After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

By default, the feature retries each failing test case up to 5 times.
Customize the Auto Test Retries with the following environment variables:

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - set to `0` or `false` to explicitly disable retries even if the remote setting is enabled (default: true)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - a non-negative number to change the maximum number of retries per test case (default: 5).
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` - a non-negative number to set the maximum total number of failed tests to retry (default: 1000)


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{% tab "Python" %}}

### Compatibility

`dd-trace-py >= 3.0.0` (`pytest >= 7.2.0`)

### Configuration

After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

The default behavior of the feature is to retry any failing test case up to five times. Tests that originally fail either the original setup, teardown, or fixtures in Pytest, are not retried.

You can fine tune this behavior with the following environment variables:

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - set to `0` or `false` to explicitly disable retries even if the remote setting is enabled (default: `true`)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - a non-negative number to change the maximum number of retries per test case (default: `5`).
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` - a non-negative number to set the maximum total number of failed tests to retry (default: `1000`)

### Dynamic Auto Test Retries

`dd-trace-py >= 4.15.0`

By default, Auto Test Retries applies the same retry limit to every failing test. Dynamic Auto Test Retries (Dynamic ATR) bases the number of retries on how long the test takes to run on its first attempt. Faster tests receive more retries and slower tests receive fewer.

The retry budget for a test is determined once, from the duration of its initial attempt, and applies to all of its retries. A test stops being retried as soon as a retry passes.

The default duration buckets are:

| First attempt duration | Default retries |
| ---------------------- | --------------- |
| 5 seconds or less | 10 |
| More than 5 seconds, up to 10 seconds | 5 |
| More than 10 seconds, up to 30 seconds | 3 |
| More than 30 seconds, up to 5 minutes | 2 |
| More than 5 minutes | 1 |

Every failing test is retried at least once, regardless of its duration.

To enable Dynamic Auto Test Retries, set the following environment variables:

* `DD_CIVISIBILITY_DYNAMIC_ATR_ENABLED` - set to `true` to base the number of retries on the test's first attempt duration instead of the flat `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` limit (default: `false`) - the flat limit is ignored while Dynamic ATR is enabled. Auto Test Retries must be enabled in [{{< ui >}}CI/CD Settings{{< /ui >}}][1].
* `DD_CIVISIBILITY_DYNAMIC_ATR_BUCKETS` - five comma-separated integers between `1` and `20` that override the default budgets in the previous table, ordered from the fastest to the slowest duration bucket (for example, `10,4,1,1,1`). If this variable is unset or empty, the default budgets in the previous table are used. If `DD_CIVISIBILITY_DYNAMIC_ATR_BUCKETS` contains an invalid value, the library ignores it, logs a warning, and uses the default budgets.

**Note**: The session-level limit `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` still applies when Dynamic ATR is enabled.

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories

{{% /tab %}}

{{% tab "Swift" %}}

### Compatibility

`dd-sdk-swift-testing >= 2.5.2`

### Configuration

After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

The default behavior of the feature is to retry any failing test case up to 5 times.
This behavior can be fine-tuned with the following environment variables:

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` - set to 0 or false to explicitly disable retries even if the remote setting is enabled (default: true)
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` - a non-negative number to change the maximum number of retries per test case (default: 5).
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` - a non-negative number to set the maximum total number of failed tests to retry (default: 1000)

### Dynamic Auto Test Retries

`dd-sdk-swift-testing >= 2.7.9`

By default, Auto Test Retries applies the same retry limit to every failing test. Dynamic Auto Test Retries (Dynamic ATR) bases the number of retries on how long the failing test takes to run. Faster tests receive more retries and slower tests receive fewer.

By default, the retry budgets come from the duration-based timetable that Datadog provides for [Early Flake Detection][2], so the duration buckets and their retry counts are defined by Datadog. Tests that take longer than the last bucket of the timetable are not retried. If no timetable is available and `DD_CIVISIBILITY_DYNAMIC_ATR_BUCKETS` is not set, the flat `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` limit is used.

To enable Dynamic Auto Test Retries, set the following environment variables:

* `DD_CIVISIBILITY_DYNAMIC_ATR_ENABLED` - set to `true` to base the number of retries on the test duration instead of the flat `DD_CIVISIBILITY_FLAKY_RETRY_COUNT` limit (default: `false`). Auto Test Retries must be enabled in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1], and `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED` must not be set to `false`.
* `DD_CIVISIBILITY_DYNAMIC_ATR_BUCKETS` - five comma-separated integers between `1` and `20` that replace the timetable from Datadog. The values are the retry budgets for test runs that take less than 5 seconds, less than 10 seconds, less than 30 seconds, less than 5 minutes, and 5 minutes or more (for example, `10,4,1,1,1`). If this variable is unset or empty, the timetable from Datadog is used. If `DD_CIVISIBILITY_DYNAMIC_ATR_BUCKETS` contains an invalid value, the library ignores it, logs a warning, and uses the timetable from Datadog.

**Note**: The session-level limit `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT` still applies when Dynamic ATR is enabled.

[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[2]: /cicd/features/early_flake_detection/
{{% /tab %}}

{{% tab "Rust" %}}

### Compatibility

`dd-test-rs >= 0.1.0`

### Configuration

After you set up Test Optimization, configure Auto Test Retries in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][1]. You can apply the setting at the organization, repository, or test service level.

{{< img src="continuous_integration/auto_test_retries_test_settings-3.png" alt="Auto Test Retries toggle in CI/CD Settings." style="width:100%" >}}

By default, the feature retries each failing test case up to five times.
Customize the Auto Test Retries with the following environment variables. For the two retry counts, an invalid value falls back to its default.

* `DD_CIVISIBILITY_FLAKY_RETRY_ENABLED`: Set to `0` or `false` to explicitly disable retries even if the remote setting is enabled (default: `true`).
* `DD_CIVISIBILITY_FLAKY_RETRY_COUNT`: Set to a non-negative integer (unsigned 32-bit) to change the maximum number of retries per test case (default: `5`).
* `DD_CIVISIBILITY_TOTAL_FLAKY_RETRY_COUNT`: Set to a non-negative integer (unsigned 32-bit) to change the maximum number of retried tests in one test binary process (default: `1000`). Under `cargo-nextest`, which runs tests in separate processes, this limit applies per test process.


[1]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
{{% /tab %}}

{{< /tabs >}}

### Failed Test Replay

<div class="alert alert-info">Failed Test Replay is only supported for Java, JavaScript, and .NET.</div>

In addition to automatically retrying failed tests, Failed Test Replay allows you to see local variable data in the topmost frame of the test error's stack trace.

Failed Test Replay requires Auto Test Retries to be enabled, because it captures variable data from the retried test runs.

Enable Failed Test Replay in [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][4] under {{< ui >}}Mitigation{{< /ui >}} > {{< ui >}}Failed Test Replay{{< /ui >}}. You can apply the setting at the organization, repository, or test service level.

#### Create a logs index

Failed Test Replay creates logs that are sent to Datadog and appear alongside your regular application logs.

If you use [Exclusion filters][5], ensure Failed Test Replay logs are not filtered:

1. Create a logs index and [configure it][6] to the desired retention with **no sampling**.
2. Set the filter to match on the `source:dd_debugger` tag. All Failed Test Replay logs have this source.
3. Ensure that the new index takes precedence over any other index with filters that match that tag, because the first match wins.

After you enable this feature, you can see local variable data in failed tests:

{{< img src="continuous_integration/failed_test_replay_local_variables.png" alt="Failed Test Replay." style="width:100%" >}}

#### Known limitations

[jest-image-snapshot][7] is incompatible with `jest.retryTimes` unless `customSnapshotIdentifier` is passed (see [jest-image-snapshot docs][8]) to `toMatchImageSnapshot`. Therefore, auto test retries do not work unless `customSnapshotIdentifier` is used.

## Explore results in the Test Optimization Explorer

You can query the retried tests in the [Test Optimization Explorer][2]: they have the `@test.is_retry` tag set to `true` (some of them may also have the `@test.is_new` set to `true`, which indicates they have been retried by the [Early Flakiness Detection][3] feature).

## Troubleshooting

If you suspect there are any issues with Auto Test Retries, open [{{< ui >}}CI/CD Optimization settings{{< /ui >}}][4], find your repository or service, and toggle Auto Test Retries off.

## Exclude individual tests from retries

Use a code annotation to exclude individual tests from Auto Test Retries, Early Flake Detection, and Attempt to Fix retries. Explicit retries configured in the test framework remain available. See [Control Test Automation with Code Annotations][10] for examples and version requirements.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /cicd/test_optimization/setup/
[2]: /cicd/features/legacy/test_explorer/
[3]: /cicd/features/early_flake_detection/
[4]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[5]: /logs/log_configuration/indexes/#exclusion-filters
[6]: /logs/log_configuration/indexes/#add-indexes
[7]: https://www.npmjs.com/package/jest-image-snapshot
[8]: https://github.com/americanexpress/jest-image-snapshot?tab=readme-ov-file#jestretrytimes
[9]: /account_management/billing/ci_visibility/#test-spans-generated-by-test-optimization-features
[10]: /cicd/features/flaky_management/code_annotations/
