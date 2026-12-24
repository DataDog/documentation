---
title: Datadog OTLP Traces Intake Endpoint
aliases:
  - /opentelemetry/otlp_endpoint
  - /opentelemetry/setup/intake_endpoint/otlp_traces
  - /opentelemetry/setup/agentless/traces
further_reading:
  - link: "https://opentelemetry.io/docs/concepts/sdk-configuration/general-sdk-configuration/"
    tag: "External Site"
    text: "General OpenTelemetry SDK Configuration"
  - link: "https://opentelemetry.io/docs/reference/specification/sdk-environment-variables/"
    tag: "External Site"
    text: "OpenTelemetry Environment Variable Spec"
  - link: "https://opentelemetry.io/docs/reference/specification/protocol/exporter/ "
    tag: "External Site"
    text: "OpenTelemetry Protocol Exporter"
---

## Overview

This page covers what's specific to the Datadog OTLP traces intake endpoint, {{< region-param key="otlp_trace_endpoint" code="true" >}}: the APM RED metrics, renaming and dropping spans, and troubleshooting. To choose between an OpenTelemetry Collector and sending directly, and to configure traces, metrics, and logs at once, see [Direct OTLP Ingest][19].

## Configuration

To send traces to the Datadog OTLP traces intake endpoint:

1. [Configure the exporter](#configure-the-exporter) for the three signals at once.
1. (Optional) [Rename spans](#optional-rename-spans).

### Configure the exporter

Configure the OpenTelemetry SDK for traces, metrics, and logs at once. See [Send traces, metrics, and logs from an OpenTelemetry SDK][13]. What's specific to traces:

- **`compute_stats` HTTP header**: The traces intake computes the APM RED metrics (fka [trace metrics][7]) only when the OTLP HTTP export requests carry the `compute_stats: true` HTTP header, next to the `dd-api-key` header. In `OTEL_EXPORTER_OTLP_HEADERS`, each `key=value` pair becomes an HTTP header, so `dd-api-key=<DATADOG_API_KEY>,compute_stats=true` sends both headers. Don't set it when an OpenTelemetry Collector computes the APM RED metrics, as in the [recommended setup][10].
- **DDOT SDKs**: Set `OTEL_TRACES_SPAN_METRICS_ENABLED=false`, so that the APM RED metrics aren't computed twice. The DDOT SDK for Node.js exports traces over `http/json`: leave the protocol unset.
- **Traces only**: To send only traces to Datadog, set `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` to {{< region-param key="otlp_trace_endpoint" code="true" >}} and `OTEL_EXPORTER_OTLP_TRACES_HEADERS` to `dd-api-key=<DATADOG_API_KEY>,compute_stats=true`.

### (Optional) Rename spans

To change the Datadog APM operation name of a span, set the `operation.name` span attribute. In an OpenTelemetry Collector, set it with the `transform` processor. When an upstream OpenTelemetry SDK sends directly to this endpoint, set it in your application code before the OpenTelemetry SDK exports the span. See [Migrate to New Operation Name Mappings][17].

<!-- TODO (OTEL-3496): verify whether operation.name set in application code reaches the intake with DDOT SDKs. The Python, Node.js, .NET, and Go DDOT SDKs leave operation.name out of OTLP spans; the Java one sets it to the Datadog APM operation name. Document the DDOT SDK behavior once tested. -->

<!-- HIDDEN until OTEL-3539 is answered: the intake did not apply ignore_resources in a test on 2026-12-21 (upstream Python SDK, datadoghq.eu, percent-encoded header): GET /health spans were indexed and counted in trace.http.server.request.hits. Once confirmed, restore this content, rename the section "(Optional) Rename or drop spans" (and the step list link), and say whether dropped spans count in the APM RED metrics computed with compute_stats=true. Also see OTEL-3541: the DDOT Python SDK traces exporter does not percent-decode header values.

**Drop spans**: To drop traces based on their Datadog APM resource name, set the `dd-otlp-span-mapping` header in `OTEL_EXPORTER_OTLP_TRACES_HEADERS`, next to `dd-api-key` and `compute_stats=true`. Its value is a JSON object with an `ignore_resources` field: a list of regular expressions matched against Datadog APM resource names. For example, to drop health checks:

```json
{
  "ignore_resources": ["GET /health"]
}
```

In `OTEL_EXPORTER_OTLP_TRACES_HEADERS`, percent-encode the JSON value: `dd-otlp-span-mapping=%7B%22ignore_resources%22%3A%5B%22GET%20%2Fhealth%22%5D%7D`.

The `span_name_remappings` field of the header is deprecated. Set `operation.name` instead.

Through an OpenTelemetry Collector, drop spans with the `filter` processor instead of this header.
-->

## Troubleshooting

### Error: 403 Forbidden

If you receive a `403 Forbidden` error when sending traces to the Datadog OTLP traces intake endpoint, verify that the endpoint matches your Datadog site. Your site is {{< region-param key=dd_datacenter code="true" >}}, so use the {{< region-param key="otlp_trace_endpoint" code="true" >}} endpoint.

### Error: 413 Request Entity Too Large

If you receive a `413 Request Entity Too Large` error when sending traces to the Datadog OTLP traces intake endpoint, it indicates that the payload size sent by the OTLP exporter exceeds the Datadog traces intake endpoint's limit of 15 MiB (uncompressed).

This error usually occurs when the OpenTelemetry SDK batches too much telemetry data in a single request payload.

**Solution**: Reduce the export batch size of the batch span processor with `OTEL_BSP_MAX_EXPORT_BATCH_SIZE` (512 by default), for example:

```shell
export OTEL_BSP_MAX_EXPORT_BATCH_SIZE=128
```

A smaller value results in more frequent exports with smaller payloads, reducing the likelihood of exceeding the 15 MiB limit.

### Warning: "traces export: failed … 202 Accepted" in Go

If you are using the OpenTelemetry Go SDK and see a warning message similar to `traces export: failed … 202 Accepted`, it is due to a known issue in the OpenTelemetry Go OTLP HTTP exporter.

The OpenTelemetry Go OTLP HTTP exporter treats any HTTP status code other than 200 as an error, even if the export succeeds ([Issue 3706][5]). In contrast, other OpenTelemetry SDKs consider any status code in the range [200, 300) as a success. The Datadog OTLP traces intake endpoint returns a `202 Accepted` status code for successful exports.

The OpenTelemetry community is still discussing whether other `2xx` status codes should be treated as successes ([Issue 3203][6]).

**Solution**: If you are using the Datadog OTLP traces intake endpoint with the OpenTelemetry Go SDK, you can safely ignore this warning message. Your traces are being successfully exported despite the warning.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[5]: https://github.com/open-telemetry/opentelemetry-go/issues/3706
[6]: https://github.com/open-telemetry/opentelemetry-specification/issues/3203
[7]: /tracing/metrics/
[13]: /opentelemetry/setup/otlp_ingest/#send-traces-metrics-and-logs-from-an-opentelemetry-sdk
[17]: /opentelemetry/migrate/migrate_operation_names/
[19]: /opentelemetry/setup/otlp_ingest/
[10]: /opentelemetry/setup/collector_exporter/
