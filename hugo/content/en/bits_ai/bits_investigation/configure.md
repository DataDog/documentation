---
title: Integrations and Settings
aliases:
- /bits_ai/bits_ai_sre/configure/
---

Set up integrations to extend Bits Investigation's capabilities:
- [Integrate with third-party observability and SCM platforms](#integrate-with-third-party-observability-and-scm-platforms) to enrich investigations with external telemetry, code context, and ServiceNow records.
- [Send investigation findings to ITSM and collaboration platforms](#send-investigation-findings-to-itsm-and-collaboration-platforms) to streamline incident response.
- [Pull context from knowledge bases](#pull-context-from-knowledge-bases) to incorporate runbooks and documentation into investigations.

## Integrate with third-party observability and SCM platforms

Bits Investigation integrates with source code, third-party observability, and ITSM platforms to incorporate external data and code context into investigations.

<div class="alert alert-info">You can connect Bits Investigation to any MCP server to give it access to more data. This feature is in Preview. <a href="https://www.datadoghq.com/product-preview/bits-autonomous-operations-preview-capabilities/">Request access here</a>.</div>

### Source code

Bits Investigation integrates with the following source code platforms:
- GitHub
- GitLab
- Azure DevOps
- Bitbucket Cloud

Source code access is also required for Bits Code to generate a code fix when Bits Investigation identifies an issue that can be resolved in code.

To configure GitHub:
1. Install the [GitHub integration][13].
1. [Tag your APM telemetry with Git information][14] to link running application versions to specific repositories and commits.

### Third-party observability

Bits Investigation integrates with the following observability platforms to query external telemetry during investigations:
- Dynatrace
- Elastic
- Grafana
- New Relic
- Sentry
- Splunk

To connect a platform, go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4].

### ServiceNow

Bits Investigation integrates with ServiceNow to search incidents, knowledge base articles, change requests, and CMDB configuration item dependencies during investigations.

To connect ServiceNow, go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4].

## Send investigation findings to ITSM and collaboration platforms

Review investigations in [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][1]. To set up automatic investigations, [create an Autonomous Ops scope][21].

For monitor alert investigations, a summary of the findings is available on the monitor's status page. If your monitor already has `@slack`, `@case`, or `@oncall` [notifications][2] configured, Bits automatically posts its findings to those destinations. If not, you can set up those integrations using the instructions below.


### Slack

1. Ensure the [Datadog Slack app][3] is installed in your Slack workspace.
1. In your monitor, go to {{< ui >}}Configure notifications and automations{{< /ui >}} and add the `@slack-{channel-name}` handle. This sends monitor notifications to your chosen Slack channel.
1. Lastly, go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4] and connect your Slack workspace. This allows Bits to write its findings directly under the monitor notification in Slack.

<div class="alert alert-info">Each Slack workspace can only be connected to one Datadog organization.</div>

### Microsoft Teams

Granting Bits access to your Microsoft tenant requires the Integrations Manage (`manage_integrations`) permission.

