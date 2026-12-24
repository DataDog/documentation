---
title: Manually Managed SDKs
description: Add a DDOT SDK or an upstream OpenTelemetry SDK to your application build or deployment, and configure it with environment variables.
further_reading:
    - link: '/opentelemetry/instrument/'
      text: 'Instrument Your Applications'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
---

## Overview

With manually managed OpenTelemetry SDKs, you add the OpenTelemetry SDK to the application build, image, or startup command. You configure it with environment variables. This approach works on Kubernetes, in other containers, on hosts, and in serverless environments. On Kubernetes, you can instead let the OpenTelemetry Operator inject the SDK. See [Instrument Your Applications][1].

Each language page shows the DDOT SDK and the upstream OpenTelemetry SDK side by side. The steps are the same: set the core configuration (service identity and OTLP export to the OpenTelemetry Collector), install the SDK, and start the application. For a DDOT SDK, you also set a few environment variables that activate it. You choose the SDK and the OpenTelemetry Collector independently.

Datadog recommends setting up OpenTelemetry with a coding agent and the `dd-apm` skill. The skill adapts your applications, including their build and deployment configuration. See [Set up with your coding agent][5].

<div class="alert alert-info">The <code>dd-apm</code> skill sets up only DDOT components, such as DDOT SDKs and the DDOT Collector. For upstream OpenTelemetry SDKs, follow the language pages.</div>

{{< skill-callout
    title="Set up OpenTelemetry with a coding agent"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

{{< tabs >}}
{{% tab "DDOT (recommended)" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-ddot-and-datadog-agent.png" alt="Your build, image, or startup command adds the DDOT SDK, Datadog's version of the OpenTelemetry SDKs, to your application, and environment variables configure it: the OTEL_* variables, plus the DD_* variables that activate DDOT SDKs. The DDOT SDK sends traces, metrics, and logs over OTLP to the DDOT Collector, which sends them to Datadog. A Datadog Agent for the add-ons, which collects no core OpenTelemetry telemetry, proxies Remote Configuration for the DDOT SDK and sends the add-on data to Datadog." style="width:100%;" >}}

The DDOT SDK sends its traces, metrics, and logs over OTLP to the OpenTelemetry Collector. To use the add-ons, such as Live Debugger and Continuous Profiler, Datadog recommends a [Datadog Agent for the add-ons](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons).

{{% /tab %}}
{{% tab "Upstream OpenTelemetry" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-upstream.png" alt="Your build, image, or startup command adds the upstream OpenTelemetry SDK, maintained by the OpenTelemetry community, to your application, and the standard OTEL_* environment variables configure it. The upstream OpenTelemetry SDK sends traces, metrics, and logs over OTLP to the upstream OpenTelemetry Collector, which sends them to Datadog." style="width:100%;" >}}

The upstream OpenTelemetry SDK sends its traces, metrics, and logs over OTLP to the OpenTelemetry Collector.

{{% /tab %}}
{{< /tabs >}}

## Prerequisites

You need an OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][2], which is in Preview. The [upstream OpenTelemetry Collector][3] also works. You can keep an existing OTLP receiver if it meets your telemetry routing requirements.

To get started or run a trial, and where you can't install an OpenTelemetry Collector, such as on some serverless and managed platforms, the OpenTelemetry SDK can send OTLP directly to Datadog. The application then holds the Datadog API key, and you lose the batching, central processing, and enrichment of the OpenTelemetry Collector. See [Send OpenTelemetry Data Directly to Datadog][6].

## Choose your language

{{< card-grid card_width="170px" image_width="150" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/java/" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/dotnet/" src="integrations_logos/dotnet_text.png" alt=".NET" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/nodejs/" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/python/" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/opentelemetry/instrument/manually_managed_sdks/go/" src="integrations_logos/go-metro.png" alt="Go" >}}
{{< /card-grid >}}

For the other languages, see [Upstream OpenTelemetry SDKs][4].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/
[2]: /opentelemetry/setup/ddot_collector/
[3]: /opentelemetry/setup/collector_exporter/
[4]: /opentelemetry/instrument/upstream_otel_sdks/
[5]: /opentelemetry/instrument/#set-up-with-your-coding-agent-recommended
[6]: /opentelemetry/instrument/manually_managed_sdks/send_directly/
