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

Datadog's OpenTelemetry Protocol (OTLP) traces intake API endpoint allows applications, managed platforms, and OpenTelemetry Collectors to send traces to Datadog over OTLP HTTP.

Use the direct configuration on this page when you need to send traces without the [Datadog Agent][2] or an OpenTelemetry Collector. For production Collector deployments, use [Set Up the OpenTelemetry Collector][1].

For serverless workloads, see [OTLP Intake for Serverless][8]. For managed platforms such as Cloudflare, Vercel, and Heroku, see [OTLP Intake for Managed Platforms][9].

<div class="alert alert-info">The OTLP trace intake endpoint supports <code>http/protobuf</code> and <code>http/json</code> encoding. <code>grpc</code> is not supported.</div>

## Configuration

To export OTLP data to the Datadog OTLP traces intake endpoint:

1. [Configure the OTLP HTTP Protobuf exporter](#configure-the-exporter).
   - Set the Datadog OTLP traces intake endpoint.
   - Configure the required HTTP headers.
1. (Optional) [Set the `dd-otlp-span-mapping` HTTP header](#optional-map-or-filter-span-names) to map or filter spans.

### Configure the exporter

To send OTLP data to the Datadog OTLP traces intake endpoint, use the OTLP HTTP Protobuf exporter.

[Trace metrics][7] are not computed by default for traces sent directly to the Datadog OTLP traces intake endpoint. The following examples include `compute_stats=true` to enable trace metrics.

#### Configure the OpenTelemetry SDK with environment variables

Configure the OpenTelemetry SDK with the standard OpenTelemetry environment variables. They work with DDOT SDKs and upstream OpenTelemetry SDKs, whether the [OpenTelemetry Operator injects the SDK][11] or you [add the SDK to the application yourself][12]. To send traces, metrics, and logs together with one endpoint and one header value, see [Send traces, metrics, and logs from an OpenTelemetry SDK][13].

To send traces to the Datadog OTLP traces intake endpoint, set:

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="{{< region-param key="otlp_trace_endpoint" >}}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},compute_stats=true"
```

With a DDOT SDK, also set `OTEL_TRACES_SPAN_METRICS_ENABLED=false`, so that the trace metrics aren't computed twice. With the DDOT SDK for Node.js, leave `OTEL_EXPORTER_OTLP_TRACES_PROTOCOL` unset: it exports traces over `http/json`.

#### SDKs set up in code

If your application sets up the OpenTelemetry SDK in code, leave the endpoint and headers out of the code, so that the OpenTelemetry SDK reads the environment variables above. For the setup of each language, including the upstream OpenTelemetry SDK for Go set up in code, see [Manually managed SDKs][14].

### (Optional) Map or filter span names

Use the `dd-otlp-span-mapping` header to configure span mapping and filtering. The JSON header contains the following fields:

- `ignore_resources`: A list of regular expressions to disable traces based on their resource name.
- `span_name_remappings`: A map of Datadog span names to preferred names.

For example:

```json
{
  "span_name_remappings":{
    "io.opentelemetry.javaagent.spring.client":"spring.client"
  },
  "ignore_resources":[
    "io.opentelemetry.javaagent.spring.internal"
  ]
}
```
## OpenTelemetry Collector

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">Sending traces from a self-managed OpenTelemetry Collector with the OTLP HTTP exporter is not available for {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

To send traces through an OpenTelemetry Collector, use the [DDOT Collector][15] or the [recommended upstream OpenTelemetry Collector setup][10]. It exports traces to this endpoint and generates the APM trace metrics before sampling. For a Collector distribution that doesn't include all the components of the recommended setup, see the [OTLP HTTP exporter][16] configuration.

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

[1]: /opentelemetry/setup/collector_exporter/
[2]: /opentelemetry/otlp_ingest_in_the_agent/
[5]: https://github.com/open-telemetry/opentelemetry-go/issues/3706
[6]: https://github.com/open-telemetry/opentelemetry-specification/issues/3203
[7]: /tracing/metrics/
[8]: /opentelemetry/setup/otlp_ingest/serverless/
[9]: /opentelemetry/setup/otlp_ingest/managed_platforms/
[10]: /opentelemetry/setup/collector_exporter/
[11]: /opentelemetry/instrument/automatic_injection/?tab=ddot
[12]: /opentelemetry/instrument/manually_managed_sdks/?tab=ddotrecommended
[13]: /opentelemetry/setup/otlp_ingest/#send-traces-metrics-and-logs-from-an-opentelemetry-sdk
[14]: /opentelemetry/instrument/manually_managed_sdks/?tab=ddotrecommended#choose-your-language
[15]: /opentelemetry/setup/ddot_collector/
[16]: /opentelemetry/setup/collector_exporter/#otlp-http-exporter
