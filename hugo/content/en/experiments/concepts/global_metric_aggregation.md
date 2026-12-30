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

In the Experiment Results scorecard, Datadog displays **Coverage** and **Global Lift** using totals from the **Global Metric Aggregation (GMA)** pipeline:

- **Global Metric Aggregation (GMA)**: A daily background pipeline that calculates company-wide metric totals across your entire data source, regardless of experiment assignment or exposure.
- **Coverage**: The estimated share of a metric's company-wide total attributable to the experiment's eligible population (assuming that population behaved like the control variant).
- **Global Lift**: Local lift scaled by Coverage (`Global Lift = Coverage × Local Lift`). For example, a **+10% local lift** with **20% coverage** produces a **+2% global lift**.

For the full statistical derivation and a worked example, see [Global Lift][2].

**Jump to:**
- [Supported data sources and metrics](#supported-data-sources-and-metrics) — Check whether your data source and metric type qualify for Global Lift.
- [Daily schedule and refresh modes](#daily-schedule-and-refresh-modes) — Compare the 2-day incremental lookback, 60-day GMA cap, and full refresh (`force_rebuild_always`).
- [Backfills](#backfills) — Understand **Run update now** vs. **Run update**.
- [Troubleshooting](#troubleshooting) — Resolve Coverage over 100%, missing Coverage, or drift on long-running experiments.

## Supported data sources and metrics

### Data sources

| Category | Supported | Not supported |
|---|---|---|
| **Warehouse-native** | Snowflake, BigQuery, Redshift, Databricks | — |
| **Datadog-native** | Datadog RUM, Datadog Product Analytics | Datadog Logs, Datadog APM, Datadog LLM Observability |

For warehouse-native sources, GMA writes daily global totals to your configured Datadog output schema (using your existing Experiments warehouse connection), scoped by metric aggregation, [Subject Type][4], and calendar day.

### Metric types

GMA aggregates operations that sum cleanly across the entire population:

| Metric Type | Supported | Details |
|---|---|---|
| **Simple metrics (`SUM`, `COUNT`)** | Yes | Aggregated directly per subject type and calendar day. |
| **Ratio metrics** | Yes | Uses the **numerator** aggregation when the numerator is `SUM` or `COUNT`. |
| **Winsorized or closed-timeframe (`SUM`, `COUNT`) metrics** | Conditional | Direct GMA runs on open, uncapped `SUM`/`COUNT` aggregations. When an open, uncapped coverage counterpart is enabled for the metric, GMA aggregates that counterpart so Coverage and Global Lift remain available. |
| **Percentile, distinct count, and other non-additive metrics** | No | Cannot be summed across the global population. |

## Daily schedule and refresh modes

### Pipeline timeline

GMA runs automatically every day ahead of the default experiment pipeline so global totals are fresh before experiment results compute:

```text
03:00 UTC                  04:00 UTC                  05:00 UTC (default)
GMA Backfill Scheduler ──▶ Daily GMA Scheduler    ──▶ Experiment Pipeline
(drains queued gaps)       (updates daily totals)     (computes Coverage & Global Lift)
```

Routine daily GMA runs are **demand-driven**: Datadog only computes global totals for metrics attached to active, scheduled experiments.

### Refresh modes: incremental vs. full refresh

- **Incremental refresh (default)**: Each scheduled daily GMA run deletes and recomputes a **2-day lookback window** (`end_date - 2 days` through `end_date`) across all supported sources to minimize compute cost. Warehouse-native experiment results use the same 2-day incremental lookback on routine daily runs.
- **Full refresh (`force_rebuild_always: true`, warehouse-native only)**: For warehouse sources whose historical rows update days or weeks after the original event date (for example, an orders table where `is_confirmed` changes days later), enable `force_rebuild_always: true` on the warehouse metric source:
  - **Experiment results** rebuild across the **entire experiment duration** on every daily run (no lookback cap).
  - **GMA** rebuilds from the earliest start date needed by active, scheduled experiments, **capped at 60 days** by default for already-computed metrics.

```text
Example: 75-day warehouse experiment (Day 1 = start, Day 75 = today)

                      Day 1       Day 15                        Day 73 Day 75
                      |===========|=============================|======|
                      ◄────────────────── 75 days ────────────────────►
                                  ◄──────── 60-day GMA cap ───────────►
                                                                ◄2 days►

Daily Incremental (default):
  Experiment Results:                                           [======]
  GMA Global Totals:                                            [======]

Daily Full Refresh (force_rebuild_always: true):
  Experiment Results: [================================================]
  GMA Global Totals:              [====================================]
                      ▲───────────▲
                      Gap (>60 days): if rows here mutate, Coverage drifts

Manual Backfill ("Run update") or 03:00 UTC Backfill Scheduler:
  GMA Global Totals:  [================================================]
```

### Experiment results vs. GMA refresh lookup

| Trigger | Experiment Results | GMA Global Totals |
|---|---|---|
| **Daily run — Incremental** *(default, warehouse)* | Last 2 days | Last 2 days |
| **Daily run — Incremental** *(default, Datadog-native)* | Standard experiment window | Last 2 days |
| **Daily run — Full refresh** *(`force_rebuild_always: true`, warehouse)* | Full experiment duration | Up to 60 days back *(default cap)* |
| **Run update now** *(warehouse-native)* | Full experiment duration *(immediate)* | Auto-queues full-window backfill for 03:00 UTC |
| **Run update now** *(Datadog-native)* | Full experiment duration *(immediate)* | Uses existing totals; auto-queues any missing date gaps for 03:00 UTC |
| **Run update** *(Coverage popover, all sources)* | Unchanged *(click **Run update now** after)* | Full experiment window *(immediate, no 60-day cap)* |

### Configure `force_rebuild_always` (Metric Sync)

If you manage warehouse metric sources with [Metric Sync][3], add `force_rebuild_always: true` to the source definition under `warehouse_metric_sources`:

```yaml
warehouse_metric_sources:
  - sync_id: fact_brand_orders
    # ... existing source configuration ...
    force_rebuild_always: true
```

1. Run `metric-sync plan` and verify that only `force_rebuild_always` changes from `false` to `true` on the intended source.
2. Run `metric-sync execute` to apply the change.
3. Keep `force_rebuild_always: true` in your YAML definition going forward—each sync sends the full definition, so omitting it turns the setting back off.

**What happens next:** The full-refresh policy takes effect on the next scheduled daily run (04:00 UTC for GMA, 05:00 UTC for experiment results). Enable this setting on a case-by-case basis only for sources whose historical rows mutate after 2 days.

## Backfills

### Two similar buttons, two different jobs

The Experiment Results UI has two similarly named manual refresh buttons with different scopes:

| UI Button | Where to find it | What it updates | What happens next |
|---|---|---|---|
| **Run update now** | Experiment Results header | Recomputes **experiment results** immediately across the full experiment duration. | Coverage recalculates immediately against existing GMA totals (which may temporarily exceed 100% until GMA catches up). On warehouse sources, a full-window GMA backfill is queued for **03:00 UTC**, and updated Coverage appears after the next **05:00 UTC** run—or sooner if you run **Run update** followed by **Run update now**. |
| **Run update** | Coverage / Global Lift cell popover *(shown when Coverage is > 100% or missing due to incomplete GMA dates)* | Recomputes **GMA global totals** immediately from `assignments_start_date` through `min(events_end_date, today)`. | Click **Run update now** after the backfill succeeds (or wait for the **05:00 UTC** run) to refresh the scorecard. |

### Automatic backfills

Datadog automatically queues GMA backfills for the **03:00 UTC** Backfill Scheduler in two cases:

- **Missing GMA dates (all sources)**: Before computing Coverage, Datadog checks that every day in the experiment window is present in GMA, excluding a **2-day trailing lag** (today and yesterday) for running experiments. If earlier days are missing, Coverage is skipped to avoid silently understating values, and the exact missing date gaps are queued.
- **Manual experiment refresh (warehouse-native)**: Clicking **Run update now** on a warehouse experiment automatically queues a GMA backfill over the experiment's events window.

At **03:00 UTC**, the Backfill Scheduler merges overlapping ranges per warehouse metric source or Datadog metric source, recomputes those exact dates (bypassing the 2-day lookback and 60-day cap), and marks them complete.

### Manual GMA backfill

Requires **Experiment edit** permissions.

1. In the **Experiment Results** table, hover over a **Coverage / Global Lift** cell displaying a warning icon (shown when Coverage is over 100% or missing due to incomplete GMA dates).
2. Click **Run update** in the popover to start an immediate GMA backfill.
3. Monitor the backfill status in the popover until it succeeds (typically a few minutes, depending on warehouse query time). If another GMA run is already active for that source or your org is at its concurrency limit, wait for it to finish and retry.
4. Click **Run update now** on the experiment (or wait for the **05:00 UTC** scheduled run) so the scorecard recalculates Coverage and Global Lift.

**Scope:** Because GMA executes per warehouse metric source (or Datadog metric source) rather than per experiment, triggering **Run update** refreshes daily global totals for all eligible metrics on that source across **all experiments** using them once those experiments next compute results.

## Troubleshooting

### Coverage over 100%

**Symptom:** Coverage displays a value above 100% with a warning icon.

<div class="alert alert-warning">
Coverage over 100% does <strong>not</strong> affect your local treatment vs. control experiment results. Datadog intentionally displays the uncapped value so timing discrepancies are visible rather than silently hidden.
</div>

**Cause:** The experiment's metric total is larger than the stored company-wide total, usually because:
- **Late-arriving historical updates + experiment rebuild**: Rows in an incremental warehouse source updated more than 2 days after their event date, and experiment results re-read the full window (for example, via **Run update now** or a full experiment rebuild) while incremental GMA still held the earlier totals. For warehouse sources, **Run update now** queues a full-window GMA backfill for 03:00 UTC; for Datadog-native sources, 04:00 UTC only refreshes the last 2 days, so older discrepancies require a manual **Run update**.
- **Experiment-key filters in Metric SQL Models**: Filtering a warehouse Metric SQL Model on `{{experiment_key}}`, `{{experiment_keys}}`, or `{{allocation_key}}` causes GMA to match empty strings (`''`) and undercount global totals.

**Worked example:** Suppose an incremental warehouse `orders` table updates `is_confirmed` up to 5 days after the order date, and your experiment's eligible population accounts for **60%** of company-wide orders:

| When | What happens | Eligible pop. total (Day 1) | Stored GMA total (Day 1) | Displayed Coverage |
|---|---|---|---|---|
| **Day 1** *(initial run)* | 100 orders confirmed company-wide (60 in eligible population). Both daily GMA and experiment runs read Day 1. | `60` | `100` | **60%** |
| **Day 5** *(late updates arrive)* | 100 more Day 1 orders are confirmed (200 total, 120 eligible). Routine incremental GMA only scans Days 3–5, so Day 1 stays at `100`. | `60` | `100` | **60%** |
| **Day 5** *(click **Run update now**)* | Experiment results rebuild Days 1–5 and see all `120` Day 1 orders. GMA still holds `100` until backfilled. | `120` | `100` | **120%** *(warning)* |
| **Day 5** *(**Run update** → **Run update now**)* | Manual GMA backfill recomputes Day 1 to `200`; **Run update now** refreshes the scorecard. | `120` | `200` | **60%** *(resolved)* |

Because both treatment and control read the updated Day 1 rows during **Run update now**, local lift stays accurate throughout—only the GMA denominator lags until backfilled.

**Fix:**
- **Self-serve in UI** *(requires Experiment edit permissions)*: Hover over the Coverage cell, click **Run update**, wait for it to succeed, then click **Run update now** on the experiment.
- **Ask your data engineer**: For recurring late updates on a warehouse source, enable `force_rebuild_always: true` in Metric Sync. Also verify that Metric SQL Models do not filter unconditionally on `{{experiment_key}}` or `{{allocation_key}}`.

### Missing Coverage or Global Lift

**Symptom:** Coverage and Global Lift are blank or show a warning indicator.

| Cause | Owner & next step |
|---|---|
| **Unsupported metric or source** (percentile, non-`SUM`/`COUNT`, closed-timeframe/winsorized without an open coverage counterpart, or Logs / APM / LLM Observability) | **PM / Analyst**: Open the metric definition to confirm its aggregation type and source. Global Lift is not supported for these types; use local lift. |
| **Incomplete GMA dates** (any missing days in the experiment window, excluding today and yesterday for running experiments) | **PM / Analyst** *(Experiment edit permissions)*: Gaps are queued automatically for 03:00 UTC. For an immediate fix, hover over the cell, click **Run update**, wait for completion, then click **Run update now**. |
| **Zero or non-positive global baseline** (global total is `0` or estimated control global total is `<= 0`) | **Data Engineer**: Confirm the underlying metric source returns positive values for the experiment date range and does not filter unconditionally on `{{experiment_key}}` or `{{allocation_key}}`. |
| **Traffic allocation history unavailable** (the experiment's time-weighted average traffic allocation cannot be reconstructed) | **Data Engineer**: Review the experiment's exposure source and traffic allocation configuration. |
| **No experiment outcomes yet** | **PM / Analyst**: Wait until variants record metric observations and the experiment pipeline completes a run. |

### Drift on experiments longer than 60 days

**Symptom:** Coverage drifts slightly on a long-running experiment using a `force_rebuild_always: true` warehouse source.

**Cause:** Experiment results rebuild across the entire experiment duration, while routine daily GMA rebuilds stop at the **60-day** default cap. If rows older than 60 days continue to change, global totals can lag behind experiment totals.

**Fix:**
- **If Coverage is missing or > 100%**: Click **Run update** in the Coverage popover (not capped at 60 days), wait for completion, then click **Run update now** on the experiment.
- **If Coverage is present and ≤ 100%**: Click **Run update now** on the experiment to queue a full-window warehouse GMA backfill for **03:00 UTC** (which bypasses the 60-day cap).
- **Permanent fix**: Contact [Datadog Support][1] to increase your organization's maximum routine rebuild history.

### Ramping experiments

**Symptom:** Coverage appears slightly approximate on an experiment that ramped traffic significantly over time.

**Cause:** Coverage uses a **time-weighted average traffic allocation** (`t_exp`) across allocation periods. For open cumulative metrics (such as total revenue), earlier cohorts have longer exposure and smaller traffic allocation, which can introduce minor approximation error.

## Advanced: warehouse behavior and limits

### Warehouse SQL template variables

Because GMA runs across all experiments rather than for a single experiment, [SQL template variables][5] in warehouse Metric SQL Models use built-in values during GMA runs:

- `{{analysis_start_timestamp}}` and `{{analysis_end_timestamp}}` resolve to GMA's scan window.
- `{{experiment_events_start_timestamp}}`, `{{assignments_start_timestamp}}`, and their `_end_` counterparts resolve to unbounded min/max timestamps (`1000-01-01` / `9999-12-31`).
- `{{experiment_key}}`, `{{experiment_keys}}`, and `{{allocation_key}}` resolve to the empty string (`''`). Avoid filtering Metric SQL Models unconditionally on these key variables, or guard against `''` so GMA does not undercount global totals.

### Lookback windows, lag tolerance, and org limits

Warehouse GMA processes metrics in small batches ordered by start date so narrower lookback windows do not scan wider date ranges, saving progress per batch.

| Limit / Window | Default | Data Source Scope | Scope & exceptions |
|---|---|---|---|
| **Incremental lookback window** | `2 days` | All sources | Applies to routine daily incremental GMA writes. Does not apply to `force_rebuild_always: true` rebuilds, first-time builds, definition changes, or backfills. |
| **Completeness lag tolerance** | `2 trailing days` *(today & yesterday)* | All sources | Applies to read-time completeness checks for **running** experiments only. Does not apply to finished experiments in the past. |
| **Maximum routine rebuild history** | `60 days` *(adjustable `1–3650` via Support)* | Warehouse-native | Applies to routine daily GMA rebuilds of already-computed metrics whose definition has not changed. Does not apply to first-time builds, metric/source definition changes, 03:00 UTC backfills, manual GMA backfills, or experiment results. |
| **Concurrent GMA jobs** | `10` per org *(adjustable `1–50` via Support)*; `1` per source | All sources | Best-effort limits across Datadog and warehouse sources. Scheduled runs retry when limits are reached; manual **Run update** requests return a conflict so you can retry once the active run finishes. |

Contact [Datadog Support][1] to adjust your organization's maximum routine rebuild history or concurrency limit.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /help/
[2]: /experiments/statistics/global_lift/
[3]: /experiments/defining_metrics/metric_sync/
[4]: /experiments/concepts/subject_types/
[5]: /experiments/concepts/sql_template_variables/
