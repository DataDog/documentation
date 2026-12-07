---
title: Table Profiling and Recommended Monitors
description: "Profile a Snowflake, BigQuery, or Databricks table to get column statistics and a set of recommended Data Observability monitors you can create in bulk."
further_reading:
  - link: '/monitors/types/data_observability/'
    tag: 'Documentation'
    text: 'Data Observability Monitor'
  - link: '/data_observability/data_catalog/'
    tag: 'Documentation'
    text: 'Data Catalog'
  - link: '/data_observability/quality_monitoring/guides/anomaly_detection/'
    tag: 'Documentation'
    text: 'Anomaly Detection for Data Observability Monitors'
---

## Overview

Table profiling reads a sample of a table's rows, computes statistics for each column, and recommends [Data Observability monitors][1] based on what it finds. Use it when you start monitoring a table and are not sure which columns or checks matter, or to fill gaps on a table that already has monitors.

A profile typically finishes in less than 10 minutes. From the results, you can review each recommendation, adjust its schedule and notification targets, and create the monitors you want in one step.

Table profiling is available for tables and views in the following data warehouses:

- [Snowflake][2]
- [BigQuery][3]
- [Databricks][4]

## Profile a table

1. In the [Data Observability Catalog][5], open a table or view.
2. Go to the {{< ui >}}Monitors{{< /ui >}} tab.
3. Click {{< ui >}}Profile Table{{< /ui >}}. If you want to change which rows are read, open the profile options before starting the run. For details, see [Choose which rows to profile](#choose-which-rows-to-profile).

While the profile runs, the tab shows its progress through two stages: {{< ui >}}Queued{{< /ui >}} and {{< ui >}}Profiling columns{{< /ui >}}. When the run finishes, the tab shows {{< ui >}}Profile complete{{< /ui >}} with a summary of the rows that were read, the number of columns profiled, and the list of recommended monitors.

To profile the table again with the same or different options, click {{< ui >}}Re-run Profile{{< /ui >}}. The tab always shows the most recent profile.

### How profiling queries run

Profiling queries run in your data warehouse through the same connection that Data Observability uses for the table:

| Warehouse | Connection used |
|---|---|
| Snowflake | The Snowflake connection configured for Data Observability |
| BigQuery | The table's linked GCP service account. Queries are billed to the table's project. |
| Databricks | The Databricks connection configured for Data Observability |

The queries use warehouse compute, which your warehouse provider bills as usual. To limit the cost of a profile on a large table, profile a time frame or set a row limit.

On BigQuery, each profiling statement can bill at most 1 TiB. If a statement would bill more, it is rejected before it reads any data, and the profile fails with a message to enable sampling, narrow the time frame, or profile fewer columns.

## Choose which rows to profile

Under {{< ui >}}Data to profile{{< /ui >}}, choose one of the following:

**Time Frame**
: Reads rows where a date or timestamp column falls within a recent window. Select the {{< ui >}}Time column{{< /ui >}} and the {{< ui >}}Time frame{{< /ui >}}, from 1 day to 90 days. The default time frame is 30 days. Datadog preselects a time column, preferring names that suggest an update or load time (such as `updated_at` or `loaded_at`) over a creation time. This option is the default when the table has at least one date or timestamp column.

**Whole Table** (or **Whole View**)
: Reads from the whole table without a time filter. Use {{< ui >}}Row limit{{< /ui >}} to control how many rows are read.

### Row limit

The {{< ui >}}Row limit{{< /ui >}} field accepts the following:

- **Empty (default)**: Reads a sample of about 15,000,000 rows, or every row if the table has fewer.
- **A number**: Reads up to that many rows.
- **{{< ui >}}No limit{{< /ui >}}**: Reads every row in the table. For a large table, this is a full table scan.

### Sampling method

How the default sample is taken depends on the warehouse and the object type:

| Object | Sampling method |
|---|---|
| Snowflake table | Random row sample (`SAMPLE BERNOULLI`) |
| Databricks table | Random row sample (`TABLESAMPLE`) |
| BigQuery base or external table | Block sample (`TABLESAMPLE SYSTEM`). BigQuery bills only for the blocks that are read. Block samples can lean toward the ranges of the table's partition and clustering keys. |
| View, or a BigQuery materialized view or other non-base table | Reads the first rows in storage order, up to the row limit |

The profile summary shows how rows were read, for example `40% sample` or `40% block sample`, along with the number of rows read out of the eligible rows. Hover over the summary for details.

### Query timeout

Under {{< ui >}}Advanced{{< /ui >}}, {{< ui >}}Query timeout{{< /ui >}} sets how long each profiling query can run. The default is 15 minutes and the maximum is 180 minutes. The profile fails if the timeout is reached. If a profile times out, increase the timeout, profile a shorter time frame, or lower the row limit.

## Columns that are profiled

A profile covers up to 250 columns. If a table has more, Datadog profiles the 250 columns with the highest lineage scores. Columns with unsupported data types are skipped. The profile summary lists any columns that were skipped and the reason.

For each profiled column, the profile computes statistics such as the null fraction, distinct count, and, for numeric columns, the range and distribution of values.

## Recommended monitors

The profile recommends single-column monitors based on each column's statistics and how the column is used. Each recommendation uses one of two detection methods:

- **Threshold**: A fixed limit derived from the profiled values, for example "> 0% null" for a column that should always be populated.
- **Anomaly**: An anomaly detection monitor that alerts when the metric deviates from its observed pattern. For details on how these monitors learn, see [Anomaly Detection for Data Observability Monitors][6].

Recommendations can include the following checks:

| Check | What it watches |
|---|---|
| Nullness | Null values in a column that is expected to be populated, such as a key or a column that is almost never null |
| Uniqueness | Duplicate values in a column that appears to be unique, such as an identifier |
| Allowed Values | Values outside the set of values observed in the profile, for low-cardinality text columns |
| Cardinality | Changes in the number of distinct values |
| Negative values | Negative values in a column that should not have them, such as amounts, counts, or durations |
| Zero values | Changes in the share of zero values |
| Min and Max | Values outside the column's observed range |
| Mean, Standard deviation, and Sum | Changes in the distribution of a numeric column |

### How recommendations are ranked

Columns are ordered by importance, which combines the following signals:

- Lineage score
- Number of users who read the column
- How often the column is used in joins and group-bys, based on the last 30 days of query history

The recommendations table shows these signals for each column. Click a column's query count to see the queries that read it.

Important columns get more recommendations than other columns. Each column gets at most 3 recommendations, and each profile returns at most 100. If a profile has more than 100 candidates, Datadog keeps the recommendations that would alert on the current data first.

### Recommendations that alert on current data

For threshold recommendations, the profile checks the limit against the profiled rows. If the current data already breaks the limit, the recommendation says so, for example "12 of 15,000,000 profiled rows are null." A monitor created from this recommendation alerts until the data is fixed. Review these rows before you create the monitor, because they can point to an existing data quality issue.

### Limited evidence

Some recommendations, such as Allowed Values, depend on how many rows the profile read. If the profile read few rows, read only the first rows of a view, or read a small slice of a large table, the recommendation notes that valid values may be missing. To get a stronger recommendation, re-run the profile with more rows or a longer time frame.

## Create monitors from recommendations

1. In the recommendations table, select the recommendations you want to create. Recommendations that already have a matching monitor show its status and can't be created again.
2. For each recommendation, review the {{< ui >}}Alerts when{{< /ui >}} condition, and set the {{< ui >}}Schedule{{< /ui >}} and {{< ui >}}Notify{{< /ui >}} targets. To apply the same schedule or notification targets to several recommendations, select them and use the bulk actions. You can also edit the threshold of a threshold recommendation.
3. Click {{< ui >}}Create Monitors{{< /ui >}}.

Every monitor you create needs a notification target and a valid threshold. Creating monitors requires permission to create monitors in your organization.

The new monitors appear on the table's {{< ui >}}Monitors{{< /ui >}} tab and on the [Data Observability Monitors page][7]. You can edit them like any other [Data Observability monitor][1].

## Troubleshooting

**Profiling failed with a permissions error**
: The warehouse connection can't read the table. Check that the connection's role (Snowflake), service account (BigQuery), or principal (Databricks) has read access to the table's data, not only its metadata.

**Profiling failed with a timeout**
: Increase {{< ui >}}Query timeout{{< /ui >}} under {{< ui >}}Advanced{{< /ui >}}, profile a shorter time frame, or lower the row limit.

**Profiling failed because the warehouse was busy or a quota was exceeded**
: Try again later. On Snowflake, you can also use a larger warehouse. On BigQuery, enable sampling, narrow the time frame, or profile fewer columns.

**The table can't be profiled by time frame**
: The table has no date or timestamp columns, or its columns couldn't be loaded. Use {{< ui >}}Whole Table{{< /ui >}} instead.

**The profile didn't recommend any monitors**
: The profile found too little evidence to recommend a check, for example because the table has fewer than 100 rows. Re-run the profile with more rows or a longer time frame.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /monitors/types/data_observability/
[2]: /data_observability/quality_monitoring/data_warehouses/snowflake/
[3]: /data_observability/quality_monitoring/data_warehouses/bigquery/
[4]: /data_observability/quality_monitoring/data_warehouses/databricks/
[5]: https://app.datadoghq.com/data-obs/catalog
[6]: /data_observability/quality_monitoring/guides/anomaly_detection/
[7]: https://app.datadoghq.com/data-obs/monitors
