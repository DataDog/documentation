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

The process differs depending on whether you're using automatic or manual instrumentation for OpenTelemetry.

<div class="alert alert-info">Based on your <a href="/getting_started/site/">Datadog site</a>, which is {{< region-param key=dd_datacenter code="true" >}}: Replace your endpoint with {{< region-param key="otlp_metrics_endpoint" code="true" >}} in the following examples.</div>

#### Ensure only delta metrics are sent

The Datadog OTLP metrics intake endpoint requires **delta** temporality for monotonic sums, histograms, and exponential histograms. These include metrics from Counter and Histogram instruments, which most SDKs export as **cumulative** by default. If you send them as cumulative, the endpoint returns a success response but drops them, so they don't appear in Datadog. The endpoint stores cumulative non-monotonic sums, such as UpDownCounter metrics, as gauges. Configure your OpenTelemetry SDK or Collector to export delta metrics.

- For [supported languages][7], set the `OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` environment variable to `delta`.
- Otherwise, set the temporality preference in your code. For more information, read [Configure delta temporality in OpenTelemetry][5].

#### Automatic instrumentation

If you are using [OpenTelemetry automatic instrumentation][3], set the following environment variables:

```shell
export OTEL_EXPORTER_OTLP_METRICS_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_METRICS_ENDPOINT="{{< region-param key="otlp_metrics_endpoint" >}}"
export OTEL_EXPORTER_OTLP_METRICS_HEADERS="dd-api-key=${DD_API_KEY}"
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE="delta"
```

#### Manual instrumentation

If you are using manual instrumentation with OpenTelemetry SDKs, configure the OTLP HTTP Protobuf exporter programmatically.

{{< tabs >}}
{{% tab "JavaScript" %}}

The JavaScript exporter is [`@opentelemetry/exporter-metrics-otlp-proto`][100]. To configure the exporter, use the following code snippet:

```javascript
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-proto');

const exporter = new OTLPMetricExporter({
  url: 'https://otlp.datadoghq.com/v1/metrics',
  temporalityPreference: AggregationTemporalityPreference.DELTA, // Ensure delta temporality
  headers: {
    'dd-api-key': process.env.DD_API_KEY,
    'dd-otel-metric-config': '{"resource_attributes_as_tags": true}',
  },
});
```

[100]: https://www.npmjs.com/package/@opentelemetry/exporter-metrics-otlp-proto

{{% /tab %}}

{{% tab "Java" %}}

The Java exporter is [`OtlpHttpMetricExporter`][200]. To configure the exporter, use the following code snippet:

```java
import io.opentelemetry.exporter.otlp.http.metrics.OtlpHttpMetricExporter;

OtlpHttpMetricExporter exporter = OtlpHttpMetricExporter.builder()
    .setEndpoint("https://otlp.datadoghq.com/v1/metrics")
    .setAggregationTemporalitySelector(
      AggregationTemporalitySelector.deltaPreferred()) // Ensure delta temporality
    .addHeader("dd-api-key", System.getenv("DD_API_KEY"))
    .addHeader("dd-otel-metric-config", "{\"resource_attributes_as_tags\": true}")
    .build();
```

[200]: https://javadoc.io/doc/io.opentelemetry/opentelemetry-exporter-otlp-http-metrics/

{{% /tab %}}

{{% tab "Go" %}}

The Go exporter is [`otlpmetrichttp`][300]. To configure the exporter, use the following code snippet:

```go
import "go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"

metricExporter, err := otlpmetrichttp.New(
  ctx,
  otlpmetrichttp.WithEndpoint("otlp.datadoghq.com"),
  otlpmetrichttp.WithURLPath("/v1/metrics"),
      otlpmetrichttp.WithTemporalitySelector(deltaSelector), // Ensure delta temporality
  otlpmetrichttp.WithHeaders(
    map[string]string{
      "dd-api-key": os.Getenv("DD_API_KEY"),
      "dd-otel-metric-config": "{\"resource_attributes_as_tags\": true}",
    }),
)
```

[300]: https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp

{{% /tab %}}

{{% tab "Python" %}}

The Python exporter is [`OTLPMetricExporter`][400]. To configure the exporter, use the following code snippet:

```python
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter

exporter = OTLPMetricExporter(
    endpoint="https://otlp.datadoghq.com/v1/metrics",
    preferred_temporality=deltaTemporality, # Ensure delta temporality
    headers={
        "dd-api-key": os.environ.get("DD_API_KEY"),
        "dd-otel-metric-config": '{"resource_attributes_as_tags": true}',
    },
)
```

[400]: https://pypi.org/project/opentelemetry-exporter-otlp-proto-http/

{{% /tab %}}
{{< /tabs >}}

#### HTTP JSON without an SDK

If you build OTLP payloads yourself instead of using an OpenTelemetry SDK, send them as JSON with the `Content-Type: application/json` header. The payload must follow the [OTLP JSON encoding][9]:

- Put each data point's timestamp in the `timeUnixNano` field, as Unix epoch time in nanoseconds. Encode the value as a decimal string, such as `"1789403520000000000"`. Don't use ISO 8601 strings or epoch seconds.
- Use the lowerCamelCase field names from the OTLP specification. OTLP receivers ignore fields with other names, such as `timestamp`.
- Encode enum fields as integers. For example, set `aggregationTemporality` to `1` for delta temporality.

The following `metrics.json` payload contains a gauge and a delta monotonic sum. Replace each `timeUnixNano` value with the time of the measurement:

