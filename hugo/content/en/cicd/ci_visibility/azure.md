---
title: Azure Pipelines Setup for CI Visibility
aliases:
  - /continuous_integration/setup_pipelines/azure
  - /continuous_integration/pipelines/azure/
further_reading:
    - link: "https://www.datadoghq.com/blog/azure-pipelines-ci-visibility/"
      tag: "Blog"
      text: "Monitor Azure Pipelines with Datadog CI Visibility"
    - link: "/continuous_integration/troubleshooting/"
      tag: "Documentation"
      text: "Troubleshooting CI Visibility"
    - link: "/continuous_integration/pipelines/custom_tags_and_measures/"
      tag: "Documentation"
      text: "Extend Pipeline Visibility by adding custom tags and measures"
---

<div class="alert alert-danger">
Azure DevOps Server is not officially supported.
</div>

## Overview

[Azure Pipelines][1] is a continuous integration and delivery service that supports any language, platform, or cloud.

Set up CI Visibility for Azure Pipelines to gain real time insights into your CI/CD workflows, track pipeline performance, analyze inefficiencies, and manage your deployment operations.

### Compatibility

| Pipeline Visibility                             | Platform                            | Definition                                                |
|-------------------------------------------------|-------------------------------------|-----------------------------------------------------------|
| [Logs Analysis][21] | Logs Analysis | Use LLM models on relevant logs to analyze the root cause of failed CI jobs. |
| Logs correlation                                | Logs correlation                    | Correlate pipeline and job spans to logs. Requires [Logs Storage](#logs-storage). |
| [Automatic job retries][24]                     | Automatic job retries               | Datadog retries failed jobs classified as transient by its AI error model. |
| [Custom tags][10] [and measures at runtime][11] | Custom tags and measures at runtime | Configure [custom tags and measures][6] at runtime.       |
| [Custom spans][15]                              | Custom spans                        | Configure custom spans for your pipelines.                |
| [Filter CI Jobs on the critical path][19]       | Filter CI Jobs on the critical path | Filter by jobs on the critical path.                      |
| [Execution time][20]                            | Execution time                      | View the amount of time pipelines have been running jobs. |

### Terminology

This table shows the mapping of concepts between Datadog CI Visibility and Azure Pipelines:

| Datadog                    | Azure Pipelines |
|----------------------------|-----------------|
| Pipeline                   | Pipeline        |
| Stage                      | Stage           |
| Job                        | Job             |
| Step ([Datadog Integration](#collect-job-steps) only) | Step |

## Configure the Datadog integration
{{< tabs >}} {{% tab "Datadog Integration (recommended)" %}}

### Enable CI Visibility in Datadog

After the Azure App is created and installed, enable CI Visibility for the organizations and projects you want Datadog to monitor.

1. Verify that your Azure DevOps organization is linked to a **Microsoft Entra tenant**. See the [Azure source code setup instructions][1] for guidance on connecting Azure DevOps projects to Datadog.

2. In Datadog, navigate to [**Software Delivery → CI Visibility → Add a Pipeline Provider → Azure Pipelines**][2].

3. Click {{< ui >}}Configure{{< /ui >}} next to the Azure DevOps organization you want to enable.

4. To enable CI Visibility for the entire organization, toggle {{< ui >}}Enable CI Visibility{{< /ui >}}. Future projects detected by the Azure app will automatically be enabled.

5. To enable CI Visibility for individual projects:
   - Scroll through the projects list.
   - Toggle {{< ui >}}Enable CI Visibility{{< /ui >}} for each project you want to monitor.

Pipelines appear in Datadog immediately after CI Visibility is enabled for an organization or project.

<div class="alert alert-danger">If you previously configured Azure Pipelines using Service Hook Subscriptions, disable that integration before enabling CI Visibility for the same projects. Running both integrations simultaneously does not incur additional costs, but it creates duplicate data.</div>

[1]: /integrations/azure-devops-source-code/#setup
[2]: https://app.datadoghq.com/ci/setup/pipeline?provider=azurepipelines

{{% /tab %}}
{{% tab "Service Hook Subscriptions" %}}

The Datadog integration for [Azure Pipelines][16] works by using [service hooks][2] to send data to Datadog.

1. Install the [Datadog CI Visibility][8] extension from the Azure Marketplace. There are several extensions starting with **Datadog**, make sure that you are installing the [Datadog CI Visibility][8] extension.

2. For each project, go to {{< ui >}}Project settings{{< /ui >}} > {{< ui >}}Service hooks{{< /ui >}} in Azure DevOps and select the green plus (+) icon to create a subscription.

3. Create a subscription to the `Datadog CI Visibility` service for each of the following webhook types. These event types are required and must be enabled individually.

    - {{< ui >}}Run state changed{{< /ui >}}
    - {{< ui >}}Run stage state changed{{< /ui >}}
    - {{< ui >}}Run job state changed{{< /ui >}}
    - {{< ui >}}Run stage approval completed{{< /ui >}}
    - {{< ui >}}Run stage waiting for approval{{< /ui >}}
    - {{< ui >}}Build completed{{< /ui >}}

4. Click {{< ui >}}Next{{< /ui >}} to continue to the next step and set the following:

    - {{< ui >}}Datadog Site{{< /ui >}}: `{{< region-param key="dd_site" >}}`
    - {{< ui >}}Datadog API Key{{< /ui >}}: Your [Datadog API key][3].

5. Click {{< ui >}}Finish{{< /ui >}}.

### Configuring multiple projects in bulk

Datadog offers a [script][12] to help you enable service hooks across multiple or all of your Azure projects using the Azure API. The script requires Python 3 and the `requests` package.

To run the script, you need:

- An Azure DevOps username
- An Azure DevOps [API token][13]
- An Azure DevOps organization name


The script supports environment variables `DD_API_KEY` and `DD_SITE`, and flags parameters `--dd-api-key` and `--dd-site`.

For more information, you can run the following command:

```shell
./service_hooks.py --help
```

#### All Azure projects

Example for enabling the hooks in all projects:

```shell
./service_hooks.py \
    --dd-api-key ******************** \
    --az-user "John Doe" \
    --az-token ********************** \
    --az-org datadoghq \
    --threads 4
```

#### Specific Azure projects

Example for enabling the hooks in specified projects:

```shell
./service_hooks.py \
    --dd-api-key ******************** \
    --az-user "John Doe" \
    --az-token ********************** \
    --az-org datadoghq \
    projectName1 projectName2
```
[2]: https://learn.microsoft.com/en-us/azure/devops/service-hooks/services/webhooks?view=azure-devops
[3]: https://app.datadoghq.com/organization-settings/api-keys
[8]: https://marketplace.visualstudio.com/items?itemName=Datadog.ci-visibility
[12]: https://raw.githubusercontent.com/DataDog/ci-visibility-azure-pipelines/main/service_hooks.py
[13]: https://learn.microsoft.com/en-us/azure/devops/organizations/accounts/use-personal-access-tokens-to-authenticate?view=azure-devops&tabs=Windows#create-a-pat
[16]: /integrations/azure_devops/

{{% /tab %}}
{{< /tabs >}}

### Collect job steps

For each step in an Azure Pipelines job, Datadog collects a corresponding step. Each step appears under its job, with the step's name and duration.

Steps require the Datadog Integration setup method. After you enable CI Visibility for an organization or project, Datadog collects steps automatically. Steps are not available with Service Hook Subscriptions.

<div class="alert alert-warning">Datadog retrieves steps through the Azure DevOps API, which enforces <a href="https://learn.microsoft.com/en-us/azure/devops/integrate/concepts/rate-limits?view=azure-devops">rate limits</a>. Steps are collected on a best-effort basis, so organizations with a high volume of pipeline runs may be missing steps for some executions. Missing steps are not backfilled. Pipeline, stage, and job data is not affected.</div>

## Advanced configuration

### Set custom tags

You can set custom tags for all pipeline and job spans from your Azure projects to improve traceability. For more information, see [Custom Tags and Measures][6].

### Manage job logs

#### Logs Analysis

Logs Analysis uses LLM models to classify job failures by root cause based on relevant logs coming from Azure Pipelines.

For a full explanation, see the guide on [using Logs Analysis][21].

Logs Analysis is enabled by default in Datadog. To receive Azure Pipelines job logs for analysis, set up the Datadog Azure DevOps integration by following the steps in the [Azure integration tile][14]. To manage Logs Analysis settings, go to [CI/CD Repository settings][23], and configure Logs Analysis at the Datadog organization level or for the desired repositories.

You can also add Logs Analysis to a PR comment. See the guide on [using PR comments][22].

Logs Analysis being enabled is also a prerequisite for [automatic job retries][24].

#### Logs Storage

To enable Logs Storage, go to [CI/CD Repository settings][23], and enable Logs Storage at the Datadog organization level or for the desired repositories.

Logs Storage is billed separately from CI Visibility. Log retention, exclusion, and indexes are configured in [Log Management][18]. Logs for Azure jobs can be identified by the `datadog.product:cipipeline` and `source:azurepipelines` tags.

## Visualize pipeline data in Datadog

The [**CI Pipeline List**][4] and [**Executions**][5] pages populate with data after the workflows finish.

The {{< ui >}}CI Pipeline List{{< /ui >}} page shows data for only the default branch of each repository. For more information, see [Search and Manage CI Pipelines][17].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://azure.microsoft.com/en-us/products/devops/pipelines
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: /continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[9]: https://learn.microsoft.com/en-us/azure/devops/pipelines/process/approvals?view=azure-devops&tabs=check-pass#approvals
[10]: /glossary/#custom-tag
[11]: /glossary/#custom-measure
[14]: https://app.datadoghq.com/integrations/azure
[15]: /glossary/#custom-span
[17]: /continuous_integration/search/#search-for-pipelines
[18]: /logs/guide/best-practices-for-log-management/
[19]: /continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[20]: /glossary/#pipeline-execution-time
[21]: /continuous_integration/guides/use_ci_jobs_failure_analysis/
[22]: /continuous_integration/guides/use_ci_jobs_failure_analysis/#using-pr-comments
[23]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
[24]: /continuous_integration/pipelines/automatic_retries/
