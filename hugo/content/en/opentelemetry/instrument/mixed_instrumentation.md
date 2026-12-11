---
title: Mixed OpenTelemetry and Datadog-Native Instrumentation
description: Run services instrumented with OpenTelemetry SDKs next to services instrumented with Datadog SDKs. Keep the traces connected, the service identity consistent, and the telemetry collected once.
aliases:
    - /opentelemetry/guide/otel_api_tracing_interoperability
    - /opentelemetry/interoperability/otel_api_tracing_interoperability/
further_reading:
    - link: '/tracing/trace_collection/trace_context_propagation/'
      text: 'Trace context propagation'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/migrate/'
      text: 'Migrate existing instrumentation'
      tag: 'Documentation'
    - link: '/opentelemetry/guide/combining_otel_and_datadog_metrics/'
      text: 'Combining OpenTelemetry and Datadog metrics'
      tag: 'Documentation'
---

## Overview

Many environments run both kinds of instrumentation, for example during a migration:

- **Datadog-native instrumentation**: Datadog SDKs that use Datadog semantics and send to the Datadog Agent over Datadog protocols.
- **OpenTelemetry instrumentation**: DDOT SDKs or upstream OpenTelemetry SDKs that use the OpenTelemetry Semantic Conventions and send over OTLP to an OpenTelemetry Collector.

Datadog shows both in the same traces, service map, and service pages. Use this page to keep the traces connected, the services consistent, and the telemetry collected once.

## Run one SDK per process

Choose a Datadog SDK or an OpenTelemetry SDK for each service. Run one SDK per application process, never both.

On Kubernetes, when the OpenTelemetry Operator injects the OpenTelemetry SDK, add the `admission.datadoghq.com/enabled: "false"` label to the pod template. The label stops the Datadog Admission Controller from also injecting a Datadog SDK. See [Automatic injection with the OpenTelemetry Operator][1].

Datadog SDKs also implement the OpenTelemetry API. Code instrumented with the OpenTelemetry API works with Datadog SDKs, DDOT SDKs, and upstream OpenTelemetry SDKs. It doesn't change when a service moves from one SDK to another. For Datadog SDKs, see [Code-based custom instrumentation][2]. For OpenTelemetry SDKs, see [Code-based instrumentation with the OpenTelemetry API][3].

## Keep the traces connected

Services instrumented with Datadog SDKs and with OpenTelemetry SDKs stay in the same traces through [W3C Trace Context][4] (`tracecontext`). Make every propagation setting include `tracecontext` and `baggage`: `DD_TRACE_PROPAGATION_STYLE`, `DD_TRACE_PROPAGATION_STYLE_EXTRACT`, `DD_TRACE_PROPAGATION_STYLE_INJECT`, and `OTEL_PROPAGATORS`.

The SDKs propagate these styles by default:

- **Datadog SDKs**: The recent versions of all the Datadog SDKs extract and inject `datadog`, `tracecontext`, and `baggage` by default. The Datadog SDK for .NET injects `tracecontext` from version 2.22.0.
- **OpenTelemetry SDKs**: The OpenTelemetry SDKs use the `tracecontext` and `baggage` propagators, including the DDOT SDKs configured by the OpenTelemetry Operator. The upstream OpenTelemetry SDKs don't read the Datadog headers, so `tracecontext` is their only link with the Datadog SDKs.

If some services on Datadog SDKs propagate only the `datadog` style, for example on older versions, set `DD_TRACE_PROPAGATION_STYLE=datadog,tracecontext,baggage` on the services with DDOT SDKs. Those DDOT SDKs then read and write both styles.

RUM sessions and Synthetic tests also connect to the traces of OpenTelemetry-instrumented services through W3C Trace Context. See [Correlate RUM and traces][5].

## Keep a consistent service identity

Give a service the same name, environment, and version with both kinds of instrumentation, so that it shows up as one service in Datadog. Each Datadog SDK setting maps to an OpenTelemetry resource attribute:

| Datadog SDKs ([unified service tagging][6]) | OpenTelemetry SDKs (resource attributes) |
|---|---|
| `DD_SERVICE` | `service.name`, for example from `OTEL_SERVICE_NAME` |
| `DD_ENV` | `deployment.environment.name` |
| `DD_VERSION` | `service.version` |
| Kubernetes labels `tags.datadoghq.com/service`, `env`, and `version` | Kubernetes pod annotations such as `resource.opentelemetry.io/service.name`, following the OpenTelemetry [Kubernetes resource attributes conventions][7] |

When you move a service to an OpenTelemetry SDK, take its `service.name` from its existing `DD_SERVICE`. Otherwise, it appears as a new service in Datadog.

## Query both naming conventions

Build the monitors, SLOs, and dashboards that cover both kinds of services on both names, for example with one query per trace metric name. The Datadog SDKs and the OpenTelemetry SDKs can name the same operation differently:

- **Datadog APM operation names and trace metrics**: For example, the Datadog SDK for Python produces `trace.flask.request.hits`, and the DDOT SDK for Python produces `trace.http.server.request.hits`.
- **Datadog APM resource names**: OpenTelemetry SDKs follow the OpenTelemetry Semantic Conventions. For example, HTTP client spans use the method only, such as `GET`.
- **Span attributes**: For example, Datadog SDKs use `http.status_code`, and OpenTelemetry SDKs use `http.response.status_code`.
- **Runtime metrics**: Datadog SDKs produce Datadog runtime metrics. OpenTelemetry SDKs produce OpenTelemetry runtime metrics, such as `jvm.memory.used`.

For metrics, see [Combining OpenTelemetry and Datadog metrics][8]. The [What changes][9] section of the migration page lists the differences.

## Collect each signal once

The Datadog Agent and the OpenTelemetry Collector can run side by side on the same nodes. The Datadog Agent serves the services with Datadog SDKs and the Datadog-specific capabilities of DDOT SDKs. The OpenTelemetry Collector receives the OTLP telemetry. Send each service's telemetry through one of them:

- **Traces and trace metrics**: The Datadog Agent computes the trace metrics of the services with Datadog SDKs. The OpenTelemetry Collector's Datadog connector computes those of the services with OpenTelemetry SDKs. Don't send the same spans through both, or their trace metrics are counted twice.
- **Logs**: Collect each container's logs once, with either the Datadog Agent or the OpenTelemetry Collector's `file_log` receiver. Exclude the containers that the other one collects.
- **Metrics**: Collect the infrastructure metrics of each node once, with the Datadog Agent or with the OpenTelemetry Collector.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/instrument/automatic_injection/
[2]: /tracing/trace_collection/custom_instrumentation/
[3]: /opentelemetry/instrument/code_based_instrumentation/
[4]: https://www.w3.org/TR/trace-context/
[5]: /opentelemetry/correlate/rum_and_traces/
[6]: /getting_started/tagging/unified_service_tagging/
[7]: https://opentelemetry.io/docs/specs/semconv/non-normative/k8s-attributes/
[8]: /opentelemetry/guide/combining_otel_and_datadog_metrics/
[9]: /opentelemetry/instrument/migrate/#what-changes
