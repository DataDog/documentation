---
title: Send Azure Container Apps Traces with the Managed OpenTelemetry Agent
description: "Export traces from a DDOT SDK or an upstream OpenTelemetry SDK to Datadog through the Azure Container Apps managed OpenTelemetry agent."
content_filters:
  - trait_id: api_type
    option_group_id: aca_otel_managed_agent_sdk_options
    label: "SDK"
further_reading:
  - link: "/serverless/azure_container_apps/"
    tag: "Documentation"
    text: "Azure Container Apps"
  - link: "/opentelemetry/instrument/configuration/#ddot-sdk-configuration"
    tag: "Documentation"
    text: "DDOT SDK OTLP trace export"
  - link: "/opentelemetry/setup/otlp_ingest/serverless/?tab=azure#container-apps"
    tag: "Documentation"
    text: "Send Azure Container Apps traces to Datadog with OTLP"
  - link: "https://learn.microsoft.com/en-us/azure/container-apps/opentelemetry-agents"
    tag: "Azure"
    text: "Collect and read OpenTelemetry data in Azure Container Apps"
  - link: "https://learn.microsoft.com/en-us/azure/container-apps/opentelemetry-export-datadog"
    tag: "Azure"
    text: "Export OpenTelemetry data to Datadog in Azure Container Apps"
---

## Overview

{% if equals($api_type, "dd_api") %}
{% alert level="info" %}
The Azure Container Apps managed OpenTelemetry agent is in Preview.
{% /alert %}
{% /if %}
{% if equals($api_type, "otel_api") %}
{% alert level="info" %}
The Azure Container Apps managed OpenTelemetry agent is in Preview.
{% /alert %}
{% /if %}

The Azure Container Apps managed OpenTelemetry agent receives OTLP data from your apps and forwards it to Datadog. Use this setup if you want Azure to manage the collection layer instead of running a Datadog Agent or OpenTelemetry Collector sidecar.

You can send traces to the managed agent with a DDOT SDK or an upstream OpenTelemetry SDK. Select your SDK at the top of this page.

Your app sends traces in OTLP format over gRPC to the managed agent. The managed agent forwards them to Datadog using the Datadog site and API key configured on your Container Apps environment.

Other ways to send traces from Azure Container Apps to Datadog include:

- [`serverless-init`][2], the Datadog-native option, which collects traces plus enhanced metrics, custom metrics, and logs.
- [Direct OTLP intake][3], which sends traces from an OpenTelemetry SDK straight to Datadog over HTTP.

## Prerequisites

- An Azure Container Apps environment. You configure its managed OpenTelemetry agent in the first Setup step.
- A [Datadog API key][4] and your [Datadog site][5].
{% if equals($api_type, "dd_api") %}
- A Java application using the Datadog Java tracer v1.62.0 or later.
{% /if %}
{% if equals($api_type, "otel_api") %}
- An application instrumented with an OpenTelemetry SDK whose OTLP trace exporter supports gRPC.
{% /if %}

### Language support

The managed agent accepts only the gRPC protocol.

{% if equals($api_type, "dd_api") %}
This page documents Java, the only DDOT SDK that exports OTLP traces over gRPC. Other DDOT SDKs export OTLP traces only over HTTP, and the other Datadog SDKs don't support OTLP trace export, so they cannot send traces to the managed agent:

| SDK | Supported OTLP protocols |
|---|---|
| Python | `http/json` |
| Node.js | `http/json` |
| Go | `http/protobuf` |
| .NET | `http/json`, `http/protobuf` |
| Ruby | Not supported |
| PHP | Not supported |

For the latest protocol support, see [DDOT SDK OTLP trace export][6].

For other languages, select **OpenTelemetry SDK** at the top of this page, or use [`serverless-init`][2].
{% /if %}
{% if equals($api_type, "otel_api") %}
Use any OpenTelemetry SDK whose OTLP trace exporter supports gRPC. For SDKs by language, see the [OpenTelemetry documentation][14].
{% /if %}

## Setup

