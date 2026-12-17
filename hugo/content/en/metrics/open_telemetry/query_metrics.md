---
title: Query Across Datadog and OpenTelemetry Metrics
description: "Query equivalent Datadog and OpenTelemetry metrics together in hybrid environments using Semantic Mode."
aliases:
- metrics/open_telemetry/otlp_metrics/
further_reading:
- link: "opentelemetry/"
  tag: "Documentation"
  text: "OpenTelemetry"
---

Many organizations use OpenTelemetry (OTel) alongside Datadog, creating hybrid environments where some hosts emit OTel metrics and others emit Datadog metrics. Because OTel and Datadog metrics often use different naming conventions and semantic definitions, creating a unified view of your infrastructure in these environments can be challenging.

Datadog helps you bridge this gap by enabling you to:

- Query OTel and Datadog metrics together.
- Understand metric sources and mappings.

## Unify OpenTelemetry and Datadog metrics in queries

{{< callout url="https://www.datadoghq.com/product-preview/otel-native-instrumentation/" btn_hidden="false" header="Join the Preview!" >}}
The Telemetry source query modifier requires the OTel Native Instrumentation preview. Use this form to request access.
{{< /callout >}}

The [Metrics Query Editor][1] and dashboard widgets include a [Telemetry source][3] query modifier, allowing you to control how Datadog handles potentially equivalent metrics from OTel and Datadog sources. Select {{< ui >}}Modify{{< /ui >}} and then choose {{< ui >}}Native telemetry{{< /ui >}} or {{< ui >}}Combined telemetry{{< /ui >}} in the {{< ui >}}Telemetry sources{{< /ui >}} section.

{{< img src="dashboards/functions/telemetry_source_combined.png" alt="Telemetry sources query modifier showing Combined telemetry selected." style="width:100%;" >}}

Choose between two modes:

### Native telemetry (default)

