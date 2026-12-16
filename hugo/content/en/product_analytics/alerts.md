---
title: Alerts
description: Get notified when a Product Analytics funnel metric crosses a threshold.
further_reading:
- link: "/product_analytics/charts/funnel_analysis/"
  tag: "Documentation"
  text: "Funnel analysis"
- link: "/monitors/notify/"
  tag: "Documentation"
  text: "Monitor notifications"
---

## Overview

Product Analytics alerts notify you when a key business metric, such as checkout conversion rate, crosses a threshold. Alerts are available only for funnel charts. Create an alert directly from a [funnel][1], set a threshold, and choose who to notify.

## Create an alert

You can create an alert from any funnel chart in Product Analytics or from a funnel widget on a dashboard.

1. Open the funnel you want to alert on.
2. Click the bell icon in the upper-right corner, next to {{< ui >}}Share{{< /ui >}}.
3. Choose a direction, {{< ui >}}is above{{< /ui >}} or {{< ui >}}is below{{< /ui >}}, and enter the threshold value.
4. Use the {{< ui >}}Preview{{< /ui >}} chart to compare your threshold with recent values. See the [Choose a threshold](#choose-a-threshold) section.
5. (Optional) Select recipients in {{< ui >}}Deliver to{{< /ui >}}, then review the notification message.
6. Click {{< ui >}}Create{{< /ui >}}.

{{< img src="product_analytics/alerts/alerts-create-alert.png" alt="Create an alert panel with criteria that trigger when the unique converted users rate is below a threshold, a preview chart, and notification settings with recipients and a message." style="width:100%;">}}

### What the alert stores

When you create an alert, Datadog saves a copy of the funnel's configuration with the alert:

- The steps and their order
- Global filters and per-step filters
- The metric settings from the {{< ui >}}Viewing{{< /ui >}} bar: what's counted (for example, {{< ui >}}Unique converted users{{< /ui >}}), how it's measured (for example, {{< ui >}}Rate{{< /ui >}}), and which steps it covers (for example, {{< ui >}}All steps{{< /ui >}})
- The conversion window (the {{< ui >}}Converted within{{< /ui >}} setting)
- The chart's time frame, which becomes the alert's evaluation window

The alert owns this definition, not the chart, so one funnel can back several alerts on different metrics. For example, a checkout funnel can have one alert on end-to-end conversion rate and another on time to convert. Each alert evaluates independently.

## Evaluation window and frequency

Each time Datadog evaluates the alert, it calculates the metric over the most recent period of the same length as the funnel's time frame. How often Datadog evaluates the alert depends on the length of the time frame:

| Funnel time frame               | Evaluation frequency |
|---------------------------------|----------------------|
| Less than 24 hours              | Every minute         |
| 24 hours to less than 48 hours  | Every 10 minutes     |
| 48 hours or more                | Every 30 minutes     |

For example, if the funnel shows the past week, Datadog evaluates the alert every 30 minutes. Each evaluation looks at the most recent seven days of data.

When the metric crosses the threshold, the alert enters the {{< ui >}}Alert{{< /ui >}} state and Datadog sends a notification.

## Choose a threshold

If the threshold is too close to normal performance, the alert fires often and your team learns to ignore it. If it's too far away, the alert never fires.

The {{< ui >}}Preview{{< /ui >}} chart samples the metric over recent history using the alert's evaluation window and draws your threshold across those values. Adjust the threshold so it sits outside the funnel's normal range, including typical weekday and weekend variation. The threshold should still catch changes that need immediate attention.

{{< img src="product_analytics/alerts/alerts-evaluation-preview.png" alt="Alert criteria for the unique converted users rate from Add to Cart to Checkout, with a direction and threshold field and a preview chart of the rate over the past seven days." style="width:100%;">}}

## Customize the notification

Datadog generates a default notification message for each alert. Edit the message to add the details your team needs, and select recipients in {{< ui >}}Deliver to{{< /ui >}}. If an alert has no recipients, Datadog still records when it triggers but doesn't notify anyone. Alerts support all [notification channels][2] available to Datadog monitors, including Slack, email, PagerDuty, and webhooks.

To reduce repeat notifications, choose how often to send a notification in {{< ui >}}Send notification{{< /ui >}}:

- {{< ui >}}Once{{< /ui >}}
- {{< ui >}}Hourly{{< /ui >}}
- {{< ui >}}Daily{{< /ui >}}

## Manage alerts

To view all Product Analytics alerts in your organization, go to [{{< ui >}}Product Analytics > Settings > Alerts{{< /ui >}}][3]. The list shows each alert's status, name, condition, type, linked chart, creator, and last modified time. Use the {{< ui >}}Needs attention{{< /ui >}}, {{< ui >}}Healthy{{< /ui >}}, and {{< ui >}}Muted{{< /ui >}} tabs to filter the list.

{{< img src="product_analytics/alerts/alerts-list.png" alt="Alerts list page showing three Product Analytics funnel alerts with each alert's status, name, condition, linked chart, creator, and last modified time." style="width:100%;">}}

Select an alert to open its details panel, which shows the current value, the alert threshold, and the alert's evaluation history. From the details panel, you can:

- {{< ui >}}Edit{{< /ui >}} the direction, threshold, and notification message. You can't change the funnel definition. To track a different funnel configuration, delete the alert and create another one.
- {{< ui >}}Mute alert{{< /ui >}} to stop notifications without deleting it, for example during a planned release or a known outage.
- {{< ui >}}Delete{{< /ui >}} the alert.

{{< img src="product_analytics/alerts/alerts-details-panel.png" alt="Alert details panel showing the current unique converted users rate of 54.78% against a threshold of below 55%, with an evaluation history chart and a dashed line marking the threshold." style="width:100%;">}}

To see the active alerts on a saved funnel or dashboard widget, open it and click the bell icon.

### Edit a funnel that has alerts

Each alert keeps its own copy of the funnel definition, so editing a chart never changes what an alert evaluates.

When you save a funnel change that affects its definition, Datadog asks what to do with the alerts linked to it. Changes that affect the definition include:

- Adding, removing, or reordering steps, or changing a step's filters
- Changing a global filter
- Changing the conversion window
- Changing the length of the time frame, which is the evaluation window

Choose one of the following options:

- **Unlink**: The alert stays active and keeps evaluating its stored definition, but it's no longer linked to the chart.
- **Delete**: Datadog deletes the alert.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /product_analytics/charts/funnel_analysis/
[2]: /monitors/notify/
[3]: https://app.datadoghq.com/product-analytics/settings/alerts