1. [Connect your Microsoft tenant to Datadog][12].
1. In your monitor, go to {{< ui >}}Configure notifications and automations{{< /ui >}} and add the `@teams-{handle-name}` handle. This sends monitor notifications to your chosen MS Teams channel.
1. Go to [{{< ui >}}Bits Investigation{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4]. On the Microsoft Teams integration, click {{< ui >}}Grant Access{{< /ui >}}. In the dialog that opens, select your Microsoft tenant and click {{< ui >}}Grant Access{{< /ui >}}. This allows Bits to post its findings as replies in the thread of each monitor notification in Microsoft Teams.

### Datadog Work Management

Datadog Work Management provides a centralized workspace for triaging, tracking, and remediating issues detected by Datadog and third-party integrations. Bits Investigation automatically delivers its investigation findings to Jira and ServiceNow through Work Management.

To set up Work Management, and the Jira and ServiceNow integrations:
1. Create a [Work Management project][5] for your team.
1. In Datadog, go to [{{< ui >}}Work Management{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}][6]. In the list of projects, expand your project, go to {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Datadog Monitors{{< /ui >}}, and turn on the {{< ui >}}Enable Datadog Monitors integration for this project{{< /ui >}} toggle. This generates your project's unique handle: `@case-{project_name}`.
1. On the same page, under {{< ui >}}Integrations{{< /ui >}}, set up the Work Management Jira and/or ServiceNow integrations. When a new work item is created, Work Management can automatically open the corresponding Jira ticket or ServiceNow incident.
1. In your monitor, go to {{< ui >}}Configure notifications and automations{{< /ui >}} and add the `@case-{project_name}` handle. When the monitor triggers:
   - Datadog automatically creates a new work item
   - The work item creates a linked Jira ticket or ServiceNow incident
   - Bits writes its investigation findings directly to the work item, which gets appended to Jira as a timeline comment or ServiceNow as a work note

### Datadog On-Call

Datadog On-Call is a paging solution that unifies monitoring, paging, and incident response in a single platform.

To set up On-Call, in your monitor, go to {{< ui >}}Configure notifications and automations{{< /ui >}} and add the `@oncall-{team}` handle. Bits' findings can then appear on the On-Call page in the Datadog mobile app, helping your teams triage issues on the go.

## Pull context from knowledge bases

### Confluence
Bits Investigation integrates with Confluence to:
- Find relevant documentation and runbooks to support its monitor alert investigations
- Let you interact with your Confluence content directly through chat

To set up Bits Investigation to use Confluence:

1. Connect your Confluence Cloud account by following the instructions in the [Confluence integration tile][7].
1. Optionally, enable account crawling to make Confluence a data source within Bits' chat interface. If you don't enable account crawling, Bits can still use Confluence to inform its investigation plan.
1. Add a link to a Confluence page in your monitor's message. Bits reads the page to extract Datadog telemetry links and other context when forming its investigation plan.
1. You can view all connected Confluence accounts on the [Bits Settings page][4].

## Configure permissions

There are two RBAC permissions that apply to Bits Investigation:

| Name                                                    | Description                            | Default role           |
|:--------------------------------------------------------|:---------------------------------------|:-----------------------|
| Bits Investigations Read (`bits_investigations_read`)   | Read Bits investigations.              | Datadog Read Only Role |
| Bits Investigations Write (`bits_investigations_write`) | Run and configure Bits investigations. | Datadog Standard Role  |

These permissions also control access to Bits Detection. For details, see [Bits Detection permissions][20].

These permissions are added by default to Managed Roles. If your organization uses Custom Roles or has previously modified the default roles, an admin with the User Access Manage permission needs to manually add these permissions to the appropriate roles. For details, see [Access Control][8].

### Disable Bits Investigation

To prevent users from viewing, running, or configuring investigations, an admin with the User Access Manage permission must remove the `bits_investigations_read` and `bits_investigations_write` permissions from all roles. For details, see [Access Control][8].

Removing these permissions doesn't stop automatic investigations that are already configured. To stop automatic investigations:
- For scope-based investigations, [manage your Autonomous Ops scopes][22] and update or remove the scopes that trigger investigations.
- For monitors enrolled individually outside of Autonomous Ops, turn off automatic investigations in [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Legacy Monitor Investigations{{< /ui >}}][19].

To disable all AI products billable through AI Credits, use the org-level toggle in {{< ui >}}Plan & Usage{{< /ui >}} > [{{< ui >}}AI Credits{{< /ui >}}][16]. For details, see [Admin controls for AI Credits][17].

## Configure rate limits

For Autonomous Ops scopes, use [credit quotas][23] to control AI Credits usage. Rate limits define the maximum number of automatic investigations Bits can run in a rolling 24-hour period. After you reach a rate limit, you can continue to trigger [manual investigations][9].

### Types of rate limits

Per monitor limit
: Controls how often investigations are automatically triggered from a single monitor within a rolling 24-hour window.
: **Default:** Each monitor can trigger one automatic investigation per 24 hours.

Organization limit
: Defines the total number of automatic investigations Bits can run across your entire organization within 24 hours.
: **Default:** Bits runs at most 20 automatic investigations per 15 minutes for each organization, even when the organization limit is off.

For multi alert monitors, each alerting group triggers its own investigation. Every group counts toward the per-monitor limit, the organization limit, and the 15-minute limit. For example, if a monitor alerts on 12 groups at once and the per-monitor limit is 5, Bits investigates 5 groups automatically. You can start [manual investigations][9] for the remaining groups.

### Set a rate limit

To set a rate limit:
1. Navigate to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Advanced{{< /ui >}}][10] and find the {{< ui >}}Investigation rate limits{{< /ui >}} section.
2. Toggle on the rate limit you want to enable.
3. Set the maximum number of investigations you want to run within a rolling 24-hour window.
4. Click {{< ui >}}Save{{< /ui >}}.

## Audit Trail

You can monitor user-initiated actions with [Audit Trail][11]. Events are sent when:
- A user manually starts an investigation and when the investigation completes
- A tool call is executed in a manual investigation
- A user enables or disables automatic investigations for a monitor
- A user modifies the monitor rate limit

## Actions

Bits Investigation provides three [Actions][15]:
- Trigger Investigation
- Get Investigation
- List Investigations

You can use these Actions to build Workflows, Agents, and Apps tailored to your use case.

## API

You can trigger and retrieve investigations programmatically [via API][18].

[1]: https://app.datadoghq.com/bits/autonomous-ops/activity
[2]: /monitors/notify
[3]: https://docs.datadoghq.com/integrations/slack/?tab=datadogforslack
[4]: https://app.datadoghq.com/bits/settings/integrations
[5]: /incident_response/work_management/projects
[6]: https://app.datadoghq.com/work/settings
[7]: https://app.datadoghq.com/integrations/confluence
[8]: /account_management/rbac
[9]: /bits_ai/bits_investigation/investigate_issues/#manual-monitor-alerts
[10]: https://app.datadoghq.com/bits/settings/advanced
[11]: /account_management/audit_trail/events/#bits-ai-sre
[12]: /integrations/microsoft-teams/?tab=datadogapprecommended
[13]: /integrations/github/
[14]: /source_code/service-mapping
[15]: /actions/workflows/actions/
[16]: https://app.datadoghq.com/billing/bill-overview?detail_bd=ai_credits
[17]: /account_management/billing/ai_credits/#admin-controls
[18]: /api/latest/bits-ai/
[19]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
[20]: /bits_ai/bits_detection/#permissions
[21]: /bits_ai/bits_autonomous_operations/#create-a-scope
[22]: /bits_ai/bits_autonomous_operations/#view-and-manage-scopes
[23]: /bits_ai/bits_autonomous_operations/#manage-credit-usage
