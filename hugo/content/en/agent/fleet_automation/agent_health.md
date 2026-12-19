---
title: Agent Health
description: "Detect issues that affect telemetry collection on your Datadog Agents and OpenTelemetry Collectors, and follow guided steps to fix them."
further_reading:
- link: "/agent/fleet_automation/fleet_view/"
  tag: "Documentation"
  text: "Fleet View"
- link: "/agent/fleet_automation/otel_collectors/"
  tag: "Documentation"
  text: "Manage OpenTelemetry Collectors"
- link: "/api/latest/agent-health/"
  tag: "API"
  text: "Agent Health API"
- link: "/mcp_server/code_execution/"
  tag: "Documentation"
  text: "Code Execution with the MCP Server"
---

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Agent Health is in Preview. To request access, contact your Customer Success Manager or <a href="/help/">Datadog Support</a>.
{{< /callout >}}

Agent Health detects issues that stop your Datadog Agents and OpenTelemetry (OTel) Collectors from collecting or sending telemetry. Each issue comes with an explanation and steps to fix it. View issues across your fleet in [Fleet Automation][1].

## How it works

Agent Health collects _issues_ from several sources:

- The Datadog Agent and Cluster Agent run built-in checks on their own environment.
- Some Agent integrations report issues they detect.
- Datadog detects some issues on the backend, for example from OTel Collector internal telemetry or host metadata.

Issues cover areas such as:

- **Permissions**: The Agent can't access a resource it needs, such as the Docker socket or a writable directory.
- **Availability**: A dependency the Agent relies on is unreachable or not running.
- **Logs pipeline**: The Agent loses log data, for example when files rotate before the Agent finishes reading them.
- **DogStatsD**: Clients drop metric payloads before they reach the Agent.
- **OTel Collector health**: A Collector exceeds its memory limit, fails to export data, or stops reporting.

The list of detected issues grows over time, and some issues need a recent Agent version. To get the most coverage, keep your Agents up to date.

### Severity

Each issue has a severity. Fleet Automation groups issues by severity:

| Severity | Label in Fleet Automation |
|---|---|
| High | {{< ui >}}Broken{{< /ui >}} |
| Medium | {{< ui >}}Warning{{< /ui >}} |
| Low | {{< ui >}}Recommendations{{< /ui >}} |

### Issue lifecycle

Some checks run periodically. Others run only when the Agent starts. Agents send their open issues to Datadog every 15 minutes.

An issue resolves after the check that reported it no longer detects the problem. For checks that run at startup, restart the Agent after you apply the fix. If the problem comes back, the issue opens again.

If an Agent stops reporting completely, its issues disappear from Fleet Automation after a short period.

## Prerequisites

- Datadog Agent version 7.81 or later. Some issues require a later version.
- The `Hosts Read` permission.
- Agent Health is not available on the US1-FED site.

## View issues

### Across your fleet

1. Go to [Fleet Automation][1].
1. In the telemetry health tile, click {{< ui >}}Health Issues{{< /ui >}}. The {{< ui >}}Agent & Collector Health Issues{{< /ui >}} panel lists how many Agents and OTel Collectors report each severity.
1. Click {{< ui >}}View fixes{{< /ui >}} next to a severity to see the affected Agents.

To group the Agent list by health status, use {{< ui >}}Group by{{< /ui >}} and select one of the {{< ui >}}Agent Health{{< /ui >}} options.

{{< img src="/agent/fleet_automation/fa-otel-collector-health.png" alt="Fleet View with the Agent & Collector Health Issues panel open, showing Agents and OTel Collectors with broken or warning health." style="width:100%;" >}}

### On a single Agent

Click an Agent in Fleet View to open its side panel. If the Agent reports issues, they appear at the top of the {{< ui >}}Overview{{< /ui >}} tab.

## Fix an issue

1. Click {{< ui >}}View Fix{{< /ui >}} next to an issue.
1. Read the description. It explains what the Agent detected and the impact on your telemetry.
1. Follow the {{< ui >}}Remediation Steps{{< /ui >}}. Steps are specific to the issue and to the Agent's platform. Some issues include a script that you can copy or download and run on the host.
1. If the steps ask you to restart the Agent, restart it. The issue resolves after the Agent no longer detects the problem and sends its next report.

If the steps don't fix the issue, open the {{< ui >}}Contact support{{< /ui >}} section to send a flare to Datadog Support. Sending a flare requires [Remote Configuration][2] on the Agent.

## Query issues programmatically

- Use the [Agent Health API][3] to list open issues and get the remediation steps for an issue.
- Ask an AI agent connected to the [Datadog MCP Server][4] about the health of your fleet. With code execution, the agent queries the Agent Health API for you, for example to list open issues by severity or to check whether an issue explains missing data.

Both require the `Hosts Read` permission.

## Agent configuration

Agent Health is enabled by default. To turn it off, set `health_platform.enabled` to `false` in your [Agent configuration file][5], or set the `DD_HEALTH_PLATFORM_ENABLED` environment variable to `false`.

```yaml
health_platform:
  enabled: false
```

On Kubernetes and Amazon EKS on AWS Fargate, Agent versions 7.85.4 and 7.85.5 disable Agent Health by default. To enable it, set `DD_HEALTH_PLATFORM_ENABLED` to `true`, or upgrade to Agent 7.86 or later.

To view issues locally, run the [`status` command][6]. In Agent 7.85 and later, the output includes a {{< ui >}}Health Platform{{< /ui >}} section.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/fleet
[2]: /agent/guide/setup_remote_config
[3]: /api/latest/agent-health/
[4]: /mcp_server/code_execution/
[5]: /agent/configuration/agent-configuration-files/
[6]: /agent/configuration/agent-commands/#agent-information
