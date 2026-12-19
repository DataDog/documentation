---
title: Tags Processor
description: Learn how to use the Tags processor to exclude or include specific tags in the Datadog tags array for logs from the Datadog Agent.
disable_toc: false
aliases:
  - /observability_pipelines/processors/tag_control/logs/
products:
- name: Logs
  icon: logs
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
---

{{< product-availability >}}

## Overview

For logs coming from the Datadog Agent, use this processor to exclude or include specific tags in the Datadog tags (`ddtags`) array. Tags that are excluded or not included are dropped and may reduce your outbound log volume.

The processor matches tags by key only. When you exclude or include a tag key, all tags with that key are dropped or kept, regardless of their values. For example, excluding the `env` tag key drops `env:prod`, `env:staging`, and `env` from the `ddtags` array.

Tag key matching is exact and case-sensitive. For example, the tag key `env` does not match `Env:prod`. If a tag contains multiple colons, the tag key is everything before the first colon. For example, the tag key for `a:b:c` is `a`.

**Note**: This processor only keeps or drops tags that already exist in the `ddtags` array. It does not add new tags or attributes to a log. To add a new attribute to a log, use the [Edit Fields][2] processor.

## Setup

To set up the processor:

1. Define a {{< ui >}}filter query{{< /ui >}}. See [Logs Search Syntax][1] for more information.
   - Only logs matching the filter are processed.
   - All logs, regardless of whether they match the filter query, are sent to the next step in the pipeline.
1. Optionally, paste a sample Datadog tags array in the {{< ui >}}Input Datadog Tags array{{< /ui >}} field, such as `["env:prod", "service:web", "team"]`. The processor extracts the tag keys from the array (`env`, `service`, and `team` in this example) and lists them so you can select them in the next step. The tag values in the array are not used, and the array does not filter tags by specific `key:value` pairs.
1. In the {{< ui >}}Configure tags{{< /ui >}} section, choose whether to {{< ui >}}Exclude tags{{< /ui >}} or {{< ui >}}Include tags{{< /ui >}}. Then, select the tag keys you want to configure from the list, or add tag keys manually. **Note**: You can select up to 100 tag keys.

## Troubleshooting

### Tags are not filtered and the Worker logs an error

The processor only filters `ddtags` when its value is an array of strings, such as `["env:prod", "team"]`. If `ddtags` is any other data type, or an array that contains a non-string element, the processor leaves the entire `ddtags` value unchanged. The log is still sent to the next step in the pipeline. The Worker logs the following error:

```
Failed to apply datadog tags processing, leaving value as is.
```

The error includes the reason `Value at source must be an array of strings.` and increments the `component_errors_total` metric with the `error_code:did_not_apply_datadog_tags_processing` tag.

To resolve this issue, check whether a processor earlier in the pipeline, such as the [Edit Fields][2] or [Custom Processor][3], modifies the `ddtags` field.

### Some logs pass through unchanged without an error

If a log does not have a `ddtags` field, the processor skips the log without logging an error. Logs that are not from the Datadog Agent typically do not have a `ddtags` field. Logs that do not match the processor's filter query are also sent to the next step unchanged.

### All tags are removed from a log

If you select {{< ui >}}Include tags{{< /ui >}} and a log does not have any of the selected tag keys, the processor removes all of the log's tags. The log's `ddtags` field becomes an empty array (`[]`). The log is still sent to the next step in the pipeline. Check that the selected tag keys match the tag keys in your logs exactly, including case.

### You can't add a tag key manually

If you can't add a tag key in the {{< ui >}}Configure tags{{< /ui >}} section, the key contains invalid characters. Tag keys can only contain ASCII letters, numbers, underscores (`_`), hyphens (`-`), periods (`.`), and slashes (`/`). Tag keys cannot be empty or contain colons or spaces. For example, enter `env` instead of `env:prod`.

[1]: /observability_pipelines/search_syntax/logs/
[2]: /observability_pipelines/processors/edit_fields/
[3]: /observability_pipelines/processors/custom_processor/
