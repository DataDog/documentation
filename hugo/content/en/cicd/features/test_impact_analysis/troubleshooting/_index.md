---
title: Test Impact Analysis Troubleshooting
aliases:
- /intelligent_test_runner/troubleshooting
- /tests/test_impact_analysis/troubleshooting/
further_reading:
- link: "/intelligent_test_runner"
  tag: "Documentation"
  text: "Learn about Test Impact Analysis"
---

## Overview

This page provides information to help you troubleshot issues with Test Impact Analysis. If you need additional help, contact [Datadog Support][1].

## Test Impact Analysis is not working

[Test Impact Analysis][2] works by analyzing your commit history along with code coverage information about past test runs to determine which tests need to be run and which ones can be safely skipped. A minimum amount of information needs to exist in order for Test Impact Analysis to work correctly:

- `git` executable needs to be available in the host running tests.
- Your repository needs to have a commit history of at least two commits in the past month.
- You need to have collected test code coverage in past commits, which happens on test runs where Test Impact Analysis was enabled.
- Your git clone must contain commit and tree history. Test Impact Analysis tries to unshallow git clones that do not contain history (`git clone --depth=1`), but that might not work on older versions of git. Automatic unshallowing might require additional set up in some CI providers (Harness CI, for example, requires [extra configuration][3] to make sure your pipeline can execute git commands). If your CI job is using shallow git clones, you can change it to use partial git clones by using the following command: `git clone --filter=blob:none`.

Due to these restrictions, the first time you enable Test Impact Analysis, you cannot see any tests skipped and the test execution time may be slower than usual because the code coverage is collected automatically.

Test Impact Analysis only takes into account the commit history and test code coverage information for the past month. Additionally, it does not take into account code coverage information that is generated more than one week after a commit was made.

### Fewer tests skipped than expected

There are edge cases where Test Impact Analysis skips fewer tests than expected.

- A large Git history may result in fewer tests being skipped, because Datadog analyzes the 30 most recent commits. This number can vary depending on the volume of code coverage data to analyze.
- A commit that changes more than 5,000 files is not analyzed for impact, so the coverage information from that commit is ignored.
- A test or suite that covers more than 16,000 files is never skipped.
- A small fraction of tests (approximately 0.04%) may run even when they could have been skipped.

If you use Ruby, you can increase the number of tests skipped by switching to suite-level granularity: set `DD_TESTOPTIMIZATION_TIA_TEST_SKIPPING_MODE=suite`. See [Test Parallelization configuration][8] for details.

For more detail on these behaviors, see [Scale and accuracy limits][7].

### Synchronizing a fork through GitHub's UI

[Synchronizing a fork through GitHub's UI][4] causes all tests to be run for the generated synchronization commit.

### Collecting coverages on GitHub Actions CI triggered by pull request events

Tests run in GitHub Actions CI using the [`pull_request` trigger][5] may not be skipped on subsequent commits within the pull request's branch. The trigger introduces changes using a new merge commit that is not considered by Test Impact Analysis.

### Squash and merge your commits

Using [squash and merge][6] to integrate commits into the base branch causes the git history of the feature branch to be lost. As a result, Test Impact Analysis may not skip tests in the base branch that were recently skipped in the feature branch.

## Test Impact Analysis incorrectly skipped a test

Test Impact Analysis uses per-test code coverage to determine which tests a commit impacts. Code coverage tracks executed source code files rather than non-code files read at runtime.

In the following scenarios, Test Impact Analysis can skip a test that should run:

- Changes in library dependencies.
- Changes in compiler options.
- Changes in external services.
- Changes to non-code data files without a code change. Test Impact Analysis can skip tests that depend on data files when only the data changes. Common examples include database seed or migration data files, test fixtures (JSON, YAML, and CSV), snapshot or golden files, and static configuration files.

Use the appropriate configuration option to prevent Test Impact Analysis from skipping impacted tests:

- **Non-code data files, dependency files, and build configurations in your repository**: Configure them as [tracked files][9]. Every future change to a tracked file automatically runs all tests without relying on developers to add a commit tag.
- **Tests that depend on external systems or must always run**: Mark these tests as unskippable in your test source code.
- **One-off risky commits or external changes**: Add `ITR:NoSkip` (case insensitive) anywhere in your Git commit message to disable test skipping for that commit. Use this option for commits not covered by tracked files, such as external service changes.

For all configuration options, including the `ITR:NoSkip` GitHub pull request label and excluded branches, see [Out-of-the-box configuration limitations][10].

### Packages incorrectly detected as third-party

In Python, some packages, such as `sumy` and `sendgrid`, install modules under the `test.*` or `tests.*` package namespace. In `dd-trace-py` versions prior to 3.16.1, this can cause tests to be detected as third-party packages if they are located in a folder with the same name. If you use one of those packages, coverage data for tests may be incomplete, which may cause a test to be skipped when it should have been run. Datadog recommends upgrading `dd-trace-py` to version 3.16.1 or later.

To avoid this issue in older versions of `dd-trace-py`, you can set the `DD_THIRD_PARTY_DETECTION_EXCLUDES` environment variable to a list of such third-party packages (for example, `DD_THIRD_PARTY_DETECTION_EXCLUDES=sumy,sendgrid`).

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /help/
[2]: /tests/test_impact_analysis/
[3]: https://developer.harness.io/kb/continuous-integration/articles/using_git_credentials_from_codebase_connector_in_ci_pipelines_run_step/
[4]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/working-with-forks/syncing-a-fork#syncing-a-fork-branch-from-the-web-ui
[5]: https://docs.github.com/en/actions/using-workflows/events-that-trigger-workflows#pull_request
[6]: https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges#squash-and-merge-your-commits
[7]: /tests/test_impact_analysis/#scale-and-accuracy-limits
[8]: /tests/test_parallelization/configuration/#environment-variables
[9]: /cicd/features/test_impact_analysis/#tracked-files
[10]: /cicd/features/test_impact_analysis/#out-of-the-box-configuration-limitations
