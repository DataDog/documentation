---
title: Global Metric Aggregation for Global Lift
description: Learn how Datadog's Global Metric Aggregation (GMA) pipeline computes company-wide metric totals to power Coverage and Global Lift, including refresh modes, backfills, and troubleshooting.
further_reading:
- link: "/experiments/statistics/global_lift/"
  tag: "Documentation"
  text: "Global Lift"
- link: "/experiments/reading_results/"
  tag: "Documentation"
  text: "Reading Experiment Results"
- link: "/experiments/defining_metrics/metric_sync/"
  tag: "Documentation"
  text: "Sync Experiment Metrics from YAML"
- link: "/experiments/concepts/subject_types/"
  tag: "Documentation"
  text: "Subject Types"
- link: "/experiments/concepts/sql_template_variables/"
  tag: "Documentation"
  text: "SQL Template Variables"
---

## Overview

When an experiment targets a subset of your audience—such as iOS users or a single checkout surface—**local lift** measures the impact within the experiment, while **Global Lift** estimates the company-wide impact if the winning variant were rolled out to all eligible users.

In the Experiment Results scorecard, Datadog displays **Coverage** and **Global Lift** using totals computed by the **Global Metric Aggregation (GMA)** pipeline:

- **Global Metric Aggregation (GMA)**: A daily background pipeline that calculates company-wide metric totals across your entire data source, regardless of experiment assignment or exposure.
- **Coverage**: The estimated share of a metric's company-wide total attributable to the experiment's eligible population (assuming a control-only baseline).
- **Global Lift**: Local lift scaled by Coverage (`Global Lift = Coverage × Local Lift`). For example, a **+10% local lift** on a metric with **20% coverage** produces a **+2% global lift**.

For the full statistical derivation and a worked example, see [Global Lift][2].

## Supported data sources and metrics for GMA

### Supported data sources for GMA

{{< tabs >}}
{{% tab "Warehouse-native" %}}

GMA supports all warehouse-native connections:
- **Snowflake**
- **BigQuery**
- **Redshift**
- **Databricks**

Daily global totals are written to your configured Datadog output schema in your data warehouse (using the same connection and permissions already configured for Experiments), scoped by metric aggregation, [Subject Type][4], and calendar day.

Because GMA runs across all experiments rather than for a single experiment, `{{analysis_*}}` [SQL template variables][5] resolve to GMA's scan window, while experiment-specific template variables resolve to their configured fallback values. Ensure any experiment-specific template variables in your Metric SQL Models have valid fallbacks so GMA queries return complete totals.

{{% /tab %}}
{{% tab "Datadog-native" %}}

GMA supports:
- **Datadog RUM**
- **Datadog Product Analytics**

GMA does not support **Datadog Logs** or **Datadog LLM Observability** metric sources.

{{% /tab %}}
{{< /tabs >}}

### Supported metric types for GMA

GMA aggregates operations that sum cleanly across the entire population:

| Metric Type | Supported by GMA? | How GMA handles it |
|---|---|---|
| **Simple metrics (`SUM`, `COUNT`)** | Yes | Aggregates daily totals directly per subject type. |
| **Ratio metrics** | Yes | Uses the **numerator** aggregation when the numerator is `SUM` or `COUNT`. |
| **Winsorized metrics** (percentile or fixed value) | Yes | Datadog automatically aggregates the underlying uncapped metric total so Coverage and Global Lift remain available. |
| **Closed-timeframe (attribution-window) metrics** | No *(unless an open coverage counterpart is enabled)* | Standard closed-timeframe metrics are excluded from Global Lift. |
| **Percentile, distinct count, and other non-additive metrics** | No | Cannot be summed across the global population. |

## GMA schedule and refresh modes

### Daily pipeline schedule

GMA runs automatically every day ahead of the default experiment pipeline schedule so global totals are fresh before experiment results compute:

