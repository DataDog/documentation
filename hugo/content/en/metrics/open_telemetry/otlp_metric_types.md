---
title: OTLP Metrics Types
description: "Understand how OTLP metric types (sums, gauges, histograms, summaries) map to Datadog metric types."
further_reading:
    - link: 'metrics/distributions'
      tag: 'Documentation'
      text: 'Learn more about distributions'
    - link: 'opentelemetry/'
      tag: 'Documentation'
      text: 'Learn more about OpenTelemetry'
    - link: '/opentelemetry/guide/otlp_delta_temporality/'
      tag: 'Guide'
      text: 'Producing delta temporality metrics with OpenTelemetry'
aliases:
  - /metrics/otlp
---

## Overview

The Datadog Agent and OpenTelemetry Collector can ingest metrics in the OpenTelemetry format (OTLP), which can be produced by OpenTelemetry-instrumented applications.

The Datadog Agent and OpenTelemetry Collector support the following OTLP metric types:
- Sums
- Gauges
- Histograms
- Summaries

These OTLP metric types are mapped to Datadog metric types:

- COUNT
- GAUGE
- DISTRIBUTION
- HISTOGRAM (Explicit, Exponential), for histograms that Datadog stores natively. See the Histogram tab in [Mapping](#mapping).

A single OTLP metric may be mapped to several Datadog metrics with a suffix indicating their meaning.

**Note**: OpenTelemetry provides metric API instruments (`Gauge`, `Counter`, `UpDownCounter`, `Histogram`, and so on), whose measurements can be exported as OTLP metrics (Sum, Gauge, Histogram). Other sources for OTLP metrics are possible. Applications and libraries may provide customization into the OTLP metrics they produce. Read the documentation of your OpenTelemetry SDK or OTLP-producing application to understand the OTLP metrics produced and how to customize them.

**Note**: OpenTelemetry protocol supports two ways of representing metrics in time: [Cumulative and Delta temporality][2], affecting the metrics described below. Set the temporality preference of the OpenTelemetry implementation to **DELTA**, because setting it to CUMULATIVE may discard some data points during application (or collector) startup. For more information, read [Producing Delta Temporality Metrics with OpenTelemetry][3].

## Metric types

### Mapping


{{< tabs >}}
{{% tab "Sum" %}}

An OTLP Sum represents a sum of reported measurements over a time window. For example, a Sum can be used to track the total number of connections made to a database or the total number of requests to an endpoint. Sums have two features that influence the mapping:

- *Aggregation temporality*, which can be cumulative or delta. Delta metrics have no overlap in their time windows, while cumulative metrics represent a time window from a fixed start point in time.
- *Monotonicity*. Monotonic sums never decrease and only support adding to the underlying count.

The default mapping is as follows:
1. For cumulative monotonic sums, the delta between consecutive points is calculated and reported to Datadog as a count. The first point is stored but omitted. To recover the value in the OTLP payload, use the [`cumsum` arithmetic function][1].
2. Cumulative non-monotonic sums are exported as Datadog gauges.
3. Delta sums are exported as Datadog counts.

   If you combine these counts with equivalent Datadog rate metrics, see [Get accurate per-second views of OpenTelemetry counts][2].

[1]: /dashboards/functions/arithmetic/#cumulative-sum
[2]: /metrics/open_telemetry/query_metrics/#get-accurate-per-second-views-of-opentelemetry-counts
{{% /tab %}}
{{% tab "Gauge" %}}

An OTLP Gauge represents a sampled value at a given time. Only the last value on a given time window is included in the OTLP metrics.

OTLP Gauges are mapped to Datadog Gauges, since they do not provide an aggregation semantic. Both integer and floating-point Gauge data points are mapped to floating point numbers in the Datadog format. 

{{% /tab %}}
{{% tab "Histogram" %}}

OTLP defines two histogram types for representing value distributions:

- **Explicit Bucket Histogram**: Uses fixed, user-defined or SDK-default bucket boundaries. Each bucket counts how many measured values fall within its bounds. Also stores sum, count, and optional min/max.
- **Exponential Histogram**: Uses dynamically computed bucket boundaries based on a scale parameter (`base = 2^(2^(-scale))`), which allows high dynamic range with small relative error. Datadog supports scales in the range `[-4, 8]`.

Both types have one feature that influences the mapping:

- *Aggregation temporality*, which can be cumulative or delta. Delta metrics have no overlap in their time windows, while cumulative metrics represent a time window from a fixed start point in time.

The default mapping for both histogram temporality types is as follows:

- **Delta (Default and Recommended)**: The [OTLP metrics intake endpoint][4] ingests Explicit Bucket and Exponential Histograms natively and stores them with their original bucket structure preserved. Histograms with a count of 0 are dropped.
- **Cumulative**: The delta between consecutive points is calculated and reported to Datadog as a distribution. Deltas with a count of 0 are not reported.

**Note**: See [Producing Delta Temporality Metrics with OpenTelemetry][3] for configuration instructions.

For native histograms, Datadog computes percentile aggregations directly from the bucket structure. Min and max are stored when provided; if not present in the original data, they are derived from the bucket boundaries.

**Note**: By default, DDOT converts histograms to Datadog [distributions][5], which use the DDSketch format. Native histograms in DDOT are in Preview. To turn them on, see [Send Native OpenTelemetry Histograms][6].

[3]: /opentelemetry/guide/otlp_delta_temporality/
[4]: /opentelemetry/setup/otlp_ingest/metrics/
[5]: /metrics/distributions/
[6]: /opentelemetry/guide/native_otel_histograms/

{{% /tab %}}
{{% tab "Summary" %}}

An OTLP Summary is a legacy type that conveys quantile information about a population over a time window. OTLP Summary types are not produced by OpenTelemetry SDKs but may be produced by other components for backwards compatibility.

`<METRIC_NAME>.sum`
: Sum of the values since the application started producing the metric.<br>
**Datadog In-App Type**: COUNT

`<METRIC_NAME>.count`
: Number of values in the population . <br>
**Datadog In-App Type**: COUNT

`<METRIC_NAME>.quantile`, tagged by `quantile`
: Value of a given quantile.<br>
**Datadog In-App Type**: GAUGE

{{% /tab %}}
{{< /tabs >}}

### Attribute mapping

OTLP supports two kinds of attributes: datapoint-level attributes and resource attributes. These attributes may follow OpenTelemetry semantic conventions and have well-known semantics.

The Datadog Agent and Datadog OTLP intake map datapoint-level attributes as tags. Resource attributes that follow OpenTelemetry semantic conventions are mapped to the equivalent Datadog conventions if they exist.

To add all resource attributes as tags when using the Collector's OTLP HTTP exporter, configure `resource_attributes_as_tags` in the [`dd-otel-metric-config` header][6].

### Example

{{< tabs >}}
{{% tab "Sum" %}}

Suppose you are using an OpenTelemetry Counter instrument from a single application, which, by default, exports metrics of a cumulative **monotonic** Sum type. The following table summarizes Datadog behavior:

| Collection period | Counter values    | OTLP Sum value | Value reported to Datadog | Datadog In-App Type | Notes                                          |
|-------------------|-------------------|----------------|---------------------------| ------------------- |------------------------------------------------|
| #1                | [1,1,1,2,2,2,3,3] | 15             | None                      |  COUNT              | First collection period value is not reported. |
| #2                | [3,4,1,2]         | 25             | 10                        |  COUNT              | The difference between values is reported.     |
| #3                | []                | 25             | 0                         |  COUNT              | No new values were reported in this period.    |

Suppose you are using an OpenTelemetry UpDownCounter instrument from a single application, which, by default, exports metrics of a cumulative Sum type. The following table summarizes Datadog behavior:

| Collection period | UpDownCounter values | OTLP Sum value | Value reported to Datadog | Datadog In-App Type |
|-------------------|----------------------|----------------|---------------------------| ------------------- |
| #1                | [1,1,1,2,2,2,3,3]    | 15             | 15                        | GAUGE               |
| #2                | [3,-4,1,2]           | 17             | 17                        | GAUGE               |
| #3                | [-1]                 | 16             | 16                        | GAUGE               |

{{% /tab %}}
{{% tab "Gauge" %}}

Suppose you are using an OpenTelemetry Gauge instrument, `temperature`, from a single application.
The following table summarizes Datadog behavior:

| Collection period | Gauge instrument | OTLP Gauge value | Value reported to Datadog | Datadog In-App Type |
|-------------------|------------------|------------------|---------------------------| ------------------- |
| #1                | 71.5             | 71.5             | 71.5                      | GAUGE               |
| #2                | 72               | 72               | 72                        | GAUGE               |
| #3                | 70               | 70               | 70                        | GAUGE               |

{{% /tab %}}
{{% tab "Histogram" %}}

Suppose you are using an OpenTelemetry Histogram instrument, `request.response_time.histogram`, from two web servers: `webserver:web_1` and `webserver:web_2`. Suppose in a given collection period, `webserver:web_1` reports the metric with the values `[1,1,1,2,2,2,3,3]`, and `webserver:web_2` reports the same metric with the values `[1,1,2]`. Over this collection period, the following five aggregations represent the global statistical distribution of all values collected from both web servers:

| Metric Name                                | Value  | Datadog In-App Type |
| ------------------------------------------ | ------ | ------------------- |
| `avg:request.response_time.distribution`   | `1.73` | GAUGE               |
| `count:request.response_time.distribution` | `11`   | COUNT               |
| `max:request.response_time.distribution`   | `3`    | GAUGE               |
| `min:request.response_time.distribution`   | `1`    | GAUGE               |
| `sum:request.response_time.distribution`   | `19`   | COUNT               |

[Read more about distributions][1] to understand how to configure further aggregations.

Alternatively, if you are using the `counters` mode, the `send_aggregation_metrics` flag is enabled, and the histogram bucket boundaries are set to `[-inf, 2, inf]`, the following metrics are reported:

| Metric Name                                 | Value  | Tags                                | Datadog In-App Type |
| ------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`  | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`    | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.max`    | `3`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.min `   | `1`    | n/a                                 | GAUGE               |
| `request.response_time.distribution.bucket` | `6`    | `lower_bound:-inf`, `upper_bound:2` | GAUGE               |
| `request.response_time.distribution.bucket` | `2`    | `lower_bound:2`, `upper_bound:inf`  | GAUGE               |

[1]: /metrics/distributions
{{% /tab %}}
{{% tab "Summary" %}}

Suppose you are submitting a legacy OTLP Summary metric, `request.response_time.summary`, from one web server. Suppose in a given collection period, the web server reports the metric with the values `[1,1,1,2,2,2,3,3]`. The following metrics would be reported, if min, max, and median quantiles are enabled:

| Metric Name                                   | Value  | Tags                                | Datadog In-App Type |
| --------------------------------------------- | ------ | ------------------------------------| ------------------- |
| `request.response_time.distribution.count`    | `8`    | n/a                                 | COUNT               |
| `request.response_time.distribution.sum`      | `15`   | n/a                                 | COUNT               |
| `request.response_time.distribution.quantile` | `1`    | `quantile:0`                        | GAUGE               |
| `request.response_time.distribution.quantile` | `2`    | `quantile:0.5`                      | GAUGE               |
| `request.response_time.distribution.quantile` | `3`    | `quantile:1.0`                      | GAUGE               |


{{% /tab %}}
{{< /tabs >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}


[1]: /opentelemetry/schema_semantics/hostname/
[2]: https://opentelemetry.io/docs/reference/specification/metrics/data-model/#temporality
[3]: /opentelemetry/guide/otlp_delta_temporality/
[4]: https://www.datadoghq.com/blog/engineering/computing-accurate-percentiles-with-ddsketch/
[5]: /metrics/distributions/
[6]: /opentelemetry/setup/collector_exporter/#dd-otel-metric-config-header
