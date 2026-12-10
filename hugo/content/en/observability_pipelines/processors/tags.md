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

[1]: /observability_pipelines/search_syntax/logs/
[2]: /observability_pipelines/processors/edit_fields/
