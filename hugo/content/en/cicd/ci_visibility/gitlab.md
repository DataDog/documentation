---
title: GitLab Setup for CI Visibility
aliases:
  - /continuous_integration/setup_pipelines/gitlab
  - /continuous_integration/pipelines/gitlab/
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
---

## Overview

[GitLab][18] is a DevOps platform that automates the software development lifecycle with integrated CI/CD features, enabling automated, continuous deployment of applications with built-in security controls.

Set up CI Visibility for GitLab to collect data on your pipeline executions, analyze performance bottlenecks, troubleshoot operational issues, and optimize your deployment workflows.

### Compatibility

| Pipeline Visibility | Platform | Definition |
|---|---|---|
| [Running pipelines][24] | Running pipelines | View pipeline executions that are running. |
| [Running jobs][32] | Running jobs | View job executions that are currently running. |
| [Queued and waiting statuses](#queued-and-waiting-statuses) (_Preview_) | Queued and waiting statuses | View pipeline and job executions that are queued or waiting before they start running. |
| [Logs Analysis][28] | Logs Analysis | Uses LLM models on relevant logs to analyze the root cause of failed CI jobs. |
| Logs correlation | Logs correlation | Correlate pipeline spans to logs. Requires [Logs Storage][12]. |
| [Filter CI Jobs on the critical path][29] | Filter CI Jobs on the critical path | Filter by jobs on the critical path. |
| [Partial retries][19] | Partial pipelines | View partially retried pipeline executions. |
| [Automatic job retries][31] | Automatic job retries | Datadog retries failed jobs classified as transient by its AI error model. |
| [Manual steps][20] | Manual steps | View manually triggered pipelines. |
| [Queue time][21] | Queue time | View the amount of time pipeline jobs sit in the queue before processing. |
| Infrastructure metric correlation | Infrastructure metric correlation | Correlate jobs to [infrastructure host metrics][14] for self-hosted GitLab runners. |
| Custom pre-defined tags | Custom pre-defined tags | Set [custom tags][10] to all generated pipeline, stages, and job spans. |
| [Custom tags][15] [and measures at runtime][16] | Custom tags and measures at runtime | Configure [custom tags and measures][13] at runtime. |
| Parameters | Parameters | Set custom `env` or `service` parameters when a pipeline is triggered. |
| [Pipeline failure reasons][11] | Pipeline failure reasons | Identify pipeline failure reasons from [error messages][15]. |
| [Approval wait time][22] | Approval wait time  | View the amount of time jobs and pipelines wait for manual approvals. |
| [Execution time][23] | Execution time  | View the amount of time pipelines have been running jobs. Gitlab refers to this metric as `duration`. Duration in Gitlab and execution time may show different values. Gitlab does not take into consideration jobs that failed due to certain kinds of failures (such as runner system failures). |
| [Custom spans][25] | Custom spans | Configure custom spans for your pipelines. |

The following GitLab versions are supported:

- GitLab.com (SaaS)
- GitLab >= 14.1 (self-hosted)
- GitLab >= 13.7.0 (self-hosted) with the `datadog_ci_integration` feature flag enabled

### Terminology

This table shows the mapping of concepts between Datadog CI Visibility and GitLab:

| Datadog                    | GitLab   |
|----------------------------|----------|
| Pipeline                   | Pipeline |
| Stage                      | Stage    |
| Job                        | Job      |
| _Not available in Datadog_ | Script   |

## Configure the Datadog integration

{{< tabs >}}
{{% tab "GitLab.com" %}}

Configure the integration on a [project][101] or [group][102] by going to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} for each project or group you want to instrument.


Fill in the integration configuration settings:

{{< ui >}}Active{{< /ui >}}
: Enables the integration.

{{< ui >}}Datadog site{{< /ui >}}
: Specifies which [Datadog site][103] to send data to.<br/>
**Default**: `datadoghq.com`<br/>
**Selected site**: {{< region-param key="dd_site" code="true" >}}<br/>

{{< ui >}}API URL{{< /ui >}} (optional)
: Allows overriding the API URL used for sending data directly, only used in advanced scenarios.<br/>
**Default**: (empty, no override)

{{< ui >}}API key{{< /ui >}}
: Specifies which [Datadog API key][104] to use when sending data.

{{< ui >}}Enable CI Visibility{{< /ui >}}
: Controls the enablement of CI Visibility features, including pipeline tracing, critical path computation and performance monitoring. Ensure this box is checked to activate these capabilities.

