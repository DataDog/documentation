---
title: DDOT SDKs
description: DDOT SDKs are Datadog's version of the OpenTelemetry SDKs. They add Datadog-specific capabilities, such as Live Debugger, Dynamic Instrumentation, and Continuous Profiler, on top of the capabilities of the upstream OpenTelemetry SDKs.
aliases:
    - /opentelemetry/instrument/dd_sdks/
    - /opentelemetry/instrument/dd_otel_sdks/
    - /opentelemetry/instrument/ddot_sdks/otlp_trace_export/
    - /opentelemetry/instrument/dd_sdks/otlp_trace_export/
    - /opentelemetry/instrument/dd_otel_sdks/otlp_trace_export/
further_reading:
    - link: '/opentelemetry/compatibility/'
      text: 'OpenTelemetry feature compatibility'
      tag: 'Documentation'
    - link: '/opentelemetry/setup/ddot_collector/'
      text: 'DDOT Collector'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/migrate/'
      text: 'Migrate an existing setup'
      tag: 'Documentation'
algolia:
  tags: ['otel custom instrumentation']
---

{{< callout header="false" btn_hidden="true" >}}
DDOT SDKs are in Preview.
{{< /callout >}}

## Overview

DDOT SDKs are Datadog's version of the OpenTelemetry SDKs. They add Datadog-specific capabilities on top of the capabilities of the upstream OpenTelemetry SDKs. As Datadog's version of the OpenTelemetry SDKs, they keep OpenTelemetry's freedom from vendor lock-in:

- They produce traces, metrics, and logs that follow the OpenTelemetry Semantic Conventions, over standard OTLP.
- They use the standard OpenTelemetry configuration: the `OTEL_*` environment variables and the OpenTelemetry API.
- They're deployed with the community OpenTelemetry tools, such as the OpenTelemetry Operator.

You can move a service between a DDOT SDK and the upstream OpenTelemetry SDK by changing its image or package, without changing its OpenTelemetry configuration or its OpenTelemetry Collector. Coming from a Datadog SDK, moving to a DDOT SDK is a configuration change on the same SDK binary (see [Migrate an existing setup][1]).

To set up a DDOT SDK, see [Instrument Your Applications][2]: the setup steps are the same as for the upstream OpenTelemetry SDKs.

## What DDOT SDKs add

