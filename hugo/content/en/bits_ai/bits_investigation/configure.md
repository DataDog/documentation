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
- GitLab, including [GitLab Self-Managed][13]
- Azure DevOps
- Bitbucket Cloud

Source code access is also required for Bits Code to generate a code fix when Bits Investigation identifies an issue that can be resolved in code.

Install the [integration for your source code provider][13] and check its connectivity requirements.

#### How Bits Investigation finds your code

Use [Source Code Integration][14] to tag APM telemetry with `git.repository_url` for the repository URL and `git.commit.sha` for the deployed commit. These tags link the running application version to a specific repository and commit. For setup instructions and the manual [Service Repository Mapping][22] option in Bits Code settings, see [Configure telemetry tagging][21].

<!-- TODO(reviewer): Confirm whether Bits Investigation uses Service Repository Mapping from Bits Code settings when git.repository_url is missing, and which commit it selects when only a repository mapping is configured. -->

<!-- TODO(reviewer): Document the verified fallback when git.repository_url or git.commit.sha is missing, including whether Bits Investigation can infer a repository from a container image or use the latest default-branch code. -->

[Bits.md][23] provides additional context and guidance for investigations.

<!-- TODO(reviewer): Confirm whether to recommend adding a full repository URL, rather than a bare project name, to Bits.md as a hint, and clarify that free-text guidance does not guarantee repository selection or access. -->

### Third-party observability

Bits Investigation integrates with the following observability platforms to query external telemetry during investigations:
- Dynatrace
- Elastic
- Grafana
- New Relic
- Sentry
- Splunk

To connect a platform, go to [{{< ui >}}Bits Investigation{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4].

### ServiceNow

Bits Investigation integrates with ServiceNow to search incidents, knowledge base articles, change requests, and CMDB configuration item dependencies during investigations.

To connect ServiceNow, go to [{{< ui >}}Bits Investigation{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4].

## Send investigation findings to ITSM and collaboration platforms

By default, all investigations are listed on the [Bits Investigations][1] page.

For monitor alert investigations, a summary of the findings is available on the monitor's status page. If your monitor already has `@slack`, `@case`, or `@oncall` [notifications][2] configured, Bits automatically posts its findings to those destinations. If not, you can set up those integrations using the instructions below.


### Slack

1. Ensure the [Datadog Slack app][3] is installed in your Slack workspace.
1. In your monitor, go to {{< ui >}}Configure notifications and automations{{< /ui >}} and add the `@slack-{channel-name}` handle. This sends monitor notifications to your chosen Slack channel.
1. Lastly, go to [{{< ui >}}Bits Investigation{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Integrations{{< /ui >}}][4] and connect your Slack workspace. This allows Bits to write its findings directly under the monitor notification in Slack.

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

Removing these permissions doesn't stop automatic investigations on monitors where they are already enabled. To stop automatic investigations, do one of the following:
- Turn off automatic investigations for each monitor in {{< ui >}}Bits Investigation{{< /ui >}} > [{{< ui >}}Monitors{{< /ui >}}][19].
- Disable all AI products billable through AI Credits using the org-level toggle in {{< ui >}}Plan & Usage{{< /ui >}} > [{{< ui >}}AI Credits{{< /ui >}}][16]. For details, see [Admin controls for AI Credits][17].

## Configure rate limits

Rate limits define the maximum number of automatic investigations Bits can run in a rolling 24-hour period. After you reach a rate limit, you can continue to trigger [manual investigations][9].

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
1. Navigate to [{{< ui >}}Bits Settings{{< /ui >}} > {{< ui >}}Advanced{{< /ui >}}][10] and find the {{< ui >}}Investigation rate limits{{< /ui >}} section.
2. Toggle on the rate limit you want to enable.
3. Set the maximum number of investigations you want to run within a rolling 24-hour window.
4. Click {{< ui >}}Save{{< /ui >}}.

{{< img src="bits_ai/rate_limits.png" alt="Options to set a rate limit" style="width:60%;" >}}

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

[1]: https://app.datadoghq.com/bits-ai/investigations
[2]: /monitors/notify
[3]: https://docs.datadoghq.com/integrations/slack/?tab=datadogforslack
[4]: https://app.datadoghq.com/bits/settings/integrations
[5]: /incident_response/work_management/projects
[6]: https://app.datadoghq.com/work/settings
[7]: https://app.datadoghq.com/integrations/confluence
[8]: /account_management/rbac
[9]: /bits_ai/bits_investigation/investigate_issues#manually-start-an-investigation
[10]: https://app.datadoghq.com/bits/settings/advanced
[11]: /account_management/audit_trail/events/#bits-ai-sre
[12]: /integrations/microsoft-teams/?tab=datadogapprecommended
[13]: /source_code/source-code-management/
[14]: /source_code/service-mapping
[15]: /actions/workflows/actions/
[16]: https://app.datadoghq.com/billing/bill-overview?detail_bd=ai_credits
[17]: /account_management/billing/ai_credits/#admin-controls
[18]: /api/latest/bits-ai/
[19]: https://app.datadoghq.com/bits-ai/monitors/supported?auto_only=true
[20]: /bits_ai/bits_detection/#permissions
[21]: /bits_ai/bits_code/setup/#configure-telemetry-tagging
[22]: https://app.datadoghq.com/code/settings?tab=repositories
[23]: /bits_ai/bits_investigation/knowledge_sources/#bitsmd