{% if equals($api_type, "dd_api") %}
{% stepper %}
{% step title="Configure Datadog as a destination" %}
Configure the managed agent on your Container Apps environment to send traces to Datadog. You need your Datadog site ({% region-param key="dd_site" code=true /%}) and API key.

To configure it with the Azure CLI, run:

```shell
az containerapp env telemetry data-dog set \
  --resource-group <RESOURCE_GROUP> \
  --name <ENVIRONMENT_NAME> \
  --site <DATADOG_SITE> \
  --key <DATADOG_API_KEY> \
  --enable-open-telemetry-traces true
```

For other options, such as Bicep, see [Export OpenTelemetry data to Datadog in Azure Container Apps][7] in the Azure documentation.
{% /step %}
{% step title="Instrument your app with the Datadog Java tracer" %}
Add the Datadog Java tracer to your application image and attach it with the `-javaagent` JVM flag. For instructions, see [Tracing Java applications][11].
{% /step %}
{% step title="Set the environment variables" %}
Set the following environment variables on your container app. For how to set environment variables, see [Manage environment variables on Azure Container Apps][8] in the Azure documentation.

| Variable | Description |
|---|---|
| `DD_SERVICE`, `DD_ENV`, `DD_VERSION` | Datadog [unified service tagging][12]. |
| `DD_TRACE_OTEL_ENABLED` | Set to `true` to enable OTLP trace export. |
| `OTEL_TRACES_EXPORTER` | Set to `otlp` to export traces in OTLP format. |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | Set to `grpc`. The managed agent accepts only gRPC. |
| `OTEL_RESOURCE_ATTRIBUTES` | Set the required resource attributes (see below). |

Set `OTEL_RESOURCE_ATTRIBUTES` with the following required attributes:

```text
cloud.provider=azure,cloud.platform=azure.container_apps,cloud.resource_id=/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.App/containerApps/<APP_NAME>
```

To set all of these variables in one command with the Azure CLI, run:

```shell
az containerapp update \
  --resource-group <RESOURCE_GROUP> \
  --name <APP_NAME> \
  --set-env-vars \
    DD_SERVICE=<SERVICE_NAME> \
    DD_ENV=<ENV> \
    DD_VERSION=<VERSION> \
    DD_TRACE_OTEL_ENABLED=true \
    OTEL_TRACES_EXPORTER=otlp \
    OTEL_EXPORTER_OTLP_PROTOCOL=grpc \
    OTEL_RESOURCE_ATTRIBUTES="cloud.provider=azure,cloud.platform=azure.container_apps,cloud.resource_id=/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.App/containerApps/<APP_NAME>"
```

{% /step %}
{% step title="Confirm the OTLP endpoint" %}
The DDOT SDK sends traces to the URL in `OTEL_EXPORTER_OTLP_ENDPOINT`. Azure documents this variable as injected automatically (see [Environment variables][13] in the Azure documentation), but it may be missing from your container. If it is missing, the SDK sends traces to its default endpoint on `localhost`, where nothing listens, and traces are dropped without errors.

After you deploy, list the environment variables in your running container:

```shell
az containerapp exec --resource-group <RESOURCE_GROUP> --name <APP_NAME> --command "printenv"
```

If `OTEL_EXPORTER_OTLP_ENDPOINT` is missing, set it to the managed agent's base URL:

1. Copy the value of `CONTAINERAPP_OTEL_TRACING_GRPC_ENDPOINT` from the output.
2. Remove the trailing `/v1/traces` path. The result looks like `http://<AGENT_HOST>:4317`.
3. Set `OTEL_EXPORTER_OTLP_ENDPOINT` to that value on your container app.

Use the hostname from your own container's variables, not from documentation examples. Set either `OTEL_EXPORTER_OTLP_ENDPOINT` or `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, not both.
{% /step %}
{% /stepper %}
{% /if %}

{% if equals($api_type, "otel_api") %}
{% stepper %}
{% step title="Configure Datadog as a destination" %}
Configure the managed agent on your Container Apps environment to send traces to Datadog. You need your Datadog site ({% region-param key="dd_site" code=true /%}) and API key.

To configure it with the Azure CLI, run:

