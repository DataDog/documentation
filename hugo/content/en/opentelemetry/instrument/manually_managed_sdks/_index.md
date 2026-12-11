---
title: Manually Managed SDKs
description: Install an OpenTelemetry SDK in your application build or deployment, and configure it with environment variables, with DDOT SDKs or upstream OpenTelemetry SDKs.
further_reading:
    - link: '/opentelemetry/instrument/'
      text: 'Instrument Your Applications'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/configuration/'
      text: 'OpenTelemetry environment variable support'
      tag: 'Documentation'
---

## Overview

With manually managed OpenTelemetry SDKs, you add the OpenTelemetry SDK to the application build, image, or startup command, and configure it with environment variables. This works on Kubernetes, in other containers, on hosts, and in serverless environments. On Kubernetes, you can instead let the OpenTelemetry Operator inject the OpenTelemetry SDK; see [Instrument Your Applications][1].

Each language page shows the DDOT SDK and the upstream OpenTelemetry SDK side by side. The steps are the same: set the core configuration (service identity and OTLP export to the OpenTelemetry Collector), install the OpenTelemetry SDK, and start the application. A DDOT SDK also sets a few environment variables that activate it. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently.

Datadog recommends setting up OpenTelemetry with your coding agent and the `dd-apm` skill: it adapts your applications, including their build and deployment configuration. See [Set up with your coding agent][5].

<div class="alert alert-info">The <code>dd-apm</code> skill sets up DDOT components only, such as DDOT SDKs and the DDOT Collector. It doesn't set up upstream OpenTelemetry SDKs or the upstream OpenTelemetry Collector yet. For upstream OpenTelemetry SDKs, follow the language pages.</div>

{{< skill-callout
    title="Set up OpenTelemetry with your coding agent (recommended)"
    text="Install the `dd-apm` skill in your AI coding agent for guided OpenTelemetry setup, for new setups and migrations."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

{{< tabs >}}
{{% tab "DDOT (recommended)" %}}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-ddot-and-datadog-agent.svg" alt="Your build, image, or startup command adds the DDOT SDK, Datadog's version of the OpenTelemetry SDKs, to your application, and environment variables configure it: the OTEL_* variables, plus the DD_* variables that activate DDOT SDKs. The DDOT SDK sends traces, metrics, and logs over OTLP to the DDOT Collector, which sends them to Datadog. A Datadog Agent for the add-ons, which collects no core OpenTelemetry telemetry, proxies Remote Configuration for the DDOT SDK and sends the add-on data to Datadog." style="width:100%;" >}}

To use the DDOT SDK add-ons, such as Live Debugger and Continuous Profiler, Datadog recommends a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. That Datadog Agent proxies Remote Configuration and transports the add-ons' data, and collects no core OpenTelemetry telemetry. The DDOT SDK sends its traces, metrics, and logs over OTLP to the OpenTelemetry Collector.

{{% /tab %}}
{{% tab "Upstream OpenTelemetry" %}}

{{< img src="/opentelemetry/instrument/manually_managed_sdks/otel-manually-managed-upstream.svg" alt="Your build, image, or startup command adds the upstream OpenTelemetry SDK, maintained by the OpenTelemetry community, to your application, and the standard OTEL_* environment variables configure it. The upstream OpenTelemetry SDK sends traces, metrics, and logs over OTLP to the upstream OpenTelemetry Collector, which sends them to Datadog." style="width:100%;" >}}

The upstream OpenTelemetry SDK sends its traces, metrics, and logs over OTLP to the OpenTelemetry Collector.

{{% /tab %}}
{{< /tabs >}}

## Prerequisites

An OTLP receiver that the application can reach. Datadog recommends the [DDOT Collector][2], which is in Public Preview. The [upstream OpenTelemetry Collector][3] also works, and you can keep an existing OTLP receiver if it meets your telemetry routing requirements.

## Choose your language

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/java/" >}}Java{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/dotnet/" >}}.NET{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/nodejs/" >}}Node.js{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/python/" >}}Python{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/go/" >}}Go{{< /nextlink >}}
{{< /whatsnext >}}

For the other languages, see [Upstream OpenTelemetry SDKs][4].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/
[2]: /opentelemetry/setup/ddot_collector/
[3]: /opentelemetry/setup/collector_exporter/
[4]: /opentelemetry/instrument/upstream_otel_sdks/
[5]: /opentelemetry/instrument/#set-up-with-your-coding-agent-recommended