{{< ui >}}Service{{< /ui >}} (optional)
: Specifies which service name to attach to each span generated by the integration. Use this to differentiate between GitLab instances.<br/>
**Default**: `gitlab-ci`

{{< ui >}}Env{{< /ui >}} (optional)
: Specifies which environment (`env` tag) to attach to each span generated by the integration. Use this to differentiate between groups of GitLab instances (for example, staging or production).<br/>
**Default**: `none`

{{< ui >}}Tags{{< /ui >}} (optional)
: Specifies any custom tags to attach to each span generated by the integration. Provide one tag per line in the format: `key:value`.<br/>
**Default**: (empty, no additional tags)<br/>
**Note**: Available only in GitLab.com and GitLab >= 14.8 self-hosted.

You can test the integration with the {{< ui >}}Test settings{{< /ui >}} button (only available when configuring the integration on a project). After it's successful, click {{< ui >}}Save changes{{< /ui >}} to finish the integration set up. If the button fails, click {{< ui >}}Save changes{{< /ui >}} and check that the first webhooks sent are successful by looking at the history in the "Recent events" section below.

[101]: https://docs.gitlab.com/ee/user/admin_area/settings/project_integration_management.html#view-projects-that-use-custom-settings
[102]: https://docs.gitlab.com/ee/user/project/integrations/index.html#manage-group-default-settings-for-a-project-integration
[103]: /getting_started/site/
[104]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "GitLab &gt;&equals; 14.1" %}}

Configure the integration on a [project][101] or [group][102] by going to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} for each project or group you want to instrument. You can also activate the integration at the GitLab [instance][103] level by going to {{< ui >}}Admin{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}}.

Fill in the integration configuration settings:

{{< ui >}}Active{{< /ui >}}
: Enables the integration.

{{< ui >}}Datadog site{{< /ui >}}
: Specifies which [Datadog site][104] to send data to.<br/>
**Default**: `datadoghq.com`<br/>
**Selected site**: {{< region-param key="dd_site" code="true" >}}<br/>

{{< ui >}}API URL{{< /ui >}} (optional)
: Allows overriding the API URL used for sending data directly, only used in advanced scenarios.<br/>
**Default**: (empty, no override)

{{< ui >}}API key{{< /ui >}}
: Specifies which [Datadog API key][105] to use when sending data.

{{< ui >}}Enable CI Visibility{{< /ui >}}
: Controls the enablement of CI Visibility features, including pipeline tracing, critical path computation and performance monitoring. Ensure this box is checked to activate these capabilities. It's only present starting from GitLab 17.7, and isn't required in prior versions.

{{< ui >}}Service{{< /ui >}} (optional)
: Specifies which service name to attach to each span generated by the integration. Use this to differentiate between GitLab instances.<br/>
**Default**: `gitlab-ci`

{{< ui >}}Env{{< /ui >}} (optional)
: Specifies which environment (`env` tag) to attach to each span generated by the integration. Use this to differentiate between groups of GitLab instances (for example, staging or production).<br/>
**Default**: `none`

{{< ui >}}Tags{{< /ui >}} (optional)
: Specifies any custom tags to attach to each span generated by the integration. Provide one tag per line in the format: `key:value`.<br/>
**Default**: (empty, no additional tags)<br/>
**Note**: Available only in GitLab.com and GitLab >= 14.8 self-hosted.

You can test the integration with the {{< ui >}}Test settings{{< /ui >}} button (only available when configuring the integration on a project). After it's successful, click {{< ui >}}Save changes{{< /ui >}} to finish the integration setup. If the button fails, click {{< ui >}}Save changes{{< /ui >}} and check that the first webhooks sent are successful by looking at the history in the "Recent events" section below.

[101]: https://docs.gitlab.com/ee/administration/settings/project_integration_management.html#view-projects-that-use-custom-settings
[102]: https://docs.gitlab.com/ee/user/project/integrations/index.html#manage-group-default-settings-for-a-project-integration
[103]: https://docs.gitlab.com/ee/user/admin_area/settings/project_integration_management.html#manage-instance-level-default-settings-for-a-project-integration
[104]: /getting_started/site/
[105]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "GitLab &lt; 14.1" %}}

Enable the `datadog_ci_integration` [feature flag][101] to activate the integration.

Run one of the following commands, which use GitLab's [Rails Runner][102], depending on your installation type:

