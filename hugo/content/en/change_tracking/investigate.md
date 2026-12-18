---
title: Investigate with Relevant Changes
description: "Find the changes most likely to explain a regression on dashboards, monitor status pages, service pages, and the RUM Explorer, or search for them with Change Explorer, Semantic Search, widgets, and Bits Chat."
further_reading:
- link: "https://www.datadoghq.com/blog/ai/investigate-production-alerts/"
  tag: "Blog"
  text: "How we fine-tuned Qwen3.5-9B for change attribution in production alerts"
- link: "/change_tracking/change_types/"
  tag: "Documentation"
  text: "Tracked Change Types"
- link: "/dashboards/change_overlays/"
  tag: "Documentation"
  text: "Change Overlays"
- link: "/watchdog/faulty_deployment_detection/"
  tag: "Documentation"
  text: "Faulty Deployment Detection"
- link: "/monitors/status/"
  tag: "Documentation"
  text: "Monitor Status Page"
---

## Overview

Change Tracking makes changes available across Datadog products, including dashboards, monitor status pages, service pages, and the RUM Explorer. You can also ask about changes in Bits Chat, query change data in dashboard and notebook widgets, or search for changes by symptom.

## Investigate changes across Datadog products

Change Tracking is available on several pages in Datadog.

| Where | What you see | Requirements |
| --- | --- | --- |
| Dashboards | A change timeline above the dashboard, change overlays on timeseries widgets, and changes in the triage card that opens from dashboard anomalies. | Change overlays require at least one timeseries widget. See [Change Overlays][1]. |
| Monitor status pages | A change timeline at the top of the page, aligned with the alert's event graphs. | The monitor's query, groups, or tags must scope it to something Change Tracking can match, such as a `service`; a host; a Kubernetes cluster, namespace, or deployment; a RUM application or view; an LLM Observability application; or a cloud resource. The monitor type must support the evaluation graph, so monitors such as Synthetic Monitoring and composite monitors don't show a change timeline. For monitors with multiple groups, view a single group. |
| Service pages | A changes timeline in the {{< ui >}}Service Summary{{< /ui >}} section. | An APM service. To see deployments, the service needs a `version` tag. See [Tracked Change Types][2]. |
| RUM Explorer | Change markers at the top of the graph in the RUM Explorer List view, for correlating frontend regressions with frontend deployments and frontend feature flag changes. | [RUM deployment tracking][3], and [RUM feature flag tracking][4] for flag changes. |
| Change Explorer | A search for changes outside of the change timeline on the page you're viewing, including Semantic Search for describing a change or its impact in natural language. | Change Explorer is in Preview. Semantic Search is available for feature flag and deployment changes. |

Click a change on any of these pages to open the side panel.

### On a dashboard

On dashboards, Datadog shows the changes most relevant to what you are viewing.

{{< img src="/change_tracking/change-tracking-dashboard-overlays.png" alt="A dashboard with change overlays turned on, showing a change timeline for the most relevant service" style="width:100%;" >}}

1. Navigate to your [dashboard][5].
1. If change overlays aren't already on, click {{< ui >}}Show Overlays{{< /ui >}} at the top of the page.
1. By default, overlays use the filters in the search bar. Datadog preselects the most relevant service when one is available, along with any supported template variables.
1. To choose which changes appear, select an APM or RUM change type and add filters.
1. Hover over a change indicator or overlay for a summary, or click it to open the side panel.

Changes also appear in the triage card that opens from a highlighted anomaly on a dashboard widget. The {{< ui >}}Relevant changes{{< /ui >}} section shows changes that happened shortly before the anomaly and could have caused it. Click a change to open the side panel, or click {{< ui >}}View all{{< /ui >}} to list every relevant change.

{{< img src="/change_tracking/change-tracking-dashboard-triage-card.png" alt="A triage card opened from a spike on a dashboard graph, with a Relevant changes section listing a deployment that happened 9 minutes before the spike" style="width:80%;" >}}

### Query change data in widgets

Use Change Tracking as a data source in existing dashboard and notebook widgets to query change data directly.

1. In a dashboard or notebook, add or edit a supported widget type: Timeseries, Query Value, Table, Tree Map, Top List, Pie, Change, or Bar Chart.
1. From the {{< ui >}}data source{{< /ui >}} dropdown, select {{< ui >}}Change Tracking{{< /ui >}}.
1. Configure your filters. {{< ui >}}Service{{< /ui >}} is required.
1. (Optional) For widgets that support grouping, use {{< ui >}}Group by{{< /ui >}} to split results.

{{< img src="/change_tracking/change-tracking-datasource-edit-widget.png" alt="Change Tracking datasource widgets" style="width:100%;" >}}

For timeseries widgets, you can also enable Change Tracking as an {{< ui >}}Event Overlay{{< /ui >}} to draw changes on top of the series.

To open the side panel from a widget, click a datapoint and select {{< ui >}}View changes{{< /ui >}}.

### On a monitor status page

