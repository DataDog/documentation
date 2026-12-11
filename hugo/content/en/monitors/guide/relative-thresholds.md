---
title: Relative Thresholds
description: "Configure relative thresholds to compare metric values with historical baselines, including percentile baselines, recovery thresholds, notifications, and limitations."
---

## Overview

Relative thresholds let you alert when a metric deviates from its historical behavior, without choosing a fixed threshold. They are available for metric monitors.

Instead of alerting when a metric exceeds a specific value, such as 100 ms, alert when it exceeds a multiple of its historical baseline. For example, alert when a metric exceeds `1.5x` its average over the past week.

Relative thresholds are useful for metrics whose normal values vary between services, hosts, or other groups, or gradually change over time. They provide an alternative to static thresholds and anomaly detection when you want to detect a known degree of change.

## How relative thresholds work

A relative threshold compares two values:

- **Current value**: The metric value calculated over the monitor's evaluation window, such as the average over the last 5 minutes.
- **Historical threshold**: A threshold calculated from historical metric data and multiplied by a factor.

For example, configure a monitor to alert when:

`Average over the last 5 minutes > 1.5x the average over the last week`

If a service's historical average request latency is 200 ms, its alert threshold is 300 ms. If the historical average later increases to 250 ms, its alert threshold becomes 375 ms.

Unlike a static threshold, the threshold adapts to the metric's historical behavior.

### Historical baseline

The historical threshold is calculated using an aggregation over a longer time window. The aggregation and time window determine how the baseline responds to past behavior.

Relative thresholds support historical windows from 1 week to 6 months.

The historical window ends at the most recent midnight UTC. As a result, the historical threshold changes once a day, at midnight UTC, and remains constant in between, while the monitor continues evaluating current metric values at its configured evaluation frequency. Changes to the monitor's query or threshold settings apply at the next evaluation.

A daily baseline provides a stable reference that adjusts to longer-term changes without reacting to every short-term fluctuation.

To check the historical value behind a group's threshold, graph the monitor query for that group in a Query Value widget over the historical window, aligned from midnight UTC to midnight UTC, and multiply the result by the multiplier.

If a group has historical data for only part of the window, such as a service deployed three days ago with a one-week window, Datadog calculates its threshold from the data available.

### Grouped monitors

For monitors grouped by dimensions such as `service`, `host`, or `region`, Datadog calculates a separate historical threshold for each group.

For example, a monitor grouped by `service` might have the following values:

| Service | Historical average | Multiplier | Alert threshold |
|---|---:|---:|---:|
| Service A | 100 ms | `1.5x` | 150 ms |
| Service B | 400 ms | `1.5x` | 600 ms |
| Service C | 800 ms | `1.5x` | 1,200 ms |

Each service is evaluated independently against its own threshold.

Per-group thresholds allow a single monitor to cover services with different normal operating characteristics without requiring separate static thresholds.

## Configure a relative threshold

To configure a relative threshold:

1. Create or edit a [metric monitor][1].
2. Define the metric and its evaluation window.
3. In the alert conditions, select a relative threshold.
4. Select the threshold aggregation and lookback window.
5. Set a multiplier. Use a multiplier greater than one to detect increases, or less than one to detect drops.
6. Optionally, configure a recovery threshold.
7. Check the threshold in the preview graph before saving. The preview line is an approximation of the daily threshold. For grouped queries, the line displays for one group at a time.

### Query syntax

Relative thresholds are supported in metric monitors using Formulas and Functions queries.

The monitor query uses `threshold` as a placeholder for the calculated threshold:

```text
formula("query1").rollup("avg").last("5m") > threshold
```

The historical threshold is defined in `options.thresholds.critical_query`:

```text
formula("query1").rollup("avg").last("1w").multiplier(1.5)
```

The historical query has the following structure:

```text
formula("<EXPRESSION>").rollup("<AGGREGATION>").last("<WINDOW>").multiplier(<FACTOR>)
```