From **Omnibus Installations**:

{{< code-block lang="shell" >}}
sudo gitlab-rails runner "Feature.enable(:datadog_ci_integration)"
{{< /code-block >}}

From **Source Installations**:

{{< code-block lang="shell" >}}
sudo -u git -H bundle exec rails runner \
  -e production \
  "Feature.enable(:datadog_ci_integration)"
{{< /code-block >}}

From **Kubernetes Installations**:

{{< code-block lang="shell" >}}
kubectl exec -it <task-runner-pod-name> -- \
  /srv/gitlab/bin/rails runner "Feature.enable(:datadog_ci_integration)"
{{< /code-block >}}

Then, configure the integration on a [project][103] by going to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}} for each project you want to instrument.

<div class="alert alert-warning">Due to a <a href="https://gitlab.com/gitlab-org/gitlab/-/issues/335218">bug</a> in early versions of GitLab, the Datadog integration cannot be enabled at <strong>group or instance</strong> level on <strong>GitLab versions < 14.1</strong>, even if the option is available on GitLab's UI.</div>


Fill in the integration configuration settings:

{{< ui >}}Active{{< /ui >}}
: Enables the integration.

{{< ui >}}Datadog site{{< /ui >}}
: Specifies which [Datadog site][104] to send data to.<br/>
**Default**: `datadoghq.com`<br/>
**Selected site**: {{< region-param key="dd_site" code="true" >}}<br/>

{{< ui >}}API URL{{< /ui >}} (optional)
: Allows overriding the API URL used for sending data directly, only used in advanced scenarios.<br/>
**Default**: (empty, no override)

{{< ui >}}API key{{< /ui >}}
: Specifies which [Datadog API key][105] to use when sending data.

{{< ui >}}Service{{< /ui >}} (optional)
: Specifies which service name to attach to each span generated by the integration. Use this to differentiate between GitLab instances.<br/>
**Default**: `gitlab-ci`

{{< ui >}}Env{{< /ui >}} (optional)
: Specifies which environment (`env` tag) to attach to each span generated by the integration. Use this to differentiate between groups of GitLab instances (for example, staging or production).<br/>
**Default**: `none`

{{< ui >}}Tags{{< /ui >}} (optional)
: Specifies any custom tags to attach to each span generated by the integration. Provide one tag per line in the format: `key:value`.<br/>
**Default**: (empty, no additional tags)<br/>
**Note**: Available only in GitLab.com and GitLab >= 14.8 self-hosted.

You can test the integration with the {{< ui >}}Test settings{{< /ui >}} button (only available when configuring the integration on a project). After it's successful, click {{< ui >}}Save changes{{< /ui >}} to finish the integration set up. If the button fails, click {{< ui >}}Save changes{{< /ui >}} and check that the first webhooks sent are successful by looking at the history in the "Recent events" section below.

[101]: https://docs.gitlab.com/ee/administration/feature_flags.html
[102]: https://docs.gitlab.com/ee/administration/operations/rails_console.html#using-the-rails-runner
[103]: https://docs.gitlab.com/ee/user/admin_area/settings/project_integration_management.html#use-custom-settings-for-a-group-or-project-integration
[104]: /getting_started/site/
[105]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}

{{% tab "GitLab &lt; 13.7" %}}

<div class="alert alert-danger">Direct support with webhooks is not under development. Unexpected issues could happen. Datadog recommends that you update GitLab instead.</div>

For older versions of GitLab, you can use [webhooks][101] to send pipeline data to Datadog.

Go to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Webhooks{{< /ui >}} in your repository (or GitLab instance settings), and add a new webhook:

- {{< ui >}}URL{{< /ui >}}: <code>https://webhook-intake.{{< region-param key="dd_site" >}}/api/v2/webhook/?dd-api-key=<API_KEY></code> where `<API_KEY>` is your [Datadog API key][102].
- {{< ui >}}Secret Token{{< /ui >}}: Leave this field empty.
- {{< ui >}}Trigger{{< /ui >}}: Select `Job events` and `Pipeline events`.

To set custom `env` or `service` parameters, add more query parameters in the webhooks URL. For example, `&env=<YOUR_ENV>&service=<YOUR_SERVICE_NAME>`.

### Set custom tags

To set custom tags to all the pipeline and job spans generated by the integration, add a URL-encoded query parameter `tags` with `key:value` pairs separated by commas to the URL.

