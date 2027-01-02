---
title: Notifications and Integrations
aliases:
- /service_management/case_management/create_notifications_and_third_party_tickets
- /service_management/case_management/notifications_integrations/
- /incident_response/case_management/notifications_integrations/
further_reading:
- link: "/incident_response/work_management/troubleshooting"
  tag: "Documentation"
  text: "Troubleshooting third-party integrations"
- link: "https://www.datadoghq.com/blog/servicenow-datadog-incident-response"
  tag: "Blog"
  text: "Integrate ServiceNow ITSM with Datadog to Accelerate Incident Response"
- link: "https://www.datadoghq.com/blog/forms-case-management-requests/"
  tag: "Blog"
  text: "Simplify request flows with Datadog Forms and Case Management"
- link: "https://www.datadoghq.com/blog/work-management/"
  tag: "Blog"
  text: "Centralize human and agentic work with Datadog Work Management"
---

## Overview

Work Management provides the capability to create third-party integrations for generating notifications or tickets automatically or manually:
- Automatically: Each time a new work item is created, it generates a new ticket or notification.
- Manually: Users choose to create tickets or notifications for specific work items.

By linking Work Management with third-party systems, you can integrate Datadog solutions into your existing workflows and processes. With the Jira and ServiceNow integrations, you can resolve work items using full-stack telemetry in Datadog while keeping a record in these third-party systems.


## Notifications

To get notified when a new work item is created, create a view:
1. Navigate to the project you want to receive notifications for.
1. If you are not already a member of the project, click **Join This Project**.
1. Click **Add view**.
1. Give the view a name in the **Name** field.
1. In the search box, enter a filtered query to retrieve the work items you want to be notified for.
1. Select how you would like to be notified within the recipients field.
1. Click **Save**.

### Notification options

| Integration     | Configuration    |
| --------------- | ---------------- |
| Email           | Select one or more email addresses. |
| Slack           | Select a Slack workspace and channel. |
| Microsoft Teams | If you've connected Microsoft Teams tenants to Datadog, select a tenant, team, and channel. Otherwise, select a connector.|
| PagerDuty       | Select a service. |
| Webhooks        | Select the name of a webhook. |

## Notification rules

You can configure notification rules in your project settings to receive alerts for key work item updates. To create a notification rule:

1. Go to [**Project Settings**][1] and click on a project to expand its settings.
1. In the expanded menu, click **Notifications**.
1. Click **+ Create Rule** to add a notification rule.
1. In the query field, enter a filter to scope notifications to specific work items. For example:
   ```
   priority:P1 OR priority:P2
   ```
   To receive notifications for **all work items**, leave the query blank.
1. Select which conditions will send a notification. You can choose one or more of the following:
   - Work item creation
   - Status transitions
   - Priority changes
   - Assignee changes
   - New alert correlation (for event management work items)
1. Choose a notification destination. Supported destinations include:
   - Email
   - Slack
   - Microsoft Teams
   - PagerDuty
   - Webhook
1. Click **Save** to activate the rule.

## On-Call paging rules

From work items, you can manually or automatically page users with [Datadog On-Call][4].

To manually trigger a page:
1. Open the work item details.
2. Click the **Page** button.

To automatically trigger a page, configure automated paging rules in your project settings:
1. Go to [**Project Settings**][1] and click on a project to expand its settings.
1. In the expanded menu, click **Integrations** > **Datadog On-Call**.
1. Toggle on **Automatically page work items to On-Call**. This opens the Paging Rule modal, where you can define your first rule.
1. In the modal, enter a query. If a work item matches the specified query at any point in its lifecycle, Datadog automatically pages the designated team.
1. Choose which team to page:
   - **Specific Team**: Select a particular team to always be paged when the rule is triggered.
   - **Dynamic Team Selection**: Automatically page the team associated with the work item through the `Team` attribute.
