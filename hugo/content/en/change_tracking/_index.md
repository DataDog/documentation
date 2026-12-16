---
title: Change Tracking
description: "Simplify troubleshooting with Change Tracking by monitoring deployments, feature flags, configuration changes, and other modifications to your services."
further_reading:
- link: "https://www.datadoghq.com/blog/change-tracking/"
  tag: "Blog"
  text: "Unify visibility into changes to your services and dependencies"
- link: "https://www.datadoghq.com/blog/change-overlays/"
  tag: "Blog"
  text: "Quickly spot and revert faulty deployments with Change Overlays"
---

## Overview

Change Tracking collects the changes happening across your systems, such as code deployments, feature flag flips, and infrastructure and configuration edits. It shows these changes alongside your telemetry, so when something breaks, you can find the change behind it and fix it faster. For example, on a monitor status page, Change Tracking places deployments on a timeline above the alert graph.

{{< img src="/change_tracking/change-tracking-overview-monitor-status.png" alt="A monitor status page with deployments on a change timeline above the alert graph" style="width:100%;" >}}

With Change Tracking, you can:

- See the changes to a service alongside the graphs you are already looking at.
- Narrow a regression down to a specific deployment, flag, or configuration edit, and, for deployments, open the commit or CI run behind it.
- Ask what changed in plain language, in Bits Chat or from your own AI tools with the Datadog MCP Server.

For the full list of change types, the Datadog feature each one comes from, and what you need to enable it, see [Tracked Change Types][1].

## Investigate changes in Datadog

Change Tracking is available on several pages in Datadog:

- **Dashboards**: A change timeline above the dashboard, change overlays on timeseries widgets, and changes in the triage card that opens from dashboard anomalies.
- **Monitor status pages**: A change timeline aligned with the alert's event graphs.
- **Service pages**: A change timeline in the {{< ui >}}Service Summary{{< /ui >}}.
- **RUM Explorer**: Change markers at the top of the graph in the RUM Explorer List view, for correlating frontend regressions with frontend deployments and frontend feature flag changes.

For the full investigation path, including Change Explorer, Semantic Search, widgets, and Bits Chat, see [Investigate Relevant Changes][2].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /change_tracking/change_types/
[2]: /change_tracking/investigate/