If a key:value pair contains any commas, surround it with quotes. For example, to add `key1:value1,"key2: value with , comma",key3:value3`, the following string would need to be appended to the {{< ui >}}Webhook URL{{< /ui >}}: `?tags=key1%3Avalue1%2C%22key2%3A+value+with+%2C+comma%22%2Ckey3%3Avalue3`.

[101]: https://docs.gitlab.com/ee/user/project/integrations/webhooks.html
[102]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

## Advanced configuration

### Set a pipeline name

By default, Datadog uses your GitLab project's path as the pipeline name. As a result, every downstream (child) pipeline triggered with the [`trigger`][33] keyword from the same project appears under the same name in Datadog.

To give a pipeline a more meaningful name, use GitLab's [`workflow:name`][34] keyword in your `.gitlab-ci.yml`. For example, to name a downstream pipeline after the job that triggered it:

```yaml
trigger-job:
  trigger:
    include:
      - local: path/to/child-pipeline.yml
  variables:
    CHILD_PIPELINE_NAME: $CI_JOB_NAME
```

In the child pipeline's `.gitlab-ci.yml` (or a file it includes), use the forwarded variable to set the pipeline name:

```yaml
workflow:
  name: '$CHILD_PIPELINE_NAME'
```

**Note**: The example above uses variable expansion in the pipeline name, which requires GitLab 16.3 or later. `workflow:name` itself is available starting with GitLab 15.11 for plain string names. The pipeline name is only visible in Datadog starting with GitLab 16.1, when it was added to the pipeline webhook payload.

### Set custom tags

You can set custom tags for all pipeline and job spans from your GitLab projects to improve traceability. For more information, see [Custom Tags and Measures][13].

#### Integrate with Datadog Teams

To display and filter the teams associated with your pipelines, add `team:<your-team>` as a custom tag. The custom tag name must match your [Datadog Teams][16] team handle exactly.

### Correlate infrastructure metrics to jobs

If you are using self-hosted GitLab runners, you can correlate jobs with the infrastructure that is running them.

Datadog infrastructure correlation is possible using different methods:

{{< tabs >}}
{{% tab "Non autoscaling executors" %}}
The GitLab runner must have a tag in the form `host:<hostname>`. Tags can be added while [registering a new runner][1]. As a result, this method is only available when the runner is directly running the job.

This excludes executors that are autoscaling the infrastructure in order to run the job (such as the Kubernetes, Docker Autoscaler, or Instance executors) as it is not possible to add tags dynamically for those runners.

For existing runners:

- GitLab >= 15.8: Add tags through the UI by going to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}CI/CD{{< /ui >}} > {{< ui >}}Runners{{< /ui >}} and editing the appropriate runner.

- GitLab < 15.8: Add tags by updating the runner's `config.toml`. Or add tags through the UI by going to {{< ui >}}Settings{{< /ui >}} > {{< ui >}}CI/CD{{< /ui >}} > {{< ui >}}Runners{{< /ui >}} and editing the appropriate runner.

After these steps, CI Visibility adds the hostname to each job. To see the metrics, click on a job span in the trace view. In the drawer, a new tab named {{< ui >}}Infrastructure{{< /ui >}} appears which contains the host metrics.

[1]: https://docs.gitlab.com/runner/register/
{{% /tab %}}

{{% tab "Docker Autoscaler" %}}
CI Visibility supports Infrastructure metrics for "Docker Autoscaler" executors through log-based correlation. To enable this, make sure GitLab job logs are indexed so Datadog can link jobs to hosts, and that the logs include messages in the form `Instance <hostname> connected`. GitLab job logs include the `datadog.product:cipipeline` and `source:gitlab` tags, which you can use in [Log Indexes][2] filters. Users also need [log read access][3] to see the Infrastructure data in this scenario. For more information, see the [Correlate Infrastructure Metrics with GitLab Jobs guide][1].

[1]: /continuous_integration/guides/infrastructure_metrics_with_gitlab
[2]: /logs/indexes/
[3]: /logs/guide/logs-rbac/
{{% /tab %}}

{{% tab "Instance" %}}
CI Visibility supports Infrastructure metrics for "Instance" executors through log-based correlation. To enable this, make sure GitLab job logs are indexed so Datadog can link jobs to hosts, and that the logs include messages in the form `Instance <hostname> connected`. GitLab job logs include the `datadog.product:cipipeline` and `source:gitlab` tags, which you can use in [Log Indexes][2] filters. Users also need [log read access][3] to see the Infrastructure information in this scenario. For more information, see the [Correlate Infrastructure Metrics with GitLab Jobs guide][1].

