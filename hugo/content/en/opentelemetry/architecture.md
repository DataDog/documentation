---
title: OpenTelemetry Architecture
description: How SDKs, Collectors, and optional add-ons fit together to send OpenTelemetry telemetry to Datadog.
further_reading:
    - link: '/opentelemetry/instrument/'
      text: 'Instrument your applications'
      tag: 'Documentation'
    - link: '/opentelemetry/setup/'
      text: 'Send OpenTelemetry data to Datadog'
      tag: 'Documentation'
    - link: '/opentelemetry/compatibility/'
      text: 'Feature compatibility'
      tag: 'Documentation'
---

## Overview

An OpenTelemetry setup connects three components:

- **An SDK in each application** creates traces, metrics, and logs, and exports them over OTLP.
- **An OpenTelemetry Collector** receives, processes, and routes the telemetry.
- **One or more backends** store and display the telemetry. The Collector can export to Datadog and other backends from the same pipelines.

Datadog supports telemetry from upstream OpenTelemetry SDKs and Collectors. You can keep an existing upstream setup or choose SDK and Collector implementations independently. DDOT components add Datadog-specific capabilities; see [Optional DDOT capabilities](#the-datadog-agent-for-the-ddot-sdk-add-ons).

{{< img src="/opentelemetry/architecture/otel-core-architecture.svg" alt="An application SDK sends traces, metrics, and logs over OTLP to an OpenTelemetry Collector. The Collector processes the telemetry and exports it to Datadog or other backends. Set up the SDK through Operator injection or the application build and startup command." style="width:100%;" >}}

## Core telemetry: OTLP through an OpenTelemetry Collector

The OpenTelemetry SDKs send their traces, metrics, and logs over OTLP to an OpenTelemetry Collector:

- **On Kubernetes**, run the OpenTelemetry Collector as a DaemonSet, one on each node. It adds the Kubernetes resource attributes, such as `k8s.pod.name`, with the Kubernetes attributes processor, which the trace and infrastructure correlations of Datadog rely on. Add a gateway OpenTelemetry Collector to centralize processing, such as tail-based sampling.
- **On hosts and in other containers**, run the OpenTelemetry Collector on each host, or as a sidecar.

The OpenTelemetry Collector computes the trace metrics (requests, errors, and latency of each service), once, and exports the telemetry to Datadog. Pair each connector with its exporter:

| Pipeline | Use it for |
|---|---|
| Datadog connector and Datadog exporter | The DDOT Collector, and upstream OpenTelemetry Collectors that include the Datadog components of the OpenTelemetry Collector Contrib |
| Span metrics connector and OTLP HTTP exporter, to the Datadog OTLP intake | Export to Datadog using generic OpenTelemetry components |

Don't pair the span metrics connector with the Datadog exporter, which bills its metrics as custom metrics, or the Datadog connector with the OTLP HTTP exporter, which produces no trace metrics. See [Send OpenTelemetry data to Datadog][1].

Because the core telemetry is standard OTLP, the OpenTelemetry Collector can also send it to other OTLP-compatible backends, side by side with Datadog. Upstream OpenTelemetry SDKs can also send OTLP to the [OTLP ingest of the Datadog Agent][2] or straight to the [Datadog OTLP intake][3].

## Choose your components {#setups}

| | Upstream OpenTelemetry | DDOT |
|---|---|---|
| **SDKs** | SDKs maintained by the OpenTelemetry project | DDOT SDKs (Preview), with Datadog-specific capabilities |
| **Collector** | Upstream OpenTelemetry Collector, including the Datadog components from Collector Contrib if needed | DDOT Collector |
| **Datadog Agent** | Not required for the OTLP pipeline | Required only for the DDOT SDK capabilities that use it |

SDK installation and telemetry routing are separate choices: selecting a DDOT SDK doesn't require selecting the DDOT Collector, or the reverse.

On Kubernetes, the community OpenTelemetry Operator can deploy the Collector and inject the SDK or its configuration. Use your existing deployment or follow [Automatic injection with the OpenTelemetry Operator][6].

<span id="the-datadog-agent-for-the-ddot-sdk-add-ons"></span>

## Optional DDOT capabilities

DDOT SDKs add Datadog-specific capabilities to the OpenTelemetry setup. Datadog recommends DDOT components when you want these capabilities. DDOT SDKs are in Preview. The DDOT Collector is in Public Preview, and is planned to become generally available with DDOT Collector 7.87, on December 22. The DDOT Collector bundled in the Datadog Agent is generally available.

Some DDOT SDK capabilities require a Datadog Agent reachable on port `8126`. For these capabilities, the Datadog Agent has two roles:

- **It proxies Remote Configuration** for Live Debugger, Dynamic Instrumentation, remotely configured head sampling, feature flags, and the App and API Protection features managed from Datadog.
- **It transports the data of the add-ons**: Live Debugger snapshots, Data Streams Monitoring pathway statistics, and Continuous Profiler profiles, in the Datadog profile format until the OpenTelemetry profiles format is stable.

The Datadog Agent handles only these capabilities; application telemetry continues through the OpenTelemetry Collector. Point DDOT SDKs at it with `DD_AGENT_HOST`. On Kubernetes, the Datadog Operator deploys it.

Without it, DDOT SDKs still send their core telemetry, and some add-ons still work, because their data travels in the traces over OTLP: SQL query-level Database Monitoring, App and API Protection threat detection with the rules built into the DDOT SDK, and the Runtime Code Analysis (IAST) of Code Security. See [Feature Compatibility][4] for the requirements of each capability.

{{< img src="/opentelemetry/architecture/otel-architecture.svg" alt="Optional DDOT capabilities use a Datadog Agent for Remote Configuration and add-on data. Application traces, metrics, and logs continue through the OpenTelemetry Collector." style="width:100%;" >}}

For host-wide CPU profiling, see [DDOT Full Host Profiler][7], in Limited Availability (LA).

## Next steps

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/" >}}Instrument your applications{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/" >}}Choose how to send telemetry to Datadog{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/mixed_instrumentation/" >}}Run OpenTelemetry and Datadog-native instrumentation side by side{{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/
[2]: /opentelemetry/setup/otlp_ingest_in_the_agent/
[3]: /opentelemetry/setup/otlp_ingest/
[4]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[5]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[6]: /opentelemetry/instrument/automatic_injection/
[7]: /profiler/enabling/full_host/
