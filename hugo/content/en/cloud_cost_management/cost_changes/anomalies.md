---
title: Anomalies Page
aliases:
- /cloud_cost_management/reporting/anomalies
- /cloud_cost_management/anomalies
further_reading:
- link: "/cloud_cost_management/"
  tag: "Documentation"
  text: "Learn about Cloud Cost Management"
- link: "https://www.datadoghq.com/blog/control-ai-costs-evaluate-ai-roi/"
  tag: "Blog"
  text: "Control AI costs and evaluate AI ROI with Datadog Cloud Cost Management"
- link: "/cloud_cost_management/cost_changes/monitors"
  tag: "Monitors"
  text: "Create Cost Monitors"
---

## Overview

Datadog Cloud Cost Management (CCM) continuously monitors your environment to detect and prioritize unexpected cost changes, enabling you to share, investigate, and resolve anomalies. Cost anomalies are available for AWS, Azure, Google Cloud, Oracle Cloud, Datadog, Anthropic, OpenAI, Cursor, Amazon Bedrock, Vertex AI, Gemini, and Databricks and do not require any additional setup after CCM is set up.

{{< img src="cloud_cost/anomalies/anomalies-overview.png" alt="List of cost anomalies showing service names, usage types, and cost impacts" style="width:80;" >}}

A typical workflow could be the following:

1. **View** anomalies on the {{< ui >}}Anomalies{{< /ui >}} tab
2. **Investigate** using Watchdog Explains to understand what's driving the cost changes
3. **Share with engineering teams** who can take action by reviewing details, investigating further, or setting up monitoring
4. **Resolve** anomalies that are expected or not significant

## How anomalies are defined

Anomalies are significant, unexpected changes that stand out from typical patterns. Datadog automatically identifies anomalies using machine learning techniques that adapt to your specific usage patterns.

To distinguish between true anomalies and expected fluctuations, Datadog's algorithm:
- Recognizes recurring cost spikes and dips, such as a cost increase every Monday, or a spike on the fourth day of every month
- Focuses on engineering usage (excludes taxes, credits, refunds, and Reserved Instance fees)
- Filters out low-impact anomalies to reduce noise

## Customize anomaly detection

By default, Datadog automatically detects cost anomalies for each cloud provider. If you have the `cloud_cost_management_write` permission, you can customize how Datadog detects anomalies per provider to better match your organization's cost structure. Custom anomaly detection is available for AWS, Azure, Google Cloud, Datadog, Oracle Cloud, Anthropic, OpenAI, Cursor, Amazon Bedrock, Vertex AI, and Gemini.

To customize anomaly detection:

1. On the [{{< ui >}}Anomalies{{< /ui >}} tab][1], click {{< ui >}}Configure{{< /ui >}} > {{< ui >}}Detection rules{{< /ui >}}.
1. In the {{< ui >}}Configure Cost Anomalies{{< /ui >}} panel, select a provider. A checkmark indicates that the provider uses custom settings, and an empty circle indicates that it uses Datadog's default settings.
1. Adjust the following settings for the selected provider:
   - **Detection dimension**: The dimension that Datadog detects cost anomalies on (for example, service or charge description). This setting is required.
   - **Minimum daily cost**: The minimum daily cost a change must reach before it is flagged as an anomaly (at least 5, in your organization's currency). Increase this value to reduce noise from low-cost changes.
   - **Breakdown tags**: Up to five additional tags used to break down detected anomalies, helping the [Cloud Cost skill in Bits Chat][5] identify what's driving each anomaly. A set of default tags is always included and cannot be removed.
1. Click {{< ui >}}Save{{< /ui >}}. Changes apply to anomalies detected going forward.

To return a provider to Datadog's default settings, select the provider, click {{< ui >}}Revert{{< /ui >}}, and then click {{< ui >}}Save{{< /ui >}}.

## View cost anomalies

On the [Anomalies tab of the Cloud Cost page in Datadog][1], you can view and filter anomalies:

- {{< ui >}}Active{{< /ui >}}: Anomalies from the last full day of cost data (typically 2-3 days prior).
- {{< ui >}}Past{{< /ui >}}: Anomalies that lasted more than 7 days or are no longer detected as anomalous. Past anomalies can be useful to report on, but are often less urgent and actionable.
- {{< ui >}}Resolved{{< /ui >}}: Anomalies that you've marked as resolved with context.

Each anomaly card shows:
- Service name (`rds`, for example)
- Usage type
- Cloud accounts affected
- Expected vs. actual costs
- Cost trend graph (past 1 month)

Anomalies are sorted by cost impact, with the most significant changes at the top.

## Investigate anomalies

### Understand what drives anomalies

CCM automatically uses [Watchdog Explains][2], an investigation assistant, to help you identify what is driving cost anomalies. Watchdog Explains analyzes and identifies the specific:

- accounts
- teams
- services
- Kubernetes or ECS clusters
- regions

where the anomaly happened, reducing manual investigation steps. When hovering over the anomaly graph, you can see two graphs: one with and one without the tags identified by Watchdog Explains. This shows how removing specific tags flattens the spike, confirming the impact on the cost.

### Take action on anomalies

Follow these steps to investigate and resolve anomalies:

1. Hover over an anomaly to see anomaly drivers or click {{< ui >}}See more{{< /ui >}} to open the side panel.

   {{< img src="cloud_cost/anomalies/anomalies-watchdog.png" alt="Click See More to see side panel showing anomaly details, investigation options, and action buttons" style="width:80;" >}}

1.  Review the details for services affected, teams involved, environments impacted, resource IDs, or how usage and unit price may be driving the cost anomaly.
1. **Investigate further**: View the anomaly in Cost Explorer or a Datadog Notebook to further investigate anomalies by using additional dimensions. You can then send the anomaly, Explorer link, or Notebook to the service owners or teams identified by Watchdog Explains. This enables teams to resolve anomalies with context for why the anomaly occurred and whether it's expected.

   {{< img src="cloud_cost/anomalies/anomalies-take-action.png" alt="Click Take Action to view the anomaly in Cost Explorer or add it to a Notebook" style="width:80;" >}}
1. **Set up monitoring**: Create a cost anomaly monitor for similar patterns or configure alerts for future anomalies.
   {{< img src="cloud_cost/anomalies/anomalies-create-monitor.png" alt="Create a cost anomaly monitor" style="width:80;" >}}

## Resolve anomalies

As you investigate anomalies, you may find some that are not significant, were actually expected costs, or are otherwise not considered anomalies.

To resolve an anomaly:

1. Click {{< ui >}}Resolve Anomaly{{< /ui >}} to open the resolution popup.
1. Select one of the following resolutions:
   - {{< ui >}}The anomaly amount was too small{{< /ui >}}
   - {{< ui >}}This is an unexpected increase{{< /ui >}}
   - {{< ui >}}This is an expected increase{{< /ui >}}
1. Add context about why it is or is not an anomaly.
1. Click {{< ui >}}Resolve{{< /ui >}} to move it to the {{< ui >}}Resolved{{< /ui >}} tab.

This is an example of how to mark a cost anomaly as significant and explain why it's an anomaly:

{{< img src="cloud_cost/anomalies/cost_anomalies_side-panel_is-unexpected-1.png" alt="Form for marking an anomaly as unexpected with explanation field" style="width:80;" >}}

## Real-time anomaly notifications

Real-time anomaly notifications alert you within 15 minutes of an unexpected increase in estimated AI costs or [real-time cloud compute costs][6]. Cost anomalies detected from billing data take longer to surface, because billing data is typically available 2-3 days after usage.

Real-time anomaly notifications require estimated cost data: LLM cost data from Agent Observability for AI costs, or [Real-Time Costs][6] for cloud compute costs. For the full requirements, see the [real-time anomaly monitor prerequisites][8].

To set up real-time anomaly notifications:

1. On the [{{< ui >}}Anomalies{{< /ui >}} tab][1], click {{< ui >}}Configure{{< /ui >}} > {{< ui >}}Real-time notifications{{< /ui >}}.

   {{< img src="cloud_cost/anomalies/real-time-notifications-form.png" alt="The real-time notifications form, with AI providers selected and options to notify by email, Slack, or Microsoft Teams." style="width:80;" >}}

1. Select {{< ui >}}AI providers{{< /ui >}} and turn on {{< ui >}}Alert on real-time AI cost anomalies{{< /ui >}}, or select {{< ui >}}Cloud/SaaS providers{{< /ui >}} and turn on {{< ui >}}Alert on real-time cloud cost anomalies{{< /ui >}}. The {{< ui >}}Cloud/SaaS providers{{< /ui >}} option covers AWS, Azure, and Google Cloud.
1. Under {{< ui >}}Specify cost scope & alert conditions{{< /ui >}}, optionally group alerts by up to two tags and filter the cost.
1. Set the minimum cost impact. Datadog sends a notification only when the anomaly cost over the next 24 hours is likely to exceed the higher of:
   - An amount in your organization's currency: a whole number greater than 0 (default: 500)
   - A percentage of the baseline cost: 0-100% (default: 5%)
1. Under {{< ui >}}Choose who to notify{{< /ui >}}, add email addresses, Slack channels, or Microsoft Teams channels.
1. Click {{< ui >}}Save configuration{{< /ui >}}. Changes apply to anomalies detected after you save.

Real-time anomalies are sent only as notifications. They don't appear on the {{< ui >}}Anomalies{{< /ui >}} tab and don't affect anomalies detected from finalized billing data.

Saving the form creates real-time anomaly monitors tagged `ccm_realtime_anomaly_notifications:true`:

- If you don't group alerts, Datadog creates one monitor.
- If you group alerts by tags, Datadog creates one monitor for each tag. For example, grouping by two tags creates two monitors, each grouped by one of the tags, not one monitor grouped by both.

To stop real-time anomaly notifications, turn off {{< ui >}}Alert on real-time AI cost anomalies{{< /ui >}} or {{< ui >}}Alert on real-time cloud cost anomalies{{< /ui >}}, and click {{< ui >}}Save configuration{{< /ui >}}. Datadog deletes the monitors that the form created for that cost type. Monitors that you created separately aren't affected.

For a custom notification message or more than one configuration per provider, [create a real-time anomaly monitor][7] instead.

## Troubleshooting

If you're not seeing expected anomalies:
- Verify that CCM is [properly set up][3]
- Check that you have the necessary permissions for AWS, Azure, Google Cloud, or Oracle Cloud
- Review the time range of your anomaly view

For more help, contact [Datadog Support][4].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/analyze/anomalies
[2]: /dashboards/graph_insights/watchdog_explains
[3]: /cloud_cost_management/setup/
[4]: /help/
[5]: /cloud_cost_management/cloud_cost_skill/
[6]: /cloud_cost_management/cost_changes/real_time_costs/
[7]: /cloud_cost_management/cost_changes/monitors/#create-a-real-time-anomaly-monitor
[8]: /cloud_cost_management/cost_changes/monitors/#prerequisites