[1]: /continuous_integration/guides/infrastructure_metrics_with_gitlab
[2]: /logs/indexes/
[3]: /logs/guide/logs-rbac/
{{% /tab %}}

{{% tab "Kubernetes" %}}
CI Visibility supports Infrastructure metrics for the Kubernetes executor. For this, it is necessary to have the Datadog Agent monitoring the Kubernetes Gitlab infrastructure. See [Install the Datadog Agent on Kubernetes][1] to install the Datadog Agent in a Kubernetes cluster.

Due to limitations in the Datadog Agent, jobs shorter than the minimum collection interval of the Datadog Agent might not always display infrastructure correlation metrics. To adjust this value, set `min_collection_interval` to less than 15 seconds in your [Agent configuration file][2].

[1]: /containers/kubernetes/installation/?tab=datadogoperator
[2]: /agent/configuration/agent-configuration-files/
{{% /tab %}}

{{% tab "Other executors" %}}
CI Visibility does not support Infrastructure metrics for other executors.
{{% /tab %}}

{{< /tabs >}}

### View error messages for pipeline failures

For failed GitLab pipeline executions, each error under the {{< ui >}}Errors{{< /ui >}} tab within a specific pipeline execution displays a message associated with the error type from GitLab.

{{< img src="ci/ci_gitlab_failure_reason_new.png" alt="GitLab Failure Reason" style="width:100%;">}}

#### Errors provided by GitLab

Error messages are supported for GitLab versions 15.2.0 and above.

The error information provided by GitLab is stored in `error.provider_message` and `error.provider_domain` tags.

The following table describes the message and domain correlated with each error type. Any unlisted error type results in a `Job failed` error message and an `unknown` error domain.

| Error Type                       | Error Domain | Error Message                                              |
|---------------------------------|--------------|------------------------------------------------------------|
| `unknown_failure`                | unknown      | Failed due to unknown reason.                             |
| `config_error`                   | user         | Failed due to error on CI/CD configuration file.           |
| `external_validation_failure`    | unknown      | Failed due to external pipeline validation.                |
| `user_not_verified`              | user         | The pipeline failed due to the user not being verified.    |
| `activity_limit_exceeded`        | provider     | The pipeline activity limit was exceeded.                  |
| `size_limit_exceeded`            | provider     | The pipeline size limit was exceeded.                      |
| `job_activity_limit_exceeded`    | provider     | The pipeline job activity limit was exceeded.              |
| `deployments_limit_exceeded`     | provider     | The pipeline deployments limit was exceeded.               |
| `project_deleted`                | provider     | The project associated with this pipeline was deleted.     |
| `api_failure`                    | provider     | API failure.                                               |
| `stuck_or_timeout_failure`       | unknown      | Pipeline is stuck or timed out.                            |
| `runner_system_failure`          | provider     | Failed due to runner system failure.                       |
| `missing_dependency_failure`     | unknown      | Failed due to missing dependency.                          |
| `runner_unsupported`             | provider     | Failed due to unsupported runner.                          |
| `stale_schedule`                 | provider     | Failed due to stale schedule.                              |
| `job_execution_timeout`          | unknown      | Failed due to job timeout.                                |
| `archived_failure`               | provider     | Archived failure.                                         |
| `unmet_prerequisites`            | unknown      | Failed due to unmet prerequisite.                          |
| `scheduler_failure`              | provider     | Failed due to schedule failure.                            |
| `data_integrity_failure`         | provider     | Failed due to data integrity.                              |
| `forward_deployment_failure`     | unknown      | Deployment failure.                                        |
| `user_blocked`                   | user         | Blocked by user.                                           |
| `ci_quota_exceeded`              | provider     | CI quota exceeded.                                         |
| `pipeline_loop_detected`         | user         | Pipeline loop detected.                                    |
| `builds_disabled`                | user         | Build disabled.                                            |
| `deployment_rejected`            | user         | Deployment rejected.                                      |
| `protected_environment_failure`  | provider     | Environment failure.                                       |
| `secrets_provider_not_found`     | user         | Secret provider not found.                                 |
| `reached_max_descendant_pipelines_depth` | user   | Reached max descendant pipelines.                        |
| `ip_restriction_failure`          | provider     | IP restriction failure.                                    |

