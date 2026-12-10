---
title: Working with Flaky Tests
description: Identify flaky, unreliable tests.
aliases:
- /continuous_integration/guides/find_flaky_tests/
- /continuous_integration/guides/flaky_test_management/
- /tests/guides/flaky_test_management/
- /tests/flaky_test_management/
- /tests/flaky_tests/
further_reading:
- link: "/continuous_integration/tests/"
  tag: "Documentation"
  text: "Learn about Test Optimization"
- link: "https://www.datadoghq.com/knowledge-center/flaky-tests/"
  tag: "Knowledge Center"
  text: "Flaky Tests Overview"
---

## Overview

A flaky test is a test that exhibits both a passing and failing status across multiple test runs for the same commit. If you commit some code and run it through CI, and a test fails, and you run it through CI again and the test passes, that test is unreliable as proof of quality code.

Flaky tests introduce risk and unpredictability into your CI system and end product. When people have to remember which tests are flaky, they lose trust in their test results, and a tremendous amount of time and resources are wasted on pipeline retries.

For each branch, the list shows the number of new flaky tests introduced by the commit, the number of flaky commits, total test time, and the branch's latest commit details.

Use the following information to help prioritize flaky tests:

* {{< ui >}}Average duration{{< /ui >}}: The average time the test takes to run.
* {{< ui >}}First flaked{{< /ui >}} and {{< ui >}}Last flaked{{< /ui >}}: The date and commit SHAs for when the test first and most recently exhibited flaky behavior.
* {{< ui >}}Commits flaked{{< /ui >}}: The number of commits in which the test exhibited flaky behavior.
* {{< ui >}}Failure rate{{< /ui >}}: The percentage of test runs that have failed for this test since it first flaked.
* {{< ui >}}Trend{{< /ui >}}: A visualization that indicates whether a flaky test was fixed or it is still actively flaking.

Once you identify a flaky test you want to fix, click on the test to see links to view the most recent failed test run or the first flaky test run.

{{< img src="continuous_integration/flaky_test_options.png" alt="Advanced options for flaky tests" style="width:100%;">}}

If a flaky test has not failed in the past 30 days, it is automatically removed from the table. You can also manually remove a flaky test by clicking on the trash icon that appears when you hover over the test row. It is added again if it re-exhibits flaky behavior.

## Tags related to flaky tests

Datadog uses distinct tags to categorize flaky tests:

- **Flaky** (`is_flaky`): Applied when a test actively passes and fails across multiple runs for the same commit. Used for general identification of flaky tests.

- [**New Flaky**](#new-flaky-tests) (`is_new_flaky`): Applied when a test exhibits flaky behavior _for the first time_ in the current or default branch, and wasn't previously identified as a flaky test. Used to identify recently introduced test reliability issues.

- [**Known Flaky**](#known-flaky-failed-tests) (`is_known_flaky`): Applied when a failing test has already been identified as flaky in the current or default branch. Used to indicate that the test failure may be due to flakiness of the test itself rather than the committed changes being tested.

## Flaky tests in the default branch

The flaky test table for the default branch includes tests that have flaked in the default branch as well as any tests that have exhibited flakiness in a feature branch that was merged into the default branch.

Flaky tests from merged feature branches are found by checking which tests have exhibited flakiness in the most recent 5,000 commits using the Git commit history. The Git commit history is collected by the [Test Optimization libraries][4] and uploaded along with the test results every time the testing phase of a particular commit is executed in your CI build.

Limitations:
* If you squash or reset and force push commits in your feature branch, flaky tests that have been detected in that branch are not shown in the default branch because the commit history has been altered.
* If a flaky test is detected and subsequently fixed in the same feature branch, it still appears as a flaky test in the default branch, because the fix for the flaky test cannot be detected. However, [you can manually remove that flaky test from the flaky tests table][5].

### Flaky test metric

For the default branches, a metric tracks the flaky tests over time. This metric is generated every 30 minutes and counts all the flaky tests in the default branch at that time.

Find this metric under the graph {{< ui >}}Total Flaky Tests{{< /ui >}} in the default branch view:

{{< img src="continuous_integration/flaky_test_metric.png" alt="Flaky test metric" style="width:100%;">}}

The metric is also available in the [CI Visibility - Tests dashboard][6].

## New flaky tests

New flaky tests are tests that exhibit flaky behavior and didn't previously exist in the Flaky Tests table for the current branch or default branch of the repository.

<div class="alert alert-info">The table is limited to the 1000 flaky tests with the highest number of commits flaked for the selected time frame.</div>

1. Navigate to the [Test Runs][2] page.
2. In the facets list on the left sidebar, expand the {{< ui >}}New Flaky{{< /ui >}} facet in the {{< ui >}}Test{{< /ui >}} section, and check `true`.
All test runs that exhibited flaky behavior for the first time as per the definition above are displayed.

### Ignore new flaky tests detected by mistake

You can ignore new flaky tests for a particular commit if you determine that those flaky tests were detected by mistake. The tests reappear if the commit exhibits flakiness again.

Click on the {{< ui >}}New Flaky{{< /ui >}} number and then click {{< ui >}}Ignore flaky tests{{< /ui >}}.

{{< img src="ci/ignore-new-flaky-tests.png" alt="Ignore all new flaky tests for a commit" style="width:100%;">}}

## Known flaky failed tests

Known flaky failed tests are tests that have flaky behavior on the current or default branch of the repository. In these tests, the failure may be due to flakiness of the test itself rather than the committed changes being tested.

1. Navigate to the [Test Runs][2] page.
2. In the facets list on the left sidebar, expand the {{< ui >}}Known Flaky{{< /ui >}} facet in the {{< ui >}}Test{{< /ui >}} section, and check `true`.
Failed test runs that were known to be flaky as per the definition above are displayed.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /glossary/#flaky-test
[2]: https://app.datadoghq.com/ci/test-runs
[4]: /tests/#use-ci-tests-data
[5]: /tests/flaky_test_management/#ignore-new-flaky-tests-detected-by-mistake
[6]: https://app.datadoghq.com/dash/integration/ci_app_tests
