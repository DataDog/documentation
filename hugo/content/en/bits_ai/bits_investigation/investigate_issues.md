---
title: Investigate Issues
description: "Use Bits Investigation to automatically investigate monitor alerts and provide root cause analysis for faster incident resolution."
aliases:
- /bits_ai/bits_ai_sre/investigate_alerts/
- /bits_ai/bits_investigation/investigate_alerts/
- /bits_ai/bits_ai_sre/investigate_issues/
further_reading:
- link: "https://www.datadoghq.com/blog/bits-ai-sre-deeper-reasoning"
  tag: "Blog"
  text: "Meet the new Bits Investigation: Deeper reasoning, twice as fast"
- link: "https://www.datadoghq.com/blog/rum-bits-ai/"
  tag: "Blog"
  text: "Troubleshoot with AI-powered investigations and search in Datadog RUM"
---

## Start a Bits investigation

You can set up Bits to investigate issues automatically by creating an Autonomous Ops scope. For details, see [Automatic investigations](#enable-automatic-investigations).

You can also start an investigation manually from the following places:

- [Monitor alerts](#manual-monitor-alerts)
- [Synthetic tests](#synthetic-tests)
- [Real User Monitoring](#real-user-monitoring)
- [Error Tracking](#error-tracking)
- [Bits Chat](#general-prompt)

To start investigations from AI assistants, applications, or the command line, see [MCP, API, CLI](/bits_ai/bits_investigation/mcp_api_cli/).

### Automatic investigations {#enable-automatic-investigations}

Set up automatic investigations with an [Autonomous Ops][25] scope. A scope defines the resources, monitor alerts, or Slack channels that Bits watches, along with guidance for triaging and investigating issues.

1. Go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][5] and click {{< ui >}}Create scope{{< /ui >}}.
1. Choose the scope type and configure its coverage. For monitor-based coverage, select {{< ui >}}Watch monitor alerts{{< /ui >}} and enter a tag or query for the monitors that Bits should watch.
1. Add guidance and configure Slack notifications, then click {{< ui >}}Create Scope{{< /ui >}}.

For all scope types and configuration options, see [Create a scope][24]. Bits triages alerts in the scope and investigates issues that need attention. Review the results in [{{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][26].

<div class="alert alert-info">Use <a href="https://app.datadoghq.com/bits/settings/legacy-monitor-investigations">Bits AI Settings &gt; Legacy Monitor Investigations</a> only to manage monitors for which you previously enabled automatic investigations individually. Use scopes to set up new automatic investigations. For details, see <a href="/bits_ai/bits_settings/#legacy-monitor-investigations">Legacy monitor investigations</a>.</div>

### Monitor alerts {#manual-monitor-alerts}

You can start an investigation on an individual monitor alert or warn event from the following places:

- **Monitor status page**: On the status page of a [supported monitor](#supported-monitors), click {{< ui >}}Investigate with Bits Investigation{{< /ui >}} in the top-right corner.
- **Monitor event side panel**: In the event side panel of a supported monitor, click {{< ui >}}Investigate with Bits Investigation{{< /ui >}}.
- **Slack**: Reply to a monitor notification with `@Datadog Investigate this alert`. This requires you to [connect your Slack workspace to Bits Investigation][8].

<div class="alert alert-info">To receive investigation findings in Microsoft Teams, <a href="/bits_ai/bits_investigation/configure/#microsoft-teams">send monitor notifications to a Microsoft Teams channel</a>.</div>

#### Supported monitors

Bits is able to run investigations on the following monitor types:
  - Metric
  - Anomaly
  - Forecast
  - Integration
  - Outlier
  - Logs
  - APM (`APM Metrics` type only; `Trace Analytics` is not supported)
  - Composites. For automatic investigations:
    - At least one child monitor must be a supported type.
    - Metric and log child monitors count only if the child monitor has a `service` tag, or its query filters or groups by `service`.
  - SLOs
  - Synthetics API and Browser tests
  - RUM

### Synthetic tests

When a Synthetic Browser or API test monitor triggers, you can launch a Bits investigation to identify the root cause. Bits analyzes Synthetic test results and history alongside traces, logs, and metrics. It surfaces a likely root cause and identifies whether the failure reflects a real regression or a misconfiguration.

#### From the Synthetic test details page

1. On the [Synthetic Tests][18] page, open the Synthetic test you want to investigate and go to the {{< ui >}}Timeline{{< /ui >}} section.
1. Select the {{< ui >}}Alert Triggered{{< /ui >}} event for the failing test run.
1. Click {{< ui >}}Investigate with Bits{{< /ui >}}.

The investigation opens in a new page, and you can also view it from the test details page after it runs.

#### From a Synthetic monitor

Synthetic monitors support the same monitor-based entry points as other supported monitor types. See [Monitor alerts](#manual-monitor-alerts) for the available options, or include Synthetic monitors in an Autonomous Ops scope to triage and investigate their alerts automatically. For details, see [Automatic investigations](#enable-automatic-investigations).

### Real User Monitoring

You can launch a Bits investigation from several places in Real User Monitoring (RUM):

- Recommendation cards on the RUM **Optimization** page and in Operations Monitoring. For details, see [Optimize Performance with Bits AI][19].
- The **Anomaly · Investigate** button on a RUM vital chart. For details, see [Investigate Regressions and Alerts with Bits AI][20].
- RUM monitors, which support the same monitor-based entry points as other supported monitor types, including [automatic investigations](#enable-automatic-investigations). For details, see [Investigate Regressions and Alerts with Bits][20].

### Error Tracking

You can launch a Bits investigation from an Error Tracking issue. To start an investigation, click {{< ui >}}Investigate this issue{{< /ui >}} on the {{< ui >}}Review{{< /ui >}} tab of the issue panel. Bits analyzes the error, its stack trace, and related telemetry. If you set up [Source Code Integration][17], Bits also analyzes your source code. It then summarizes the root cause and impact in the issue panel. For details, see [Investigate Errors with Bits AI][21].

### Bits Chat {#general-prompt}

In [Bits Chat][16], ask Bits to investigate the issue you want to troubleshoot. Include as much relevant context as possible:
- Observed symptoms (e.g., errors, latency) including any links to Datadog telemetry that indicate this
- Relevant tags such as service, application, or environment that isolate the issue
- A time window

The more specific your prompt, the more accurate and useful the investigation will be.

Good examples:
- Investigate requests to search-service in prod. Some requests are returning empty results when they should not. The issue began around 10:00 UTC.
- Investigate what's causing these errors: https://app.datadoghq.com/logs?query=service%3Asearch-service%20status%3Aerror They started appearing about 5 minutes ago.

Bad example:
- App is slow. What’s wrong?

You can also trigger an investigation from Slack.  Mention Datadog in a message: `@Datadog Investigate high CPU in ai-gateway in prod over the last 30 minutes`. If invoked within a Slack thread, Bits Investigation automatically uses the entire thread as investigation context.

## How Bits investigates
When Bits investigates an issue, it operates in a continuous loop of observation, reasoning, and action. It begins by forming hypotheses about the potential root cause, then uses its tools to query telemetry data to validate or invalidate those hypotheses. Each step builds on prior findings. As new evidence emerges, Bits updates its understanding, refines its reasoning, and chains together additional investigative steps—adapting and course-correcting until it converges on the most likely root cause.

Bits uses Scout, Datadog's AI model specialized for investigating production issues, alongside frontier models to gather evidence, test hypotheses, and identify root causes. Scout also helps lower the average cost of an investigation. Datadog manages model selection, so you don't need to complete any setup or change any configuration to use Scout. To learn more, read the [Datadog blog post introducing Scout 1.0][27].

At the end of an investigation, Bits either presents a clear, evidence-backed conclusion or marks the investigation as inconclusive when the available data is insufficient to support a defensible conclusion.

{{< img src="bits_ai/bits_ai_sre_investigation_hypotheses.png" alt="Flowchart showing the hypotheses Bits built and tested" style="width:100%;" >}}

When Bits reaches a conclusion, it suggests next steps, such as a code fix, a triage action, or an infrastructure action. For details, see [Bits Remediation][23].

### Supported data sources
Bits uses the following data sources during investigations:

#### Datadog products
- Metrics
- APM traces
- Logs
- Dashboards
- Events
- [Change Tracking][4]
- [Source code][17] (GitHub only)
- Watchdog
- Real User Monitoring
- Error Tracking
- Network Path
- Database Monitoring
- Continuous Profiler

<div class="alert alert-tip"><b>Add service scoping:</b> For monitors associated with a service, add a service tag to the monitor, or filter or group the monitor query by service. This helps Bits correlate data more accurately.</div>

#### Third-party integrations
- Grafana
- Dynatrace
- Sentry
- Splunk
- ServiceNow
- Confluence

<div class="alert alert-info">
Third-party integrations are in Preview for all customers.</div>

For best practices on maximizing the effectiveness of investigations, see [Knowledge sources][9].

### Investigation display modes
There are two display modes: Investigation Steps and Hypothesis Tree.

While an investigation is in progress, Bits captures every step it takes—including how it evaluates evidence and makes decisions—in the {{< ui >}}Investigation Steps{{< /ui >}} view. This provides a real-time, detailed record of the agent’s reasoning process.

Once the investigation is complete, you can switch to the {{< ui >}}Hypothesis Tree{{< /ui >}} view to explore a structured, tree-based visualization of the investigative path, making it easier to understand findings and conclusions at a glance.


## Reports

Investigation reports enable you to track the number of investigations run over time by monitor, user, service, and team. You can also track the mean time to conclusion to assess the impact of Bits Investigation on your on-call efficiency.

[4]: /change_tracking
[5]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[6]: https://app.datadoghq.com/monitors/manage
[8]: /bits_ai/bits_investigation/configure#slack
[9]: /bits_ai/bits_investigation/knowledge_sources/
[10]: /incident_response/on-call/pages/#page-from-notifications
[14]: /incident_response/work_management/notifications_integrations/#third-party-tickets
[15]: /account_management/rbac/permissions/#bits-ai
[16]: /bits_ai/bits_chat/
[17]: /source_code/#tag-your-apm-telemetry-with-git-information
[18]: https://app.datadoghq.com/synthetics/tests
[19]: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/optimize_performance/
[20]: /real_user_monitoring/investigate_problems/troubleshoot_with_ai/investigate_regressions/
[21]: /error_tracking/bits_investigation/
[23]: /bits_ai/bits_remediation/
[24]: /bits_ai/bits_autonomous_operations/#create-a-scope
[25]: /bits_ai/bits_autonomous_operations/
[26]: https://app.datadoghq.com/bits/autonomous-ops/activity
[27]: https://www.datadoghq.com/blog/ai/introducing-scout-sre-specialized-model-bits-ai/

## Further reading

{{< partial name="whats-next/whats-next.html" >}}
