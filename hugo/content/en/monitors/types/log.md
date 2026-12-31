---
title: Log Monitor
description: "Monitor indexed logs to detect security threats, troubleshoot issues, and alert when log patterns exceed defined thresholds."
aliases:
- /monitors/monitor_types/log
- /monitors/create/types/log/
further_reading:
- link: "/logs/"
  tag: "Documentation"
  text: "Logs Management Overview"
- link: "/monitors/notify/"
  tag: "Documentation"
  text: "Configure your monitor notifications"
- link: "/monitors/downtimes/"
  tag: "Documentation"
  text: "Schedule a downtime to mute a monitor"
- link: "/monitors/status/"
  tag: "Documentation"
  text: "Check your monitor status"
- link: "https://www.datadoghq.com/blog/cidr-queries-datadog-log-management/"
  tag: "Blog"
  text: "Use CIDR notation queries to filter your network traffic logs"
- link: "https://learn.datadoghq.com/courses/log-investigations"
  tag: "Learning Center"
  text: "Track Logs for Alerting and Investigations"

---

## Overview

Logs are essential for security investigations, aiding in threat detection, compliance tracking, and security monitoring. Log Management systems correlate logs with observability data for rapid root cause detection. Log management also enables efficient troubleshooting, issue resolution, and security audits.

Once [log management is enabled][1] for your organization, you can create a logs monitor to alert you when a specified log type exceeds a user-defined threshold over a given period of time. The logs monitor only evaluates [indexed logs][2].

**Note**: Log monitors have a maximum rolling time window of `2 days`.

## Monitor creation

To create a log monitor in Datadog, use the main navigation: [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Logs{{< /ui >}}][3].

<div class="alert alert-info">There is a default limit of 1000 Log monitors per account. If you are encountering this limit, consider using <a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">multi alerts</a>, or <a href="/help/">Contact Support</a>.</div>

### Define the search query

As you define the search query, the graph above the search fields updates.

1. Construct a search query using the same logic as a [Log Explorer search][4]. Note that [Flex Tier logs][10], which can be shown in Log Explorer, are not supported for monitors. Only Standard Tier logs are supported.
2. Choose to monitor over a log count, [facet][5], an attribute, or [measure][6]:
    * {{< ui >}}Monitor over a log count{{< /ui >}}: Use the search bar (optional) and do **not** select an attribute or measure. Datadog evaluates the number of logs over a selected time frame, then compares it to the threshold conditions.
    * {{< ui >}}Monitor over a facet or an attribute{{< /ui >}}: If a an attribute is selected, the monitor alerts over the {{< ui >}}Unique value count{{< /ui >}} of the attribute. For example, if you have an attribute such as `user.email`, the unique value count is the number of unique user emails. Any attribute can be used in a monitor, but only facets are shown in the autocompletion.
    * {{< ui >}}Monitor over measure{{< /ui >}}: If a [measure][6] is selected, the monitor alerts over the numerical value of the log facet (similar to a metric monitor) and aggregation needs to be selected (`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99`, or `max`).
3. Group logs by multiple dimensions (optional):

   Datadog aggregates all logs matching the query into groups based on the values of tags, attributes, and up to four facets. When there are multiple dimensions, the top values are determined according to the first dimension, then according to the second dimension within the top values of the first dimension, and so on up to the last dimension. Dimensions limit depends on the total number of dimension:
   * **1 facet**: 1000 top values
   * **2 facets**: 30 top values per facet (at most 900 groups)
   * **3 facets**: 10 top values per facet (at most 1000 groups)
   * **4 facets**: 5 top values per facet (at most 625 groups)

   If there are multiple queries or formulas defined in a log monitor, you can select the number of top or bottom values for each dimension.

   The total limit, irrespective of the number of facets, is 1000 top values. If you increase this above 1000, Datadog adjusts the top values for the other dimensions to ensure the number of the resulting combinations is less than 1000. The default top values for every group-by is 10, with the exception of the fourth, which defaults to 5 top values.

   As an example, a Log Monitor with four groupings on the search query could have:
   * **First facet**: 10 top values
   * **Second facet**: 10 top values
   * **Third facet**: 5 top values
   * **Fourth facet**: 2 top values

4. Optionally, use the {{< ui >}}Σ Modify Query{{< /ui >}} menu to refine the query with:
   * **Functions and formulas**: Transform and combine your query results. See [functions][11] and [formulas][12].
   * **Advanced search**: Scope alerts to curated datasets, such as entity lists, customer tiers, or correlated events. See [subqueries][13] and [Reference Tables][14].

   You can also create a monitor directly from an advanced search in the [Log Explorer][4].

