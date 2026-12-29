---
title: Single Step APM Instrumentation on Serverless
code_lang: serverless
type: multi-code-lang
code_lang_weight: 40
further_reading:
  - link: /tracing/trace_collection/single-step-apm/compatibility/
    tag: Documentation
    text: Single Step Instrumentation Compatibility
  - link: /tracing/metrics/runtime_metrics/
    tag: Documentation
    text: Enable Runtime Metrics
  - link: /getting_started/tagging/unified_service_tagging/
    tag: Documentation
    text: Unified Service Tagging
  - link: "https://www.datadoghq.com/blog/serverless-single-step-instrumentation/"
    tag: "Blog"
    text: "Enable serverless tracing with Single Step Instrumentation"
---

## Overview

<div class="alert alert-info">Single Step Instrumentation for serverless platforms is in Preview.</div>

On supported serverless platforms, Single Step Instrumentation (SSI) uses the Datadog CLI, Terraform, or AWS CDK to add the Datadog Agent sidecar and install the Datadog SDK. You do not need to change application code or rebuild container images.

{{< skill-callout
    title="Set up APM with an agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## Enable APM on your applications

<div class="alert alert-info">Before proceeding, confirm that your environment is compatible by reviewing the <a href="/tracing/trace_collection/single-step-apm/compatibility/?tab=serverless">SSI compatibility guide</a>.</div>

Select your serverless platform for setup instructions:

{{< tabs >}}
{{% tab "Amazon ECS Fargate" %}}

### Datadog CLI

Store your [Datadog API key][101] in AWS Secrets Manager, then run the [Datadog CLI][102] from [AWS CloudShell][106] or a local shell with AWS credentials:

```shell
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest ecs-fargate instrument \
  --task-definition <TASK_DEFINITION> \
  --region <AWS_REGION> \
  --api-key-secret-arn <SECRET_ARN> \
  --tracing inject \
  --language <LANGUAGE>
```

Set `DD_SITE` to {{< region-param key="dd_site" code="true" >}} (defaults to `datadoghq.com`). Pass `--ecs-service <SERVICE_NAME>` and `--cluster <CLUSTER_NAME>` to deploy the new task definition revision to your service. Omit `--language` to enable multi-language auto-detection.

### Terraform

Use the [Datadog ECS Fargate Terraform module][103] (`v1.3.0` or later) with `dd_apm` and `dd_apm_instrumentation`. Set `dd_site` to {{< region-param key="dd_site" code="true" >}}:

```hcl
module "ecs_fargate_task" {
  source  = "DataDog/ecs-datadog/aws//modules/ecs_fargate"
  version = "~> 1.3"

  dd_api_key = var.dd_api_key
  dd_site    = "<DATADOG_SITE>"
  dd_apm = {
    enabled = true
  }
  dd_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  family                = "<TASK_FAMILY>"
  container_definitions = jsonencode([/* ... */])
}
```

### AWS CDK

Use [`datadog-cdk-constructs-v2`][104] (`v5.3.0` or later) with `apmInstrumentation`. Set `site` to {{< region-param key="dd_site" code="true" >}}:

```typescript
import { ContainerImage } from "aws-cdk-lib/aws-ecs";
import { DatadogECSFargate, TracerLanguage } from "datadog-cdk-constructs-v2";

const ecsDatadog = new DatadogECSFargate({
  apiKeySecret: secret,
  site: "<DATADOG_SITE>",
});

const taskDefinition = ecsDatadog.fargateTaskDefinition(
  this,
  "DatadogTask",
  { /* FargateTaskDefinitionProps */ },
  {
    apm: { isEnabled: true },
    apmInstrumentation: {
      language: TracerLanguage.NODEJS, // JAVA, NODEJS, DOTNET, PYTHON, RUBY, or PHP
    },
  },
);

taskDefinition.addContainer("app", {
  image: ContainerImage.fromRegistry("<CONTAINER_IMAGE>"),
});
```

For full setup, IAM permissions, log collection, and configuration options, see the [Amazon ECS on AWS Fargate documentation][105].

[101]: https://app.datadoghq.com/organization-settings/api-keys
[102]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-ecs-fargate
[103]: https://registry.terraform.io/modules/DataDog/ecs-datadog/aws/latest/submodules/ecs_fargate
[104]: https://github.com/DataDog/datadog-cdk-constructs/tree/main/src/ecs/fargate
[105]: /integrations/ecs_fargate/
[106]: https://console.aws.amazon.com/cloudshell/home

{{% /tab %}}

{{% tab "Google Cloud Run" %}}

### Datadog CLI

After you deploy your Cloud Run service, run the [Datadog CLI][201] from [Google Cloud Shell][205] or a local shell with GCP credentials:

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  -p <GCP_PROJECT> \
  -r <GCP_REGION> \
  -s <SERVICE_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

Set `DD_SITE` to {{< region-param key="dd_site" code="true" >}} (defaults to `datadoghq.com`). Omit `--language` to enable multi-language auto-detection.

### Terraform

Use the [Datadog Cloud Run Terraform module][202] (`v2.3.0` or later) with `datadog_apm_instrumentation`. Set `datadog_site` to {{< region-param key="dd_site" code="true" >}}:

```hcl
module "cloud_run_service" {
  source  = "DataDog/cloud-run-datadog/google"
  version = "~> 2.3"

  name     = "<SERVICE_NAME>"
  location = "<GCP_REGION>"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    containers = [{
      image = "<CONTAINER_IMAGE>"
      ports = {
        container_port = 8080 // Replace with your application's port
      }
    }]
  }
}
```

By default, SSI on Cloud Run copies the tracer into an in-memory volume, which adds per-instance memory overhead and cold-start delay. To use a 10 GiB ephemeral disk volume instead, set `--tracer-volume-medium disk` in the CLI or `volume_medium = "DISK"` in `datadog_apm_instrumentation`. Ephemeral disk volumes require the 2nd gen execution environment and the `BETA` launch stage.

For full setup, prerequisites, and per-language details, see the [Google Cloud Run sidecar instrumentation documentation][203] and [Cloud Run functions documentation][204].

[201]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run
[202]: https://registry.terraform.io/modules/DataDog/cloud-run-datadog/google/latest
[203]: /serverless/google_cloud_run/containers/sidecar/
[204]: /serverless/google_cloud_run/functions/
[205]: https://shell.cloud.google.com/

{{% /tab %}}

{{% tab "Azure Container Apps" %}}

### Datadog CLI

Run the [Datadog CLI][301] from [Azure Cloud Shell][304] or a local shell authenticated with Azure (for example, after `az login`):

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest container-app instrument \
  --subscription-id <SUBSCRIPTION_ID> \
  --resource-group <RESOURCE_GROUP> \
  --name <CONTAINER_APP_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

Set `DD_SITE` to {{< region-param key="dd_site" code="true" >}} (defaults to `datadoghq.com`). Omit `--language` to enable multi-language auto-detection.

### Terraform

Use the [Datadog Azure Container Apps Terraform module][302] (`v1.3.0` or later) with `datadog_apm_instrumentation`. Set `datadog_site` to {{< region-param key="dd_site" code="true" >}}:

```hcl
module "container_app" {
  source  = "DataDog/container-app-datadog/azurerm"
  version = "~> 1.3"

  name                         = "<CONTAINER_APP_NAME>"
  resource_group_name          = "<RESOURCE_GROUP>"
  container_app_environment_id = azurerm_container_app_environment.example.id
  revision_mode                = "Single"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    container = [{
      name   = "main"
      image  = "<CONTAINER_IMAGE>"
      cpu    = 0.5
      memory = "1Gi"
    }]
  }
}
```

Automatic instrumentation can increase cold-start delays when your Container App scales to zero. For full setup and Azure integration steps, see the [Azure Container Apps documentation][303].

[301]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app
[302]: https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest
[303]: /serverless/azure_container_apps/
[304]: https://portal.azure.com/#cloudshell/

{{% /tab %}}

{{% tab "Azure App Service (Linux Code)" %}}

Use the Datadog CLI to set up SSI on Azure App Service. Terraform and Bicep are not supported.

Run the [Datadog CLI][401] from [Azure Cloud Shell][403] or a local shell authenticated with Azure (for example, after `az login`):

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest aas instrument \
  -s <SUBSCRIPTION_ID> \
  -g <RESOURCE_GROUP> \
  -n <APP_SERVICE_NAME> \
  --apm-enabled
```

Set `DD_SITE` to {{< region-param key="dd_site" code="true" >}} (defaults to `datadoghq.com`). The CLI detects your Web App's configured runtime stack (`linuxFxVersion`) and installs the matching Datadog SDK through the app's SCM (Kudu) site. The instrumentation persists across code deployments.

Automatic instrumentation can increase deployment times on Azure App Service. For full setup, prerequisites, and manual instrumentation instructions, see the [Azure App Service - Linux Code documentation][402].

[401]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-aas
[402]: /serverless/azure_app_service/linux_code/
[403]: https://portal.azure.com/#cloudshell/

{{% /tab %}}
{{< /tabs >}}

### Single-language and multi-language injection

On container platforms (Amazon ECS Fargate, Google Cloud Run, and Azure Container Apps), a `datadog-tracer` container copies the SDK into a shared volume before your application starts:

- **Single-language injection (recommended)**: Specify the language with `--language` in the Datadog CLI, `language` in Terraform, or `TracerLanguage` in AWS CDK. Single-language injection copies one language tracer image for lower startup latency and memory overhead. Single-language injection also lets you pin the tracer version (`--tracer-version`, `tracer_version`, or `tracerVersion`) or select `musl` for Alpine-based images (`--tracer-libc`, `tracer_libc`, or `tracerLibc`).
- **Multi-language auto-detection (Datadog CLI only)**: Omit `--language` with `--tracing inject` to copy a composite tracer image that detects the runtime at startup. Auto-detection avoids specifying a language per service, at the cost of a larger image, higher memory overhead, and slower cold starts.

Go is not supported for SSI on serverless platforms. Install `dd-trace-go` in your application image instead.

## Verify the installation

1. Confirm your updated task definition, revision, or Web App is deployed and running.
1. Send traffic to your application.
1. Confirm your service and traces appear on the [APM Services page][1].

## Configure Unified Service Tags

Unified Service Tags (USTs) correlate traces, metrics, and logs across Datadog. Set `service`, `env`, and `version` with your instrumentation tool (`--service` or `--service-tag`, `--env`, and `--version` in the Datadog CLI, or the equivalent Terraform and AWS CDK parameters). See [Unified Service Tagging][2].

## Enable SDK-dependent products and features

After SSI loads the Datadog SDK, enable additional SDK-dependent products by setting environment variables on your application container or Web App:

{{< ssi-products >}}

## Remove Single Step APM instrumentation

To remove both Single Step APM Instrumentation and the Datadog Agent sidecar:
- **Datadog CLI**: Run the matching `uninstrument` command (`ecs-fargate uninstrument`, `cloud-run uninstrument`, `container-app uninstrument`, or `aas uninstrument`) with the same target specifiers.
- **Terraform or AWS CDK**: Replace the Datadog module or construct with the underlying cloud resource and redeploy.

## Switch to manual SDK instrumentation

For advanced setups such as [custom instrumentation][4], or to reduce startup overhead, turn off automatic SDK injection and [install the Datadog SDK manually][5]. The Datadog Agent sidecar stays in place and continues to receive traces from your application. To turn off SDK injection:

| Platform | Datadog CLI | Terraform or AWS CDK |
| --- | --- | --- |
| **Amazon ECS Fargate** | Re-run `ecs-fargate instrument` without `--tracing inject` (or with `--tracing manual`) and deploy the new revision | Remove `dd_apm_instrumentation` (Terraform) or `apmInstrumentation` (CDK) and redeploy |
| **Google Cloud Run** | Re-run `cloud-run instrument` with `--tracing manual` | Remove `datadog_apm_instrumentation` and run `terraform apply` |
| **Azure Container Apps** | Re-run `container-app instrument` with `--tracing manual` | Remove `datadog_apm_instrumentation` and run `terraform apply` |
| **Azure App Service (Linux Code)** | Re-run `aas instrument` without `--apm-enabled` | Not applicable |

## Troubleshooting

If traces do not appear within a few minutes:
- On container platforms, inspect the `datadog-tracer` and Datadog Agent sidecar container logs for copy or startup errors.
- On Azure App Service (Linux Code), verify that the app's SCM (Kudu) site is reachable and check the application logs.
- Review the [SSI troubleshooting guide][3].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/apm/services
[2]: /getting_started/tagging/unified_service_tagging/
[3]: /tracing/trace_collection/single-step-apm/troubleshooting/
[4]: /tracing/trace_collection/custom_instrumentation/
[5]: /tracing/trace_collection/dd_libraries/
