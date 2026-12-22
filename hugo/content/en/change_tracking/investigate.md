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
| Dashboard and notebook widgets | Change data as a data source in widgets such as Timeseries, Table, and Top List. | {{< ui >}}Service{{< /ui >}} is a required filter. |
| Monitor status pages | A change timeline at the top of the page, aligned with the alert's event graphs. | The monitor's query, groups, or tags must scope it to something Change Tracking can match, such as a service, host, Kubernetes resource, RUM application, LLM Observability application, or cloud resource. Monitor types without an evaluation graph, such as Synthetic and composite monitors, don't show a change timeline. |
| Service pages | A change timeline in the {{< ui >}}Service Summary{{< /ui >}} section. | An APM service. To see deployments, the service needs a `version` tag. See [Tracked Change Types][2]. |
| RUM Explorer | Change markers at the top of the graph in the RUM Explorer List view, for correlating frontend regressions with frontend deployments and frontend feature flag changes. | [RUM deployment tracking][3], and [RUM feature flag tracking][4] for flag changes. Filter the Explorer to a RUM application or view. |
| Change Explorer | A search for changes outside of the change timeline on the page you're viewing, including Semantic Search for describing a change or its impact in natural language. | Change Explorer is in Preview. Semantic Search is available for feature flag and deployment changes. Semantic Search for deployments requires [Source Code Integration][5]. |

Click a change on any of these pages to open the side panel.

### On a dashboard

On dashboards, Datadog shows the changes most relevant to what you are viewing. By default, change overlays use the filters in the dashboard search bar. Datadog preselects the most relevant service when one is available, along with any supported template variables.

{{< img src="/change_tracking/change-tracking-dashboard-overlays.png" alt="A dashboard with change overlays turned on, showing a change timeline for the most relevant service." style="width:100%;" >}}

1. Navigate to your [dashboard][6].
1. If change overlays aren't already on, click {{< ui >}}Show Overlays{{< /ui >}} at the top of the page.
1. (Optional) To choose which changes appear, select an APM or RUM change type and add filters.
1. Hover over a change indicator or overlay for a summary, or click it to open the side panel.

Changes also appear in the triage card that opens from a highlighted anomaly on a dashboard widget. The {{< ui >}}Relevant changes{{< /ui >}} section shows changes that happened shortly before the anomaly and could have caused it. Click a change to open the side panel, or click {{< ui >}}View all{{< /ui >}} to list every relevant change.

{{< img src="/change_tracking/change-tracking-dashboard-triage-card.png" alt="A triage card opened from a spike on a dashboard graph, with a Relevant changes section listing a deployment that happened 9 minutes before the spike." style="width:80%;" >}}

### In dashboard and notebook widgets

Use Change Tracking as a data source in dashboard and notebook widgets to query change data directly.

1. In a dashboard or notebook, add or edit a supported widget type: Timeseries, Query Value, Table, Treemap, Top List, Pie Chart, Change, or Bar Chart.
1. From the {{< ui >}}data source{{< /ui >}} dropdown, select {{< ui >}}Change Tracking{{< /ui >}}.
1. Configure your filters. {{< ui >}}Service{{< /ui >}} is required.
1. (Optional) For widgets that support grouping, use {{< ui >}}Group by{{< /ui >}} to split results.

{{< img src="/change_tracking/change-tracking-datasource-edit-widget.png" alt="A widget editor with Change Tracking selected as the data source." style="width:100%;" >}}

For timeseries widgets, you can also enable Change Tracking as an {{< ui >}}Event Overlay{{< /ui >}} to draw changes on top of the series.

To open the side panel from a widget, click a datapoint and select {{< ui >}}View changes{{< /ui >}}.

### On a monitor status page

On monitor status pages, a summary banner above the change timeline shows the number of changes in the current time frame. When the monitor has alerted in the time frame, the banner also calls out any changes that Datadog flags as likely faulty. Datadog flags these changes based on signals such as [Watchdog Faulty Deployment Detection][7], which identifies deployments that introduced new errors or increased error rates. On monitor status pages and dashboards, flagged changes are highlighted in pink.

For monitors that are scoped to an APM service and that alerted in the current time frame, Datadog automatically ranks relevant changes by likely cause, including changes to the service's dependencies. The changes most likely to explain the most recent alert appear first in the side panel. For other monitors, Datadog shows all changes that match the monitor's scope.

