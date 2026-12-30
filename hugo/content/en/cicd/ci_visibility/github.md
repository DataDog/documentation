---
title: GitHub Actions Setup for CI Visibility
aliases:
  - /continuous_integration/setup_pipelines/github
  - /continuous_integration/pipelines/github/
further_reading:
    - link: "/continuous_integration/pipelines"
      tag: "Documentation"
      text: "Explore Pipeline Execution Results and Performance"
    - link: "/continuous_integration/troubleshooting/"
      tag: "Documentation"
      text: "Troubleshooting CI Visibility"
    - link: "/continuous_integration/pipelines/custom_tags_and_measures/"
      tag: "Documentation"
      text: "Extend Pipeline Visibility by adding custom tags and measures"
    - link: "https://www.datadoghq.com/blog/datadog-github-actions-ci-visibility/"
      tag: "blog"
      text: "Monitor your GitHub Actions workflows with Datadog CI Visibility"
---

## Overview

[GitHub Actions][1] is an automation tool that allows you to build, test, and deploy your code in GitHub. Create workflows that automate every step of your development process, streamlining software updates and enhancing code quality with CI/CD features integrated into your repositories.

Set up CI Visibility for GitHub Actions to track the execution of your workflows, identify performance bottlenecks, troubleshoot operational issues, and optimize your deployment processes.

### Compatibility

