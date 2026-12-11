---
title: Instrument Your Applications
description: Instrument applications with OpenTelemetry using DDOT SDKs or upstream OpenTelemetry SDKs. Inject the SDK with the OpenTelemetry Operator on Kubernetes, or install and manage it yourself.
further_reading:
    - link: 'https://opentelemetry.io/docs/concepts/instrumentation/'
      text: 'OpenTelemetry instrumentation'
      tag: 'External Site'
    - link: '/opentelemetry/compatibility/'
      text: 'OpenTelemetry feature compatibility'
      tag: 'Documentation'
    - link: '/tracing/trace_collection/'
      text: 'Application instrumentation with Datadog SDKs'
      tag: 'Documentation'
---

## Overview

To instrument an application with OpenTelemetry, add an OpenTelemetry SDK to the application process. When the SDK loads, its zero-code instrumentation creates spans, metrics, and logs for the supported frameworks and libraries. The SDK sends them over OTLP to an OpenTelemetry Collector, and the OpenTelemetry Collector sends them to Datadog. See [Send OpenTelemetry Data to Datadog][3] for the Collector options.

To get started, choose how the SDK gets into your application and which SDK to use. Run one OpenTelemetry SDK per application process to avoid duplicate instrumentation.

If you already have OpenTelemetry or Datadog instrumentation, see [Migrate existing instrumentation][12]. If you already run upstream OpenTelemetry SDKs and the upstream OpenTelemetry Collector, you don't need to migrate to DDOT. Adopt DDOT components when you want their Datadog-specific capabilities.

## Choose a setup method

| | Automatic injection with the OpenTelemetry Operator | Manually managed OpenTelemetry SDKs |
|---|---|---|
| **How it works** | On Kubernetes, the [OpenTelemetry Operator][4] injects the OpenTelemetry SDK into annotated pods at startup. | You add the OpenTelemetry SDK to the application build, image, or startup command. |
| **Code or image changes** | No | Yes, in the build or deployment |
| **Platforms** | Kubernetes | Kubernetes, other containers, hosts, and serverless |
| **Configuration** | Centralized in the `Instrumentation` resource, with per-workload annotations | Per application, with environment variables. On Kubernetes, Datadog recommends having the OpenTelemetry Operator inject it from the `Instrumentation` resource. |
| **Best for** | Instrumenting many Kubernetes services the same way. Datadog recommends it on Kubernetes. | Workloads where the OpenTelemetry Operator isn't an option, for example outside Kubernetes |

On Kubernetes, Datadog recommends that you also use the OpenTelemetry Operator to inject the configuration of manually managed OpenTelemetry SDKs, including all Go applications. See [Annotate your workloads][15].

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}Inject OpenTelemetry SDKs with the OpenTelemetry Operator{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}Use manually managed OpenTelemetry SDKs{{< /nextlink >}}
{{< /whatsnext >}}

## Choose an OpenTelemetry SDK

Both setup methods support DDOT SDKs and upstream OpenTelemetry SDKs, with the same steps and the same core configuration. Each setup page shows them in separate tabs. Datadog recommends DDOT SDKs.

| | DDOT SDKs (Preview, recommended) | Upstream OpenTelemetry SDKs |
|---|---|---|
| **What it is** | Datadog's version of the OpenTelemetry SDKs | The OpenTelemetry SDKs maintained by the OpenTelemetry project |
| **Telemetry** | Traces, metrics, and logs over OTLP, following the OpenTelemetry Semantic Conventions | Traces, metrics, and logs over OTLP, following the OpenTelemetry Semantic Conventions |
| **Datadog-specific capabilities** | Live Debugger, Dynamic Instrumentation, Continuous Profiler, SQL query-level Database Monitoring, Data Streams Monitoring, Data Jobs Monitoring, App and API Protection, Code Security, Feature Flags, and remotely configured head sampling. Some need the [Datadog Agent for the add-ons][14]. See [Feature Compatibility][8]. | None |
| **Support** | Supported by Datadog | Maintained by the OpenTelemetry community. Best-effort support by Datadog |
| **Languages** | Java, .NET, Node.js, Python, and Go | All OpenTelemetry languages |
| **Best for** | Using the Datadog-specific capabilities | Keeping an existing upstream setup, following a policy that allows only upstream OpenTelemetry components, or covering languages that DDOT SDKs don't support |

Both use the OpenTelemetry APIs and the same core configuration. You can change the SDK package or image and keep your code-based instrumentation. See [DDOT SDKs][6] and [Upstream OpenTelemetry SDKs][7]. To run OpenTelemetry and Datadog-native instrumentation side by side, see [Mixed OpenTelemetry and Datadog-native instrumentation][13].

## Add custom instrumentation

<span id="customize-spans"></span>

Zero-code instrumentation covers the supported frameworks and libraries. To add visibility into your own code, add your own spans, metrics, logs, and attributes:

| | Code-based instrumentation with the OpenTelemetry API | Dynamic Instrumentation (DDOT SDKs only) |
|---|---|---|
| **How it works** | Create spans, metrics, logs, and attributes with the OpenTelemetry API in your code. | Add spans, span attributes, metrics, and logs from the Datadog UI. They apply at runtime. |
| **Code changes and redeploys** | Yes | No |
| **OpenTelemetry SDKs** | DDOT SDKs and upstream OpenTelemetry SDKs | DDOT SDKs with a Datadog Agent |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}Add spans, metrics, and logs with the OpenTelemetry API{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Add spans, metrics, and logs with Dynamic Instrumentation (DDOT SDKs){{< /nextlink >}}
{{< /whatsnext >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[3]: /opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[6]: /opentelemetry/instrument/ddot_sdks/
[7]: /opentelemetry/instrument/upstream_otel_sdks/
[8]: /opentelemetry/compatibility/#feature-compatibility
[12]: /opentelemetry/instrument/migrate/
[13]: /opentelemetry/instrument/mixed_instrumentation/
[14]: /opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons
[15]: /opentelemetry/instrument/automatic_injection/#annotate-your-workloads