### Manage job logs

#### Logs Analysis

Logs Analysis uses LLM models to classify job failures by root cause based on relevant logs coming from GitLab.

For a full explanation, see the guide on [using Logs Analysis][28].

Logs Analysis is enabled by default in Datadog, but requires job log forwarding to be configured, as described below.

You can also add Logs Analysis to a PR comment. See the guide on [using PR comments][30].

Logs Analysis being enabled is also a prerequisite for [automatic job retries][31].

The following GitLab versions support forwarding job logs to Datadog:

* GitLab.com (SaaS)
* GitLab >= 15.3 (self-hosted) only if you are using [object storage to store job logs][7]
* GitLab >= 14.8 (self-hosted) by enabling the `datadog_integration_logs_collection` feature flag

To enable job log forwarding from GitLab:

{{< tabs >}}
{{% tab "GitLab.com" %}}
1. Click the {{< ui >}}Enable job logs collection{{< /ui >}} checkbox in the GitLab integration {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}}.
2. Click {{< ui >}}Save changes{{< /ui >}}.
{{% /tab %}}

{{% tab "GitLab &gt;&equals; 15.3" %}}
<div class="alert alert-danger">Datadog downloads log files directly from your GitLab logs <a href="https://docs.gitlab.com/ee/administration/job_artifacts.html#using-object-storage">object storage</a> with temporary pre-signed URLs.
This means that for Datadog servers to access the storage, the storage must not have network restrictions
The <a href="https://docs.gitlab.com/ee/administration/object_storage.html#amazon-s3">endpoint</a>, if set, should resolve to a publicly accessible URL.</div>

1. Click {{< ui >}}Enable job logs collection{{< /ui >}} checkbox in the GitLab integration under {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}}.
2. Click {{< ui >}}Save changes{{< /ui >}}.

{{% /tab %}}

{{% tab "GitLab &gt;&equals; 14.8" %}}
<div class="alert alert-danger">Datadog downloads log files directly from your GitLab logs <a href="https://docs.gitlab.com/ee/administration/job_artifacts.html#using-object-storage">object storage</a> with temporary pre-signed URLs.
This means that for Datadog servers to access the storage, the storage must not have network restrictions
The <a href="https://docs.gitlab.com/ee/administration/object_storage.html#amazon-s3">endpoint</a>, if set, should resolve to a publicly accessible URL.</div>

