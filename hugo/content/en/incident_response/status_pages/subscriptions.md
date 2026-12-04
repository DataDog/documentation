---
title: Subscriptions
description: Let visitors subscribe to status page updates by email, Slack, Microsoft Teams, webhook, or an RSS or Atom feed, and manage subscribers.
further_reading:
- link: "/incident_response/status_pages/"
  tag: "Documentation"
  text: "Datadog Status Pages"
- link: "/events/"
  tag: "Documentation"
  text: "Event Management"
- link: "/incident_response/on-call/"
  tag: "Documentation"
  text: "Datadog On-Call"
---

Status page visitors can subscribe to updates by email, Slack, Microsoft Teams, webhook, or an RSS or Atom feed. Each subscription type is turned on or off independently for each status page. When a notice or scheduled maintenance is published with **Notify subscribers** enabled, email, Slack, Microsoft Teams, and webhook subscribers receive updates for the components they follow.

When more than one subscription type is enabled, clicking **Subscribe** on the published page opens a modal with a tab for each enabled type.

## Email subscriptions

Email subscriptions on status pages are **double opt-in**. After entering an email to subscribe, users receive a confirmation email and must click the confirmation link to activate their subscription. During this process, users can choose to receive notifications for the entire status page or select specific components they want to monitor. A preferred timezone can be configured for timestamp formatting within notifications. Users can manage their preferences and update their subscriptions at any time through the subscription management link included in notification emails.

For **internal** status pages, the subscription process is the same, but users must log in to the same Datadog organization to confirm their subscription and receive notifications.

For **private** status pages, visitors can subscribe only with an email address that matches the page's email rules.

{{< img src="/incident_response/status_pages/status_pages_subscription_1.png" alt="Screenshot of the Status Page subscription modal with fields filled out" style="width:70%;" >}}

### Enable email subscriptions

Two settings control email subscriptions:

- **Notify subscribers**: Sends an email to all subscribers when new updates are published. When disabled, notices still go to other subscription types, such as Slack and Microsoft Teams.
- **Show subscribe option to visitors**: Adds a **Subscribe** option to the published page.

1. From your status page, click **Settings**, then select **Email** under **Subscriptions**.
2. Enable **Notify subscribers**.
3. (Optional) Enable **Show subscribe option to visitors**. This option requires **Notify subscribers**.
4. (Optional) Under **Email Header Image**, upload an image to display at the top of notification emails.

{{< img src="incident_response/status_pages/status_pages_enable_email.png" alt="Status page email subscription settings showing the Notify subscribers and Show subscribe option to visitors toggles" style="width:80%;" >}}