| Schedule (UTC) | Pipeline Job | What it does |
|---|---|---|
| **03:00 UTC** | **GMA Backfill Scheduler** | Drains queued backfills (missing date gaps and queued refreshes) before the daily run starts. |
| **04:00 UTC** | **Daily GMA Scheduler** | Updates daily global totals for metrics and subject types used by running or scheduled experiments. |
| **05:00 UTC** *(default)* | **Experiment Pipeline** | Computes experiment results, Coverage, and Global Lift using the latest GMA totals. |

Routine daily GMA runs are **demand-driven**: Datadog only computes global totals for metrics attached to running or scheduled experiments.

### Default incremental refresh (2-day lookback)

To minimize warehouse compute costs, both the experiment pipeline and GMA run **incrementally** by default across all supported data sources:

- Each scheduled daily run deletes and recomputes a **2-day lookback window** (`end_date - 2 days` through `end_date`).
- Rows with timestamps older than 2 days are not re-read on routine incremental runs.

### Full refresh for late-updating warehouse sources (`force_rebuild_always`)

Some warehouse metric sources update historical rows days or weeks after the original event date—for example, an orders table where `is_confirmed` flips days after an order is placed, or a funnel table updated asynchronously. On these sources, a 2-day incremental lookback misses late updates.

For warehouse-native sources with late-arriving historical changes, enable **`force_rebuild_always: true`** on the warehouse metric source:

- **Experiment results** rebuild across the **entire experiment duration** on every daily run (no lookback cap).
- **GMA** rebuilds daily global totals from the earliest start date needed by running experiments up to the run's end date, **capped at 60 days** by default.

If you manage sources with [Metric Sync][3], add `force_rebuild_always: true` to the source definition under `warehouse_metric_sources`:

```yaml
warehouse_metric_sources:
  - sync_id: fact_brand_orders
    # ... existing source configuration ...
    force_rebuild_always: true
```

1. Run `metric-sync plan` and verify that only `force_rebuild_always` changes from `false` to `true` on the intended source.
2. Run `metric-sync execute` to apply the change.
3. Keep `force_rebuild_always: true` in your YAML definition going forward—each sync sends the full definition, so omitting the field resets it to `false`.

<div class="alert alert-info">
Enable <code>force_rebuild_always</code> on a case-by-case basis only for warehouse sources whose historical rows change after 2 days, as full refreshes scan a wider date range on every daily run. This setting applies to warehouse-native sources only.
</div>

### Experiment results vs. GMA refresh behavior

Clicking **Run update now** on an experiment immediately rebuilds experiment results across the full experiment duration, while GMA refreshes asynchronously unless you trigger a manual GMA backfill.

| Trigger | Data Source Scope | Source Refresh Mode | Experiment Results Lookback | GMA (Global Totals) Behavior |
|---|---|---|---|---|
| **Daily scheduled run** | All sources | Incremental *(default)* | 2 days | 2 days |
| **Daily scheduled run** | Warehouse-native | Full refresh (`force_rebuild_always: true`) | Entire experiment duration *(no cap)* | Earliest running experiment start, **capped at 60 days** *(default)* |
| **Manual experiment refresh** (**Run update now**) | Warehouse-native | Either | Entire experiment duration *(no cap)* | Does not run GMA synchronously; **automatically enqueues** a warehouse GMA backfill over the experiment's window (runs at 03:00 UTC) |
| **Manual experiment refresh** (**Run update now**) | Datadog-native | Incremental *(default)* | Entire experiment duration *(no cap)* | Does not run GMA synchronously; uses existing daily GMA totals (updated at 04:00 UTC) |
| **Manual GMA backfill** (**Run update** in Coverage popover) | All sources | Either | Does not recompute experiment results *(click **Run update now** afterward or wait for 05:00 UTC)* | Recomputes exact `[experiment_start, min(experiment_end, today)]` range immediately *(no 60-day cap)* |

## Backfill mechanism

### Automatic GMA backfills