```json
{
  "resourceMetrics": [
    {
      "resource": {
        "attributes": [
          { "key": "service.name", "value": { "stringValue": "my-service" } },
          { "key": "deployment.environment.name", "value": { "stringValue": "prod" } }
        ]
      },
      "scopeMetrics": [
        {
          "metrics": [
            {
              "name": "custom.worker.cpu",
              "unit": "1",
              "gauge": {
                "dataPoints": [
                  {
                    "timeUnixNano": "1789403520000000000",
                    "asDouble": 45.2,
                    "attributes": [
                      { "key": "worker_id", "value": { "stringValue": "worker-1" } }
                    ]
                  }
                ]
              }
            },
            {
              "name": "custom.worker.jobs",
              "unit": "1",
              "sum": {
                "aggregationTemporality": 1,
                "isMonotonic": true,
                "dataPoints": [
                  {
                    "startTimeUnixNano": "1789403510000000000",
                    "timeUnixNano": "1789403520000000000",
                    "asInt": "12",
                    "attributes": [
                      { "key": "worker_id", "value": { "stringValue": "worker-1" } }
                    ]
                  }
                ]
              }
            }
          ]
        }
      ]
    }
  ]
}
```

Send the payload:

```shell
curl -X POST "{{< region-param key="otlp_metrics_endpoint" >}}" \
  -H "Content-Type: application/json" \
  -H "dd-api-key: ${DD_API_KEY}" \
  --data-binary @metrics.json
```

### (Optional) Configure the metric translator

Use the `dd-otel-metric-config` header to configure how metrics are translated and sent to Datadog. The JSON header contains the following fields:

`resource_attributes_as_tags`
: **Type**: Boolean <br>
**Default**: `false` <br>
If set to `true`, transforms all resource attributes into metric labels, which are then converted into tags.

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

If your OpenTelemetry Collector distribution does not include all the components used by Datadog's recommended Collector setup, configure the OTLP HTTP exporter in your own distribution:

These examples use component identifiers from OpenTelemetry Collector Contrib v0.154.0. For other versions or distributions, use the identifiers that distribution supports.

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  cumulativetodelta: {}

exporters:
  otlp_http:
    metrics_endpoint: {{< region-param key="otlp_metrics_endpoint" >}}
    headers:
      dd-api-key: ${env:DD_API_KEY}
      dd-otel-metric-config: '{"resource_attributes_as_tags": true}'

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [cumulativetodelta]
      exporters: [otlp_http]
```

This example converts cumulative metrics to the delta temporality required by the intake endpoint. Add any receivers and processors required by your Collector distribution.

For a production deployment using OpenTelemetry Collector Contrib, use the [recommended OpenTelemetry Collector setup][1]. It also configures sending-queue batching, resource detection, metric tagging, and host metadata enrichment.

## Troubleshooting

### Error: 403 Forbidden

If you receive a `403 Forbidden` error when sending metrics to the Datadog OTLP metrics intake endpoint, it indicates one of the following issues:

- The endpoint URL is incorrect for your organization.  
   **Solution**: Use the correct endpoint URL for your organization. Your site is {{< region-param key=dd_datacenter code="true" >}}, so you need to use the {{< region-param key="otlp_metrics_endpoint" code="true" >}} endpoint.

### Error: 413 Request Entity Too Large

If you receive a `413 Request Entity Too Large` error when sending metrics to the Datadog OTLP metrics intake endpoint, it indicates that the payload size sent by the OTLP exporter exceeds the Datadog metrics intake endpoint's limit of 5.1 MiB (uncompressed).

This error usually occurs when the OpenTelemetry SDK batches too much telemetry data in a single request payload.

**Solution**: Reduce the export batch size of the SDK's batch processor. For example, in the OpenTelemetry Java SDK, you can adjust `BatchMetricExportProcessor`.

### Issue: Metrics don't appear and no error is returned

If the endpoint returns a success response but some metrics don't appear in Datadog, check their temporality. The endpoint drops monotonic sums, histograms, and exponential histograms sent with cumulative temporality, without returning an error.

**Solution**: Configure your SDK or Collector to send delta temporality. See [Ensure only delta metrics are sent](#ensure-only-delta-metrics-are-sent).

### Issue: Missing datapoints or lower than expected metric values

If you notice missing datapoints or lower than expected metric values, it may be because you are sending multiple datapoints for a metric that have the same timestamp (in seconds) and same dimensions. In such cases, Datadog only accepts the last datapoint, and previous datapoints are dropped (last-write-wins). Datadog requires the timeseries data of a metric to be unique in the context of {timestamp + dimensions}.

**Solution**: Ensure that your datapoints of a given metric at one timestamp are uniquely tagged. For example, if you send multiple datapoints for a metric simultaneously from multiple AWS Lambda invocations, make sure to include unique identifiers (such as the Lambda ARN) as resource attributes in your metrics. Use the `resource_attributes_as_tags` option to add these resource attributes as metric tags.

Datadog also doesn't ingest metric points with timestamps more than one hour older than the submission time, unless [Historical Metrics Ingestion][10] is enabled for the metric. If you build OTLP JSON payloads yourself, check that each data point's `timeUnixNano` is the measurement time in nanoseconds. For the encoding, see [HTTP JSON without an SDK](#http-json-without-an-sdk).

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /opentelemetry/collector_exporter/
[2]: /opentelemetry/otlp_ingest_in_the_agent/
[3]: https://opentelemetry.io/docs/reference/specification/glossary/#automatic-instrumentation
[5]: /opentelemetry/guide/otlp_delta_temporality/
[6]: /metrics/otlp/?tab=summary#mapping
[7]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#environment-variables
[8]: https://aws-otel.github.io/docs/getting-started/lambda
[9]: https://opentelemetry.io/docs/specs/otlp/#json-protobuf-encoding
[10]: /metrics/custom_metrics/historical_metrics/