- `formula`: A formula referencing the metric query variables. Formulas can contain arithmetic expressions.
- `rollup`: The aggregation used to calculate the historical value, such as `avg`, `sum`, or `percentile`. The monitor query and historical query can use different aggregations. Percentile aggregation is supported in the historical query only. See [Percentile queries](#percentile-queries).
- `last`: The historical lookback window, such as `1w` or `1mo`. Use `.last(...)` for the historical window.
- `multiplier`: A numeric multiplier applied to the aggregated historical value. Required for the alert threshold query.

The multiplier applies to the result of the historical aggregation, rather than to individual datapoints. For a `1.5x` threshold, use `.multiplier(1.5)` in the query.

The alert multiplier must be greater than zero, must not equal `1x`, and must have no more than two decimal places.

Define the optional recovery query in `options.thresholds.critical_recovery_query` using the same syntax as `options.thresholds.critical_query`. The recovery multiplier is optional. If set, it must fall strictly between `1x` and the alert multiplier.

### API examples

#### Alert on an increase

The following example alerts when the average job duration over 5 minutes exceeds `1.5x` its historical weekly average, grouped by job.

```json
{
  "name": "Job duration above historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Job duration is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(1.2)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.job.duration{env:prod} by {job}"
      }
    ]
  }
}
```

Replace `example.job.duration` with your metric.

In this example:

- The monitor enters `ALERT` when the current average duration exceeds `1.5x` the historical weekly average.
- The monitor recovers when the current average falls to or below `1.2x` the historical weekly average.
- Each job has its own calculated threshold.

#### Alert on a drop

The following example alerts when the average service throughput over 15 minutes falls below `0.5x` its historical weekly average, grouped by service. Use `< threshold` in the monitor query for a drop alert.

```json
{
  "name": "Service throughput below historical baseline",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"15m\") < threshold",
  "message": "Service throughput is below its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.5)",
      "critical_recovery_query": "formula(\"query1\").rollup(\"avg\").last(\"1w\").multiplier(0.9)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "avg:example.service.throughput{env:prod} by {service}"
      }
    ]
  }
}
```

Replace `example.service.throughput` with your metric.

In this example:

- The monitor enters `ALERT` when the average throughput over 15 minutes falls below `0.5x` the historical weekly average.
- The monitor recovers when the current average rises to or above `0.9x` the historical weekly average.
- Each service has its own calculated threshold.

See the [Monitors API][2] for additional configuration options.

### Percentile queries

Relative thresholds support a percentile baseline on [distribution metrics][6] with percentiles enabled. Percentile aggregation is supported in the historical query only: the monitor query, which covers the evaluation window, can't use `.rollup("percentile")`.

For a metric variable such as `p95:example.request.duration{env:prod} by {service}`:

- The `p95:` prefix in the metric variable sets the percentile rank, in this case the 95th percentile.
- In the historical query, `.rollup("percentile")` calculates that percentile across the distribution data in the historical window.
- In the monitor query, `.rollup("avg")` averages the query's timeseries values over the evaluation window. With a `p95:` variable, this is the average of the p95 values in the timeseries.

**Note:** An average of p95 values and a p95 calculated across the full window's distribution data can differ. Using `.rollup("avg")` with a `p95:` variable does not change the variable to `avg:`.

The following example alerts when the average of the p95 request-duration timeseries values over 5 minutes exceeds `1.5x` the historical weekly p95, for each service.

```json
{
  "name": "Request duration p95 above historical p95",
  "type": "query alert",
  "query": "formula(\"query1\").rollup(\"avg\").last(\"5m\") > threshold",
  "message": "Request duration p95 is above its historical baseline.",
  "options": {
    "thresholds": {
      "critical_query": "formula(\"query1\").rollup(\"percentile\").last(\"1w\").multiplier(1.5)"
    },
    "variables": [
      {
        "name": "query1",
        "data_source": "metrics",
        "query": "p95:example.request.duration{env:prod} by {service}"
      }
    ]
  }
}
```

Replace `example.request.duration` with a distribution metric that has percentiles enabled.

## Notifications

In notification messages, the [`{{threshold}}` and `{{alert_recovery_threshold}}` template variables][7] render the calculated alert and recovery thresholds of the group that triggered the notification.

When the monitor uses `notify_by` to aggregate groups into a single notification, `{{threshold}}` and `{{alert_recovery_threshold}}` render empty, because each underlying group has its own threshold. Use `{{value}}` and the group's tags in the message instead.

## Manage with Terraform

Relative threshold monitors can be managed with the Datadog Terraform provider, version 4.31.0 or later. Exporting a relative threshold monitor to Terraform from the monitor page includes its historical queries.

## Limitations

Relative thresholds have the following restrictions:

| Restriction | Description |
|---|---|
| Monitor types | Supported for metric monitors using Formulas and Functions queries. |
| Historical window | Must be between 1 week and 6 months and at least as long as the monitor's evaluation window. |
| Threshold types | Supports critical threshold queries and critical recovery threshold queries. Relative warning thresholds are not supported. |
| Percentile aggregation | Supported in the historical query only, for distribution metrics with percentiles enabled. The monitor query can't use a percentile aggregation. |
| Static thresholds | Relative and static thresholds cannot be combined in the same monitor. |
| Query result | The threshold query must produce a numeric threshold for each matching group that can be compared with the current evaluated value. |
| Historical data | The threshold is calculated from the historical data available for the group, even if it covers only part of the historical window. A group with no historical data can't be evaluated. |
| Update frequency | The historical window ends at the most recent midnight UTC, so the threshold changes once a day. |
| Missing data | `on_missing_data` can't be set to `default` (evaluate as zero). If the monitor query uses an interpolation function such as `default_zero()` or `fill()`, use `notify_no_data` instead of `on_missing_data`. |
| Notification grouping | With `notify_by`, `{{threshold}}` and `{{alert_recovery_threshold}}` render empty. |

The monitor and historical queries must produce compatible results for comparison. If Datadog cannot calculate a historical threshold for a group, the monitor cannot perform the comparison for that group. For example, a group might have no matching historical data.

When historical data is unavailable, the monitor's [No data settings][3] determine how the absence of an evaluable result is handled.

## Use cases for relative thresholds

Use relative thresholds to detect a meaningful change from an established baseline. The expected change should be expressible as a ratio.

{{% collapse-content title="Detect performance regressions" level="h3" expanded=false %}}

Monitor metrics such as request latency, processing duration, or queue processing time.

For example, alert when a job's execution time exceeds `1.5x` its historical average. A single grouped monitor detects regressions across jobs with different execution times.

{{% /collapse-content %}}

{{% collapse-content title="Monitor resources with different baselines" level="h3" expanded=false %}}

Monitor a fleet of services or hosts without choosing individual thresholds for each resource.

For example, one service might normally consume 10% CPU while another consumes 60%. A relative threshold can identify increases from each service's normal behavior using a single grouped monitor.

{{% /collapse-content %}}

{{% collapse-content title="Monitor workloads that grow over time" level="h3" expanded=false %}}

Monitor metrics where the expected value increases or decreases gradually as a business or service evolves.

For example, alert when the duration of a regularly scheduled data processing job exceeds `1.5x` its historical average.

Because the threshold adapts over time, you don't need to repeatedly adjust a static threshold as normal operating conditions change.

{{% /collapse-content %}}

## Alternatives to relative thresholds

A relative threshold compares current values to an aggregated historical baseline that updates once a day. This approach works poorly when a metric has a fixed failure point, a baseline near zero, strong recurring patterns, limited history, or an expected range that changes faster than daily. The following sections describe each case and recommend an alternative.

{{% collapse-content title="Metrics with a known absolute limit" level="h3" expanded=false %}}

If a metric has a clear failure boundary, use a static threshold.

For example, alerting when disk usage exceeds 90% is usually more appropriate than alerting when disk usage exceeds `1.5x` its historical average.

A relative threshold can rise alongside sustained degradation, potentially allowing an unhealthy value to become part of the baseline.

{{% /collapse-content %}}

{{% collapse-content title="Baselines near zero" level="h3" expanded=false %}}

Relative comparisons can be misleading when historical values are zero or small.

For example, increasing from one error per hour to three errors per hour is a 200% increase, but might not represent a meaningful incident.

Consider using an absolute threshold when small changes in low-volume metrics should not trigger alerts.

{{% /collapse-content %}}

{{% collapse-content title="Metrics with daily or weekly seasonality" level="h3" expanded=false %}}

Relative thresholds aggregate historical data over a longer period rather than modeling expected behavior for a particular time of day or day of week.

For example, request volume might consistently be lower overnight than during business hours. Comparing overnight traffic against an entire week's average could produce unwanted alerts.

For metrics with strong recurring patterns, consider an [anomaly detection monitor][4] or a [change alert][5].

{{% /collapse-content %}}

{{% collapse-content title="Short-lived groups or sparse data" level="h3" expanded=false %}}

Relative thresholds require sufficient historical data to calculate a meaningful baseline.

New services, temporary resources, or infrequently reporting metrics might not have enough historical observations. This can prevent evaluation or produce baselines that do not accurately represent normal behavior.

For these cases, consider a static threshold or a monitor designed around the expected frequency of the data.

{{% /collapse-content %}}

{{% collapse-content title="Expected ranges that change continuously" level="h3" expanded=false %}}

Historical thresholds update daily and are intended to detect deviations from longer-term behavior.

If the expected range needs to adapt continuously to changing conditions, consider another detection method, such as anomaly detection.

{{% /collapse-content %}}

[1]: /monitors/types/metric/
[2]: /api/latest/monitors/#create-a-monitor
[3]: /monitors/configuration/?tab=thresholdalert#no-data
[4]: /monitors/types/anomaly/
[5]: /monitors/types/change-alert/
[6]: /metrics/distributions/#enabling-advanced-query-functionality
[7]: /monitors/notify/variables/#template-variables
