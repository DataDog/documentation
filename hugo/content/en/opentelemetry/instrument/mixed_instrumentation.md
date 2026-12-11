---
title: Mixed OpenTelemetry and Datadog-Native Instrumentation
description: Run services instrumented with OpenTelemetry SDKs next to services instrumented with Datadog SDKs, with connected traces, a consistent service identity, and telemetry collected once.
aliases:
    - /opentelemetry/guide/otel_api_tracing_interoperability
    - /opentelemetry/interoperability/otel_api_tracing_interoperability/
further_reading:
    - link: '/tracing/trace_collection/trace_context_propagation/'
      text: 'Trace context propagation'
      tag: 'Documentation'
    - link: '/opentelemetry/instrument/migrate/'
      text: 'Migrate an existing setup'
      tag: 'Documentation'
    - link: '/opentelemetry/guide/combining_otel_and_datadog_metrics/'
      text: 'Combining OpenTelemetry and Datadog metrics'
      tag: 'Documentation'
---

## Overview

Many environments run both kinds of instrumentation, for example during a migration:

- **Datadog-native instrumentation:** Datadog SDKs, with Datadog semantics, sending to the Datadog Agent over Datadog protocols.
- **OpenTelemetry instrumentation:** DDOT SDKs or upstream OpenTelemetry SDKs, with the OpenTelemetry Semantic Conventions, sending over OTLP to an OpenTelemetry Collector.

Datadog shows both in the same traces, service map, and service pages. This page explains how to keep the traces connected, the services consistent, and the telemetry collected once.

## Run one SDK per process

Choose a Datadog SDK or an OpenTelemetry SDK per service, and run one SDK per application process: a Datadog SDK or an OpenTelemetry SDK, never both. On Kubernetes, when the OpenTelemetry Operator injects the OpenTelemetry SDK, add the `admission.datadoghq.com/enabled: "false"` label to the pod template, so that the Datadog Admission Controller doesn't also inject a Datadog SDK. See [Automatic injection with the OpenTelemetry Operator][1].

Datadog SDKs also implement the OpenTelemetry API: code instrumented with the OpenTelemetry API works with Datadog SDKs, DDOT SDKs, and upstream OpenTelemetry SDKs, so it doesn't change when a service moves from one SDK to another. See [Code-based custom instrumentation][2] for Datadog SDKs, and [Code-based instrumentation with the OpenTelemetry API][3] for OpenTelemetry SDKs.

## Keep the traces connected

Services instrumented with Datadog SDKs and with OpenTelemetry SDKs stay in the same traces through [W3C Trace Context][4] (`tracecontext`):

- The recent versions of all the Datadog SDKs extract and inject `datadog`, `tracecontext`, and `baggage` by default. The Datadog SDK for .NET injects `tracecontext` from version 2.22.0.
- The OpenTelemetry SDKs, including the DDOT SDKs configured by the OpenTelemetry Operator, use the `tracecontext` and `baggage` propagators. The upstream OpenTelemetry SDKs don't read the Datadog headers: `tracecontext` is their only link with the Datadog SDKs.

Make every propagation setting include `tracecontext` and `baggage`: `DD_TRACE_PROPAGATION_STYLE`, `DD_TRACE_PROPAGATION_STYLE_EXTRACT`, `DD_TRACE_PROPAGATION_STYLE_INJECT`, and `OTEL_PROPAGATORS`. When some services on Datadog SDKs only propagate the `datadog` style, for example older versions, set `DD_TRACE_PROPAGATION_STYLE=datadog,tracecontext,baggage` on the services with DDOT SDKs, which read and write both.

RUM sessions and Synthetic tests also connect to the traces of OpenTelemetry-instrumented services through W3C Trace Context. See [Correlate RUM and traces][5].

## Keep a consistent service identity

The same service must have the same name, environment, and version with both kinds of instrumentation, so that it shows up as one service in Datadog:

| Datadog SDKs ([unified service tagging][6]) | OpenTelemetry SDKs (resource attributes) |
|---|---|
| `DD_SERVICE` | `service.name`, for example from `OTEL_SERVICE_NAME` |
| `DD_ENV` | `deployment.environment.name` |
| `DD_VERSION` | `service.version` |
| Kubernetes labels `tags.datadoghq.com/service`, `env`, and `version` | Kubernetes pod annotations `resource.opentelemetry.io/service.name`, and so on, following the OpenTelemetry [Kubernetes resource attributes conventions][7] |

When a service moves to an OpenTelemetry SDK, take its `service.name` from its current `DD_SERVICE`. Otherwise, it appears as a new service in Datadog.

## Query both naming conventions

The Datadog SDKs and the OpenTelemetry SDKs can name the same operation differently:

- **Datadog APM operation names and trace metrics:** for example `trace.flask.request.hits` with the Datadog SDK for Python, and `trace.http.server.request.hits` with the DDOT SDK for Python.
- **Datadog APM resource names:** OpenTelemetry SDKs follow the OpenTelemetry Semantic Conventions, for example the method only, `GET`, for HTTP client spans.
- **Span attributes:** for example `http.status_code` with Datadog SDKs, and `http.response.status_code` with OpenTelemetry SDKs.
- **Runtime metrics:** Datadog runtime metrics with Datadog SDKs, and OpenTelemetry runtime metrics, such as `jvm.memory.used`, with OpenTelemetry SDKs.

Build the monitors, SLOs, and dashboards that cover both kinds of services on both names, for example with one query per trace metric name. For metrics, see [Combining OpenTelemetry and Datadog metrics][8]. The [What changes][9] section of the migration page lists the differences.

## Collect each signal once

On the same nodes, the Datadog Agent and the OpenTelemetry Collector can run side by side: the Datadog Agent for the services with Datadog SDKs and for the Datadog-specific capabilities of DDOT SDKs, and the OpenTelemetry Collector for the OTLP telemetry. Send each service's telemetry through one of them:

- **Traces and trace metrics:** the Datadog Agent computes the trace metrics of the services with Datadog SDKs, and the OpenTelemetry Collector's Datadog connector computes those of the services with OpenTelemetry SDKs. Don't send the same spans through both, or their trace metrics are counted twice.
- **Logs:** collect each container's logs once, either with the Datadog Agent or with the OpenTelemetry Collector's `file_log` receiver, and exclude the containers that the other one collects.
- **Metrics:** collect the infrastructure metrics of each node once, with the Datadog Agent or with the OpenTelemetry Collector.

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