| Pipeline Visibility | Platform | Definition |
|---|---|---|
| [Running pipelines][2] | Running pipelines | View pipeline executions that are running. |
| [Running jobs][28] | Running jobs | View job executions that are currently running. |
| [Queued and waiting statuses](#queued-and-waiting-statuses) (_Preview_) | Queued and waiting statuses | View pipeline and job executions that are queued or waiting before they start running. |
| [Logs Analysis][23] | Logs Analysis | Uses LLM models on relevant logs to analyze the root cause of failed CI jobs. |
| Logs correlation | Logs correlation | Correlate pipeline and job spans to logs. Requires [Logs Storage](#logs-storage). |
| [Partial retries][3] | Partial pipelines | View partially retried pipeline executions. |
| [Automatic job retries][27] | Automatic job retries | Datadog retries failed jobs classified as transient by its AI error model. |
| Infrastructure metric correlation | Infrastructure metric correlation | Correlate jobs to [infrastructure host metrics][4] for GitHub jobs. |
| [Custom tags][5] [and measures at runtime][6] | Custom tags and measures at runtime | Configure [custom tags and measures][7] at runtime. |
| [Queue time][8] | Queue time | View the amount of time pipeline jobs sit in the queue before processing. |
| [Approval wait time][9] | Approval wait time | View the amount of time workflow runs and workflow jobs wait for manual approvals. |
| [Custom spans][10] | Custom spans | Configure custom spans for your pipelines. |
| [Filter CI Jobs on the critical path][24] | Filter CI Jobs on the critical path | Filter by jobs on the critical path. |
| [Execution time][25] | Execution time  | View the amount of time pipelines have been running jobs. |


The following GitHub versions are supported:

- GitHub.com (SaaS)
- GitHub Enterprise Server (GHES) 3.5.0 or later

### Terminology

This table shows the mapping of concepts between Datadog CI Visibility and GitHub Actions:

| Datadog  | GitHub Actions |
|----------|----------------|
| Pipeline | Workflow       |
| Job      | Job            |
| Step     | Step           |

## Configure the Datadog integration

### Configure a GitHub App

The [GitHub Actions][1] integration uses a private [GitHub App][11] to collect workflow information. If you already have an app, you can skip to the next section.

1. Go to the [GitHub integration tile][12].
2. Click {{< ui >}}\+ Create GitHub App{{< /ui >}}.
3. Configure the integration for a personal or organization account and enter the name of the GitHub organization.
3. Select the Datadog features you want to enable for the GitHub App.
4. In the {{< ui >}}Edit Permissions{{< /ui >}} section, grant `Actions: Read Only` access.
5. Click {{< ui >}}Create App in GitHub{{< /ui >}} to finish the app creation process on GitHub.
6. Give the app a name, for example, `Datadog CI Visibility`.
7. Click {{< ui >}}Install GitHub App{{< /ui >}} and follow the instructions on GitHub.

### Configure CI Visibility for GitHub Actions

After the GitHub App is created and installed, enable CI Visibility on the accounts and/or repositories you want visibility into.

CI Visibility is now part of <a href="/continuous_integration/cicd_optimization/">CI/CD Optimization</a>, which brings CI Visibility and Test Optimization together in one interface. While both interfaces are available, the setup page is located under **Software Delivery**  > **CI/CD Optimization** in the new interface and under **Software Delivery** > **CI Visibility** in the original interface. The steps below are the same in both.

1. In Datadog, navigate to [**Software Delivery** > **CI/CD Optimization** > **Add a Pipeline Provider**][13] and select **GitHub**. If you are using the original interface, navigate to [**Software Delivery** > **CI Visibility** > **Add a Pipeline Provider**][13] instead.
2. Click {{< ui >}}Enable Account{{< /ui >}} for the account you want to enable.
3. Enable CI Visibility for the whole account by clicking the toggle next to {{< ui >}}Enable CI Visibility{{< /ui >}}.
4. Alternatively, you can enable individual repositories by scrolling through the repository list and clicking the {{< ui >}}Enable CI Visibility{{< /ui >}} toggle.

Pipelines appear immediately after enabling CI Visibility for any account or repository.

### Disable CI Visibility for GitHub Actions

To disable the CI Visibility GitHub Actions integration:

1. Open [**CI/CD Optimization** > **Settings** > **GitHub Actions**][14].
2. Choose the GitHub account that you want to disable CI Visibility for, and click {{< ui >}}Account Enabled{{< /ui >}}.
3. Untoggle {{< ui >}}Enable CI Visibility{{< /ui >}}, or choose which repository you want to disable it for individually.

### Manage job logs

#### Logs Analysis

Logs Analysis uses LLM models to classify job failures by root cause based on relevant logs coming from GitHub Actions.

For a full explanation, see the guide on [using Logs Analysis][23].

Logs Analysis is enabled by default in Datadog. To manage Logs Analysis settings, go to [CI/CD Repository settings][29], and configure Logs Analysis at the Datadog organization level or for the desired repositories.

You can also add Logs Analysis to a PR comment. See the guide on [using PR comments][26].

Logs Analysis being enabled is also a prerequisite for [automatic job retries][27].

#### Logs Storage

To enable Logs Storage, go to [CI/CD Repository settings][29], and enable Logs Storage at the Datadog organization level or for the desired repositories.

Logs Storage is billed separately from CI Visibility. Log retention, exclusion, and indexes are configured in [Log Management][16]. Logs for GitHub jobs can be identified by the `datadog.product:cipipeline` and `source:github` tags.

Job logs are collected in [Log Management][15] and, once stored, are automatically correlated with the GitHub Actions workflow in CI Visibility. Log files larger than one GiB are truncated.

### Correlate infrastructure metrics to jobs

The GitHub Actions CI Visibility integration allows for correlation between infrastructure and jobs. To achieve this, ensure the [Datadog Agent][20] is running on the host where the jobs are executed. Depending on the configuration, additional steps might be required:

- For [Actions Runner Controller][21]: No additional setup required. Due to limitations in the Datadog Agent, jobs shorter than the minimum collection interval of the Datadog Agent might not always display infrastructure correlation metrics. To adjust this value, set `min_collection_interval` to less than 15 seconds in your [Agent configuration file][22].

- For other configurations: To correlate jobs with the hosts running them, ensure the GitHub runner name matches the machine's hostname.

To see the metrics, click on a job span in the trace view. A window opens with an {{< ui >}}Infrastructure{{< /ui >}} tab displaying the host metrics.

## Queued and waiting statuses

<div class="alert alert-info">Queued and waiting statuses for GitHub Actions are in Preview. Contact your Datadog representative to sign up.</div>

Workflow runs and jobs appear in Datadog before they start running. Datadog maps GitHub Actions webhook states as follows:

| Datadog status | GitHub Actions workflow run (`workflow_run`) | GitHub Actions job (`workflow_job`) | Meaning |
|---|---|---|---|
| {{< ui >}}Queued{{< /ui >}} | `requested` action with any status other than `waiting` (such as `queued`, `requested`, or `pending`) | `queued` action | Ready to run, waiting for a runner. |
| {{< ui >}}Waiting{{< /ui >}} | `requested` action with status `waiting` | `waiting` action | Waiting for a deployment protection rule, such as a required reviewer's approval or a wait timer. |

While a job is queued, its queue time (`@ci.queue_time`) increases until a runner picks up the job. Queue time starts when the job is created. If the job first waited for an approval, queue time starts when the job is approved. While a job is waiting, its wait time (`@ci.wait_time`) increases until the job's deployment protection rules pass.

An in-progress workflow run shows the status of its most advanced active job:

- {{< ui >}}Running{{< /ui >}}: At least one job is running.
- {{< ui >}}Queued{{< /ui >}}: No job is running, and at least one job is queued.
- {{< ui >}}Waiting{{< /ui >}}: No job is running or queued, and at least one job is waiting.

## Visualize pipeline data in Datadog

The [**CI Pipeline List**][17] and [**Executions**][18] pages populate with data after the pipelines finish.

The {{< ui >}}CI Pipeline List{{< /ui >}} page shows data for only the default branch of each repository. For more information, see [Search and Manage CI Pipelines][19].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.github.com/actions
[2]: /glossary/#running-pipeline
[3]: /glossary/#partial-retry
[4]: /continuous_integration/pipelines/github/#correlate-infrastructure-metrics-to-jobs
[5]: /glossary/#custom-tag
[6]: /glossary/#measure
[7]: /continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[8]: /glossary/#queue-time
[9]: /glossary/#approval-wait-time
[10]: /glossary/#custom-span
[11]: https://docs.github.com/developers/apps/getting-started-with-apps/about-apps
[12]: https://app.datadoghq.com/integrations/github/
[13]: https://app.datadoghq.com/ci/setup/pipeline?provider=github
[14]: https://app.datadoghq.com/ci/settings/ci-cd/github
[15]: /logs/
[16]: /logs/guide/best-practices-for-log-management/
[17]: https://app.datadoghq.com/ci/pipelines
[18]: https://app.datadoghq.com/ci/pipeline-executions
[19]: /continuous_integration/search/#search-for-pipelines
[20]: /agent
[21]: https://github.com/actions/actions-runner-controller
[22]: /agent/configuration/agent-configuration-files/
[23]: /continuous_integration/guides/use_ci_jobs_failure_analysis/
[24]: /continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[25]: /glossary/#pipeline-execution-time
[26]: /continuous_integration/guides/use_ci_jobs_failure_analysis/#using-pr-comments
[27]: /continuous_integration/pipelines/automatic_retries/
[28]: /glossary/#running-job
[29]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