1. Click **Add Rule**.
1. View your rule on the Datadog On-Call settings page. You can return to this page to manage this configuration or add multiple rules by clicking **New Paging Rule**.
1. (Optional) Toggle on the ability to automatically assign the work item to the on-call user when a page is triggered.

## Third party tickets
Integration templates define where Work Management creates third-party tickets (Jira issues, ServiceNow incidents, or Linear issues) and how those tickets sync with work items. Templates are shared across projects, so you can create a template once and use it in any project. Tickets are created automatically through automation rules, or manually from a work item:

{{< img src="incident_response/work_management/notifications_integrations/automation_template_config_v2.png" alt="Diagram showing that work items matching an automation rule create third-party tickets automatically, and that you can also create or link tickets manually from a work item." style="width:80%;" >}}

**Note**: Work Management converts existing project-level Jira, ServiceNow, and Linear settings into an integration template and sets it as the project's default template. If a project had automatic ticket creation turned on, Work Management also adds an automation rule that routes to the converted template.

To create an integration template:
1. Navigate to [**Work Management > Settings**][1] and select **Integration Templates**.
1. Select the **Jira**, **Linear**, or **ServiceNow** tab.
1. Click **Create Integration Template**.
1. Configure the template for your integration.

{{% collapse-content title="Jira Configuration" level="h3" expanded=false id="jira" %}}
1. Ensure the Jira integration is configured.
1. Select a Jira account, a Jira project to create issues in, and the desired issue type (such as story, epic, bug, or task).
1. To keep the Jira issue in sync with the work item, toggle on **Enable synchronization**.
1. For the following attributes—work item title, description, assignee, comments, status, and priority—select one of the options below:
  | Option                              | Description                                                                                                                                   |
  |-------------------------------------|-----------------------------------------------------------------------------------------------------------------------------------------------|
  | Once to Jira at work item creation  | The field syncs from Work Management to Jira only at the time the work item is created. Subsequent changes are not reflected on either side.  |
  | Two-way sync (bi-directional)       | Changes in Work Management are reflected in Jira, and vice versa                                                                              |
  | Don't sync                          | The field does not sync to Jira.                                                                                                              |
1. For work item status and priority, select which values they map to on the Jira side.
1. Click **Save**.

**Notes**:
- You can create only one Jira template for each combination of Jira project and issue type.
- Only work items using the core statuses of "Open", "In Progress" and "Closed" can sync with Jira.
- Two-way syncing requires [webhook support][2].
- Issue creation is available for Jira Cloud and Data Center. Field syncing is only available for Jira Cloud.
{{% /collapse-content %}}

{{% collapse-content title="ServiceNow Configuration" level="h3" expanded=false id="servicenow" %}}
1. Configure the ServiceNow integration by following the [ITOM and ITSM setup instructions][3].
1. Select a ServiceNow instance and assignment group.
1. To keep the ServiceNow incident in sync with the work item, toggle on **Enable synchronization**.
1. For the following attributes—status, comments—select one of the options below:
  | Option     | Description    |
  | ---  | ----------- |
  |Once to ServiceNow at work item creation|The field syncs from Work Management to ServiceNow only at the time the work item is created. Subsequent changes are not reflected on either side.|
  |All updates to ServiceNow |Changes in Work Management are reflected in ServiceNow, but changes in ServiceNow are not reflected in Work Management.|
  |Two-way sync (bi-directional)|Changes in Work Management are reflected in ServiceNow, and vice versa.|
  |Don't sync|The field does not sync to ServiceNow.|
1. Select ServiceNow state values that Work Management status values should map to.
1. Click **Save**.

**Notes**:
- You can create only one ServiceNow template for each combination of instance and assignment group.
- Only work items using the core statuses of "Open", "In Progress", and "Closed" can sync with ServiceNow.
{{% /collapse-content %}}

