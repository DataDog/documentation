---
description: Learn how to use the Filter processor to send only logs, metrics, or
  traces that match a filter query to the next step in the pipeline.
disable_toc: false
further_reading:
- link: /getting_started/search/
  tag: Documentation
  text: Getting Started with Search in Datadog
- link: /logs/explorer/search_syntax/
  tag: Documentation
  text: Log Management Search Syntax
products:
- icon: logs
  name: Logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
- icon: metrics
  name: Metrics
  url: /observability_pipelines/configuration/?tab=metrics#pipeline-types
title: Filter Processor
---
{{< product-availability >}}

## Overview {#overview}

This processor sends all logs or metrics that match the filter query to the next step in the pipeline. Events that do not match the filter query are dropped and are not sent to any subsequent processors or destinations.

**Note**: For all other processor queries, events that don't match the query are sent to the subsequent step in the pipeline. They are not dropped.

## Setup {#setup}

To set up the filter processor:

- Define a {{< ui >}}filter query{{< /ui >}}. See [Logs Search Syntax][1] or [Metrics Search Syntax][2] for more information.
  - Events that match the query are sent to the next component.
  - Events that don't match the query are dropped.

## Health metrics {#health-metrics}

For [component metrics][3] and [processor buffer metrics][4] emitted by all processors, see the [Pipelines Usage Metrics][5] documentation. To filter or group by Filter processor metrics, use the tag `component_type:opw_filter`.

[1]: /ko/observability_pipelines/search_syntax/logs
[2]: /ko/observability_pipelines/search_syntax/metrics
[3]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[4]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#processor-buffer-metrics
[5]: /ko/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/


## Further reading {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}