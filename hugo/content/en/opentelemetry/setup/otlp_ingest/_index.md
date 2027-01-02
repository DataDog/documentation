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

Use the direct OTLP intake endpoints on this page when deploying an OpenTelemetry Collector or the Datadog Agent is not feasible. Examples include serverless functions, managed platforms that export telemetry on your behalf, and environments with strict resource constraints. Some OpenTelemetry distributions, such as the [AWS Distro for OpenTelemetry (ADOT)][14], export only over OTLP and can send to these endpoints.

{{< img src="/opentelemetry/setup/direct-ingest.png" alt="Diagram: OpenTelemetry SDK sends data directly to Datadog through the intake endpoint." style="width:100%;" >}}

Your setup depends on where your telemetry is coming from. Check the [Managed platforms][6] list first; if your platform has a dedicated endpoint, use it. Otherwise, use the serverless or signal-specific pages.

| If your telemetry comes from... | Start here |
|---|---|
| A managed platform (Cloudflare, Vercel, Heroku, Netlify, Modal, and [others][6]) | [Managed platforms][6] |
| A serverless environment sending traces (Lambda, ECS Fargate, Azure Functions, Cloud Run, GKE Autopilot) | [Serverless][7] |
| Your own app, host, or container | [Send traces, metrics, and logs from an OpenTelemetry SDK](#send-traces-metrics-and-logs-from-an-opentelemetry-sdk), then [Logs][3], [Metrics][4], or [Traces][8] for the options of each signal |

See also: [Instrumenting for Agent Observability][5].

## Send traces, metrics, and logs from an OpenTelemetry SDK

DDOT SDKs and upstream OpenTelemetry SDKs send the three signals to the Datadog OTLP intake with these standard OpenTelemetry environment variables. For the full setup of each language, see [Manually Managed OpenTelemetry SDKs][10]. For when to send directly instead of through an OpenTelemetry Collector, and the host attributes to add, see [Send OpenTelemetry Data Directly to Datadog][13].

| Environment variable | Value |
|---|---|
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `https://otlp.<DD_SITE>`, where `<DD_SITE>` is your Datadog site: {{< region-param key="dd_site" code="true" >}}. The OpenTelemetry SDK appends `/v1/traces`, `/v1/metrics`, and `/v1/logs`. |
| `OTEL_EXPORTER_OTLP_HEADERS` | `dd-api-key=<DATADOG_API_KEY>,compute_stats=true`. Treat the whole value as a secret: read it from your platform's secret store. |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `http/protobuf` or `http/json`. The intake doesn't accept `grpc`, which some OpenTelemetry SDKs use by default, such as the upstream OpenTelemetry SDK for Python. |
| `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` | `delta`. The metrics intake drops cumulative monotonic sums and histograms. See [Ensure only delta metrics are sent][12]. |

With `compute_stats=true`, the traces intake computes the APM RED metrics (fka [trace metrics][11]). The metrics and logs intakes ignore it, so one header value serves the three signals. With DDOT SDKs, also set `OTEL_TRACES_SPAN_METRICS_ENABLED=false`, so the RED metrics aren't computed twice.

Datadog recommends also appending `dd-otel-metric-config=%7B%22resource_attributes_as_tags%22%3Atrue%2C%22instrumentation_scope_metadata_as_tags%22%3Atrue%7D` to `OTEL_EXPORTER_OTLP_HEADERS`, so resource attributes and instrumentation scope metadata become metric tags. See [Configure the metric translator](/opentelemetry/setup/otlp_ingest/metrics/#optional-configure-the-metric-translator).

Datadog recommends configuring the three signals at once, as above. For advanced use cases, such as sending only one signal to Datadog, use the per-signal variables, such as `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT`, with the full URL of the signal's intake. See [Traces][8], [Metrics][4], and [Logs][3].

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
[10]: /opentelemetry/instrument/manually_managed_sdks/?tab=ddotrecommended
[11]: /tracing/metrics/metrics_namespace/
[12]: /opentelemetry/setup/otlp_ingest/metrics/#ensure-only-delta-metrics-are-sent
[13]: /opentelemetry/instrument/manually_managed_sdks/send_directly/
[14]: https://aws-otel.github.io/docs/getting-started/lambda