{{% collapse-content title="Linear Configuration" level="h3" expanded=false id="linear" %}}
1. Ensure the [Linear integration][5] is configured.
1. Select a Linear account and team to create issues in.
1. To keep the Linear issue in sync with the work item, toggle on **Enable synchronization**.
1. For the following attributes—work item title, description, assignee, comments, status, and priority—select one of the options below:
  | Option                                  | Description                                                                                                                                    |
  |-----------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
  | Once to Linear at work item creation    | The field syncs from Work Management to Linear only at the time the work item is created. Subsequent changes are not reflected on either side.  |
  | Two-way sync (bi-directional)           | Changes in Work Management are reflected in Linear, and vice versa.                                                                            |
  | Don't sync                              | The field does not sync to Linear.                                                                                                             |
1. For work item status, select which states they map to on the Linear side.
1. Click **Save**.

**Notes**:
- You can create only one Linear template for each Linear team.
- Only work items using the core statuses of "Open", "In Progress", and "Closed" can sync with Linear.
- Two-way syncing requires [webhook support][6].
{{% /collapse-content %}}

### Create tickets automatically

To create third-party tickets automatically, add an [automation rule][10] that routes matching work items to an integration template:
1. Navigate to [**Work Management > Settings**][1] and select the project you want to create tickets from.
1. Select **Automation Rules** and click **Create rule**.
1. Select a trigger, such as **Work Item Creation**.
1. (Optional) Enter a query to scope the rule to specific work items. To route **all work items**, leave the query blank.
1. Select **Route to Jira**, **Route to ServiceNow**, or **Route to Linear**, and choose the integration template to use.
1. Name and enable your rule, then save it.

**Note**: If more than one enabled routing rule for the same integration matches a work item, the oldest rule runs and the others are skipped.

### Default template

Each project can set a default template for Jira, ServiceNow, and Linear. Datadog suggests the default template in certain cases, such as when you manually create a ticket from a work item, or when another Datadog service creates a ticket without specifying a template. You can still choose a different template when you create a ticket.