Datadog automatically queues GMA backfills in two situations:

1. **Missing or incomplete GMA dates (All sources)**: During Coverage computation, Datadog verifies that every calendar day in the experiment window (excluding the 2-day trailing lag for running experiments) is present in GMA. If any days are missing, Coverage is skipped for that run—avoiding silently understated values—and the exact missing date gaps are enqueued for backfill.
2. **Manual experiment full refresh (Warehouse-native)**: When you click **Run update now** on a warehouse experiment, Datadog enqueues a warehouse GMA backfill for the experiment's events window so global totals catch up on the next backfill run.

At **03:00 UTC**, the GMA Backfill Scheduler merges overlapping date ranges per warehouse source or Datadog measure, recomputes those exact dates (bypassing the 2-day lookback and 60-day routine cap), and marks them complete.

### Manual GMA backfill (Run update vs. Run update now)

Datadog provides two distinct manual refresh controls in the Experiment Results UI:

- **Run update now** *(Experiment refresh)*: Recomputes **experiment results** immediately across the full experiment duration. Does **not** run GMA synchronously.
- **Run update** *(Manual GMA backfill in the Coverage / Global Lift popover)*: Recomputes **GMA global totals** immediately across the experiment's date range (`[assignments_start_date, min(events_end_date, today)]`), bypassing the 2-day lookback and 60-day cap. Does **not** recompute experiment results.

To trigger a manual GMA backfill (requires Experiment write/edit permissions):

1. In the **Experiment Results** table, hover over a **Coverage / Global Lift** cell displaying a warning (shown when Coverage is missing or exceeds 100%).
2. Click **Run update** in the popover to start an immediate GMA backfill.
3. Wait for the backfill status to succeed (typically a few minutes depending on warehouse query time), then click **Run update now** on the experiment (or wait for the next 05:00 UTC scheduled run) to recalculate Coverage and Global Lift.

**Scope of a GMA backfill:** Global totals are stored per metric source or Datadog measure—not per experiment. Triggering a GMA backfill refreshes the daily global totals for that metric across **all experiments** using it once those experiments next compute results.

## Troubleshooting and edge cases

### Why is Coverage over 100%?

Coverage exceeds 100% when the experiment's metric total is larger than the stored company-wide global total due to a pipeline timing mismatch—most commonly from late-arriving historical updates or a manual experiment refresh running ahead of GMA.

<div class="alert alert-warning">
Coverage over 100% does <strong>not</strong> affect your local treatment vs. control experiment results. Datadog intentionally displays the uncapped value so timing discrepancies are visible rather than silently hidden.
</div>

**Common causes:**
- **Late-arriving historical updates**: Rows in an incremental warehouse source were updated more than 2 days after their event date. If the experiment pipeline recomputed the full experiment history while GMA only re-read the last 2 days, the experiment total includes updates that GMA has not yet captured.
- **Manual experiment refresh ahead of GMA**: Clicking **Run update now** recomputes full experiment history immediately, while GMA totals reflect the previous scheduled run until the queued backfill finishes.

**How to fix:**
- **One-off fix**: Click **Run update** in the Coverage / Global Lift popover to backfill GMA, then click **Run update now** on the experiment.
- **Recurring late updates**: Set `force_rebuild_always: true` on the warehouse metric source.

### Why are Coverage and Global Lift missing?

Coverage and Global Lift are omitted when the metric is ineligible, required inputs are unavailable, or GMA data for the experiment window is incomplete.

