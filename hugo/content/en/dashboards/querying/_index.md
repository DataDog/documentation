---
title: Querying
aliases:
  - /graphing/using_graphs/
description: Query your data to gain insight
further_reading:
- link: "https://learn.datadoghq.com/courses/building-better-dashboards"
  tag: "Learning Center"
  text: "Building Better Dashboards"
---

## Overview

Whether you are using metrics, logs, traces, monitors, dashboards, notebooks, etc., all graphs in Datadog have the same basic functionality. This page describes querying with the graphic editor. Advanced users can create and edit graphs with JSON. To learn more, see [Graphing with JSON][1].

You can query using the graph editor on the Dashboards or Notebooks pages, or you can use {{< ui >}}Quick Graphs{{< /ui >}} available on any page. Open Quick Graphs by pressing `G` on any page. To learn more, see the [Quick Graphs Guide][2].

## Graphing editor

On widgets, open the graphing editor by clicking on the pencil icon in the upper right corner. The graphing editor has the following tabs:

* {{< ui >}}Share{{< /ui >}}: Embed the graph on any external web page.
* {{< ui >}}JSON{{< /ui >}}: A more flexible editor, which requires knowledge of the graph definition language.
* {{< ui >}}Edit{{< /ui >}}: The default UI tab for graphing options.

When you first open the graphing editor, you are on the {{< ui >}}Edit{{< /ui >}} tab. Here, you can use the UI to choose most settings. Here is an example:

{{< img src="dashboards/querying/references-graphing-edit-window-with-y-2.png" alt="The graph editor with two metric queries, postgresql.rows_returned and postgresql.rows_fetched, displayed as a timeseries graph." style="width:100%;" >}}

## Configuring a graph

To configure your graph on dashboards, follow this process:

1. [Select the visualization](#select-your-visualization)
2. [Define the metric](#define-the-metric)
3. [Filter your metric](#filter)
4. [Configure the time aggregation](#configure-the-time-aggregation)
5. [Configure the space aggregation](#configure-the-space-aggregation)
6. [Apply function](#advanced-graphing)
7. [Title the graph](#create-a-title)

### Select your visualization

Select your visualization from the available [widgets][3].

### Define the metric

Choose the metric to graph by searching or selecting it from the dropdown next to {{< ui >}}Metric{{< /ui >}}. If you don't know which metric to use, the metric dropdown provides additional information, including the `unit`, `type`, `interval`, `description`, `tags`, and number of `tag values`.

You may also see Datadog or OpenTelemetry source indicators. If your environment uses both, you can use Datadog's [Telemetry source][19] query modifier to [Query Across Datadog and OpenTelemetry Metrics][18] in a single graph.

{{< img src="dashboards/querying/metric_dropdown.png" alt="The metric selector dropdown, showing a list of metrics and the unit, type, interval, description, and tags for the highlighted metric." responsive="true" style="width:100%;">}}

Explore your metrics further with the [Metrics Explorer][4], a [Notebook][5], or see a list of metrics on the [Metrics Catalog][6] page.

### Filter

Your chosen metric can be filtered by host or tag using the {{< ui >}}from{{< /ui >}} dropdown to the right of the metric. The default filter is *(everywhere)*.

{{< img src="dashboards/querying/filter-3.png" alt="A metric query whose 'from' field filters on the $app template variable or the env:prod tag." style="width:100%;" >}}

- Use [advanced filtering][7] within the `from` dropdown to evaluate boolean filtered or wildcard filtered queries.
- Filter queries dynamically, using Template Variables. Add the `$` with the tag key and the graph automatically applies the tag you choose in the template variable dropdown. For more information, see the [Template Variable documentation][8].

To learn more about tags, see the [Tagging documentation][9].

### Aggregate and rollup

#### Aggregation method

Aggregation method is next to the filter dropdown. This defaults to `avg by` but you can change the method to `max by`, `min by`, or `sum by`. In most cases, the metric has many values for each time interval, coming from many hosts or instances. The aggregation method chosen determines how the metrics are aggregated into a single line.

#### Configure the time aggregation

Regardless of the options chosen above, there is always some aggregation of data due to the physical size constraints of the window holding the graph. If a metric is updated every second, and you are looking at 4 hours of data, you need 14,400 points to display everything. Each graph displayed has about 300 points shown at any given time. Therefore, each point displayed on the screen represents 48 data points.

In practice, metrics are collected by the Agent every 15-20 seconds. So one day's worth of data is 4,320 data points. If you display a day's worth of data on single graph, Datadog automatically rolls up the data. For more details on time aggregation, see the [Metrics Introduction][10]. See the [Rollup][11] documentation to learn more about the rollup intervals and how Datadog automatically rolls up data points.

To manually rollup the data, use the [rollup function][12]. Click the sigma icon to add a function and select `rollup` from the dropdown menu. Then choose how you want to aggregate the data and the interval in seconds.

This query creates a single line that represents the total available disk space, on average, across all machines rolled up in one minute buckets:

{{< img src="dashboards/querying/references-graphing-rollup-example-minutes.png" alt="A query for the system.disk.free metric across all hosts, with a rollup that averages values every 1 minute." style="width:100%;">}}

When switching to the JSON view, the query looks like this:

```text
"query": "avg:system.disk.free{*}.rollup(avg, 60)"
```

The full JSON looks like this:

```text
{
    "viz": "timeseries",
    "requests": [
        {
            "formulas": [
                {
                    "formula": "query1"
                }
            ],
            "queries": [
                {
                    "data_source": "metrics",
                    "name": "query1",
                    "query": "avg:system.disk.free{*}.rollup(avg, 60)"
                }
            ],
            "response_format": "timeseries",
            "type": "line",
            "style": {
                "palette": "dog_classic",
                "type": "solid",
                "width": "normal"
            }
        }
    ],
    "yaxis": {
        "scale": "linear",
        "min": "auto",
        "max": "auto",
        "include_zero": true,
        "label": ""
    },
    "markers": []
}
```

For more about using the JSON view, see [Graphing with JSON][1].

#### Configure the space aggregation

Next to the aggregation method dropdown, choose what constitutes a line or grouping on a graph. For example, if you choose `host`, there is a line for every `host`. Each line is made up of the selected metric on a particular `host` aggregated using the chosen method.

Additionally, you can click the tags in the metric dropdown used for [defining the metric](#define-the-metric) to group and aggregate your data.

### Nested Queries

Datadog's nested queries feature allows you to add additional layers of time and/or space aggregation on the results of existing metric queries. This advanced query capability also allows you to compute percentiles and standard deviations on aggregated query results of count/rate/gauge type metrics and access higher resolution queries over historical time frames.

For more information, see the [Nested Queries][13] documentation.


### Advanced graphing

Depending on your analysis needs, you may choose to apply other mathematical functions to the query. Examples include rates and derivatives, smoothing, and others. See the [list of available functions][14].

Datadog also supports the ability to graph your metrics, logs, traces, and other data sources with various arithmetic operations and comparison functions. Use `+`, `-`, `/`, `*`, `minimum()`, and `maximum()` to modify the values displayed on your graphs. This syntax allows for both integer values and arithmetic using multiple metrics.

To graph metrics separately, use the comma (`,`). For example, `a, b, c`.

**Note**: Queries using commas are only supported in visualizations; they do not work on monitors. Use [boolean operators][15] or arithmetic operations to combine multiple metrics in a monitor.

{{% collapse-content title="Metric arithmetic using an integer" level="h4" %}}

Modify the displayed value of a metric on a graph by performing an arithmetic operation. For example, to visualize the double of a specific metric, click the {{< ui >}}Advanced...{{< /ui >}} link in the graph editor. Then enter your arithmetic in the `Formula` box; in this case: `a * 2`:

{{< img src="dashboards/querying/arithmetic_4.png" alt="A timeseries graph of the formula a*2, which doubles the system.disk.free metric query." style="width:75%;" >}}
{{% /collapse-content %}}

{{% collapse-content title="Arithmetic between two metrics" level="h4" %}}

Visualize the percentage of a metric by dividing one metric over another, for example:

```text
jvm.heap_memory / jvm.heap_memory_max
```

Use the {{< ui >}}Advanced...{{< /ui >}} option in the graph editor and select {{< ui >}}Add Query{{< /ui >}}. Each query is assigned a letter in alphabetical order: the first metric is represented by `a`, the second metric is represented by `b`, etc.

Then in the `Formula` box, enter the arithmetic (`a / b` for this example). To show only the formula result, see [Hide a query from the visualization](#hide-a-query-from-the-visualization).

{{< img src="dashboards/querying/arithmetic_5.png" alt="A timeseries graph of the formula a/b, which divides jvm.heap_memory by jvm.heap_memory_max." style="width:75%;" >}}

Here is another example showing how you can graph the ratio between `error` logs and `info` logs.

```text
status:error / status:info
```

{{< img src="dashboards/querying/arithmetic_6.png" alt="A timeseries graph of the formula a/b, which divides the count of error logs by the count of info logs." style="width:75%;" >}}

**Note**: Formulas are not lettered. Arithmetic cannot be done between formulas.
{{% /collapse-content %}}

#### Hide a query from the visualization

When a widget has multiple queries and a formula, you can hide individual queries so only the formula result appears on the graph. Click the query's letter label to toggle its visibility on the graph. A blue label indicates the query is displayed; a grey label indicates it is hidden. The hidden query is still used in the formula calculation.

{{% collapse-content title="Minimum or maximum between queries" level="h5" %}}

Use `minimum()` and `maximum()` to compare metric queries point by point and return the lower or higher value at each timestamp. For metric queries, you can compare two or more inputs. For example, enter `maximum(a, b, c)` in the `Formula` box to compare three queries.

**Note**: Using `min()` and `max()` for arithmetic comparison is deprecated. Use `minimum()` and `maximum()` instead. This deprecation applies only to arithmetic comparison syntax. Aggregation methods such as `min by`, `max by`, and nested-query aggregation with `min` and `max` are unchanged.

Here is an example using `maximum()` to find the maximum CPU usage between two availability zones.

```text
maximum(system.cpu.user{availability-zone:us-east-1a}, system.cpu.user{availability-zone:us-east-2a})
```

{{< img src="dashboards/querying/minmax_metrics_example-2.png" alt="A timeseries graph of the formula maximum(a, b), which shows the higher system.cpu.user value between two availability zones." style="width:75%;" >}}

Additionally, you can also calculate the minimum between two queries on different products. Here is another example using `minimum()` to find the minimum between logs with error statuses and warning statuses.

```text
minimum(status:error, status:warn)
```

{{< img src="dashboards/querying/minmax_logs_platform_example.png" alt="A timeseries graph of the formula min(a, b), which shows the lower count between error logs and warning logs." style="width:75%;" >}}
{{% /collapse-content %}}

{{% collapse-content title="Mean across metric queries" level="h5" %}}

Use `mean()` to calculate the arithmetic mean of metric queries point by point. For example, enter `mean(a, b, c)` in the `Formula` box to average three queries. This is equivalent to `((a + b) + c) / 3`.

This calculation averages the query values at each timestamp, rather than over the selected time window. The divisor is always the number of inputs, including inputs with missing values.

For more examples and missing-value behavior, see [Mean](/dashboards/functions/arithmetic/#mean) and [Minimum and maximum](/dashboards/functions/arithmetic/#minimum-and-maximum).

{{% /collapse-content %}}

{{% collapse-content title="time() function" level="h5" %}}

The `time()` function returns the Unix time in seconds as a timeseries, based on the queried time range. Use it in formulas to compare a metric's timestamp against the present, which helps monitor data freshness or calculate time until an expiration.

For example, to calculate the time elapsed in seconds since the last reported backup, you can use `time()` to find the difference between the present and the timestamp of the backup metric.

```text
time() - max:backup.last_completed_timestamp{*}
```
**Note**: Because `time()` is in seconds, match it to the units of the field you compare against. Metric timestamps are typically in seconds, but log and event timestamps (such as `@timestamp`) are in Unix milliseconds. Subtracting across units, as in `time() - max:@timestamp`, produces a large negative result. Convert one side so both use the same unit.

To return the elapsed time in seconds, divide the millisecond field by 1000:

```text
time() - (max:@timestamp / 1000)
```

To return the result in milliseconds, multiply `time()` by 1000:

```text
1000 * time() - max:@timestamp
```

`time()` is available only within a formula, so include it in the formula expression rather than adding it as a separate query.

`time()` uses the queried time range rather than the current time. In timeseries widgets, it returns the timestamp of each point. In scalar widgets, such as query value and table widgets, it returns the end of the selected time range. For an accurate "time since" calculation in a scalar widget, use a live time range rather than a paused or fixed one.

{{< img src="dashboards/querying/time-function-example.png" alt="A table widget listing branches, when each was last seen, and the minutes elapsed since then, calculated with the time() function." style="width:100%;" >}}

{{% /collapse-content %}}

### Create an alias

You can create a custom alias for your data sources to make it easier for your users to interpret the graph results.

{{< img src="dashboards/querying/custom_alias.png" alt="A formula a/b with custom aliases: 'Error Logs' and 'Info Logs' for the queries, and 'Error/Info' for the formula, which also labels the graph." style="width:75%;" >}}

### Create a title

If you do not enter a title, one is automatically generated based on your selections. However, it is recommended that you create a title that describes the purpose of the graph.

### Save

Click {{< ui >}}Done{{< /ui >}} to save your work and exit the editor. You can always come back to the editor to change the graph. If you make changes you don't want to save, click {{< ui >}}Cancel{{< /ui >}}.

## Additional options

### Event overlays

{{< img src="/dashboards/querying/event_overlay_example.png" alt="Two timeseries widgets with event overlays: error counts by version with merge events shown as vertical lines, and CI job duration by branch with merge events shown as a colored band." style="width:100%;" >}}

View event correlations by using the {{< ui >}}Event Overlays{{< /ui >}} section in the graphing editor for the [Timeseries][16] visualization. In the search field, enter any text or structured search query. Events search uses the [logs search syntax][17].

The event overlay supports all data sources. This allows for easier correlation between business events and data from any Datadog service.

With the event overlay, you can quickly see how actions within the organization impact application and infrastructure performance. Here are some example use cases:
- RUM error rates with deployment events overlaid
- Correlating CPU usage with events related to provisioning extra servers
- Correlating egress traffic with suspicious login activity
- Correlating any timeseries data with monitor alerts to ensure that Datadog has been configured with the appropriate alerts


### Split graph

With split graphs, you can see your metric visualizations broken out by tags.

{{< img src="dashboards/querying/split_graph_beta.png" alt="The Split Graph tab, showing container.cpu.usage as a separate graph for each of the top 6 services." style="width:100%;" >}}

1. Access this feature through the {{< ui >}}Split Graph{{< /ui >}} tab when viewing graphs.
1. You can change the {{< ui >}}sort by{{< /ui >}} metric to see the relationship between the data you are graphing and other metrics.
1. Limit the number of graphs that are displayed by changing the {{< ui >}}limit to{{< /ui >}} value.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /dashboards/graphing_json/
[2]: /dashboards/guide/quick-graphs/
[3]: /dashboards/widgets/
[4]: https://app.datadoghq.com/metric/explorer
[5]: https://app.datadoghq.com/notebook/list
[6]: https://app.datadoghq.com/metric/catalog
[7]: /metrics/advanced-filtering/
[8]: /dashboards/template_variables/
[9]: /getting_started/tagging/
[10]: /metrics/#time-aggregation
[11]: /dashboards/functions/rollup/#rollup-interval-enforced-vs-custom
[12]: /dashboards/functions/rollup/
[13]: /metrics/nested_queries/
[14]: /dashboards/functions/#function-types
[15]: /metrics/advanced-filtering/#boolean-filtered-queries
[16]: /dashboards/widgets/timeseries/#event-overlay
[17]: /logs/explorer/search_syntax/
[18]: /metrics/open_telemetry/query_metrics
[19]: /dashboards/functions/telemetry_source/
