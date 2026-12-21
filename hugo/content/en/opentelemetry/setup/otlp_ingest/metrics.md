---
title: Datadog OTLP Metrics Intake Endpoint
aliases:
  - "/opentelemetry/otlp_metrics"
  - "/opentelemetry/setup/intake_endpoint/otlp_metrics"
  - /opentelemetry/setup/agentless/metrics
further_reading:
  - link: "https://opentelemetry.io/docs/concepts/sdk-configuration/general-sdk-configuration/"
    tag: "External Site"
    text: "General OpenTelemetry SDK Configuration"
  - link: "https://opentelemetry.io/docs/reference/specification/sdk-environment-variables/"
    tag: "External Site"
    text: "OpenTelemetry Environment Variable Spec"
  - link: "https://opentelemetry.io/docs/specs/otel/protocol/exporter/"
    tag: "External Site"
    text: "OpenTelemetry Protocol Exporter"
  - link: "https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/otlp/ "
    tag: "External Site"
    text: "OTLP Metrics Exporter"
  - link: "/opentelemetry/guide/otlp_delta_temporality/"
    tag: "Documentation"
    text: "Configure delta temporality in OpenTelemetry"
  - link: "/metrics/otlp/?tab=summary#mapping"
    tag: "Documentation"
    text: "OTLP Metrics Mapping in Datadog"
  - link: "https://www.datadoghq.com/blog/otlp-metrics-api/"
    tag: "Blog"
    text: "Ingest OTLP metrics directly into Datadog with the new OTLP Metrics API"
---

## Overview

Datadog's OpenTelemetry Protocol (OTLP) metrics intake API endpoint allows applications, managed platforms, and OpenTelemetry Collectors to send metrics to Datadog over OTLP HTTP.

Use the direct configuration on this page when you need to send metrics without the [Datadog Agent][2] or an OpenTelemetry Collector. For production Collector deployments, use [Set Up the OpenTelemetry Collector][1].

This endpoint is particularly useful in the following scenarios:

- **OpenTelemetry distributions that use OTLP exporters**: Some OpenTelemetry distributions, such as the [AWS Distro for OpenTelemetry (ADOT)][8], use a unified OTLP exporter. The OTLP metrics endpoint enables these distributions to send metrics to Datadog.

- **Technical constraints using an Agent or Collector**: Direct ingestion supports third-party managed services, applications on customer devices, and other environments where running additional software is impractical.

<div class="alert alert-info">If you are sending metrics from a managed platform (Cloudflare, Vercel, Heroku, and others), see <a href="/opentelemetry/setup/otlp_ingest/managed_platforms/">Managed platforms</a> for the correct endpoint configuration.</div>

## Configuration

To export OTLP metrics data to the Datadog OTLP metrics intake endpoint:

