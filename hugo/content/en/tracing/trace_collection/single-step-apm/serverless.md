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
---

## Overview

<div class="alert alert-info">Single Step Instrumentation for serverless platforms is in Preview.</div>

On supported serverless platforms, Single Step Instrumentation (SSI) adds the Datadog Agent sidecar and installs the Datadog SDK automatically. You do not need to change application code or rebuild container images.

{{< skill-callout
    title="Set up APM with an agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

Serverless SSI is configured through Datadog's first-party instrumentation tooling rather than a host Agent:

| Platform | Datadog CLI | Terraform | AWS CDK | Multi-language auto-detection |
| --- | --- | --- | --- | --- |
| **Amazon ECS Fargate** | `--tracing inject` | `dd_apm_instrumentation` | `apmInstrumentation` | Datadog CLI only |
| **Google Cloud Run** | `--tracing inject` | `datadog_apm_instrumentation` | Not supported | Datadog CLI only |
| **Azure Container Apps** | `--tracing inject` | `datadog_apm_instrumentation` | Not supported | Datadog CLI only |
| **Azure App Service (Linux Code)** | `--apm-enabled` | Not supported | Not supported | Runtime detected from app configuration |

## Enable APM on your applications

<div class="alert alert-info">Before proceeding, confirm that your environment is compatible by reviewing the <a href="/tracing/trace_collection/single-step-apm/compatibility/?tab=serverless">SSI compatibility guide</a>.</div>

Select your serverless platform for quickstart setup:

{{< tabs >}}
{{% tab "Amazon ECS Fargate" %}}

### Datadog CLI

Store your [Datadog API key][101] in AWS Secrets Manager, then run the [Datadog CLI][102] from a shell with AWS credentials:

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

{{% /tab %}}

{{% tab "Google Cloud Run" %}}

Serverless SSI on Google Cloud Run supports **container services** and **2nd gen Cloud Run functions**. 1st gen Cloud Functions and Cloud Run jobs are not supported.

### Datadog CLI

Run the [Datadog CLI][201] after your normal Cloud Run deployment from a shell with GCP credentials:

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

By default, Cloud Run SSI copies the tracer into an in-memory volume, which adds per-instance memory overhead and cold-start delay. You can opt into a 10 GiB ephemeral disk volume (`--tracer-volume-medium disk` in the CLI, or `volume_medium = "DISK"` in `datadog_apm_instrumentation`). Ephemeral disk volumes require the second-generation execution environment and `BETA` launch stage.

For full setup, prerequisites, and per-language details, see the [Google Cloud Run sidecar instrumentation documentation][203] and [Cloud Run functions documentation][204].

[201]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run
[202]: https://registry.terraform.io/modules/DataDog/cloud-run-datadog/google/latest
[203]: /serverless/google_cloud_run/containers/sidecar/
[204]: /serverless/google_cloud_run/functions/

{{% /tab %}}

{{% tab "Azure Container Apps" %}}

### Datadog CLI

Run the [Datadog CLI][301] from a shell authenticated with Azure (for example, after `az login`):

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
  version = "~> 1.4"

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

{{% /tab %}}

{{% tab "Azure App Service (Linux Code)" %}}

Serverless SSI on Azure App Service is supported for **code-based Linux Web Apps** through the Datadog CLI only.

Run the [Datadog CLI][401] from a shell authenticated with Azure (such as Azure Cloud Shell or after `az login`):

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest aas instrument \
  -s <SUBSCRIPTION_ID> \
  -g <RESOURCE_GROUP> \
  -n <APP_SERVICE_NAME> \
  --apm-enabled
```

Set `DD_SITE` to {{< region-param key="dd_site" code="true" >}} (defaults to `datadoghq.com`). The CLI detects your Web App's configured runtime stack (`linuxFxVersion`) and installs the matching Datadog SDK through the app's SCM (Kudu) site. Its configuration persists across code deployments.

For full setup, prerequisites, and manual instrumentation instructions, see the [Azure App Service - Linux Code documentation][402].

[401]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-aas
[402]: /serverless/azure_app_service/linux_code/

{{% /tab %}}
{{< /tabs >}}

### Single-language and multi-language injection

On container platforms (Amazon ECS Fargate, Cloud Run, and Azure Container Apps), a `datadog-tracer` container copies the SDK into a shared volume before your application starts:

- **Single-language injection (recommended)**: Specify the language with `--language` in the Datadog CLI, `language` in Terraform, or `TracerLanguage` in AWS CDK. This copies one language tracer image for lower startup latency and memory overhead. It also lets you pin the tracer version (`--tracer-version`, `tracer_version`, or `tracerVersion`) or select `musl` for Alpine-based images (`--tracer-libc`, `tracer_libc`, or `tracerLibc`).
- **Multi-language auto-detection (Datadog CLI only)**: Omit `--language` with `--tracing inject` to copy a composite tracer image that detects the runtime at startup. This avoids specifying a language per service, at the cost of a larger image, higher memory overhead, and slower cold starts.

Language values differ slightly by tool:
- **Datadog CLI**: `java`, `nodejs`, `csharp` (or `dotnet`), `python`, `ruby`, `php`
- **Terraform**: `java`, `js`, `dotnet`, `python`, `ruby`, `php`
- **AWS CDK**: `TracerLanguage.JAVA`, `NODEJS`, `DOTNET`, `PYTHON`, `RUBY`, `PHP`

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

### Switch to manual SDK instrumentation

To disable SSI while keeping the Datadog Agent sidecar for a manually installed SDK:

| Platform | Datadog CLI | Terraform / AWS CDK |
| --- | --- | --- |
| **Amazon ECS Fargate** | Re-run `ecs-fargate instrument` without `--tracing inject` (or with `--tracing manual`) and deploy the new revision | Remove `dd_apm_instrumentation` (Terraform) or `apmInstrumentation` (CDK) and redeploy |
| **Google Cloud Run** | Re-run `cloud-run instrument` with `--tracing manual` | Remove `datadog_apm_instrumentation` and run `terraform apply` |
| **Azure Container Apps** | Re-run `container-app instrument` with `--tracing manual` | Remove `datadog_apm_instrumentation` and run `terraform apply` |
| **Azure App Service (Linux Code)** | Re-run `aas instrument` without `--apm-enabled` | Not applicable |

### Remove all Datadog instrumentation

To remove both SSI and the Datadog Agent sidecar:
- **Datadog CLI**: Run the matching `uninstrument` command (`ecs-fargate uninstrument`, `cloud-run uninstrument`, `container-app uninstrument`, or `aas uninstrument`) with the same target specifiers.
- **Terraform / AWS CDK**: Replace the Datadog module or construct with the underlying cloud resource and redeploy.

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
