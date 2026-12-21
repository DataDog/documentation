---
title: Datadog OTLP Intake Endpoint
description: Send OpenTelemetry traces, metrics, and logs straight from your applications to the Datadog OTLP intake, with no Collector or Agent.
aliases:
- /opentelemetry/setup/intake_endpoint/
- /opentelemetry/setup/agentless/
further_reading:
- link: "/opentelemetry/setup"
  tag: "Documentation"
  text: "Send Data to Datadog"
- link: "https://www.datadoghq.com/blog/native-otel-with-datadog/"
  tag: "Blog"
  text: "Use OpenTelemetry-native observability with Datadog from ingestion to investigation"
---

## Overview

For production workloads, Datadog recommends sending OpenTelemetry data through a [Datadog Agent][1] or [OpenTelemetry Collector][2]. These components provide metadata enrichment, signal processing, and centralized sampling. The recommended Collector setup exports telemetry to Datadog over OTLP.

Use the direct OTLP intake endpoints on this page when deploying a Collector or Agent is not feasible. Examples include serverless functions, managed platforms that export telemetry on your behalf, and environments with strict resource constraints.

{{< img src="/opentelemetry/setup/direct-ingest.png" alt="Diagram: OpenTelemetry SDK sends data directly to Datadog through the intake endpoint." style="width:100%;" >}}

Your setup depends on where your telemetry is coming from. Check the [Managed platforms][6] list first; if your platform has a dedicated endpoint, use it. Otherwise, use the serverless or signal-specific pages.

| If your telemetry comes from... | Start here |
|---|---|
| A managed platform (Cloudflare, Vercel, Heroku, Netlify, Modal, and [others][6]) | [Managed platforms][6] |
| A serverless environment sending traces (Lambda, ECS Fargate, Azure Functions, Cloud Run, GKE Autopilot) | [Serverless][7] |
| Your own app, host, or container | [Send traces, metrics, and logs from an OpenTelemetry SDK](#send-traces-metrics-and-logs-from-an-opentelemetry-sdk), then [Logs][3], [Metrics][4], or [Traces][8] for the options of each signal |

See also: [Instrumenting for Agent Observability][5].

## Send traces, metrics, and logs from an OpenTelemetry SDK

To send the three signals from an application straight to Datadog, set one OTLP endpoint and one header value for all of them. These standard OpenTelemetry environment variables work with DDOT SDKs and upstream OpenTelemetry SDKs, whether the [OpenTelemetry Operator injects the SDK][9] or you [add the SDK to the application yourself][10]. Replace `my-service`, the resource attributes, and `<DATADOG_API_KEY>` with your values.

{{< tabs >}}
{{% tab "DDOT SDK" %}}

```shell
# Core configuration: service identity
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# OTLP export to the Datadog OTLP intake
export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true

# Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
export OTEL_TRACES_EXPORTER=otlp
export DD_TRACE_OTEL_ENABLED=true
export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
export DD_METRICS_OTEL_ENABLED=true
export DD_LOGS_OTEL_ENABLED=true

# Let the Datadog OTLP intake compute the RED metrics (compute_stats=true)
export OTEL_TRACES_SPAN_METRICS_ENABLED=false
```

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

```shell
# Core configuration: service identity
export OTEL_SERVICE_NAME=my-service
export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

# OTLP export to the Datadog OTLP intake
export OTEL_EXPORTER_OTLP_ENDPOINT=https://otlp.{{< region-param key="dd_site" >}}
export OTEL_EXPORTER_OTLP_HEADERS=dd-api-key=<DATADOG_API_KEY>,compute_stats=true
```

{{% /tab %}}
{{< /tabs >}}

- **One endpoint for the three signals**: The OpenTelemetry SDK appends `/v1/traces`, `/v1/metrics`, and `/v1/logs` to `OTEL_EXPORTER_OTLP_ENDPOINT`.
- **`compute_stats=true`**: The traces intake computes the APM RED metrics (requests, errors, and duration), which the Datadog documentation calls [trace metrics][11]. The metrics and logs intakes ignore it, so one header value serves the three signals.
- **Delta temporality**: The metrics intake drops cumulative monotonic sums and histograms. See [Ensure only delta metrics are sent][12].
- **Protocol**: The intake accepts `http/protobuf` and `http/json`, not `grpc`. Some OpenTelemetry SDKs, such as the upstream OpenTelemetry SDK for Python, default to `grpc`: set `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` for them.
- **The API key**: Treat the whole `OTEL_EXPORTER_OTLP_HEADERS` value as a secret. Read it from your platform's secret store.

For when to send directly instead of through an OpenTelemetry Collector, the host attributes to add, and the protocol and logs settings of each language, see [Send OpenTelemetry Data Directly to Datadog][13].

## Intake limits

Datadog enforces a maximum payload size per request on each OTLP intake endpoint. Requests that exceed the limit are rejected with an `HTTP 413 Request Entity Too Large` response. If you receive a 413, reduce the export batch size or flush more frequently so each request stays under the limit.

| Signal  | Endpoint path   | Maximum payload size    |
|---------|-----------------|-------------------------|
| Metrics | `/v1/metrics`   | 5.1 MiB (uncompressed)  |
| Logs    | `/v1/logs`      | 5.1 MiB (uncompressed)  |
| Traces  | `/v1/traces`    | 15 MiB (uncompressed)   |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/otlp_ingest_in_the_agent/
[2]: /opentelemetry/setup/collector_exporter/
[3]: /opentelemetry/setup/otlp_ingest/logs/
[4]: /opentelemetry/setup/otlp_ingest/metrics/
[5]: /llm_observability/instrument/otel_instrumentation/?tab=python#setup
[6]: /opentelemetry/setup/otlp_ingest/managed_platforms/
[7]: /opentelemetry/setup/otlp_ingest/serverless/
[8]: /opentelemetry/setup/otlp_ingest/traces/
[9]: /opentelemetry/instrument/automatic_injection/?tab=ddot
[10]: /opentelemetry/instrument/manually_managed_sdks/?tab=ddotrecommended
[11]: /tracing/metrics/metrics_namespace/
[12]: /opentelemetry/setup/otlp_ingest/metrics/#ensure-only-delta-metrics-are-sent
[13]: /opentelemetry/instrument/manually_managed_sdks/send_directly/