- This mode queries only the specific metric name you enter (whether it's a Datadog or OTel metric).
- It does not include data from any equivalent metrics.

### Combined telemetry

- This mode automatically combines data from equivalent Datadog and OTel metrics into a single query, even if you only enter one of the metric names.
- It handles the mapping between equivalent metrics (including complex ones) and aggregates all related timeseries as a single metric.
- This works whether you start with a Datadog metric or an OTel metric.

### Example

Imagine you're monitoring system load using two different metrics:

- **OTel native**: `system.cpu.load_average.15m`
- **Datadog Agent**: `system.load.15`

If you query for `system.cpu.load_average.15m`, apply a max space aggregation, and set the telemetry source to {{< ui >}}Combined telemetry{{< /ui >}}, Datadog automatically:

1. Identifies the equivalent Datadog metric: `system.load.15`.
2. Combines the timeseries from both `system.cpu.load_average.15m` and `system.load.15`.
3. Applies the max aggregation across all datapoints from both sources.

## Understand metric sources and mappings

To provide clarity when querying, the metric source and equivalent metrics are displayed:

- **Source pill**: In the query editor, a {{< ui >}}Datadog{{< /ui >}} or {{< ui >}}OTel{{< /ui >}} pill appears next to the metric name, indicating its origin.

- **Equivalent metrics list**: The editor also shows a list of metrics considered equivalent to the one you've queried. This includes complex one-to-many mappings. For example, `system.cpu.utilization` maps to multiple Datadog CPU state metrics (`system.cpu.idle`, `system.cpu.iowait`, etc.).

{{< img src="/metrics/otel/source.png" alt="Source pill and equivalent metrics list" style="width:75%;" >}}

## View detailed mappings

For a comprehensive view of how specific OTel and Datadog metrics relate, check the Metrics Catalog page:

1. Navigate to the [Metrics Catalog][2].
2. Search for a known Datadog or OTel metric.
3. Open the {{< ui >}}Metric Details{{< /ui >}} side panel.

Alternatively, click {{< ui >}}Edit in Metrics Catalog{{< /ui >}} when inputting a metric in the query editor.

This panel displays metric mappings, including complex relationships. For example, it shows how `system.cpu.utilization` maps to multiple Datadog metrics like `system.cpu.idle`, `system.cpu.user`, and others.

{{< img src="/metrics/otel/mappings.png" alt="Metrics Catalog Details panel showing OTel and Datadog mappings" style="width:100%;" >}}

You can also see the tag-based logic used for these mappings. Hover over an equivalent metric to see the specific conditions. For example, hovering over `system.cpu.idle` shows that it maps to `system.cpu.utilization` when `state=idle`, and the value is multiplied by 100.

{{< img src="/metrics/otel/tooltip.png" alt="Hover-over tooltip showing tag-based mapping logic" style="width:100%;" >}}

## Limitations

### Per-second views of OpenTelemetry counts mapped to Datadog rates

Some Datadog metrics are stored as rates, while their OpenTelemetry equivalents are counts. For example, the Datadog .NET runtime metrics `runtime.dotnet.gc.count.gen0`, `runtime.dotnet.exceptions.count`, and `runtime.dotnet.threads.contention_count` are submitted through DogStatsD and stored as rates, while the equivalent OpenTelemetry metrics `dotnet.gc.collections`, `dotnet.exceptions`, and `dotnet.monitor.lock_contentions` are counts.

With {{< ui >}}Combined telemetry{{< /ui >}}, Datadog converts between the two types:

- **Count views are correct for both metric names.** This includes queries on the OpenTelemetry metric name and `.as_count()` queries on the Datadog metric name, such as the widgets in the out-of-the-box .NET runtime dashboard.
- **Per-second views of the Datadog metric name need the OpenTelemetry submission interval.** This includes queries without a modifier, `.as_rate()`, `.rollup(sum, <seconds>)`, and monitors that evaluate the last few minutes. If the OpenTelemetry metric has no submission interval, Datadog divides each point by the query's rollup interval instead of the export interval, so these views can show values several times too high on short time ranges.

#### Record the submission interval with the Datadog exporter

OpenTelemetry delta counts don't carry a submission interval by default. If you send metrics through the OpenTelemetry Collector or the DDOT Collector with the Datadog exporter, the exporter can infer the interval from each point's start and end timestamps when the `exporter.datadogexporter.InferIntervalForDeltaMetrics` feature gate is enabled.

<div class="alert alert-warning">This feature gate is in alpha and disabled by default. Datadog stores a single submission interval per metric name for your organization. If several applications or Collectors send the same metric at different intervals, the stored interval can be wrong or keep changing, which makes per-second views worse instead of better.</div>

Enable the feature gate only if all of the following are true:

- Every application and Collector in your organization exports a given metric at the same whole-second interval. For example, set `OTEL_METRIC_EXPORT_INTERVAL=10000` on every service.
- Your applications export metrics with [delta temporality][4], or a `cumulativetodelta` processor runs before the Datadog exporter.
- You accept that the feature gate applies to every delta metric the exporter sends, not only to metrics that have a Datadog equivalent.

To enable the feature gate:

- **OpenTelemetry Collector**: start the Collector with the `--feature-gates` flag:

  ```shell
  otelcol --config=config.yaml --feature-gates=exporter.datadogexporter.InferIntervalForDeltaMetrics
  ```

- **[DDOT Collector][5] (Helm)**: in your `values.yaml`, set:

  ```yaml
  datadog:
    otelCollector:
      featureGates: exporter.datadogexporter.InferIntervalForDeltaMetrics
  ```

- **[DDOT Collector gateway][6] (Helm)**: in your `values.yaml`, set:

  ```yaml
  otelAgentGateway:
    featureGates: exporter.datadogexporter.InferIntervalForDeltaMetrics
  ```

The Datadog Agent's OTLP ingestion and the Datadog OTLP intake endpoint don't record a submission interval for delta counts.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/metric/explorer
[2]: https://app.datadoghq.com/metric/catalog
[3]: /dashboards/functions/telemetry_source/
[4]: /opentelemetry/guide/otlp_delta_temporality/
[5]: /opentelemetry/setup/ddot_collector/
[6]: /opentelemetry/setup/agent/collector/kubernetes_gateway/
