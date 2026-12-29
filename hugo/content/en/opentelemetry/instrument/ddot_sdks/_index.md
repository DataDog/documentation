---
title: DDOT SDKs
description: DDOT SDKs are Datadog's version of the OpenTelemetry SDKs. They add Datadog-specific capabilities, such as Live Debugger, Dynamic Instrumentation, and Continuous Profiler, to what the upstream OpenTelemetry SDKs provide.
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
    - link: '/opentelemetry/setup/agent/collector/'
      text: "Agent's Collector"
      tag: 'Documentation'
    - link: '/opentelemetry/setup/ddot_collector/'
      text: 'DDOT Collector'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/migrate/'
      text: 'Migrate existing instrumentation'
      tag: 'Documentation'
    - link: "https://www.datadoghq.com/blog/datadog-opentelemetry/"
      tag: "Blog"
      text: "Move to OpenTelemetry at your own pace with Datadog OpenTelemetry (DDOT)"
algolia:
  tags: ['otel custom instrumentation']
---

{{< callout header="false" btn_hidden="true" >}}
DDOT SDKs are in Preview.
{{< /callout >}}

## Overview

DDOT SDKs are Datadog's version of the OpenTelemetry SDKs. They add Datadog-specific capabilities to what the upstream OpenTelemetry SDKs provide. They follow the OpenTelemetry standards:

- They export traces, metrics, and logs over standard OTLP, following the OpenTelemetry Semantic Conventions.
- They use the standard OpenTelemetry configuration: the `OTEL_*` environment variables and the OpenTelemetry API.
- You deploy them with the community OpenTelemetry tools, such as the OpenTelemetry Operator.

<span id="switch-instrumentation"></span>

To move a service between a DDOT SDK and the upstream OpenTelemetry SDK, change its image or package. Its OpenTelemetry configuration and its OpenTelemetry Collector stay the same. To move a service from a Datadog SDK to a DDOT SDK, change its configuration. Both use the same SDK binary. See [Migrate existing instrumentation][1].

## What DDOT SDKs add

<span id="configure-capabilities"></span>

| Capability | What it does |
|---|---|
| [Live Debugger][3] and [Dynamic Instrumentation][4] | Capture snapshots and add logs, metrics, and spans to running services, without a code change or redeploy |
| [Continuous Profiler][23] | Profile CPU, memory, and locks in the process, and link the profiles with the traces |
| [Database Monitoring][5] | Link database queries with the traces at the SQL query level |
| [Data Streams Monitoring][6] | Track the pipelines and queues between services |
| [Data Jobs Monitoring][27] | Monitor data processing jobs |
| [App and API Protection][28] | Detect threats and block attacks with the rules built into the DDOT SDK |
| [Code Security][29] | Find vulnerabilities in the code (IAST) and dependencies (SCA) of running services |
| [Feature Flags][30] | Evaluate feature flags in your services |
| [Remotely configured head sampling][31] | Change a service's trace sampling from Datadog |

For each capability's minimum versions and requirements, see [Feature Compatibility][7].

<span id="enable-continuous-profiler"></span>

Until the [OpenTelemetry profiles format][25] is stable, the Continuous Profiler sends profiles in the Datadog profile format, through the Datadog Agent for the add-ons. Trace-to-profile navigation works with the spans that DDOT SDKs export over OTLP.

To profile the CPU of every process on a Kubernetes node with no code change, see the [Full-Host Profiler][26]. It's in Limited Availability and exports its profiles over OTLP.

### The Datadog Agent for the add-ons

Datadog recommends deploying a Datadog Agent alongside the OpenTelemetry setup, only for the DDOT SDK add-ons. Point DDOT SDKs at it with `DD_AGENT_HOST`. On Kubernetes, deploy it with the Datadog Operator.

The Datadog Agent proxies Remote Configuration and transports the add-on data, such as Live Debugger snapshots, Data Streams Monitoring pathway statistics, and Continuous Profiler profiles. It collects no core OpenTelemetry telemetry: traces, metrics, and logs still go over OTLP to the OpenTelemetry Collector. Without the Datadog Agent, the core telemetry still works. These add-ons also keep working, because their data travels in the traces over OTLP:

- SQL query-level Database Monitoring
- App and API Protection threat detection, with the rules built into the DDOT SDK
- The Runtime Code Analysis (IAST) of Code Security

Software Composition Analysis (SCA) of Code Security also works without the Datadog Agent if you set `DD_API_KEY` in each workload. The other add-ons need the Datadog Agent. To follow a policy that allows only OpenTelemetry-based monitoring components, run DDOT SDKs without the Datadog Agent. See [Feature Compatibility][7] for the requirements of each capability.

## Languages {#language-support}

| Language | Minimum version | Supported OTLP protocols | Setup |
|---|---|---|---|
| Java | v1.68.0 | `http/protobuf` (default), `grpc`, `http/json` | [Java][8] |
| .NET | v3.55.0 | `http/protobuf` (default from v3.58.0), `http/json` | [.NET][9] |
| Node.js | v6.0.0, or v5.110.0 on the v5 release line | `http/json` | [Node.js][10] |
| Python | v4.17.0 | `http/protobuf` (default), `http/json`, `grpc` | [Python][11] |
| Go | v2.12.0 | `http/protobuf` | [Go][12] |

Each minimum version is the first one with all the core OpenTelemetry capabilities: OTLP export of traces, metrics, and logs, and OpenTelemetry semantics for traces.

On Kubernetes, the OpenTelemetry Operator injects the DDOT SDKs for Java, .NET, Node.js, and Python. See [Automatic injection with the OpenTelemetry Operator][13]. Go is compiled, so build the DDOT SDK for Go into the application with Orchestrion.

## Get started {#enable-otlp-trace-export}

<span id="configure-opentelemetry-mode-and-export"></span>
<span id="opentelemetry-trace-semantics"></span>
<span id="current-limitations"></span>
<span id="sampling-and-trace-metrics"></span>
<span id="prerequisites"></span>
<span id="application-installation"></span>
<span id="deployment-methods"></span>
<span id="kubernetes-deployment"></span>
<span id="verify"></span>
<span id="view-your-telemetry"></span>

Set up DDOT SDKs with the same steps as the upstream OpenTelemetry SDKs, plus the variables that activate DDOT SDKs. Start from the page for your setup:

- **On Kubernetes**: [Automatic injection with the OpenTelemetry Operator][13].
- **Everywhere else**: the [manually managed SDK page for your language][14].
- **From Datadog SDKs or upstream OpenTelemetry SDKs**: [Migrate existing instrumentation][1].

For each variable, including the sampling settings, see [SDK Configuration][15]. For the OpenTelemetry Collector options, see [Send OpenTelemetry Data to Datadog](/opentelemetry/setup/).

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/migrate/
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
[23]: /profiler/
[25]: https://opentelemetry.io/docs/concepts/signals/profiles/
[26]: /profiler/enabling/full_host/
[27]: /data_jobs/
[28]: /security/application_security/
[29]: /security/code_security/
[30]: /feature_flags/
[31]: /tracing/guide/resource_based_sampling/
