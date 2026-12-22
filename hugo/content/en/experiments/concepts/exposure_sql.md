---
title: Exposure SQL Models
description: Use Exposure SQL Models to analyze experiments randomized outside Datadog Feature Flags.
aliases:
  - /experiments/exposure_sql
  - /experiments/exposure_sql/
further_reading:
- link: "/experiments/guide/connecting_a_data_warehouse/"
  tag: "Documentation"
  text: "Connecting a Data Warehouse"
- link: "/experiments/defining_metrics/?tab=warehouse"
  tag: "Documentation"
  text: "Create experiment metrics from warehouse data"
- link: "https://www.datadoghq.com/blog/experiments/"
  tag: "Blog"
  text: "Measure the business impact of every product change with Datadog Experiments"
---

## Overview

Datadog Experiments analyzes experiments run with [Datadog Feature Flags][1] or an independent randomization system. **Exposure SQL Models** tell Datadog who was exposed to your experiment and when, by reading exposure records from your warehouse. If you randomize subjects outside of Datadog Feature Flags, create an Exposure SQL Model for bring-your-own randomization. For a Datadog Feature Flag experiment whose decision metrics use warehouse data, an Exposure SQL Model can supply exposure records as an alternative to Datadog's default exported exposure logs. To record Datadog Feature Flags exposures in your warehouse, see [Record Feature Flag Exposures in Your Own Data Store][7].


Similar to [Metric SQL Models][2], Exposure SQL Models are SQL queries that describe exposure data in your warehouse. Exposure SQL Models return the following columns:

| Column | Required | Description |
|--------|----------|-------------|
| Subject Key | Yes | A unique identifier for the subject randomized into the experiment. The model must map the experiment's subject type and every subject type required by the analysis so Datadog can join exposures to metric data. |
| Timestamp | Yes | The timestamp when the user was exposed to the experiment. |
| Experiment ID | Yes | The experiment that the user was exposed to. One Exposure SQL Model can track many experiments; this column filters records to a specific experiment. |
| Variant ID | Yes | The variant the user was assigned to (for example, `treatment` or `control`). |
| Split-by properties | No | Categorical data used to create dimensional split-by charts, such as customer tier, device type, or region. |

When you create an experiment, Datadog Feature Flags and warehouse exposures both appear during flag selection:

{{< img src="/product_analytics/experiment/exposure-sql/whn-flag-selection.png" alt="The feature flag selection interface during experiment creation, with a warehouse exposure source selected in the list." style="width:80%;" >}}

<div class="alert alert-info">Metrics built on events from the Datadog SDK are not supported when exposures come from your warehouse instead of Datadog Feature Flags.</div>

Datadog deduplicates exposure data for you. You do not need to deduplicate upstream:

- If multiple records exist for the same user-experiment pair, Datadog uses the first record.
- If one user was exposed to multiple variants in the same experiment, Datadog excludes that user from the analysis.

## Prerequisites

Before you create Exposure SQL Models:

- [Connect your warehouse to Datadog][3]. Datadog supports BigQuery, Databricks, Redshift, and Snowflake.
- Create at least one [Metric SQL Model][2] and warehouse metric to measure experiment outcomes.
- Store exposure records in your warehouse with the columns listed above.

## Create Exposure SQL Models

### Write your SQL

Exposure SQL Models query exposure data in your warehouse. For example:

```sql
SELECT
  user_id,
  exposed_at,
  experiment_id,
  variant_id,
  customer_tier
FROM analytics.experiment_exposures
```

To create an Exposure SQL Model:

1. Navigate to {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Exposure SQL Models{{< /ui >}} in Datadog Product Analytics.
1. Click {{< ui >}}Create Exposure SQL Model{{< /ui >}}.
1. Enter a SQL query that returns the required columns. Column names in your query do not need to match the Datadog field names.
1. Click {{< ui >}}Run{{< /ui >}} to preview your data.

### Map columns to Datadog

1. In the mapping panel on the right, map each query column to the corresponding Datadog field (Subject Key, Timestamp, Experiment ID, Variant ID, and optional split-by properties).
1. Click {{< ui >}}Create Exposure SQL Model{{< /ui >}} to save the model.

{{< img src="/product_analytics/experiment/exposure-sql/create-exposure-sql-model.png" alt="The Create Exposure SQL Model page showing a SQL editor with an example exposure query and a mapping panel that maps query columns to Datadog fields." style="width:80%;" >}}

For experiments with [identity resolution][6], include both identifiers in the model output and map them under {{< ui >}}Subject columns{{< /ui >}}. Keep rows where the additional identifier is unknown so those participants remain in the experiment population.

For large exposure tables, use [SQL template variables][5] to push Datadog's date filters into your query and reduce the amount of data your warehouse scans on each run.

### Configure flag discovery

Flag discovery scans an Exposure SQL Model for distinct experiment and variant values and lists them in the feature flag selector. It scans the model daily, after you save it, and when you click {{< ui >}}Refresh List{{< /ui >}}.

Flag discovery is on by default for new models. To change the default for your organization, contact [Datadog support][8]. A changed default applies only to models created afterward. Existing models keep their current setting.

To turn flag discovery off for a model, clear the {{< ui >}}Scan this model daily for new flag keys{{< /ui >}} checkbox, which is on both the create and edit pages of the model, and then save the model. Turning flag discovery off stops these scans, but it does not affect experiment results or their [update schedule](#update-schedule). When you turn flag discovery back on, it resumes from the last successful scan. If the model has never been scanned, it scans the model's available history.

## Create experiments using Exposure SQL Models

The feature flag selector lists experiment IDs found by [flag discovery](#configure-flag-discovery). If an experiment ID isn't listed, for example because flag discovery is off for its model, enter it manually.

To [create an experiment][4] with warehouse exposures:

1. On the experiment setup page, open the feature flag selector.
1. Select a warehouse experiment ID from the list, or enter an experiment ID manually if it does not appear in the latest scan.

{{< img src="/product_analytics/experiment/exposure-sql/manually-add-flag.png" alt="The feature flag selection modal with a text field to manually enter an experiment ID that was not found in the latest warehouse scan." style="width:80%;" >}}

3. Select the Exposure SQL Model that tracks the flag.

{{< img src="/product_analytics/experiment/exposure-sql/select-exposure-sql.png" alt="The experiment setup page with a dropdown to select which Exposure SQL Model tracks a manually entered experiment ID." style="width:80%;" >}}

## How Datadog computes results

After you create an experiment from an Exposure SQL Model, Datadog runs a data pipeline that:

1. Filters exposures to the relevant experiment and time frame.
1. Deduplicates by subject (user) and removes users exposed to multiple variants.
1. Joins exposures to metric events that occurred after exposure, by user and timestamp.
1. Aggregates to the user level and applies winsorization (caps extreme metric values to reduce variance).
1. Aggregates to the variant level and computes summary statistics, including mean and variance.

### Update schedule

Datadog updates experiment results nightly. To refresh results immediately, open the experiment overview page and click {{< ui >}}Run an update now{{< /ui >}}.

{{< img src="/product_analytics/experiment/exposure-sql/manual-trigger.png" alt="The experiment results overview page with the Run an update now button highlighted." style="width:80%;" >}}

To view a simplified version of the pipeline logic, click {{< ui >}}Copy SQL{{< /ui >}} on any warehouse metric.

{{< img src="/product_analytics/experiment/exposure-sql/copy-sql.png" alt="The experiment results page with the Copy SQL button highlighted on a warehouse metric." style="width:80%;" >}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /feature_flags/
[2]: /experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /experiments/guide/connecting_a_data_warehouse/
[4]: /experiments/plan_and_launch_experiments/
[5]: /experiments/concepts/sql_template_variables/
[6]: /experiments/concepts/identity_resolution/
[7]: /feature_flags/guide/record_exposures_in_your_own_data_store/