{{< img src="/change_tracking/change-tracking-monitor-status-timeline.png" alt="A monitor status page with a faulty deployment banner above the change timeline." style="width:100%;" >}}

1. Go to the [monitor status page][8] for the monitor you are investigating.
1. For monitors with multiple graphs (one for each group in the monitor query's `group by`), filter to an individual group to view the change timeline.
1. Find the change timeline at the top of the page. If the timeline is collapsed, expand it.
1. Read the timeline together with the event graphs to line up changes with the alert.
1. Click a change indicator, or the change count in the banner, to open the side panel. Ranked changes are sorted by relevance by default.

### On a service page

1. Go to the [service page][9] for the service you are investigating.
1. Find the change timeline in the {{< ui >}}Service Summary{{< /ui >}} section.
1. Click a change indicator to open the side panel.

### On the RUM Explorer

{{< img src="/change_tracking/change-tracking-rum-explorer-list-view.png" alt="The RUM Explorer in List view, with change markers at the top of the Session count graph." style="width:100%;" >}}

1. Go to the [RUM Explorer][10].
1. Set {{< ui >}}Visualize as{{< /ui >}} to {{< ui >}}List{{< /ui >}}, and filter the Explorer to a RUM application or view. Change markers appear only in the List view, and only when the Explorer is filtered to an application or view.
1. Find the change markers at the top of the graph. A marker can represent a single change or a group of changes. A marker with a vertical bar is a single change.
1. Click a marker to open the side panel.

### Search for changes with Change Explorer

To search for changes in natural language, ask Bits in [Bits Chat][11]. To search for changes outside of Bits, use Change Explorer.

{{< callout url="https://www.datadoghq.com/product-preview/change-explorer/" btn_hidden="false" header="Join the Preview!" >}}
Change Explorer is in Preview. Click <strong>Request Access</strong> and complete the form to request access.
{{< /callout >}}

Use Change Explorer to search for changes outside of the change timeline on the page you're viewing. With Semantic Search, you can search for changes by describing a change or its impact in natural language. Semantic Search is available for feature flag and deployment changes.

**Prerequisite**: To search deployments with Semantic Search, set up [Source Code Integration][5] for the services and repositories behind them. Feature flag changes are searchable without it.

1. In Change Explorer, click {{< ui >}}<i class="icon-magic-wand-wui"></i> Preview{{< /ui >}} to switch the search bar to Semantic Search.
1. Describe the change or its impact in natural language. For example, "Users can't complete checkout because the Submit button is gone."

## Understand a change with Change Analysis

Change Analysis is an AI-generated summary in the change side panel. It describes what a feature flag change or deployment updated and lists the resources the change affected.

- **Feature flags**: Change Analysis uses your source code when [Source Code Integration][5] is set up. Without it, Change Analysis uses the flag name and other flag metadata.
- **Deployments**: Change Analysis is generated from your source code and requires [Source Code Integration][5]. Change Analysis for deployments is in Preview. To request access, join the [Semantic Search for Changes Preview][12].

## Ask about changes with AI

You can ask about changes in natural language, from Datadog or from your own AI tools:

- In [Bits Chat][11], ask Bits what changed on a service.
- Use your own AI agent to access changes with these [Datadog MCP Server][13] tools:
  - `get_change_stories` (`core` toolset) retrieves change events for an APM service over a time range, optionally filtered by environment, tags, or change type.
  - `semantic_search_change_stories` (`apm` toolset, in Preview) runs Semantic Search for changes. Preview tools aren't included in `toolsets=all`; add `apm` to the `toolsets` parameter by name.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /dashboards/change_overlays/
[2]: /change_tracking/change_types/
[3]: /real_user_monitoring/guide/setup-rum-deployment-tracking/
[4]: /real_user_monitoring/enrich_rum_data/track_feature_flags/
[5]: /source_code/
[6]: /dashboards/
[7]: /watchdog/faulty_deployment_detection/
[8]: /monitors/status/
[9]: /tracing/services/service_page/
[10]: /real_user_monitoring/investigate_problems/explore_retained_data/
[11]: /bits_ai/bits_chat/
[12]: https://www.datadoghq.com/product-preview/semantic-search-changes/
[13]: /mcp_server/