On monitor status pages, a summary banner above the change timeline shows the number of changes in the current time frame. When the monitor has alerted in the time frame, the banner also calls out any changes that Datadog flags as likely faulty. Datadog flags these changes based on signals such as [Watchdog Faulty Deployment Detection][6], which identifies deployments that introduced new errors or increased error rates. On monitor status pages and dashboards, flagged changes are highlighted in pink.

For monitors scoped to an APM service that alerted in the current time frame, Datadog automatically ranks relevant changes by likely cause, including changes to the service's dependencies. The changes most likely to explain the most recent alert appear first in the side panel. For other monitors, Datadog shows all changes that match the monitor's scope.

{{< img src="/change_tracking/change-tracking-monitor-status-timeline.png" alt="A monitor status page with a banner reading 'Datadog has found a faulty deployment on inventory-api and 3 other relevant changes' above the change timeline, with the flagged deployment highlighted in pink shortly before an error spike" style="width:100%;" >}}

1. Go to the [monitor status page][7] for the monitor you are investigating.
1. For monitors with multiple graphs (one for each group in the monitor query's `group by`), filter to an individual group to view the change timeline.
1. Find the change timeline at the top of the page. If the timeline is collapsed, expand it.
1. Read the timeline together with the event graphs to line up changes with the alert.
1. Click a change indicator, or the change count in the banner, to open the side panel. Ranked changes are sorted by relevance by default.

### On a service page

1. Go to the [service page][8] for the service you are investigating.
1. Find the changes timeline in the {{< ui >}}Service Summary{{< /ui >}} section.
1. Click a change indicator to open the side panel.

### On the RUM Explorer

{{< img src="/change_tracking/change-tracking-rum-explorer-list-view.png" alt="The RUM Explorer in List view, with change markers at the top of the Session count graph" style="width:100%;" >}}

1. Go to the [RUM Explorer][9].
1. Set {{< ui >}}Visualize as{{< /ui >}} to {{< ui >}}List{{< /ui >}}, and filter the Explorer to a RUM application or view. Change markers appear only in the List view, and only when the Explorer is filtered to an application or view.
1. Find the change markers at the top of the graph. A marker can represent a single change or a group of changes. A marker with a vertical bar is a single change.
1. Click a marker to open the side panel.

### Search for changes with Change Explorer

To search for changes in natural language, ask Bits in [Bits Chat][10]. To search for changes outside of Bits, use Change Explorer.

{{< callout url="https://www.datadoghq.com/product-preview/change-explorer/" btn_hidden="false" header="Join the Preview!" >}}
Change Explorer is in Preview. Click <strong>Request Access</strong> and complete the form to request access.
{{< /callout >}}

Use Change Explorer to search for changes outside of the change timeline on the page you're viewing. With Semantic Search, you can search for changes by describing a change or its impact in natural language. Semantic Search is available for feature flag and deployment changes.

1. In Change Explorer, click {{< ui >}}<i class="icon-magic-wand-wui"></i> Preview{{< /ui >}} to switch the search bar to Semantic Search.
1. Describe the change or its impact in natural language. For example, "Users can't complete checkout because the Submit button is gone."

## Understand a change with Change Analysis

Change Analysis is an AI-generated summary in the change side panel that describes what a change did.

Change Analysis is available for feature flag changes and deployments. It summarizes what was updated and lists the resources the change affected.

- **Feature flags**: Change Analysis uses your source code when [Source Code Integration][11] is set up. Without it, Change Analysis uses the flag name and other flag metadata.
- **Deployments**: Change Analysis is generated from your source code and requires [Source Code Integration][11]. Change Analysis for deployments isn't available for all organizations yet. To request access, see the [Semantic Search for Changes Preview][12].

To get the most from Change Analysis, set up [Source Code Integration][11] for the services and repositories behind your changes.

## Ask about changes with AI

You can ask about changes in natural language, from Datadog or from your own AI tools:

- In [Bits Chat][10], ask Bits what changed on a service.
- Use your own AI agent to access changes with these [Datadog MCP Server][13] tools:
  - `get_change_stories` (`core` toolset) retrieves change events for an APM service over a time range, optionally filtered by environment, tags, or change type.
  - `semantic_search_change_stories` (`apm` toolset, in Preview) runs Semantic Search for changes. Preview tools aren't included in `toolsets=all`; add `apm` to the `toolsets` parameter by name.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /dashboards/change_overlays/
[2]: /change_tracking/change_types/
[3]: /real_user_monitoring/guide/setup-rum-deployment-tracking/
[4]: /real_user_monitoring/feature_flag_tracking/
[5]: /dashboards/
[6]: /watchdog/faulty_deployment_detection/
[7]: /monitors/status/
[8]: /tracing/services/service_page/
[9]: /real_user_monitoring/explorer/
[10]: /bits_ai/bits_chat/
[11]: /source_code/
[12]: https://www.datadoghq.com/product-preview/semantic-search-changes/
[13]: /mcp_server/