| Cause | What to do |
|---|---|
| **Unsupported metric or source** (percentile metric, non-`SUM`/`COUNT` aggregation, or Logs / LLM Observability source) | Global Lift is not supported for this metric type or source; rely on local lift. |
| **Incomplete GMA dates** (one or more days before the 2-day trailing lag are missing) | Gaps are automatically queued for the 03:00 UTC backfill scheduler. For an immediate fix, hover over the cell and click **Run update** in the popover, then re-run the experiment. |
| **Zero or non-positive global baseline** (global total is `0` or estimated control global total is `<= 0`) | Verify that the underlying metric source has positive data for the experiment's date range; Global Lift is undefined when the global baseline is `<= 0`. |
| **Traffic allocation history unavailable** (the experiment's time-weighted average traffic allocation cannot be reconstructed) | Verify the experiment's exposure and traffic allocation configuration. |
| **No experiment outcomes yet** | Wait until variants have recorded metric observations and the experiment pipeline has completed a run. |

### Why does Coverage drift on experiments running longer than 60 days?

On warehouse sources with `force_rebuild_always: true`, experiment results rebuild across the entire experiment duration, while routine daily GMA rebuilds are capped at **60 days** by default. If historical rows older than 60 days continue to mutate on a long-running experiment, Coverage can drift slightly.

**How to fix:** Trigger a manual GMA backfill from the Coverage popover (which is not capped at 60 days), or contact [Datadog Support][1] to increase your organization's maximum routine rebuild history.

### Why is Coverage approximate on ramping experiments?

Coverage uses a **time-weighted average traffic allocation** (`t_exp`) across allocation periods. For open cumulative metrics (such as total revenue) on experiments that ramp traffic significantly over time, earlier cohorts have longer exposure and lower traffic allocation, which can introduce minor approximation error in the Coverage estimate.

## Advanced: Coverage formula and warehouse limits

### Coverage formula

To estimate what share of the company-wide metric belongs to the experiment's eligible population, Datadog models a **control-only counterfactual**—what the global metric total would be if the control variant were rolled out to all eligible users—and divides the eligible population's expected control total by that global control baseline:

```text
FER_C    = X_C / (p_C * t_exp)
TM_C     = TM - TEM + (X_C / p_C)
Coverage = FER_C / TM_C
```

Where:
- `FER_C` = estimated metric total for the eligible population under control (Full Eligible Rollout under Control).
- `TM_C` = estimated company-wide total if control were rolled out to all eligible users (Total Metric under Control).
- `X_C` = metric total observed in the control variant.
- `p_C` = control variant's share of experiment traffic.
- `t_exp` = experiment's time-weighted average traffic allocation.
- `TM` = global metric total across all users (from GMA).
- `TEM` = metric total across all experiment variants combined.

### GMA lookback windows, lag tolerance, and limits

GMA processes warehouse metrics in small batches ordered by start date so narrower lookback windows do not scan wider date ranges, saving progress per batch.

| Limit / Window | Default | Data Source Scope | Applies to | Does NOT apply to |
|---|---|---|---|---|
| **Incremental lookback window** | `2 days` | All sources | Routine daily incremental GMA writes. | `force_rebuild_always: true` rebuilds, first-time builds, or backfills. |
| **Completeness lag tolerance** | `2 trailing days` | All sources | Read-time completeness check for **running** experiments (tolerates today and yesterday not yet being written by daily GMA). | Finished experiments whose end date is in the past. |
| **Maximum routine rebuild history** | `60 days` *(adjustable `1–3650` via Support)* | Warehouse-native | Routine daily GMA rebuilds of already-computed metrics. | First-time builds of a newly tracked metric/subject-type pair, 03:00 UTC backfills, manual GMA backfills, or experiment results. |
| **Concurrent GMA jobs per org** | `10` *(adjustable `1–50` via Support)* | All sources | Total concurrent GMA workflows across Datadog and warehouse sources. | Non-GMA experiment pipeline runs. |

You can view your organization's effective **maximum routine rebuild history** and **concurrency limit** in **Organization Settings**; contact [Datadog Support][1] to request an adjustment.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /help/
[2]: /experiments/statistics/global_lift/
[3]: /experiments/defining_metrics/metric_sync/
[4]: /experiments/concepts/subject_types/
[5]: /experiments/concepts/sql_template_variables/
