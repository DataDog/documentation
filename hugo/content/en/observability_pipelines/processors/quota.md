---
title: Quota Processor
description: Learn how to use the Quota processor to measure logging traffic and keep, drop, or route logs after hitting your daily quota.
disable_toc: false
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

The quota processor measures the logging traffic for logs that match the filter you specify. It uses a fixed 24-hour window that resets at midnight UTC. When the configured daily quota is met inside the window, the processor can either keep or drop additional logs, or send them to a storage bucket. For example, you can configure this processor to drop new logs or trigger an alert without dropping logs after the processor has received 10 million events from a certain service in the last 24 hours.

You can also use field-based partitioning, such as `service`, `env`, `status`. Each unique fields uses a separate quota bucket with its own daily quota limit. See [Partition example](#partition-example) for more information.

**Note**: The pipeline uses the name of the quota to identify the same quota across multiple Remote Configuration deployments of the Worker.

### How quotas are counted

- When the quota unit is `Volume`, each log is measured by its estimated JSON-encoded size, not by the number of bytes the Worker received. As a result, the volume counted by the quota can differ from the volume reported by your source or your log ingestion usage.
- A quota's count is identified by the quota name, the unit (`Events` or `Volume`), and the partition values. This means:
    - If you rename a quota or change its unit, the count restarts at zero.
    - If two quota processors in the same pipeline have the same name and unit, they share the same count.

### Limits

- Each pipeline can have up to 1000 buckets. The limit applies to all quota processors in the pipeline combined. An unpartitioned quota uses one bucket, and a partitioned quota uses one bucket for each unique combination of partition values. If you need to increase the bucket limit, [contact support][5].
    - When the pipeline reaches the bucket limit, logs that would add a bucket are dropped by default. Logs that belong to existing buckets are not affected. To keep these logs or send them to the overflow destination instead, set the `too_many_buckets_action` option using the [Observability Pipelines API][10].
    - When a log is dropped because of the bucket limit, the Worker prints `Event discarded due to too many buckets` warnings. Use the `pipelines.quotas_usage` metric to monitor how close the pipeline is to the bucket limit.
- The quota processor is synchronized across all Workers running the same pipeline. For the synchronization, there is a default rate limit of 100 Workers per organization (300 for worker versions 2.16+). When there are more than this limit of Workers for an organization:
    - The processor continues to run, but does not sync correctly with the other Workers, which can result in logs being sent after the quota limit has been reached.
    - The Worker prints `Failed to sync quota state` errors.
    - [Contact support][5] if you want to increase the default number of Workers per organization.
- Each Worker synchronizes its counts with the other Workers approximately every 15 seconds. Between synchronizations, each Worker enforces the quota using the last synchronized count plus the logs it has processed locally. The limit set on the processor can therefore be overshot, depending on the number of Workers and the logs throughput. Datadog recommends setting a limit that is at least one order of magnitude higher than the volume of logs that the processor is expected to receive per minute. You can use a throttle processor with the quota processor to control these short bursts by limiting the number of logs allowed per minute.
    - If synchronization fails, each Worker continues to enforce the quota using its last synchronized count and its local count, and retries on the next synchronization. The overshoot can be larger while synchronization is failing, because each Worker allows logs without accounting for the other Workers' traffic.
    - A newly started Worker does not have the synchronized count until its first synchronization completes.

## Setup

To set up the quota processor:
1. Enter a name for the quota processor. The name must:
    - Be 1 to 199 characters long.
    - Start with a letter.
    - Contain only letters, numbers, and the characters `_`, `-`, `:`, `.`, and `/`.
1. Define a {{< ui >}}filter query{{< /ui >}}. Only logs that match the specified filter query are counted toward the daily limit. See [Search Syntax][6] for more information.
    - Logs that match the quota filter and are within the daily quota are sent to the next step in the pipeline.
    - Logs that do not match the quota filter are sent to the next step of the pipeline.
1. In the {{< ui >}}Unit for quota{{< /ui >}} dropdown menu, select if you want to measure the quota by the number of `Events` or by the `Volume` in bytes.
1. Set the daily quota limit and select the unit of magnitude for your desired quota.
1. Optional: Click {{< ui >}}Add Field{{< /ui >}} if you want to set a quota on a specific service or region field.
   1. Enter the field name you want to partition by. See the [Partition example](#partition-example) for more information.
      1. Select the {{< ui >}}Ignore when missing{{< /ui >}} if you want the quota applied only to events that match the partition. See the [Ignore when missing example](#example-for-the-ignore-when-missing-option) for more information.
      1. Optional: Click {{< ui >}}Overrides{{< /ui >}} if you want to set different quotas for the partitioned field.
         - Click {{< ui >}}Download as CSV{{< /ui >}} for an example of how to structure the CSV.
         - Drag and drop your overrides CSV to upload it. You can also click {{< ui >}}Browse{{< /ui >}} to select the file to upload it. See the [Overrides example](#overrides-example) for more information.
   1. Click {{< ui >}}Add Field{{< /ui >}} if you want to add another partition.
1. In the {{< ui >}}When quota is met{{< /ui >}} dropdown menu, select if you want to {{< ui >}}drop events{{< /ui >}}, {{< ui >}}keep events{{< /ui >}}, or {{< ui >}}send events to overflow destination{{< /ui >}}, when the quota has been met.
   - If you select {{< ui >}}keep events{{< /ui >}}, logs continue through the pipeline after the quota is met. To get alerted when the quota is met, create a [metric monitor][1] on the `pipelines.quota_reached_events_total` metric, which counts logs received after the quota is met regardless of the action you select.
   1. If you select {{< ui >}}send events to overflow destination{{< /ui >}}, an overflow destination is added with the following cloud storage options: **Amazon S3**, **Azure Blob**, and **Google Cloud**.
   1. Select the cloud storage you want to send overflow logs to. See the setup instructions for your cloud storage: [Amazon S3][2], [Azure Blob Storage][3], or [Google Cloud Storage][4].

### Examples

#### Partition example

Use {{< ui >}}Partition by{{< /ui >}} if you want to set a quota on a specific service or region. For example, if you want to set a quota for 10 events per day and group the events by the `service` field, enter `service` into the {{< ui >}}Partition by{{< /ui >}} field.

#### Example for the "ignore when missing" option

Select {{< ui >}}Ignore when missing{{< /ui >}} if you want the quota applied only to events that match the partition. For example, if the Worker receives the following set of events:

```
{"service":"a", "source":"foo", "message": "..."}
{"service":"b", "source":"bar", "message": "..."}
{"service":"b", "message": "..."}
{"source":"redis", "message": "..."}
{"message": "..."}
```

And the {{< ui >}}Ignore when missing{{< /ui >}} is selected, then the Worker:
- creates a set for logs with `service:a` and `source:foo`
- creates a set for logs with `service:b` and `source:bar`
- ignores the last three events

The quota is applied to the two sets of logs and not to the last three events. A log is ignored if it is missing any of the partition fields, and ignored logs are sent to the next step in the pipeline without being counted toward the quota.

If the {{< ui >}}Ignore when missing{{< /ui >}} is not selected, the quota is applied to all five events. A missing field is treated as the value `undefined`, so logs that are missing the same fields share a set. In this example, the Worker creates five sets:
- `service:a` and `source:foo`
- `service:b` and `source:bar`
- `service:b` and `source:undefined`
- `service:undefined` and `source:redis`
- `service:undefined` and `source:undefined`

#### Overrides example

If you are partitioning by `service` and have two services: `a` and `b`, you can use overrides to apply different quotas for them. For example, if you want `service:a` to have a quota limit of 5,000 bytes and `service:b` to have a limit of 50 events, the override rules look like this:

| Service | Type   | Limit |
| ------- | ------ | ----- |
|  `a`    | Bytes  | 5,000 |
|  `b`    | Events | 50    |

When you use overrides:
- If a log matches more than one override, the first matching override is applied.
- The override value must exactly match the field value in the log, including its type. For example, an override value of the string `"200"` does not match a log where the field is the number `200`.
- If an override uses a field name that is not a valid path, the override is ignored and the Worker logs a warning.

## Health metrics

For [component metrics][7] and [processor buffer metrics][8] emitted by all processors, see the [Pipelines Usage Metrics][9] documentation.

### Quota metrics

- Use the `component_id` tag to filter or group by individual components.
- The `component_type` tag is `quota` for these metrics.

`pipelines.quota_reached_events_total`
: **Description**: The number of events received after the configured quota limit was reached. Events are counted whether they are dropped, kept, or sent to the overflow destination.
: **Metric type**: count

`pipelines.quota_reached_event_bytes_total`
: **Description**: The size, in bytes, of events received after the configured quota limit was reached. Events are counted whether they are dropped, kept, or sent to the overflow destination.
: **Metric type**: count

`pipelines.quota_overflow_destination_sent_events_total`
: **Description**: The number of events routed to a secondary overflow destination when a quota limit was reached.
: **Metric type**: count

`pipelines.quota_fill`
: **Description**: The current fill level of a quota bucket, as a percentage of its limit. The value ranges from `0` to `100`. Use the `quota_name` tag to filter by quota and the `partition` tag to filter by partition, such as `service:"a"`.
: **Metric type**: gauge

`pipelines.quotas_usage`
: **Description**: The number of buckets in the pipeline, as a percentage of the pipeline's bucket limit. The value ranges from `0` to `100`. When the value reaches `100`, logs that would add a bucket are handled by the `too_many_buckets_action` option, which drops them by default.
: **Metric type**: gauge

`pipelines.quota_limit_events`
: **Description**: The quota limit, in events, configured for the processor. Limits set by overrides are not included.
: **Metric type**: gauge

`pipelines.quota_limit_bytes`
: **Description**: The quota limit, in bytes, configured for the processor. Limits set by overrides are not included.
: **Metric type**: gauge

`pipelines.quotas_count`
: **Description**: The number of buckets in the pipeline, across all quota processors, as of the last synchronization.
: **Metric type**: gauge

The quota processor also reports the following tags on the `pipelines.component_discarded_events_total` and `pipelines.component_errors_total` [component metrics][7]:

- `error_type:quota_full`: Logs dropped because the quota was met.
- `error_type:too_many_buckets`: Logs dropped because the pipeline reached its bucket limit.
- `error_type:quota_update_failed`: The Worker failed to synchronize quota counts with the other Workers. This error is reported on `pipelines.component_errors_total`.

[1]: /monitors/types/metric/?tab=threshold
[2]: /observability_pipelines/destinations/datadog_archives/
[3]: /observability_pipelines/destinations/azure_storage/
[4]: /observability_pipelines/destinations/google_cloud_storage/
[5]: /help/
[6]: /observability_pipelines/search_syntax/logs/
[7]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[8]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#processor-buffer-metrics
[9]: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[10]: /api/latest/observability-pipelines/
