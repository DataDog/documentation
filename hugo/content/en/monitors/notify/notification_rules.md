---
title: Notification Rules
description: "Automate monitor alert routing using predefined notification rules based on tags and conditions to streamline team notifications."
further_reading:
- link: "/monitors/notify/"
  tag: "Documentation"
  text: "Configure monitor notifications"
- link: "/monitors/settings/"
  tag: "Documentation"
  text: "Monitor Settings"
- link: "https://www.datadoghq.com/blog/monitor-notification-rules/"
  tag: "Blog"
  text: "Route your monitor alerts with Datadog monitor notification rules"
---

## Overview

Monitor notification rules are predefined sets of conditions that automate the process of alerting your team based on tags and rule logic. Instead of individually configuring recipients for every monitor, notification rules let you define once and automatically route all monitor notifications whose notification tagset matches the rule's scope.

<div class="alert alert-info">There is a default limit of 1000 rules per organization.</a>.</div>

## Setup

<div class="alert alert-danger">You must have the <a href="/account_management/rbac/permissions/#monitors"><code>monitor_config_policy_write</code> or <code>monitor_notification_rules_write</code> permission</a> to create a rule. The <code>monitor_notification_rules_write</code> permission is in Preview.</div>

To create a Monitor Notification Rule in Datadog, do the following:

1. Go to [{{< ui >}}Notification Rules{{< /ui >}}][1].
2. Click {{< ui >}}New Rule{{< /ui >}}.
3. [Configure the scope](#configure-the-scope): Define the required tags for a monitor notification to be routed to this rule.
4. [Configure the routing and recipients](#configure-the-routing-and-recipients): Choose how to route notifications, specify recipients, and configure notification threading.
5. Add a clear and identifiable rule name.

### Configure the scope

Add the required tags for a monitor notification to be routed to this rule. Matching evaluates the notification tagset. Learn more in [How matching works](#how-matching-works).

<div class="alert alert-info">Monitors created or updated after the notification rule is saved are routed to the defined recipients if it matches the scope of the rule.</div>

{{% collapse-content title="Rule scope syntax" level="h4" expanded=false %}}

The Notification Rule scope query supports Boolean logic and follows the [event-based search syntax][3] supported by many other platform products.

| Syntax Element | Description |
| -------------- | ----------- |
| **Boolean operators** | Supported: `AND`, `OR`, `NOT`<br>Implicit operator: `AND` |
| **Wildcards** | Only `key:*` is supported (for example, `env:*`). Partial wildcards like `env:prod-*` are not supported. `key:*` matches if the key exists anywhere in the notification tagset. |
| **Multiple values for the same key** | Use either `env:(prod OR staging)` or `env:prod OR env:staging`. |
| **Quoting** | Wrap values that contain spaces or special characters in quotes, for example: `team:"data platform"`. |
{{% /collapse-content %}}


{{% collapse-content title="Scope examples" level="h4" expanded=false %}}

| Notification Rule scope | Explanation |
| ------------------- | ---------------------- |
| `service:web-store`       | Route any notification about the `web-store` service. |
| `service:web-store AND env:prod`       | Route any notification about the `web-store` service running on the `prod` environment. |
| `service:webstore AND  NOT env:staging`       | Route any notification about the `web-store` service that is **not** running on the `staging` environment. |
| `env:*`       | Route any notification that carry the `env:<value>` tag (either from monitor tags or group). |

{{% /collapse-content %}}

{{% collapse-content title="Rule scope limitations" level="h4" expanded=false %}}

The following are **not supported**:

* Keyless tags, such as `prod AND service:(A or B)` or `prod`, aren't supported. Tags need to have a key, in this case for example `env:prod`.
* Partial wildcards (`service:web-*`) and question mark wildcards `service:auth?` are not supported. Wildcard is allowed only if used alone like `service:*`.
* Scope length up to 3000 characters.
{{% /collapse-content %}}


### Configure the routing and recipients

Choose how to route notifications when a monitor alert matches the rule's scope. You can manually specify recipients or use dynamic routing to resolve recipients automatically from your team and service configurations.

#### Manual routing

Specify which recipients to notify when a monitor notification matches the rule's scope. You can always notify all recipients, or set conditional recipients that are only notified when certain conditions are met (for example, route critical alerts to your on-call recipient, and send warnings to a Slack channel).
Conditions can be based on monitor status or tags:
- **Status-based conditions**: Notify recipients when the monitor transitions to a specific status (Alert, OK, Warn, or No data).
- **Tag-based conditions**: Notify recipients when a specific tag key has a given value (for example, `env:prod`). Each condition supports only one tag key.

Notifications can be sent to email or any integration channel. There is a limit of 50 notification recipients per rule. For more information, see [Notifications][2].

#### Dynamic routing

<div class="alert alert-danger">Dynamic routing is in Preview. To request access, contact your Datadog account team or reach out to <a href="https://docs.datadoghq.com/help/">Datadog Support</a>.</div>

Dynamic routing automatically routes monitor alerts to the right team based on your existing [Teams][4] and [Catalog][5] configurations. Instead of maintaining static recipient lists, dynamic routing uses the `service` or `team` tag on the alerting monitor to determine where to send notifications.

| Configuration | Description | Requirements |
| --- | --- | --- |
| {{< ui >}}Service-based{{< /ui >}} | Checks the monitor's `service` tag or group tag, looks up which team manages that service in the Catalog, then sends the alert to that team's configured notification channels. | The service must have a team assigned in the Catalog. If no team is assigned, the alert falls back to the fallback recipients. |
| {{< ui >}}Team-based{{< /ui >}} | Directly checks the monitor's `team` tag or group tag, then sends the alert to that team's configured notification channels. | The monitor must have a `team` tag. |
| {{< ui >}}Fallback{{< /ui >}} | If routing cannot resolve (for example, the service has no team assigned or the team has no notification channels configured), the alert goes to the fallback recipients. Fallback recipients behave the same as manual routing recipients. | Required for all dynamic routing rules. |

Both Service-based and Team-based routing support Slack, email, PagerDuty, and Microsoft Teams. Teams can configure their notification channels in [Teams settings][4].

#### Thread notifications

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Monitor notification threading is not supported on the {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Group monitor alerts for an alert cycle (from the first non-recovered state through recovery) into a single thread. Threading is available for [Slack][6], [Microsoft Teams][7], and [Google Chat][8] on all commercial Datadog sites. Threading is not supported on Datadog for Government sites (US1-FED and US2-FED).

- {{< ui >}}Thread Notifications{{< /ui >}} (default for new rules): Updates the top-level message with the monitor's latest status. Each status transition posts as a reply in the thread. Monitor threading is a best-effort feature. If an error occurs, Datadog falls back to sending notifications individually.
- {{< ui >}}Separate Notifications{{< /ui >}}: Sends each monitor notification individually.

To enable threading on an existing rule, edit the rule, select {{< ui >}}Thread Notifications{{< /ui >}}, and save.

Threading requires the following integration handle types:

- **Slack**: Datadog for Slack app handles. Slack Webhook (Legacy) handles are not supported.
- **Microsoft Teams**: Tenant-based handles using the Datadog Microsoft Teams app. Microsoft Workflows Webhooks and deprecated Office 365 Connectors are not supported.
- **Google Chat**: Google Organization handles in named spaces. Spaces connected without a Google Organization and direct messages are not supported.

For more information, see [Threading notifications][9].

## Managing notification rules

### From Monitor Settings

{{< img src="/monitors/notifications/notification_rules/notification_rules_table.png" alt="List of notification rules in Monitor Settings" style="width:100%;" >}}

The [Monitor Notification Rules][1] page displays a table of all your notification rules with the following columns:

- {{< ui >}}Name{{< /ui >}}: Notification rule name
- {{< ui >}}Scope{{< /ui >}}: Shows the tag combinations that define when this rule applies (for example, `team:shopist service:web-store env:prod`).
- {{< ui >}}Team{{< /ui >}}: Lists the teams that this notification rule is associated with (available only when the team tag is added in the scope)
- {{< ui >}}Coverage{{< /ui >}}: Shows the number of monitors that match this rule's scopes. Use this to verify rule coverage and identify rules that need adjustment.
- {{< ui >}}Notifies{{< /ui >}}: Lists the notification channels (such as Slack or email) that will receive alerts when this rule matches.

Additionally, you can click the vertical three-dot menu on the notification rule to {{< ui >}}Edit{{< /ui >}} or {{< ui >}}Delete{{< /ui >}}.

### From an individual monitor
In your monitor configuration, the {{< ui >}}Recipient Summary{{< /ui >}} shows recipients that are applied to the monitor by matching notification rules. On the **Monitor** edit page, you may also see rules that _could_ match when new groups report (multi alert monitors). The **Monitor** status page shows rules that match.

{{< img src="/monitors/notifications/notification_rules/monitor_matching_notification_rule.png" alt="Recipient summary field showing the notification recipients applied by notification rules" style="width:100%;" >}}

## How matching works

- Notification tagset is the union of monitor tags and tags of the firing group (for multi alert monitors). If a key has multiple values across monitor/group, all values are considered.
- Currently matches: A rule matches if at least one reporting group, combined with monitor tags, satisfies the scope; or, if the monitor tags alone do. NOT is evaluated per candidate tagset, so a group with a denied value does not match.
- Could match when new groups report (multi alert monitors, Monitor edit surface): Treat each group-by key as present with any value, constrained by the monitor query's allow/deny filters.
- If multiple rules match a single notification, recipients from all matching rules are merged and de-duplicated.

{{< img src="/monitors/notifications/notification_rules/diagram_notification-rules.png" alt="Flowchart showing how Monitor notification rules match tags, combine recipients from monitors and rules, and remove duplicates before sending alerts" style="width:100%;" >}}

{{% collapse-content title="Example: Notification Rule Matching" level="h3" expanded=false %}}

The following table demonstrates how monitors with different tag combinations match notification rules and their resulting notifications. This table shows how:
1. Multiple notification rules can match a single monitor notification based on its tags.
2. The AND logic works for multiple tags within a rule.
3. All matching notification rules contribute their recipients to the final notification list.
4. Recipients are deduplicated in the final notification list.

<table>
    <thead>
        <tr>
            <th></th>
            <th colspan="5" style="text-align: center; border-bottom: 1px solid #ddd; background-color:rgb(98, 92, 92);">Notification Rules</th>
            <th></th>
        </tr>
    </thead>
    <tbody>
        <tr>
            <th style="background-color:#E8E8E8;"></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>team:shopist,<br>service:web-store</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>team:shopist</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>service:web-store</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>service:web-store<br>env:prod</code></th>
            <th style="background-color:#E8E8E8; border: 1px solid #ddd;"><code>service:web-store<br>env:dev</code></th>
            <th style="background-color:#E8E8E8;"></th>
        </tr>
        <tr>
            <td style="background-color:#E8E8E8;"><strong>MONITOR ALERT TAGS AND NOTIFICATIONS</strong></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@slack-channel1</i><br><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@user@datadoghq.com</i></td>
            <td style="background-color:#E8E8E8; border: 1px solid #ddd;"><i>@jira-project</i></td>
            <td style="background-color:#E8E8E8;"><strong>NOTIFIED HANDLES</strong></td>
        </tr>
        <tr>
            <td><code>team:shopist, service:web-store</code><br><i>@user@datadoghq.com</i></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td><i>@slack-channel1</i><br><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
        </tr>
        <tr>
            <td><code>team:shopist</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td><i>@jira-project</i></td>
        </tr>
        <tr>
            <td><code>service:web-store</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td><i>@jira-project</i></td>
        </tr>
        <tr>
            <td><code>service:web-store, env:prod</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
        </tr>
        <tr>
            <td><code>service:web-store, env:dev</code></td>
            <td style="text-align: center"></td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td style="text-align: center">{{< X >}}</td>
            <td><i>@jira-project</i></td>
        </tr>
        <tr>
            <td><code>team:shopist and service:web-store, env:prod</code><br><i>@slack-service1</i><br><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center">{{< X >}}</td>
            <td style="text-align: center"></td>
            <td><i>@slack-channel1</i><br><i>@slack-service1</i><br><i>@jira-project</i><br><i>@user@datadoghq.com</i></td>
        </tr>
    </tbody>
</table>

{{% /collapse-content %}}

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings/notifications
[2]: /monitors/notify/#notifications
[3]: /getting_started/search/#event-based-queries
[4]: /account_management/teams/
[5]: /internal_developer_portal/catalog/
[6]: /integrations/slack/
[7]: /integrations/microsoft-teams/
[8]: /integrations/google-hangouts-chat/
[9]: /monitors/notify/#threading-notifications
