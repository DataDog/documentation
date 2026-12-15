---
title: Azure Container Apps
description: "Set up Datadog monitoring for Azure Container Apps with agentic onboarding or manual serverless-init instrumentation."
aliases:
  - /serverless/guide/aca_serverless_init/
further_reading:
  - link: "/serverless/guide/disable_serverless"
    tag: "Documentation"
    text: "Disable Serverless Monitoring"
  - link: 'https://www.datadoghq.com/blog/azure-container-apps/'
    tag: 'Blog'
    text: 'Collect traces, logs, and custom metrics from Container Apps services'
  - link: 'http://datadoghq.com/blog/azure-well-architected-serverless-applications-best-practices/'
    tag: 'Blog'
    text: 'Build secure and scalable Azure serverless applications with the Well-Architected Framework'
  - link: "/integrations/azure/"
    tag: "Documentation"
    text: "Azure Integration"
  - link: "/mcp_server/tools/#serverless_onboarding"
    tag: "Documentation"
    text: "Datadog MCP Server: serverless_onboarding tool"
  - link: "/opentelemetry/setup/otlp_ingest/serverless/?tab=azure#container-apps"
    tag: "Documentation"
    text: "Send Azure Container Apps traces to Datadog with OTLP"
  - link: "/serverless/azure_container_apps/otel_managed_agent/"
    tag: "Documentation"
    text: "Send Azure Container Apps traces with the managed OpenTelemetry agent"
---

## Overview

Azure Container Apps is a fully managed serverless platform for deploying and scaling
containerized applications. Datadog monitors Container Apps in two layers:

- The Azure Integration collects standard metrics and logs.
- The Datadog `serverless-init` Agent adds distributed tracing, enhanced metrics, custom
  metrics, and direct log collection. [Enhanced metrics](/integrations/azure-container-apps/#metrics) are distinguished with the `azure.app_containerapps.enhanced.*` namespace.

First, [set up the Azure Integration](/integrations/azure/) to collect metrics and logs.

Then, choose one of two paths to instrument your application with the `serverless-init` Agent:

- **[Set up with agentic onboarding](#set-up-with-agentic-onboarding)**: An AI assistant instruments your service for you, using the Pup CLI, an agent skill, or the Datadog MCP Server.
- **[Set up with manual instrumentation][3]**: Instrument your service yourself, with per-runtime steps for the in-container and sidecar approaches. 

To send traces through Azure's managed OpenTelemetry agent instead of `serverless-init`, see [Send Azure Container Apps Traces with the Managed OpenTelemetry Agent][4].

## Set up with agentic onboarding

Three paths use the same [Datadog account][1]:

- **Pup CLI**: Run `pup setup` from your terminal. It doesn't need your own coding assistant or AI model, so setup doesn't use your model tokens.
- **Agent skill**: Give your coding assistant, such as Claude Code, Cursor, or Codex, a prompt that points it at a Datadog skill. It doesn't need the MCP server.
- **MCP server**: Set up from your IDE through a coding assistant such as Claude Code or Cursor.

[1]: /agentic_onboarding/

{% tabs %}
{% tab label="Pup CLI" %}

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
This feature is not supported for your selected [Datadog site](/getting_started/site) ({% region-param key="dd_site_name" /%}).
{% /alert %}
{% /site-region %}

Run `pup setup` in your project directory (requires Node.js 22+). It links your Datadog account, then instruments your Azure Container Apps service:

```shell
npx @datadog/pup setup --product serverless --serverless-compute-type=azure-container-apps
```

Omit `--product` to run interactively, or add `--site` to target your Datadog site.

{% /tab %}
{% tab label="Agent skill" %}

Paste this prompt into your coding assistant, such as Claude Code, Cursor, or Codex, from your project directory:

```
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-azure-serverless/SKILL.md, set up Datadog Serverless Monitoring for my Azure Container Apps.
```

The skill detects how your container apps are deployed (Terraform, Bicep or ARM, or the Datadog CLI) and adds the `serverless-init` sidecar or the In-Container setup. It edits your code and configuration but doesn't deploy, and it asks before the Datadog CLI changes live resources.

{% /tab %}
{% tab label="MCP server" %}

{% site-region region="gov,gov2" %}
{% alert level="danger" %}
This feature is not supported for your selected [Datadog site](/getting_started/site) ({% region-param key="dd_site_name" /%}).
{% /alert %}
{% /site-region %}

Use the Datadog MCP Server's [`serverless_onboarding`][2] tool. After you connect, try a prompt like:

```
Help me monitor my Azure Container Apps services with Datadog
```

[2]: /agentic_onboarding/?tab=serverlessmonitoring#mcp-server
{% /tab %}
{% /tabs %}

[3]: /serverless/azure_container_apps/manual_instrumentation/
[4]: /serverless/azure_container_apps/otel_managed_agent/