Turn off **Show subscribe option to visitors** to control who receives updates, such as when migrating from another status page, retiring a page, or limiting updates to a specific audience. Admins can still [add or import subscribers](#add-or-import-subscribers), and existing subscribers keep receiving notifications.

### Add or import subscribers

You can add or import subscribers before you publish your page or enable **Notify subscribers**.

1. From your status page, click **Settings**, then select **Email** under **Subscriptions**.
2. Under **Email Subscribers**, do one of the following:
   - To add one subscriber, click **Add Subscriber** and enter an email address.
   - To import a list, click **Import Subscribers** and upload a `.txt` file with one email address per line. You can import up to 1,000 subscribers at a time.

New subscribers must confirm their email address before they receive notifications:

- **Published page**: Datadog sends the confirmation email immediately.
- **Unpublished page**: Subscribers are saved as **pending**. Datadog sends the confirmation email when you [publish the page][2].

Unpublishing a page doesn't affect existing subscribers.

### Configure a custom email sender domain

By default, status page subscription emails are sent from a Datadog email address. To send notifications from your own domain, configure a custom SMTP server in Organization Settings.

<div class="alert alert-danger">The <code>org_management</code> permission is required to add SMTP servers in Organization Settings. The <code>status_pages_settings_write</code> permission is required to select the email sender domain on a status page.</div>

1. From your status page, click **Settings**, then select **Email** under **Subscriptions**.
2. Under **Email Sender Domain**, click **Organization Settings**.
3. In Organization Settings, [add and validate an SMTP server][1].
4. Return to your status page **Settings**, select **Email** under **Subscriptions**, and select your SMTP server as the email sender domain.

<div class="alert alert-info">
If the selected SMTP server fails, notifications are sent to subscribers through <strong>Datadog Default</strong> (<code>no-reply@dtdg.co</code>).
</div>

## Slack subscriptions

Visitors can subscribe to status page updates in Slack through the **Datadog Status Pages** Slack app. When a notice or scheduled maintenance is published with **Notify subscribers** enabled, the app posts updates to each subscribed channel for the components it follows, using your page name and Slack app icon as the sender.

### Enable Slack subscriptions

1. From your status page, click **Settings**, then select **Slack** under **Subscriptions**.
2. Enable **Slack subscriptions**.
3. (Optional) Under **Slack App Icon**, upload an image to use as the sender avatar on Slack notifications.

{{< img src="incident_response/status_pages/status_pages_enable_slack.png" alt="Status page settings showing the Enable Slack subscriptions toggle and the Slack App Icon upload" style="width:80%;" >}}

Click **Subscribe** on the published page to open a modal with a tab for each enabled subscription type.

### Subscribe in Slack

From a published page with Slack subscriptions enabled:

1. Click **Subscribe** and open the **Slack** tab.
1. (Optional) Select **Subscribe to specific services** to choose individual components, or leave it cleared to follow the entire page.
1. Click **Subscribe via Slack**.
   {{< img src="incident_response/status_pages/status_pages_slack_subscription_modal.png" alt="Subscribe to Updates modal with the Slack tab selected and a Subscribe via Slack button" style="width:70%;" >}}
1. Authorize the **Datadog Status Pages** app for your workspace and select the channel to receive updates.
   {{< img src="incident_response/status_pages/status_pages_slack_oauth.png" alt="Slack authorization screen granting the Datadog Status Pages app access to a workspace and channel" style="width:70%;" >}}

After subscribing, the selected channel receives a welcome message confirming the subscription.

**Private channels**: After subscribing, the user receives a message in the **Messages** tab of the Slack app prompting them to invite the **Datadog Status Pages** bot to the channel. The bot must be invited before it can post updates. Direct message (DM) channels are not supported. On **internal** status pages, users must be logged in to the same Datadog organization to subscribe.

### Manage subscriptions

Subscribers can change the components they follow or unsubscribe at any time from the **Manage Preferences** link in any Slack notification.

Status page owners can review subscribers in the status page settings, which lists the subscribed Slack workspaces and channels. Removing a workspace unsubscribes all of its channels from the page.

## Microsoft Teams subscriptions

Visitors can subscribe a Microsoft Teams channel to status page updates through a Teams workflow. When a notice or scheduled maintenance is published with **Notify subscribers** enabled, Datadog posts an Adaptive Card to each subscribed channel for the components it follows.

### Enable Microsoft Teams subscriptions

1. From your status page, click **Settings**, then select **Microsoft Teams** under **Subscriptions**.
1. Turn on the **Enable Microsoft Teams subscriptions** toggle.
1. Click **Save**.

{{< img src="incident_response/status_pages/status_pages_enable_microsoft_teams.png" alt="Status page settings showing the Enable Microsoft Teams subscriptions toggle" style="width:80%;" >}}

Click **Subscribe** on the published page to open a modal with a tab for each enabled subscription type. Turn off **Enable Microsoft Teams subscriptions** to remove the **Microsoft Teams** tab and stop sending Microsoft Teams notifications.

### Subscribe in Microsoft Teams

Microsoft Teams subscriptions use a workflow webhook URL from the channel that receives updates. Create the URL in Microsoft Teams first:

1. In Microsoft Teams, open the channel that should receive updates.
1. Click the **More options** (`...`) menu for the channel, select **Workflows**, and search for the **Send webhook alerts to** template, which is named after the channel (for example, **Send webhook alerts to devops**).
1. Select the team and the channel, follow the prompts to create the workflow, then copy the webhook URL.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_workflow_config.png" alt="Microsoft Teams Send webhook alerts workflow configuration with the team and channel fields" style="width:80%;" >}}

Then, from a published page with Microsoft Teams subscriptions enabled:

1. Click **Subscribe** and open the **Microsoft Teams** tab.
1. In **Microsoft Teams URL**, paste the workflow webhook URL. For example:

   ```text
   https://default0a1b2c3d4e5f.0a.environment.api.powerplatform.com:443/powerautomate/automations/direct/cu/01/workflows/0123456789abcdef0123456789abcdef/triggers/manual/paths/invoke?api-version=1&sp=%2Ftriggers%2Fmanual%2Frun&sv=1.0&sig=EXAMPLE_SIGNATURE
   ```

1. (Optional) Select **Subscribe to specific services** to choose individual components, or leave it cleared to follow the entire page.
1. Click **Subscribe**.
   {{< img src="incident_response/status_pages/status_pages_microsoft_teams_subscription_modal.png" alt="Subscribe to Updates modal with the Microsoft Teams tab selected, a Microsoft Teams URL field, and a Subscribe button" style="width:70%;" >}}

After subscribing, a confirmation message appears.

The URL must use HTTPS and be a Power Automate workflow URL, with a host that ends in `.logic.azure.com` or `.environment.api.powerplatform.com`. The **Subscribe** button stays disabled until the URL is valid. A URL can be subscribed to a page only once. On **internal** status pages, users must be logged in to the same Datadog organization to subscribe.

### Notifications

Each Microsoft Teams notification is an Adaptive Card that includes:

- The page name, and the notice title linked to the notice on your status page, followed by the type of event: **New Degradation**, **Degradation Updated**, **Scheduled Maintenance**, **Maintenance Schedule Changed**, **Maintenance Canceled**, or **Maintenance Updated**.
- The message of the update, if there is one.
- The **Status** of the notice. For maintenance windows, the card also shows the **Start** and **End** times, and the previous times when a window is rescheduled.
- A **Components Impacted** list. Each component shows its status, except in scheduled maintenance notifications, which list component names only. Long lists are shortened with a **+N more** row.
- **Manage subscription** and **Unsubscribe** buttons.

Only **Active** subscriptions receive notifications.

### Manage subscriptions

Subscribers can change the components they follow or unsubscribe at any time with the **Manage subscription** and **Unsubscribe** buttons in any notification.

Status page owners can review subscribers in the status page settings. For a published page, the **Microsoft Teams Subscribers** list shows the URL, components, subscription date, and status of each subscription, and can be filtered by status. Hover over a truncated URL to see the full value. To remove subscribers, select one or more rows and click **Unsubscribe**.

A subscription is **Active** while Datadog delivers updates to it. If Datadog can't deliver updates to the URL, for example because the workflow was deleted or turned off, the subscription is marked **Undeliverable** and stops receiving updates. To resume updates, remove the subscription from the list, then subscribe again with a working URL.

## Webhook subscriptions

Visitors can subscribe any HTTPS endpoint to status page updates. When a notice or scheduled maintenance is published with **Notify subscribers** enabled, Datadog sends a JSON `POST` request to each subscribed URL for the components it follows. Use webhook subscriptions to send updates to your own tools, or to [Datadog Event Management and On-Call](#send-updates-to-datadog).

### Enable webhook subscriptions

1. From your status page, click **Settings**, then select **Webhook** under **Subscriptions**.
1. Turn on the **Enable webhook subscriptions** toggle.
1. Click **Save**.

Click **Subscribe** on the published page to open a modal with a tab for each enabled subscription type. Turn off **Enable webhook subscriptions** to remove the **Webhook** tab and stop sending webhook notifications.

### Subscribe with a webhook

From a published page with webhook subscriptions enabled:

1. Click **Subscribe** and open the **Webhook** tab.
1. In **Webhook URL**, enter the URL of the endpoint that receives updates.
1. In **Email Address**, enter an email address. Datadog sends a confirmation link to this address, and notifies it if updates can't be delivered to the endpoint.
1. (Optional) Select **Subscribe to specific services** to choose individual components, or leave it cleared to follow the entire page.
1. Click **Subscribe**, then click the confirmation link in the email to activate the subscription.

The URL must use HTTPS and resolve to a public address. A URL can be subscribed to a page only once. To send updates to a Microsoft Teams channel, use [Microsoft Teams subscriptions](#microsoft-teams-subscriptions) instead. On **internal** status pages, users must be logged in to the same Datadog organization to subscribe.

### Send updates to Datadog

Send status page updates to [Event Management][4] to correlate them with your monitors, incidents, and other events. You can also page a [Datadog On-Call][5] team when a notice is published.

1. Build the Event Management intake URL for your Datadog organization:

   ```text
   https://event-management-intake.<DATADOG_SITE>/api/v2/events/webhook?dd-api-key=<DATADOG_API_KEY>&integration_id=status-pages
   ```

   Replace `<DATADOG_SITE>` with your [Datadog site][6] (for example, `datadoghq.com`) and `<DATADOG_API_KEY>` with a [Datadog API key][7] from the organization that should receive the events.
1. [Subscribe with a webhook](#subscribe-with-a-webhook) and paste the intake URL into **Webhook URL**.

To check the setup, publish a test notice on the status page. Within a few minutes, events with `source:status_pages` appear in the [Event Explorer][8].

Each event uses the notice title and message, links to the notice on your status page, and is tagged with `status_page_id`, `notice_id`, `notice_type`, and one `component:<name>` tag for each affected component. All events for the same notice share an aggregation key, so the event for a resolved degradation closes the alert opened for it. The event status depends on the notice:

| Notice | Event status |
| ------ | ------------ |
| Degradation with a component in `partial_outage` or `major_outage` | `error` |
| Degradation update where all listed components are `operational` | `ok` |
| Other open degradations, such as one with only `degraded` components | `warn` |
| Resolved degradation | `ok` |
| Scheduled maintenance, at any stage | `ok` |

#### Page a Datadog On-Call team

To route status page events to an On-Call team, add the `oncall_team` parameter to the intake URL:

```text
https://event-management-intake.<DATADOG_SITE>/api/v2/events/webhook?dd-api-key=<DATADOG_API_KEY>&integration_id=status-pages&oncall_team=<TEAM_HANDLE>
```

Replace `<TEAM_HANDLE>` with your On-Call team handle. Datadog routes every event from this subscription to the team through its [escalation policy][9]. To page the team only for the components it owns, select **Subscribe to specific services** when you subscribe.

### Webhook payload

Each request has a `Content-Type: application/json` header and one of the following `event_type` values:

| Notice type | `event_type` values |
| ----------- | ------------------- |
| Degradation | `degradation.created`, `degradation.updated`, `degradation.resolved` |
| Scheduled maintenance | `maintenance.scheduled`, `maintenance.updated`, `maintenance.schedule_changed`, `maintenance.canceled`, `maintenance.completed` |

For example, a new degradation sends:

```json
{
  "event_type": "degradation.created",
  "event_timestamp": "2026-10-19T14:05:00Z",
  "page": {
    "id": "7c1f0e52-3b4a-4d8e-9a61-2f5d8b0c4e17",
    "name": "Acme Status",
    "url": "https://status.acme.com"
  },
  "notice": {
    "id": "b3a9d6f4-81c2-4e0b-a7d5-9c64e1f2a038",
    "type": "degradation",
    "title": "Elevated API error rates",
    "status": "investigating",
    "description": "We are seeing elevated error rates on the public API. We are investigating.",
    "components_affected": [
      {
        "id": "0d8f2c63-a1e4-4b97-9c35-6e7a4b1d8f20",
        "name": "API",
        "status": "partial_outage"
      }
    ],
    "published_at": "2026-10-19T14:05:00Z"
  },
  "manage_url": "https://status.acme.com/subscriptions/manage#<TOKEN>",
  "unsubscribe_url": "https://status.acme.com/subscriptions/unsubscribe#<TOKEN>"
}
```

| Field | Description |
| ----- | ----------- |
| `event_type` | The change that triggered the request. |
| `event_timestamp` | When the notice was last changed. |
| `page` | The status page `id`, `name`, and `url`. |
| `notice.type` | `degradation` or `maintenance`. |
| `notice.status` | For degradations: `investigating`, `identified`, `monitoring`, or `resolved`. For maintenance: `scheduled`, `in_progress`, `completed`, or `canceled`. |
| `notice.description` | The message of the update. Omitted when the update has no message. |
| `notice.components_affected` | Each affected component's `id`, `name`, and `status`: `operational`, `degraded`, `partial_outage`, `major_outage`, or `maintenance`. |
| `notice.start`, `notice.end` | Maintenance only. The scheduled window. |
| `notice.previous_start`, `notice.previous_end` | `maintenance.schedule_changed` only. The window before it moved. |
| `notice.published_at` | When the notice was first published. |
| `manage_url`, `unsubscribe_url` | Links to manage or cancel this subscription. |

**Note**: `manage_url` and `unsubscribe_url` let anyone who has them change or cancel the subscription. Don't store them where other people can read them.

### Delivery and retries

Datadog considers a delivery successful when the endpoint returns a `2xx` response within 10 seconds. Requests that time out or receive a `5xx` response are retried with backoff. Other responses, such as `3xx` or `4xx`, are not retried.

After three consecutive failed deliveries, the subscription is marked **Undeliverable**, stops receiving updates, and Datadog sends an email to the subscription's email address. To resume updates, fix the endpoint, then subscribe again with the same URL.

### Manage webhook subscriptions

Subscribers can change the components they follow or unsubscribe at any time with the `manage_url` and `unsubscribe_url` links included in each request.

Status page owners can review subscribers in the status page settings, under **Settings** > **Subscriptions** > **Webhook**. The list shows each subscription's URL, components, subscription date, and status. To remove subscribers, select one or more rows and click **Unsubscribe**.

## RSS and Atom feeds

Public status pages can publish their notice history as an RSS 2.0 or Atom feed. Visitors subscribe in any feed reader and receive new notices and updates.

Feeds are available on public status pages only.

### Enable feeds

1. From your status page, click **Settings**, then select **RSS** under **Subscriptions**.
1. Enable **RSS feed**.
1. Click **Save Settings**.

### Feed URLs

After the page is published, its feeds are served at the following paths:

| Feed | URL |
| ---- | --- |
| RSS 2.0 | `https://<prefix>.statuspage.datadoghq.com/history.rss` |
| Atom | `https://<prefix>.statuspage.datadoghq.com/history.atom` |

If you [set a custom domain][3], the feeds are also served from that domain; for example, `https://status.acme.com/history.rss`, where `status.acme.com` is the configured custom domain.

Each feed entry corresponds to a notice published on the page and includes the notice title, status, message, and the time the update was posted. Resolved notices remain in the feed as part of the page history. The last 20 notices are shown in the feed.

**Note**: Feeds are unauthenticated. Anyone who can view the status page can read its feed.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /account_management/org_settings/smtp_configuration
[2]: /incident_response/status_pages/#publish-your-status-page
[3]: /incident_response/status_pages/#set-a-custom-domain
[4]: /events/
[5]: /incident_response/on-call/
[6]: /getting_started/site/
[7]: https://app.datadoghq.com/organization-settings/api-keys
[8]: https://app.datadoghq.com/event/explorer?query=source%3Astatus_pages
[9]: /incident_response/on-call/escalation_policies/