1. [Ensure only delta metrics are sent](#ensure-only-delta-metrics-are-sent).
1. [Configure the OTLP HTTP exporter](#configure-the-exporter).
   - Set the Datadog OTLP metrics intake endpoint.
   - Configure the required HTTP headers.
1. (Optional) [Set the `dd-otel-metric-config` HTTP header](#optional-configure-the-metric-translator) to configure the metric translator behavior.

<div class="alert alert-info">As of September 1, 2026, the OTLP metrics intake endpoint stores explicit bucket and exponential histograms natively, keeping their original buckets. Datadog computes percentiles from those buckets. The Metrics Catalog and Metrics Explorer show each histogram's type: Explicit Histogram or Exponential Histogram. Distribution queries on your histogram metrics work without changes. The endpoint ignores the <code>histograms</code> and <code>summaries</code> fields in the <a href="#optional-configure-the-metric-translator"><code>dd-otel-metric-config</code> header</a>.</div>

### Configure the exporter

To send OTLP data to the Datadog OTLP metrics intake endpoint, use the OTLP HTTP exporter. For metrics, the exporter supports both HTTP Protobuf and HTTP JSON. HTTP Protobuf is recommended for better performance.

#### Ensure only delta metrics are sent

The Datadog OTLP metrics intake endpoint requires **delta** temporality for monotonic sums, histograms, and exponential histograms. These include metrics from Counter and Histogram instruments, which most SDKs export as **cumulative** by default. If you send them as cumulative, the endpoint returns a success response but drops them, so they don't appear in Datadog. The endpoint stores cumulative non-monotonic sums, such as UpDownCounter metrics, as gauges. Configure your OpenTelemetry SDK or Collector to export delta metrics.

- For [supported languages][7], set the `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` environment variable to `delta`.
- Otherwise, set the temporality preference in your code. For more information, read [Configure delta temporality in OpenTelemetry][5].

#### Configure the OpenTelemetry SDK with environment variables

Configure the OpenTelemetry SDK with the standard OpenTelemetry environment variables. They work with DDOT SDKs and upstream OpenTelemetry SDKs, whether the [OpenTelemetry Operator injects the SDK][9] or you [add the SDK to the application yourself][10]. To send traces, metrics, and logs together with one endpoint and one header value, see [Send traces, metrics, and logs from an OpenTelemetry SDK][11].

To send metrics to the Datadog OTLP metrics intake endpoint, set:

```shell
export OTEL_EXPORTER_OTLP_METRICS_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_METRICS_ENDPOINT="{{< region-param key="otlp_metrics_endpoint" >}}"
export OTEL_EXPORTER_OTLP_METRICS_HEADERS="dd-api-key=${DD_API_KEY}"
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE="delta"
```

#### SDKs set up in code

If your application sets up the OpenTelemetry SDK in code, leave the endpoint and headers out of the code, so that the OpenTelemetry SDK reads the environment variables above. For the setup of each language, including the upstream OpenTelemetry SDK for Go set up in code, see [Manually managed SDKs][12].

### (Optional) Configure the metric translator

Use the `dd-otel-metric-config` header to configure how metrics are translated and sent to Datadog. Set it with `OTEL_EXPORTER_OTLP_METRICS_HEADERS`, next to `dd-api-key`, or in an OpenTelemetry Collector with the [`dd-otel-metric-config` header][15] of the `otlp_http` exporter. The JSON header contains the following fields:

`resource_attributes_as_tags`
: **Type**: Boolean <br>
**Default**: `false` <br>
If set to `true`, adds all resource attributes as metric tags, with their OpenTelemetry names, in addition to the resource attributes that Datadog always maps to Datadog tags. Recommended: `true`. For which attributes become tags and how to limit cardinality, see [Resource attributes as metric tags][16].

`instrumentation_scope_metadata_as_tags`
: **Type**: Boolean <br>
**Default**: `false` <br>
If set to `true`, adds the name and version of the instrumentation scope that created a metric to the metric tags.

`histograms.mode`
: **Type**: String <br>
**Deprecated**: Ignored as of September 1, 2026. Datadog stores histograms natively regardless of this setting. <br>
Mode for exporting histograms. Valid values are:
  - `distributions`: sends histograms as Datadog distributions.
  - `counters`: sends histograms as Datadog counts, one metric per bucket.
  - `nobuckets`: sends no bucket histogram metrics.

`histograms.send_aggregation_metrics`
: **Type**: Boolean <br>
**Deprecated**: Ignored as of September 1, 2026. Datadog doesn't write separate `.sum`, `.count`, `.min`, and `.max` metrics. Query the histogram metric with the matching aggregation instead, such as `count:<METRIC_NAME>{*}.as_count()`. <br>
If set to `true`, writes additional `.sum`, `.count`, `.min`, and `.max` metrics for histograms.

`summaries.mode`
: **Type**: String <br>
**Deprecated**: Ignored as of September 1, 2026. <br>
Mode for exporting OTLP summaries. Valid values are:
  - `noquantiles`: sends no `.quantile` metrics. `.sum` and `.count` metrics are still sent.
  - `gauges`: sends `.quantile` metrics as gauges tagged by the quantile.

For example:

```json
{
  "resource_attributes_as_tags": true,
  "instrumentation_scope_metadata_as_tags": true
}
```

## OpenTelemetry Collector

To send metrics through an OpenTelemetry Collector, use the [DDOT Collector][13] or the [recommended upstream OpenTelemetry Collector setup][1]. For a Collector distribution that doesn't include all the components of the recommended setup, see the [OTLP HTTP exporter][14] configuration.

## Troubleshooting

### Error: 403 Forbidden

If you receive a `403 Forbidden` error when sending metrics to the Datadog OTLP metrics intake endpoint, it indicates one of the following issues:

- The endpoint URL is incorrect for your organization.  
   **Solution**: Use the correct endpoint URL for your organization. Your site is {{< region-param key=dd_datacenter code="true" >}}, so you need to use the {{< region-param key="otlp_metrics_endpoint" code="true" >}} endpoint.

### Error: 413 Request Entity Too Large

If you receive a `413 Request Entity Too Large` error when sending metrics to the Datadog OTLP metrics intake endpoint, it indicates that the payload size sent by the OTLP exporter exceeds the Datadog metrics intake endpoint's limit of 5.1 MiB (uncompressed).

This error usually occurs when the OpenTelemetry SDK batches too much telemetry data in a single request payload.

**Solution**: Export more often, so that each request carries fewer datapoints, with `OTEL_METRIC_EXPORT_INTERVAL` (in milliseconds, 60000 by default).

### Issue: Metrics don't appear and no error is returned

If the endpoint returns a success response but some metrics don't appear in Datadog, check their temporality. The endpoint drops monotonic sums, histograms, and exponential histograms sent with cumulative temporality, without returning an error.

**Solution**: Configure your SDK or Collector to send delta temporality. See [Ensure only delta metrics are sent](#ensure-only-delta-metrics-are-sent).

### Issue: Missing datapoints or lower than expected metric values

If you notice missing datapoints or lower than expected metric values, it may be because you are sending multiple datapoints for a metric that have the same timestamp (in seconds) and same dimensions. In such cases, Datadog only accepts the last datapoint, and previous datapoints are dropped (last-write-wins). Datadog requires the timeseries data of a metric to be unique in the context of {timestamp + dimensions}.

**Solution**: Ensure that your datapoints of a given metric at one timestamp are uniquely tagged. For example, if you send multiple datapoints for a metric simultaneously from multiple AWS Lambda invocations, make sure to include unique identifiers (such as the Lambda ARN) as resource attributes in your metrics. Use the `resource_attributes_as_tags` option to add these resource attributes as metric tags.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/setup/collector_exporter/
[2]: /opentelemetry/otlp_ingest_in_the_agent/
[5]: /opentelemetry/guide/otlp_delta_temporality/
[6]: /metrics/otlp/?tab=summary#mapping
[7]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#environment-variables
[8]: https://aws-otel.github.io/docs/getting-started/lambda
[9]: /opentelemetry/instrument/automatic_injection/?tab=ddot
[10]: /opentelemetry/instrument/manually_managed_sdks/?tab=ddotrecommended
[11]: /opentelemetry/setup/otlp_ingest/#send-traces-metrics-and-logs-from-an-opentelemetry-sdk
[12]: /opentelemetry/instrument/manually_managed_sdks/?tab=ddotrecommended#choose-your-language
[13]: /opentelemetry/setup/ddot_collector/
[14]: /opentelemetry/setup/collector_exporter/#otlp-http-exporter
[15]: /opentelemetry/setup/collector_exporter/#dd-otel-metric-config-header
[16]: /opentelemetry/setup/collector_exporter/#resource-attributes-as-metric-tags