5. Configure the alerting grouping strategy (optional):
    * {{< ui >}}Simple-Alert{{< /ui >}}: Simple alerts aggregate over all reporting sources. You receive one alert when the aggregated value meets the set conditions. This works best to monitor a metric from a single host or the sum of a metric across many hosts. This strategy may be selected to reduce notification noise.
    * {{< ui >}}Multi Alert{{< /ui >}}: Multi alerts apply the alert to each source according to your group parameters. An alerting event is generated for each group that meets the set conditions. For example, you could group `system.disk.in_use` by `device` to receive a separate alert for each device that is running out of space.

### Set alert conditions

Trigger when the query meets one of the following conditions compared to a threshold value:
- `above`
- `above or equal to`
- `below`
- `below or equal to`
- `equal to`
- `not equal to`

Optionally, set an alert recovery threshold and a warning recovery threshold in {{< ui >}}Advanced Options{{< /ui >}} to add a condition for recovery. With the API, use `critical_recovery` and `warning_recovery` in `options.thresholds`. For more information, see [Recovery thresholds][15].

#### No data and below alerts

By default, a log monitor doesn't enter the NO DATA state. Count queries evaluate missing data as zero against the thresholds, and other aggregations, such as average, show the last known status. To show NO DATA when no logs match the query, or when a group that previously reported data stops reporting, set the missing-data option to {{< ui >}}Show NO DATA{{< /ui >}} or {{< ui >}}Show NO DATA and notify{{< /ui >}}.

To receive a notification when all groups matching a specific query have stopped sending logs, set the condition to `below 1`. This notifies when no logs match the monitor query in a given time frame across all aggregate groups.

When splitting the monitor by any dimension (tag or facet) and using a `below` condition, the alert is triggered **if and only if** there are logs for a given group, and the count is below the threshold—or if there are no logs for **all** of the groups.

**Examples**:

* This monitor triggers if and only if there are no logs for all services:
  {{< img src="monitors/monitor_types/log/log_monitor_below_by_service.png" alt="Below monitor split by service" style="width:60%;" >}}
* This monitor triggers if there are no logs for the service `backend`:
  {{< img src="monitors/monitor_types/log/log_monitor_below_condition.png" alt="Below monitor for backend service" style="width:60%;" >}}

#### Advanced alert conditions

For detailed instructions on the advanced alert options (evaluation delay, new group delay, etc.), see the [Monitor configuration][7] page.

### Notifications

For detailed instructions on the {{< ui >}}Configure notifications and automations{{< /ui >}} section, see the [Notifications][8] page.

#### Log samples and breaching values toplist

When a logs monitor is triggered, samples or values can be added to the notification message. Logs without a message are not included in samples. In order to add the content of a log attribute to the monitor's message, use Log monitor [template variables][9] directly in the monitor's message body.

| Monitor Setup                    | Can be added to notification message |
|----------------------------------|--------------------------------------|
| Ungrouped Simple-Alert Log count | Up to 10 log samples.                |
| Grouped Simple-Alert Log count   | Up to 10 facet or measure values.    |
| Grouped Multi Alert Log count    | Up to 10 log samples.                |
| Ungrouped Simple-Alert measure   | Up to 10 log samples.                |
| Grouped Simple-Alert measure     | Up to 10 facet or measure values.    |
| Grouped Multi Alert Log measure  | Up to 10 facet or measure values.    |

These are available for notifications sent to Slack, Jira, webhooks, Microsoft Teams, Pagerduty, and email. **Note**: Samples are not displayed for recovery notifications.

To disable log samples, uncheck the box at the bottom of the {{< ui >}}Configure notification & automations{{< /ui >}} section. The text next to the box is based on your monitor's grouping (as stated above).

#### Examples

Include a table of the top 10 breaching values:
{{< img src="monitors/monitor_types/log/top_10_breaching_values.png" alt="Top 10 breaching values" style="width:60%;" >}}

Include a sample of 10 logs in the alert notification:
{{< img src="monitors/monitor_types/log/10_sample_logs.png" alt="Top 10 breaching values" style="width:60%;" >}}

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /logs/
[2]: /logs/log_configuration/indexes/
[3]: https://app.datadoghq.com/monitors/create/log
[4]: /logs/explorer/search/
[5]: /logs/explorer/facets/
[6]: /logs/explorer/facets/#measures
[7]: /monitors/configuration/#advanced-alert-conditions
[8]: /monitors/notify/
[9]: /monitors/notify/variables/?tab=is_alert#matching-attributetag-variables
[10]: /logs/log_configuration/flex_logs/
[11]: /logs/explorer/analytics/#functions
[12]: /logs/explorer/analytics/#formulas
[13]: /logs/explorer/advanced_search/#filter-logs-with-subqueries
[14]: /logs/explorer/advanced_search/#filter-logs-based-on-reference-tables
[15]: /monitors/guide/recovery-thresholds/
