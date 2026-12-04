---
title: Instrument Your Applications
description: Instrument applications with OpenTelemetry. Inject an SDK with the OpenTelemetry Operator on Kubernetes, or install and manage it yourself, with DDOT SDKs or upstream OpenTelemetry SDKs.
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

Instrumenting an application with OpenTelemetry involves:

1. **OpenTelemetry SDK setup**: adding an OpenTelemetry SDK to the application process. As soon as the OpenTelemetry SDK loads, its zero-code instrumentation creates spans, metrics, and logs for the supported frameworks and libraries.
2. **Span customization** (optional): adding custom spans and attributes for your business logic.

Datadog supports traces, metrics, and logs from upstream OpenTelemetry SDKs and Collectors. Keep your existing OpenTelemetry setup or choose an SDK and Collector independently. See [Send OpenTelemetry Data to Datadog][3] for routing options and [OpenTelemetry Architecture][14] for the telemetry flow.

Run one OpenTelemetry SDK per application process to avoid duplicate instrumentation.

## Choose a setup method

### Automatic injection with the OpenTelemetry Operator (recommended on Kubernetes)

On Kubernetes, the [OpenTelemetry Operator][4] injects an SDK into annotated workloads at startup, using the image and configuration in an `Instrumentation` resource. Use upstream OpenTelemetry SDKs or configure another compatible image, such as a DDOT SDK. You don't change the application or its image.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/automatic_injection/" >}}Inject OpenTelemetry SDKs with the OpenTelemetry Operator{{< /nextlink >}}
{{< /whatsnext >}}

### Manually managed OpenTelemetry SDKs

Install the OpenTelemetry SDK in the application build or deployment, and configure it with environment variables. Use this method outside Kubernetes, or when you need full control over the OpenTelemetry SDK version and configuration.

<div class="alert alert-info">On Kubernetes, use the OpenTelemetry Operator to inject the configuration of manually managed OpenTelemetry SDKs, including all Go applications: annotate the workloads with <code>instrumentation.opentelemetry.io/inject-sdk</code>. The OpenTelemetry Operator then injects only the configuration of the <code>Instrumentation</code> resource, without adding an OpenTelemetry SDK, so you manage the configuration of every workload in one place. See <a href="/opentelemetry/instrument/automatic_injection/#annotate-your-workloads">Annotate your workloads</a>.</div>

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/manually_managed_sdks/" >}}Use manually managed OpenTelemetry SDKs{{< /nextlink >}}
{{< /whatsnext >}}

### Comparison

| | Automatic injection with the OpenTelemetry Operator | Manually managed OpenTelemetry SDKs |
|---|---|---|
| **How it works** | The OpenTelemetry Operator injects the OpenTelemetry SDK into annotated pods at startup. | You add the OpenTelemetry SDK to the application build, image, or startup command. |
| **Code or image changes** | No | Yes, in the build or deployment |
| **Platforms** | Kubernetes | Kubernetes, other containers, hosts, and serverless |
| **Configuration** | Centralized in the `Instrumentation` resource, with per-workload annotations | Per application, with environment variables, or, on Kubernetes, injected from the `Instrumentation` resource by the OpenTelemetry Operator (recommended) |
| **When to use** | Start here on Kubernetes, to instrument many services the same way. | Use it outside Kubernetes, or when a service needs its own OpenTelemetry SDK version or configuration. |

## Choose an OpenTelemetry SDK

Both setup methods support upstream OpenTelemetry SDKs and DDOT SDKs. The setup pages show each option in a separate tab. Choose an SDK based on its language support and the capabilities you need.

| | Upstream OpenTelemetry SDKs | DDOT SDKs (Preview) |
|---|---|---|
| **What it is** | SDKs maintained by the OpenTelemetry project | Datadog's version of the OpenTelemetry SDKs |
| **Telemetry** | Traces, metrics, and logs over OTLP | Traces, metrics, and logs over OTLP |
| **Datadog capabilities** | Send OpenTelemetry telemetry to Datadog | Add capabilities such as Live Debugger, Dynamic Instrumentation, and Continuous Profiler. See [Feature Compatibility][8] for availability and Datadog Agent requirements. |
| **Support** | SDKs maintained by the OpenTelemetry community; Datadog supports their telemetry | Supported by Datadog |
| **Languages** | All OpenTelemetry languages | Java, .NET, Node.js, Python, and Go |
| **When to use** | Keep an existing upstream setup, use community instrumentation, or cover languages outside DDOT support | Choose Datadog-specific SDK capabilities |

Both use OpenTelemetry APIs and core configuration. You can change the SDK package or image while keeping your OpenTelemetry API instrumentation and core configuration. To adapt existing instrumentation, see [Migrate an existing setup][12]. To run services with OpenTelemetry and Datadog-native instrumentation side by side, see [Mixed OpenTelemetry and Datadog-native instrumentation][13].

For details about the SDK implementations, see [Upstream OpenTelemetry SDKs][7] and [DDOT SDKs][6].

## Customize spans

Zero-code instrumentation covers the supported frameworks and libraries. To add visibility into your own code:

| | Code-based instrumentation with the OpenTelemetry API | Dynamic Instrumentation (DDOT SDKs only) |
|---|---|---|
| **How it works** | Create spans and attributes with the OpenTelemetry API in your code. | Add spans and attributes from the Datadog UI, applied at runtime. |
| **Code changes** | Yes | No |
| **Redeploy to change spans** | Yes | No |
| **SDKs** | Upstream OpenTelemetry SDKs and DDOT SDKs | DDOT SDKs with a Datadog Agent |

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/code_based_instrumentation/" >}}Create spans with the OpenTelemetry API{{< /nextlink >}}
    {{< nextlink href="/tracing/trace_collection/dynamic_instrumentation/" >}}Add spans with Dynamic Instrumentation (DDOT SDKs){{< /nextlink >}}
{{< /whatsnext >}}

## Troubleshooting

For missing telemetry, duplicated spans, injection problems, and other instrumentation problems, see [Troubleshoot application instrumentation][10]. For the problems of the OpenTelemetry Collector, hostnames, and tags, see [OpenTelemetry troubleshooting][11].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/ddot_collector/
[2]: /opentelemetry/setup/collector_exporter/
[3]: /opentelemetry/setup/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[5]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#readme
[6]: /opentelemetry/instrument/ddot_sdks/
[7]: /opentelemetry/instrument/upstream_otel_sdks/
[8]: /opentelemetry/compatibility/#feature-compatibility
[10]: /opentelemetry/instrument/troubleshooting/
[11]: /opentelemetry/troubleshooting/
[12]: /opentelemetry/instrument/migrate/
[13]: /opentelemetry/instrument/mixed_instrumentation/
[14]: /opentelemetry/architecture/