The default template does not create tickets automatically. To create tickets automatically, use an automation rule, as described in the [Create tickets automatically](#create-tickets-automatically) section.

To set a default template:
1. Navigate to [**Work Management > Settings**][1] and select a project.
1. Under **Integrations**, select **Jira**, **ServiceNow**, or **Linear**.
1. Under **Default template**, select a template.

## Incident auto-escalation

Manual incident declaration during high event volumes can cause delays and increase risk exposure during critical situations. Incident auto-escalation from Work Management allows you to automatically declare incidents when work items match your defined criteria, removing the need for manual intervention.

Navigate to the [Project Settings page][1], click **Integrations** > **Datadog Incidents**, and toggle on **Auto-escalate work items to Incidents**.

When enabled, any work item that meets your specified query criteria (at any point in its lifecycle) automatically triggers an incident, enabling faster response times for your team.

## Slack mirroring
With the Slack integration, replies in Slack notification threads linked to a work item are automatically mirrored to the work item activity timeline. This keeps the work item context up to date without requiring manual updates in Datadog. Slack thread mirroring to work items is supported for:
- [Slack notifications][8] generated from Work Management
- Slack notifications generated from Monitors using [case handles][7]
- Slack threads for work items created directly from Slack using the [Slack integration][9]

**To configure Slack thread mirroring**:

Make sure the [Slack integration][9] is configured for your Datadog organization.

Slack thread mirroring is enabled by default for all Work Management projects. To disable it for a specific project:
1. Navigate to [**Project Settings**][1] and click on a project to expand its settings.
1. In the expanded menu, click **Integrations** > **Slack**.
1. Toggle off **Slack thread mirroring**.

### How it works

- For any work item notifications sent to Slack, activity in the notification thread is mirrored back to the work item.
- Mirrored activity includes any text replies (attachments are not supported). Each mirrored message shows the Slack user's name and Slack as the source.
- Multiple Slack threads can mirror comments into a single work item.
- Mirroring is one-directional: messages flow from Slack to the work item, not from the work item to Slack.

## GitHub pull requests

{{< site-region region="gov" >}}
<div class="alert alert-danger">GitHub pull request linking and status sync for Work Management are not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Link GitHub pull requests to work items so you can follow code changes from Work Management. Each project has two independent GitHub settings:

- **Link pull requests that mention a work item key** (auto-linking): Datadog links a pull request to the work items whose keys it mentions.
- **Sync work item status with linked pull requests** (status sync): Datadog updates a work item's status as its linked pull requests are opened, merged, or closed.

### Prerequisites

- The [GitHub integration][11] is installed, and its GitHub App has access to your repositories with the **Pull requests: Read** permission and the **Pull request** event.
- Your repositories are hosted on `github.com`. GitHub Enterprise Server is not supported.
- You have permission to edit the project's settings. For more information, see [Granular Access Control][12].

### Configure GitHub settings

1. Go to [**Project Settings**][1] and click on a project to expand its settings.
1. In the expanded menu, click **Integrations** > **GitHub**.
1. Toggle **Sync work item status with linked pull requests** on or off. This setting is off by default.
1. Toggle **Link pull requests that mention a work item key** on or off. This setting is on by default.

Both settings apply to all work items in the project. You can use either setting without the other.

### Link pull requests to work items

A pull request is linked to a work item when its URL, such as `https://github.com/<OWNER>/<REPO>/pull/<NUMBER>`, is in the work item's **Resources** section. You can link a pull request in two ways:

- **Manually**: Open the work item and add the pull request URL in the **Resources** section. Manual links work whether or not auto-linking is enabled.
- **Automatically**: With auto-linking enabled, Datadog links a pull request to a work item when the work item key, such as `PROJ-123`, appears in the pull request's title, description, or branch name. Matching is case-insensitive. Datadog checks for keys when the pull request is opened, and again when its title or description is edited.

A pull request that mentions several work item keys is linked to each matching work item. Each work item follows the auto-linking setting of its own project. Auto-linking only adds links: removing a key from a pull request does not remove the link.

### How status sync works

With status sync enabled, Datadog moves a work item between status groups based on the state of its linked pull requests:

| Pull request event                           | Work item status                                                   |
| -------------------------------------------- | ------------------------------------------------------------------ |
| Opened, reopened, or marked ready for review | Moves to **In Progress**                                           |
| Merged                                       | Moves to **Closed** if no other linked pull request is still open  |
| Closed without merging                       | No change                                                          |
| Draft                                        | No change until the pull request is marked ready for review        |

Status sync also runs when you link a pull request to a work item. Linking an open pull request moves the work item to In Progress, and linking a merged pull request closes it.

- **Statuses used**: Datadog sets the [default status][13] of the In Progress or Closed group. A work item that is already in that group keeps its status. For example, a custom `In Review` status in the In Progress group does not change.
- **Closed work items stay closed**: Status sync never changes a closed work item, even when a linked pull request is reopened.
- **Multiple linked pull requests**: When a linked pull request is merged or closed, Datadog checks every pull request linked to the work item. If any of them is open, the work item stays in (or moves to) the In Progress group. The work item closes only when at least one linked pull request is merged and none is open. Draft pull requests and pull requests closed without merging don't keep a work item open.
- **Timeline**: Each status change appears on the work item's timeline. Changes caused by a pull request event are attributed to the GitHub user who performed it.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/work/settings
[2]: /integrations/jira/#configure-a-jira-webhook
[3]: /integrations/servicenow/#itom-and-itsm-setup
[4]: /incident_response/on-call/
[5]: /integrations/linear/
[6]: /integrations/linear/#configure-a-linear-webhook
[7]: /incident_response/work_management/create_work_item#automatic-work-item-creation
[8]: /incident_response/work_management/notifications_integrations#notifications
[9]: /integrations/slack/?tab=datadogforslack
[10]: /incident_response/work_management/automation_rules/
[11]: /integrations/github/
[12]: /incident_response/work_management/settings/#granular-access-control
[13]: /incident_response/work_management/customization/#custom-statuses
