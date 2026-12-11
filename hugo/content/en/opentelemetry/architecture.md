---
title: OpenTelemetry Architecture
description: How OpenTelemetry SDKs, OpenTelemetry Collectors, and the optional Datadog Agent for the DDOT SDK add-ons fit together to send OpenTelemetry telemetry to Datadog.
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

- **An OpenTelemetry SDK in each application** creates traces, metrics, and logs, and exports them over OTLP.
- **An OpenTelemetry Collector** receives, processes, and routes the telemetry.
- **One or more backends** store and display the telemetry. The OpenTelemetry Collector can export to Datadog and to other OTLP backends from the same pipelines.

Datadog recommends the DDOT setup: DDOT SDKs, Datadog's version of the OpenTelemetry SDKs, and the DDOT Collector, Datadog's version of the OpenTelemetry Collector, with a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. DDOT SDKs are in Preview. The DDOT Collector is in Public Preview. The DDOT Collector bundled in the Datadog Agent is generally available.

The upstream OpenTelemetry SDKs and the upstream OpenTelemetry Collector also work, and you can keep an existing upstream setup, with some adjustments to its configuration: for example, export to Datadog with the Datadog connector and the Datadog exporter, add the Kubernetes resource attributes with the `k8s_attributes` processor, and use delta temporality for metrics. See [Send OpenTelemetry data to Datadog][1]. You choose the OpenTelemetry SDK and the OpenTelemetry Collector independently: DDOT SDKs work with the upstream OpenTelemetry Collector, and upstream OpenTelemetry SDKs work with the DDOT Collector. Each DDOT component can be swapped with its upstream equivalent, without changing the OpenTelemetry configuration of the others.

## Setups {#setups}

{{< tabs >}}
{{% tab "DDOT (recommended)" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-ddot-and-datadog-agent.svg" alt="Your applications run a DDOT SDK, Datadog's version of the OpenTelemetry SDKs, which sends traces, metrics, and logs over OTLP to the DDOT Collector, Datadog's version of the OpenTelemetry Collector, in your infrastructure. The DDOT Collector sends the telemetry to Datadog, and optionally to other OTLP backends. A Datadog Agent for the add-ons, which collects no core OpenTelemetry telemetry, proxies Remote Configuration for the DDOT SDKs and sends the add-on data to Datadog. On Kubernetes, the OpenTelemetry Operator injects the DDOT SDK or its configuration." style="width:100%;" >}}

- **OpenTelemetry SDKs:** [DDOT SDKs][7], in Preview. They add Datadog-specific capabilities, such as Live Debugger, Dynamic Instrumentation, and Continuous Profiler, on top of the capabilities of the upstream OpenTelemetry SDKs.
- **OpenTelemetry Collector:** the [DDOT Collector][8], in Public Preview.
- **Datadog Agent:** deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. See [The Datadog Agent for the DDOT SDK add-ons](#the-datadog-agent-for-the-ddot-sdk-add-ons).
- **Profiling:** the [DDOT Full Host Profiler][9], in Limited Availability (LA), for host-wide CPU profiling of every process on a Kubernetes node, with no code change. Alternatively, or in addition, the Datadog Continuous Profiler of DDOT SDKs profiles each instrumented process: CPU, memory, and lock profiles, linked with the traces.

For policies that allow only OpenTelemetry-based monitoring components, run the DDOT setup without the Datadog Agent: DDOT SDKs keep the add-ons whose data travels in the traces over OTLP.

[7]: /opentelemetry/instrument/ddot_sdks/
[8]: /opentelemetry/setup/ddot_collector/
[9]: /profiler/enabling/full_host/

{{% /tab %}}
{{% tab "Upstream OpenTelemetry" %}}

{{< img src="/opentelemetry/architecture/otel-architecture-upstream.svg" alt="Your applications run an upstream OpenTelemetry SDK, maintained by the OpenTelemetry community, which sends traces, metrics, and logs over OTLP to the upstream OpenTelemetry Collector in your infrastructure. The upstream OpenTelemetry Collector sends the telemetry to Datadog, and optionally to other OTLP backends. On Kubernetes, the OpenTelemetry Operator injects the upstream OpenTelemetry SDK or its configuration." style="width:100%;" >}}

- **OpenTelemetry SDKs:** the [upstream OpenTelemetry SDKs][10], maintained and supported by the OpenTelemetry community. They send traces, metrics, and logs to Datadog, without the Datadog-specific capabilities of DDOT SDKs.
- **OpenTelemetry Collector:** the [upstream OpenTelemetry Collector][11], with the Datadog components of the OpenTelemetry Collector Contrib, or with only generic OpenTelemetry components.
- **Datadog Agent:** not used.

Use it for policies that allow only upstream OpenTelemetry components, or to keep an existing upstream setup.

[10]: /opentelemetry/instrument/upstream_otel_sdks/
[11]: /opentelemetry/setup/collector_exporter/

{{% /tab %}}
{{< /tabs >}}

On Kubernetes, Datadog recommends the community OpenTelemetry Operator and Helm charts for both setups, but doesn't require them: the OpenTelemetry Operator deploys the OpenTelemetry Collectors and injects the OpenTelemetry SDKs, or only their configuration, into the workloads. You can also deploy the OpenTelemetry Collectors with Helm charts or manifests, and manage the OpenTelemetry SDKs yourself (see [Manually managed OpenTelemetry SDKs][12]). Datadog's [OpenTelemetry Kube Stack installer][5] installs the DDOT setup or the upstream setup with one script. See [Automatic injection with the OpenTelemetry Operator][6].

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

<span id="optional-ddot-capabilities"></span>

This section applies to the DDOT setup.

The Datadog-specific capabilities of DDOT SDKs that need a Datadog Agent reach it on port `8126`. Datadog recommends deploying one alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. It has two roles:

- **It proxies Remote Configuration** for Live Debugger, Dynamic Instrumentation, remotely configured head sampling, feature flags, and the App and API Protection features managed from Datadog.
- **It transports the data of the add-ons**: Live Debugger snapshots, Data Streams Monitoring pathway statistics, and Continuous Profiler profiles, in the Datadog profile format until the OpenTelemetry profiles format is stable.

It collects no core OpenTelemetry telemetry: traces, metrics, and logs still go over OTLP to the OpenTelemetry Collector. So it doesn't change the OpenTelemetry setup or its freedom from vendor lock-in. Point DDOT SDKs at it with `DD_AGENT_HOST`. On Kubernetes, the Datadog Operator deploys it.

Without it, DDOT SDKs still send their core telemetry, and some add-ons still work, because their data travels in the traces over OTLP: SQL query-level Database Monitoring, App and API Protection threat detection with the rules built into the DDOT SDK, and the Runtime Code Analysis (IAST) of Code Security. See [Feature Compatibility][4] for the requirements of each capability.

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
[12]: /opentelemetry/instrument/manually_managed_sdks/