```shell
az containerapp env telemetry data-dog set \
  --resource-group <RESOURCE_GROUP> \
  --name <ENVIRONMENT_NAME> \
  --site <DATADOG_SITE> \
  --key <DATADOG_API_KEY> \
  --enable-open-telemetry-traces true
```

For other options, such as Bicep, see [Export OpenTelemetry data to Datadog in Azure Container Apps][7] in the Azure documentation.
{% /step %}
{% step title="Instrument your app with an OpenTelemetry SDK" %}
Add the OpenTelemetry SDK and OTLP trace exporter for your language to your application, and configure the exporter to use gRPC. For instructions, see the [OpenTelemetry documentation][14] for your language.
{% /step %}
{% step title="Set the environment variables" %}
Set the following environment variables on your container app. For how to set environment variables, see [Manage environment variables on Azure Container Apps][8] in the Azure documentation.

| Variable | Description |
|---|---|
| `OTEL_SERVICE_NAME` | The name of your service. Maps to the Datadog `service` tag. |
| `OTEL_TRACES_EXPORTER` | Set to `otlp` to export traces in OTLP format. |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | Set to `grpc`. The managed agent accepts only gRPC. |
| `OTEL_RESOURCE_ATTRIBUTES` | Set the required resource attributes (see below). |

Set `OTEL_RESOURCE_ATTRIBUTES` with the following required attributes. To set the Datadog `env` and `version` tags, also add `deployment.environment.name` and `service.version`. For how OpenTelemetry attributes map to Datadog tags, see [Unified service tagging][12].

```text
cloud.provider=azure,cloud.platform=azure.container_apps,cloud.resource_id=/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.App/containerApps/<APP_NAME>,deployment.environment.name=<ENV>,service.version=<VERSION>
```

To set all of these variables in one command with the Azure CLI, run:

```shell
az containerapp update \
  --resource-group <RESOURCE_GROUP> \
  --name <APP_NAME> \
  --set-env-vars \
    OTEL_SERVICE_NAME=<SERVICE_NAME> \
    OTEL_TRACES_EXPORTER=otlp \
    OTEL_EXPORTER_OTLP_PROTOCOL=grpc \
    OTEL_RESOURCE_ATTRIBUTES="cloud.provider=azure,cloud.platform=azure.container_apps,cloud.resource_id=/subscriptions/<SUBSCRIPTION_ID>/resourceGroups/<RESOURCE_GROUP>/providers/Microsoft.App/containerApps/<APP_NAME>,deployment.environment.name=<ENV>,service.version=<VERSION>"
```

{% /step %}
{% step title="Confirm the OTLP endpoint" %}
The OpenTelemetry SDK sends traces to the URL in `OTEL_EXPORTER_OTLP_ENDPOINT`. Azure documents this variable as injected automatically (see [Environment variables][13] in the Azure documentation), but it may be missing from your container. If it is missing, the SDK sends traces to its default endpoint on `localhost`, where nothing listens, and traces are dropped.

After you deploy, list the environment variables in your running container:

```shell
az containerapp exec --resource-group <RESOURCE_GROUP> --name <APP_NAME> --command "printenv"
```

If `OTEL_EXPORTER_OTLP_ENDPOINT` is missing, set it to the managed agent's base URL:

1. Copy the value of `CONTAINERAPP_OTEL_TRACING_GRPC_ENDPOINT` from the output.
2. Remove the trailing `/v1/traces` path. The result looks like `http://<AGENT_HOST>:4317`.
3. Set `OTEL_EXPORTER_OTLP_ENDPOINT` to that value on your container app.

Use the hostname from your own container's variables, not from documentation examples. Set either `OTEL_EXPORTER_OTLP_ENDPOINT` or `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, not both.
{% /step %}
{% /stepper %}
{% /if %}

## Verify traces in Datadog