1. Enable the `datadog_integration_logs_collection` [feature flag][1] in your GitLab. This allows you to see the {{< ui >}}Enable job logs collection{{< /ui >}} checkbox in the GitLab integration under {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog{{< /ui >}}.
2. Click {{< ui >}}Enable job logs collection{{< /ui >}}.
3. Click {{< ui >}}Save changes{{< /ui >}}.

[1]: https://docs.gitlab.com/ee/administration/feature_flags.html
{{% /tab %}}
{{< /tabs >}}

#### Logs Storage

After completing the steps for your GitLab version, go to [CI/CD Repository settings][35] and enable Logs Storage at the Datadog organization level or for the desired repositories.

Logs Storage is billed separately from CI Visibility. Log retention, exclusion, and indexes are configured in [Log Management][6]. Logs for GitLab jobs can be identified by the `datadog.product:cipipeline` and `source:gitlab` tags.

Job logs are collected in [Log Management][9] and are automatically correlated with the GitLab pipeline in CI Visibility. Log files larger than one GiB are truncated.

For more information about processing job logs collected from the GitLab integration, see the [Processors documentation][17].

## Queued and waiting statuses

<div class="alert alert-info">Queued and waiting statuses for GitLab are in Preview. Contact your Datadog representative to sign up.</div>

Queued and waiting statuses require both `Job events` and `Pipeline events` to be sent to Datadog. See the [Configure the Datadog integration](#configure-the-datadog-integration) section.

Pipelines and jobs appear in Datadog before they start running. Datadog maps GitLab statuses as follows:

| Datadog status | GitLab pipeline status | GitLab job status | Meaning |
|---|---|---|---|
| {{< ui >}}Queued{{< /ui >}} | `pending`, or `running` before any job (or trigger job) has started | `pending` | Ready to run, waiting for a runner. |
| {{< ui >}}Waiting{{< /ui >}} | `manual`, or `waiting for manual action` (before any job has started) | `manual` when blocking (`when: manual` without `allow_failure: true`) | Waiting for a manual trigger to continue. |

Jobs in `created`, `waiting_for_resource`, `preparing`, or `scheduled` states do not appear as queued or waiting until they enter `pending` or a blocking `manual` state. Optional manual jobs (`allow_failure: true`) do not appear as waiting.

While a job is queued, its queue time (`@ci.queue_time`) increases until a runner picks up the job. On GitLab 19.0 and later, queue time starts when the job enters `pending` (for a manual job, when someone triggers it); on earlier GitLab versions, it starts when the job is created. While a job is waiting, its wait time (`@ci.wait_time`) increases until someone triggers the job.

An in-progress pipeline shows the status of its most advanced active job:

- {{< ui >}}Running{{< /ui >}}: At least one job is running.
- {{< ui >}}Queued{{< /ui >}}: No job is running, and at least one job is queued.
- {{< ui >}}Waiting{{< /ui >}}: No job is running or queued, and at least one job is waiting.

## View partial and downstream pipelines

You can use the following filters to customize your search query in the [CI Visibility Explorer][26].

{{< img src="ci/partial_retries_search_tags.png" alt="The Pipeline executions page with Partial Pipeline:retry entered in the search query" style="width:100%;">}}

| Facet Name | Facet ID | Possible Values |
|---|---|---|
| Downstream Pipeline | `@ci.pipeline.downstream` | `true`, `false` |
| Manually Triggered | `@ci.is_manual` | `true`, `false` |
| Partial Pipeline | `@ci.partial_pipeline` | `retry`, `paused`, `resumed` |

You can also apply these filters using the facet panel on the left hand side of the page.

{{< img src="ci/partial_retries_facet_panel.png" alt="The facet panel with Partial Pipeline facet expanded and the value Retry selected, the Partial Retry facet expanded and the value true selected" style="width:20%;">}}

## Visualize pipeline data in Datadog

Once the integration is successfully configured, the [**CI Pipeline List**][4] and [**Executions**][5] pages populate with data after the pipelines finish.

The {{< ui >}}CI Pipeline List{{< /ui >}} page shows data for only the default branch of each repository. For more information, see [Search and Manage CI Pipelines][27].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /getting_started/site/
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: https://docs.gitlab.com/ee/user/project/integrations/webhooks.html
[4]: https://app.datadoghq.com/ci/pipelines
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: /logs/guide/best-practices-for-log-management/
[7]: https://docs.gitlab.com/ee/administration/job_artifacts.html#using-object-storage
[8]: https://docs.gitlab.com/ee/administration/feature_flags.html
[9]: /logs/
[10]: /continuous_integration/pipelines/gitlab/?tab=gitlabcom#set-custom-tags
[11]: /continuous_integration/pipelines/gitlab/?tab=gitlabcom#partial-and-downstream-pipelines
[12]: /continuous_integration/pipelines/gitlab/#logs-storage
[13]: /continuous_integration/pipelines/custom_tags_and_measures/?tab=linux
[14]: /continuous_integration/pipelines/gitlab/?tab=gitlabcom#correlate-infrastructure-metrics-to-jobs
[15]: /continuous_integration/pipelines/gitlab/?tab=gitlabcom#view-error-messages-for-pipeline-failures
[16]: /account_management/teams/
[17]: /logs/log_configuration/processors/
[18]: https://about.gitlab.com/
[19]: /glossary/#partial-retry
[20]: /glossary/#manual-step
[21]: /glossary/#queue-time
[22]: /glossary/#approval-wait-time
[23]: /glossary/#pipeline-execution-time
[24]: /glossary/#running-pipeline
[25]: /glossary/#custom-span
[26]: /continuous_integration/explorer
[27]: /continuous_integration/search/#search-for-pipelines
[28]: /continuous_integration/guides/use_ci_jobs_failure_analysis/
[29]: /continuous_integration/guides/identify_highest_impact_jobs_with_critical_path/
[30]: /continuous_integration/guides/use_ci_jobs_failure_analysis/#using-pr-comments
[31]: /continuous_integration/pipelines/automatic_retries/
[32]: /glossary/#running-job
[33]: https://docs.gitlab.com/ee/ci/yaml/#trigger
[34]: https://docs.gitlab.com/ee/ci/yaml/#workflowname
[35]: https://app.datadoghq.com/ci/settings/ci-cd/repositories
