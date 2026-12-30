---
title: Reading Experiment Results
description: Read and understand the results of your experiments.
aliases:
  - /product_analytics/experimentation/reading_results/
further_reading:
- link: "/product_analytics/analytics_explorer/"
  tag: "Documentation"
  text: "Analytics Explorer"
- link: "/experiments/diagnostics/"
  tag: "Documentation"
  text: "Experiment Diagnostics"
- link: "https://www.datadoghq.com/blog/datadog-product-analytics/"
  tag: "Blog"
  text: "Make data-driven design decisions with Product Analytics"
---

## Overview

After you [launch an experiment][1], the experiment results page is the central place to analyze it. From this page, you can:

- **Measure metrics**: Review scorecards that compare control and treatment performance on your decision metrics.
- **Analyze results further**: Break metric lift down by user segments or plot lift over time to understand how your change performed across cohorts.
- **Inspect session replays**: Open individual user session replays to see how specific users experienced each variant.
- **Document learnings**: Record a hypothesis and a summary of conclusions for your team.

## Results summary

The top of the experiment results page summarizes the experiment's status and includes:

- {{< ui >}}Diagnostics{{< /ui >}}: The result of the experiment diagnostics checks.
- {{< ui >}}Duration{{< /ui >}}: How much of the planned duration has passed.
- {{< ui >}}Primary metric{{< /ui >}}: How the primary metric changed.
- {{< ui >}}Exposures{{< /ui >}}: The number of exposures over time.

{{< img src="/product_analytics/experiment/exp_reading_scorecard_v2.png" alt="The experiment results page with a Ready for Decision summary and a Decision Metrics table of control and treatment values, relative lift, and confidence intervals." style="width:90%;" >}}

### Experiment diagnostics

Datadog runs [experiment diagnostics][9] with experiment analysis to check exposure data, metric data, randomization, and analysis health. Review diagnostic warnings before interpreting results, especially when a metric is missing, unexpectedly zero, or marked with a warning.

## Metric scorecard

The {{< ui >}}Decision Metrics{{< /ui >}} table shows a scorecard for each decision metric. Each row compares one metric between the treatment and control variants and includes:

- **Control and treatment values**: The average per-subject metric value in each variant.
- **Relative lift**: The percent change in that average between treatment and control.
- **Confidence interval**: A range of lift values consistent with the observed data, shown as a bar centered on the relative lift estimate.

The width and interpretation of the confidence interval depend on the experiment's configured [analysis method][2].

Use the lift dropdown above the scorecard to switch views:

- {{< ui >}}Relative lift{{< /ui >}} (default): The lift as a percentage of the control value.
- {{< ui >}}Absolute lift{{< /ui >}}: The lift in the metric's own units (Treatment − Control).
- {{< ui >}}Global lift{{< /ui >}}: The estimated effect of rolling out the treatment to all eligible users. See the [Global lift](#global-lift) section.
- {{< ui >}}Statistical details{{< /ui >}}: Additional statistics for the experiment's analysis method. See the [Statistical details](#statistical-details) section.

{{% collapse-content title="How metrics are calculated" level="h4" expanded=false id="how-metrics-are-calculated" %}}

Datadog analyzes experiments at the **subject** level—the unit you configured when you set up the experiment, typically a user. Datadog computes a metric value for each enrolled subject (for example, revenue per user or whether the user completed a signup). These per-subject values form a distribution for each variant. Datadog's statistical engine then compares these distributions between control and treatment.

**Relative lift** measures how much the treatment shifted the average per-subject metric value compared to the control:

```
Relative lift = (Treatment − Control) / Control
```

A relative lift of 10% means the treatment group's average per-subject value is 10% higher than the control group's average. Negative lift means the treatment performed worse on average.

{{% /collapse-content %}}

### Confidence intervals

The confidence interval is a range of lift values that are consistent with the observed data. The true lift could fall outside this range, but values inside the interval are more consistent with what the experiment measured.

- If the **entire interval is above zero**, the result is statistically significant in the positive direction. An improvement at least this large is unlikely to occur if there is no true effect.
- If the **entire interval is below zero**, the result is statistically significant in the negative direction. The treatment likely reduced the metric.
- If the **interval crosses zero**, the result is not statistically significant. The result is consistent with a true effect of zero.

Use the interval width as an indicator of precision: a narrower interval means a more precise estimate of lift; a wider interval means more uncertainty, often because the sample is smaller or the metric is noisy.

If [multiple testing correction][8] is enabled, confidence intervals are wider because Datadog controls the family-wise error rate across the experiment's metric and treatment-variant comparisons.

### Global lift

Experiments typically enroll only a subset of eligible users. The {{< ui >}}Global lift{{< /ui >}} view estimates how rolling out the treatment to all eligible users would affect your overall metric totals. See [Global Lift][7] for the full methodology.

{{< img src="/product_analytics/experiment/exp_reading_global_lift_v2.png" alt="The Decision Metrics table with Global lift selected in the lift dropdown, which is highlighted. For each metric, the table shows control and treatment values, relative lift, coverage, and global lift." style="width:90%;" >}}

For each metric, the {{< ui >}}Global lift{{< /ui >}} view displays:

- **Control and treatment values**: The average per-subject metric value in each variant—the same values shown in the {{< ui >}}Relative lift{{< /ui >}} view.
- **Relative lift**: The experiment's local lift, also shown in the {{< ui >}}Relative lift{{< /ui >}} view.
- **Coverage**: The estimated proportion of your global metric total associated with the experiment's eligible population (excluding the effect of the experiment).
- **Global lift**: The estimated change to your overall metric totals if the treatment were released to all eligible users. Datadog calculates global lift as the product of coverage and the experiment's local (relative) lift.

### Statistical details

The {{< ui >}}Statistical details{{< /ui >}} view shows additional statistics for the experiment's [analysis method][2], beyond the group means and lift estimates. When [CUPED][15] is on, the statistics use the CUPED-adjusted results. See [Lift and Interval Calculations][12] and [Expected Regret and EVSI][13] for the full methodology.

For fixed-sample, sequential, and sequential hybrid analysis, the view includes:

- **Standard Error**: The standard error of the relative lift estimate, in percentage points. A smaller value means a more precise estimate.
- **p-value**: Smaller values mean stronger evidence of a real effect. For the technical interpretation for each analysis method, see [Lift and Interval Calculations][14].
- **z-score**: The number of standard errors between the lift estimate and zero. The sign shows the direction of the change, not whether it is desirable.

For Bayesian analysis, the view includes:

- **Prob. Beats Control**: The posterior probability that the treatment moves the metric in the desired direction.
- **Min. Expected Regret**: The lift you lose if the better-looking variant turns out to be the wrong choice, averaged over the chance that it is. Datadog shows it as a percentage of the control value.
- **EVSI**: The expected value of sample information, as a percentage of the control value. EVSI quantifies how much the minimum expected regret would decrease if the experiment kept running at its recent traffic. If EVSI is small compared with the minimum expected regret, collecting more data is expected to add little value. The column heading's tooltip shows the period and traffic that Datadog assumes.

A dash (—) means that a statistic isn't available. For EVSI, hover over the dash to see why.

## Exploring results

From the metric scorecard, hover over a metric name to view exploration options. The options available depend on your metric's data source.

### Chart

Click {{< ui >}}Chart{{< /ui >}} on any metric to open an interactive visualization of how a metric performed during the experiment. Within the chart, you can:

- **Split by segmentation properties**: Use the {{< ui >}}Split by{{< /ui >}} dropdown to compare lift across cohorts such as device type or user tier. Properties reflect subject attributes at the initial time of exposure.
- **Plot lift over time**: Set {{< ui >}}Visualization{{< /ui >}} to {{< ui >}}Time series{{< /ui >}}, then use the {{< ui >}}X-axis{{< /ui >}} dropdown to plot lift by {{< ui >}}Experiment dates{{< /ui >}} or by {{< ui >}}Time since assignment{{< /ui >}}.
- **Add filters**: Click {{< ui >}}Add Filter{{< /ui >}} to narrow the chart to a specific subset of subjects.
- **Switch lift types**: Use the {{< ui >}}Lift calculation{{< /ui >}} dropdown to switch between relative lift and absolute lift.
- **Turn CUPED on or off**: Use the {{< ui >}}CUPED{{< /ui >}} dropdown to compare [CUPED][15]-adjusted results with unadjusted results.

Splitting by a property such as country shows whether the treatment affected some cohorts differently than others.

{{< img src="/product_analytics/experiment/exp_segment_view_v2.png" alt="The Chart view for a Revenue metric split by Country, showing a column chart of relative lift with confidence intervals and a table of CUPED-adjusted lift per country." style="width:90%;" >}}

### Copy SQL

For [warehouse-native metrics][3], click {{< ui >}}Copy SQL{{< /ui >}} to copy a simplified version of the pipeline logic Datadog used to calculate the result. Paste the query into your warehouse to audit the result or run follow-up analysis.

{{< img src="/product_analytics/experiment/exposure-sql/copy-sql.png" alt="The experiment results page with the Copy SQL button highlighted on a warehouse metric." style="width:90%;" >}}

### Replays

For metrics built on [RUM][4] or [Product Analytics][5] data, click {{< ui >}}Replays{{< /ui >}} to watch [session replays][6] for users enrolled in the experiment. Review how subjects in each variant experienced the product.

## Holdout results

For a [holdout][10], the scorecard compares users who receive the shipped changes from the included experiments against a control group that keeps the original experiences. Holdout results come in two stages:

- **Preliminary results**: An early, directional read while changes are still rolling out. These results do not reflect the full combined effect.
- **Primary analysis**: The combined effect of all shipped changes, measured during the holdout's analysis phase.

For more information, see [Interpret results][11].

## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[1]: /experiments/plan_and_launch_experiments
[2]: /experiments/statistics/analysis_methods
[3]: /experiments/guide/connecting_a_data_warehouse/
[4]: /real_user_monitoring/
[5]: /product_analytics/
[6]: /session_replay/
[7]: /experiments/global_lift/
[8]: /experiments/statistics/multiple_testing_correction
[9]: /experiments/diagnostics/
[10]: /experiments/holdouts/
[11]: /experiments/holdouts/#interpret-results
[12]: /experiments/statistics/lift_and_interval_calculations/
[13]: /experiments/statistics/expected_regret_and_evsi/
[14]: /experiments/statistics/lift_and_interval_calculations/#calculate-the-interval
[15]: /experiments/statistics/cuped/