Send requests to your app, wait a few minutes, then open the [Trace Explorer][9] and search for `service:<SERVICE_NAME>`. If no traces appear, see [Troubleshooting](#troubleshooting).

## Troubleshooting

If no traces appear in Datadog, check each step from your app to the managed agent:

{% if equals($api_type, "dd_api") %}
1. **Confirm the tracer is exporting OTLP.** In your container's console logs, find the tracer startup line that contains `TRACER CONFIGURATION`, and confirm that `"otlp_traces_export_enabled": true`. For how to read console logs, see [Log monitoring in Azure Container Apps][10] in the Azure documentation.

2. **Confirm spans are created.** Set `DD_TRACE_DEBUG=true`, send requests, and look for `Started span` and `Finished span (WRITTEN)` lines in the console logs. If you see these lines but no traces in Datadog, spans are not reaching the managed agent. Remove `DD_TRACE_DEBUG` after you finish.
{% /if %}
{% if equals($api_type, "otel_api") %}
1. **Confirm the SDK is loaded.** Check your container's console logs for errors from the OpenTelemetry SDK at startup. For how to read console logs, see [Log monitoring in Azure Container Apps][10] in the Azure documentation.

2. **Confirm spans are created.** Temporarily add a console exporter, for example by setting `OTEL_TRACES_EXPORTER=otlp,console` if your SDK supports multiple exporters. Send requests and look for span output in the console logs. If you see spans but no traces in Datadog, spans are not reaching the managed agent. Remove the console exporter after you finish.
{% /if %}

3. **Confirm the OTLP endpoint is set.** Check that `OTEL_EXPORTER_OTLP_ENDPOINT` and `OTEL_EXPORTER_OTLP_PROTOCOL=grpc` are present in your running container. If the endpoint is missing, traces are dropped without errors. To check and set it, see the [Confirm the OTLP endpoint](#setup) step in Setup.

4. **Confirm the Datadog destination.** Verify that the Datadog site and API key are configured on the Container Apps environment (Step 1).

{% if equals($api_type, "dd_api") %}
### Connection errors to `localhost:8126`

You may see repeated errors such as `Failed to upload batch to http://localhost:8126/debugger/v1/diagnostics` in your logs. These come from tracer features that expect a local Datadog Agent, which this setup does not use. They do not affect OTLP trace export. To reduce the noise, set `DD_REMOTE_CONFIG_ENABLED=false` and `DD_DYNAMIC_INSTRUMENTATION_ENABLED=false`.
{% /if %}

## Limitations

{% if equals($api_type, "dd_api") %}
- OTLP trace export from DDOT SDKs supports core APM functionality. Capabilities that need the Datadog Agent, such as Live Debugger and Dynamic Instrumentation, aren't available in this setup, which has no Datadog Agent. See [Activate OpenTelemetry mode][6].
- The managed agent accepts only the gRPC protocol, which limits the SDKs you can use (see [Language support](#language-support)).
{% /if %}
{% if equals($api_type, "otel_api") %}
- Some Datadog features are not available for traces from OpenTelemetry SDKs. See [Feature compatibility][15].
- The managed agent accepts only the gRPC protocol. Your SDK's OTLP trace exporter must support gRPC.
{% /if %}

For limitations of the managed OpenTelemetry agent itself, see the [Azure documentation][1].

[1]: https://learn.microsoft.com/en-us/azure/container-apps/opentelemetry-agents
[2]: /serverless/azure_container_apps/
[3]: /opentelemetry/setup/otlp_ingest/serverless/?tab=azure#container-apps
[4]: /account_management/api-app-keys/
[5]: /getting_started/site/
[6]: /opentelemetry/instrument/configuration/#ddot-sdk-configuration
[7]: https://learn.microsoft.com/en-us/azure/container-apps/opentelemetry-export-datadog
[8]: https://learn.microsoft.com/en-us/azure/container-apps/environment-variables
[9]: /tracing/trace_explorer/
[10]: https://learn.microsoft.com/en-us/azure/container-apps/log-monitoring
[11]: /tracing/trace_collection/dd_libraries/java/
[12]: /getting_started/tagging/unified_service_tagging/
[13]: https://learn.microsoft.com/en-us/azure/container-apps/opentelemetry-agents#environment-variables
[14]: https://opentelemetry.io/docs/languages/
[15]: /opentelemetry/compatibility/#feature-compatibility
