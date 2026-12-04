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

An OpenTelemetry setup with Datadog has three parts:

- **OpenTelemetry SDKs** in the applications: DDOT SDKs, Datadog's version of the OpenTelemetry SDKs, or the upstream OpenTelemetry SDKs. They produce traces, metrics, and logs that follow the OpenTelemetry Semantic Conventions, and export them over OTLP.
- **OpenTelemetry Collectors**: the DDOT Collector, Datadog's version of the OpenTelemetry Collector, or the upstream OpenTelemetry Collector. They enrich the telemetry, compute the trace metrics, and export everything to Datadog.
- **Optionally, a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons**, the Datadog-specific capabilities of DDOT SDKs, such as Live Debugger and Continuous Profiler.

Datadog recommends the DDOT setup: DDOT SDKs, the DDOT Collector, and the Datadog Agent for the add-ons. DDOT SDKs are in Preview. The DDOT Collector is in Public Preview, and is planned to become generally available with DDOT Collector 7.87, on December 22. The DDOT Collector bundled in the Datadog Agent is generally available. Each DDOT component can be swapped with its upstream equivalent, without changing the OpenTelemetry configuration of the others.

{{< img src="/opentelemetry/architecture/otel-architecture.svg" alt="Your applications run an SDK of your choice, either an upstream OpenTelemetry SDK or a DDOT SDK (the Datadog SDK in OpenTelemetry mode). These send traces, metrics, and logs over OTLP to an OpenTelemetry Collector of your choice, either an upstream OpenTelemetry Collector or the DDOT Collector. The Collector sends them to Datadog and optionally to other OTLP backends. DDOT components add Datadog-specific capabilities: with DDOT SDKs, a Datadog Agent for the add-ons proxies Remote Configuration and sends the add-on data to Datadog. On Kubernetes, the OpenTelemetry Operator injects the SDK or its configuration." style="width:100%;" >}}

## Core telemetry: OTLP through an OpenTelemetry Collector

The OpenTelemetry SDKs send their traces, metrics, and logs over OTLP to an OpenTelemetry Collector:

- **On Kubernetes**, run the OpenTelemetry Collector as a DaemonSet, one on each node. It adds the Kubernetes resource attributes, such as `k8s.pod.name`, with the `k8s_attributes` processor, which the trace and infrastructure correlations of Datadog rely on. Add a gateway OpenTelemetry Collector to centralize processing, such as tail-based sampling.
- **On hosts and in other containers**, run the OpenTelemetry Collector on each host, or as a sidecar.

The OpenTelemetry Collector computes the trace metrics (requests, errors, and latency of each service), once, and exports the telemetry to Datadog. Pair each connector with its exporter:

| Pipeline | Use it for |
|---|---|
| Datadog connector and Datadog exporter (recommended) | The DDOT Collector, and upstream OpenTelemetry Collectors that include the Datadog components of the OpenTelemetry Collector Contrib |
| Span metrics connector and OTLP HTTP exporter, to the Datadog OTLP intake | Policies that allow only generic OpenTelemetry components |

Don't pair the span metrics connector with the Datadog exporter, which bills its metrics as custom metrics, or the Datadog connector with the OTLP HTTP exporter, which produces no trace metrics. See [Send OpenTelemetry data to Datadog][1].

Because the core telemetry is standard OTLP, the OpenTelemetry Collector can also send it to other OTLP-compatible backends, side by side with Datadog. Upstream OpenTelemetry SDKs can also send OTLP to the [OTLP ingest of the Datadog Agent][2] or straight to the [Datadog OTLP intake][3].

## The Datadog Agent for the DDOT SDK add-ons

The Datadog-specific capabilities of DDOT SDKs need a Datadog Agent that the applications can reach, on port `8126`. Datadog recommends deploying one alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. It has two roles:

- **It proxies Remote Configuration** for Live Debugger, Dynamic Instrumentation, remotely configured head sampling, feature flags, and the App and API Protection features managed from Datadog.
- **It transports the data of the add-ons**: Live Debugger snapshots, Data Streams Monitoring pathway statistics, and Continuous Profiler profiles, in the Datadog profile format until the OpenTelemetry profiles format is stable.

It collects no core OpenTelemetry telemetry: traces, metrics, and logs still go over OTLP to the OpenTelemetry Collector. So it doesn't change the OpenTelemetry setup or its freedom from vendor lock-in. Point DDOT SDKs at it with `DD_AGENT_HOST`. On Kubernetes, the Datadog Operator deploys it.

Without it, DDOT SDKs still send their core telemetry, and some add-ons still work, because their data travels in the traces over OTLP: SQL query-level Database Monitoring, App and API Protection threat detection with the rules built into the DDOT SDK, and the Runtime Code Analysis (IAST) of Code Security. See [Feature Compatibility][4] for the requirements of each capability.

## Setups

| | DDOT setup with the Datadog Agent for the add-ons (recommended) | DDOT setup without a Datadog Agent | Upstream setup |
|---|---|---|---|
| **OpenTelemetry SDKs** | DDOT SDKs | DDOT SDKs | Upstream OpenTelemetry SDKs |
| **OpenTelemetry Collector** | DDOT Collector | DDOT Collector | Upstream OpenTelemetry Collector, with or without the Datadog components of the OpenTelemetry Collector Contrib |
| **Host profiling** | DDOT Full Host Profiler, in Limited Availability (LA) | DDOT Full Host Profiler (LA) | None |
| **Datadog Agent for the add-ons** | Yes | No | No |
| **Datadog-specific capabilities of DDOT SDKs** | All | Those whose data travels in the traces | None |
| **Use it for** | Most setups | Policies that allow only OpenTelemetry-based monitoring components | Policies that allow only upstream OpenTelemetry components |

On Kubernetes, every setup uses the community OpenTelemetry Operator and Helm charts: the OpenTelemetry Operator deploys the OpenTelemetry Collectors and injects the OpenTelemetry SDKs, or only their configuration, into the workloads. Datadog's [OpenTelemetry Kube Stack installer][5] installs the DDOT setup or the upstream setup with one script. See [Automatic injection with the OpenTelemetry Operator][6].

## Next steps

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/" >}}Instrument your applications{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/" >}}Install the DDOT Collector{{< /nextlink >}}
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