| Capability | What it does |
|---|---|
| [Live Debugger][3] and [Dynamic Instrumentation][4] | Capture snapshots, and add logs, metrics, and spans to running services, without a code change or a redeploy |
| [Continuous Profiler](#enable-continuous-profiler) | In-process CPU, memory, and lock profiling, linked with the traces |
| [Database Monitoring][5] | Link database queries with the traces, at the SQL query level |
| [Data Streams Monitoring][6] | Track the pipelines and queues between services |
| [Data Jobs Monitoring][27] | Monitor data processing jobs |
| [App and API Protection][28] | Detect threats and block attacks, with the rules built into the DDOT SDK |
| [Code Security][29] | Find vulnerabilities in the code (IAST) and in the dependencies (SCA) of running services |
| [Feature Flags][30] | Evaluate feature flags in the services |
| [Remotely configured head sampling][31] | Change the trace sampling of a service from Datadog |

See [Feature Compatibility][7] for each capability, its minimum versions, and its requirements.

### The Datadog Agent for the add-ons

Datadog recommends a Datadog Agent deployed alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. It proxies Remote Configuration, and transports the data of the add-ons, such as Live Debugger snapshots, Data Streams Monitoring pathway statistics, and Continuous Profiler profiles. It collects no core OpenTelemetry telemetry: traces, metrics, and logs still go over OTLP to the OpenTelemetry Collector. Point DDOT SDKs at it with `DD_AGENT_HOST`. Without it, the core telemetry works, and the add-ons are off.

## Languages {#language-support}

| Language | Minimum version | Supported OTLP protocols | Setup |
|---|---|---|---|
| Java | v1.68.0 | `http/protobuf` (default), `grpc`, `http/json` | [Java][8] |
| .NET | v3.55.0 | `http/protobuf` (default from v3.58.0), `http/json` | [.NET][9] |
| Node.js | v6.0.0, or v5.110.0 on the v5 release line | `http/json` | [Node.js][10] |
| Python | v4.17.0 | `http/protobuf` (default), `http/json`, `grpc` | [Python][11] |
| Go | v2.12.0 | `http/protobuf` | [Go][12] |

The minimum version is the first one with all the core OpenTelemetry capabilities: OTLP export of traces, metrics, and logs, and OpenTelemetry semantics for traces. On Kubernetes, the OpenTelemetry Operator injects the DDOT SDKs for Java, .NET, Node.js, and Python (see [Automatic injection with the OpenTelemetry Operator][13]). Go is compiled: build the DDOT SDK for Go into the application, with Orchestrion.

## DDOT SDK configuration {#enable-otlp-trace-export}

<span id="configure-opentelemetry-mode-and-export"></span>
<span id="opentelemetry-trace-semantics"></span>
<span id="current-limitations"></span>

DDOT SDKs are configured with environment variables. These variables activate DDOT SDKs, in every language:

```shell
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
```

With `DD_TRACE_OTEL_SEMANTICS_ENABLED=true`, the traces follow the OpenTelemetry Semantic Conventions, for example `http.response.status_code` instead of `http.status_code`. The logs settings, `DD_LOGS_OTEL_ENABLED` and `DD_LOGS_INJECTION`, depend on the language. Each [language page][14] gives the complete configuration: the core configuration, the variables that activate DDOT SDKs, the logs, and the Datadog Agent for the add-ons. For each variable, see [Configuration][15].

## Sampling and trace metrics

DDOT SDKs apply sampling before OTLP export and record the sampling probability in the `tracestate` of the spans. Use the versions below and a [compatible receiver][16] to extrapolate the trace metrics from that probability.

| DDOT SDK | Minimum version for sampling probability in OTLP spans |
| --- | --- |
| Java | [1.67.0][17] |
| Python | [4.15.0][18] |
| Node.js | [6.20.0][19] or [5.131.0][20] |
| Go | [2.11.0][21] |
| .NET | [3.55.0][22] |

## Enable Continuous Profiler

DDOT SDKs support [Continuous Profiler][23] for in-process CPU, memory, and lock profiling, with the same capabilities and configuration as Datadog SDKs. Support depends on the language, runtime, and DDOT SDK version. Follow the [profiler setup instructions for your language][24].

Keep the DDOT SDK configuration, enable profiling, and point the DDOT SDK at the APM receiver of the Datadog Agent for the add-ons (port `8126` by default):

```shell
DD_PROFILING_ENABLED=true
DD_AGENT_HOST=<DATADOG_AGENT_HOST>
```

You can use `DD_TRACE_AGENT_URL` instead of `DD_AGENT_HOST`. The Datadog Agent doesn't need any profiling-specific configuration.

Until the [OpenTelemetry profiles format][25] is stable, DDOT SDKs send Continuous Profiler profiles in the Datadog profile format through the Datadog Agent. Traces, metrics, and logs continue over OTLP to the OpenTelemetry Collector. Without a Datadog Agent, the profiler is off and your traces, metrics, and logs are unchanged. Trace-to-profile and profile-to-trace navigation work with the spans that DDOT SDKs export over OTLP.

For host-wide CPU profiling of every process on a Kubernetes node, including processes you can't instrument, with no code change, see the [DDOT Full Host Profiler][26], which is in Limited Availability. It exports profiles over OTLP and doesn't collect memory or lock profiles.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/migrate/
[2]: /opentelemetry/instrument/
[3]: /tracing/live_debugger/
[4]: /tracing/trace_collection/dynamic_instrumentation/
[5]: /database_monitoring/connect_dbm_and_apm/
[6]: /data_streams/
[7]: /opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[8]: /opentelemetry/instrument/manually_managed_sdks/java/
[9]: /opentelemetry/instrument/manually_managed_sdks/dotnet/
[10]: /opentelemetry/instrument/manually_managed_sdks/nodejs/
[11]: /opentelemetry/instrument/manually_managed_sdks/python/
[12]: /opentelemetry/instrument/manually_managed_sdks/go/
[13]: /opentelemetry/instrument/automatic_injection/
[14]: /opentelemetry/instrument/manually_managed_sdks/
[15]: /opentelemetry/instrument/configuration/
[16]: /opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[17]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[18]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[19]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[20]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[21]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[22]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0
[23]: /profiler/
[24]: /profiler/enabling/
[25]: https://opentelemetry.io/docs/concepts/signals/profiles/
[26]: /profiler/enabling/full_host/
[27]: /data_jobs/
[28]: /security/application_security/
[29]: /security/code_security/
[30]: /feature_flags/
[31]: /tracing/guide/resource_based_sampling/
