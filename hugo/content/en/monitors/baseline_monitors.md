---
title: Baseline Monitors
description: "Learn how Datadog creates, tunes, and removes APM monitors for the entry points of your services."
further_reading:
- link: "/monitors/types/apm/"
  tag: "Documentation"
  text: "APM Monitor"
- link: "/monitors/draft/"
  tag: "Documentation"
  text: "Draft Monitors"
- link: "/monitors/notify/notification_rules/"
  tag: "Documentation"
  text: "Monitor Notification Rules"
- link: "/monitors/guide/baseline-monitors-and-bits-detection/"
  tag: "Guide"
  text: "Compare Baseline Monitors and Bits Detection"
---

{{< callout url="https://www.datadoghq.com/product-preview/baseline-monitors/" header="false" >}}
  The Baseline Monitors feature is in Preview. If you're interested in this feature, complete the form to request access.
{{< /callout >}}

## Overview

With Baseline Monitors, every APM service in scope gets a standard set of monitors. Datadog creates the monitors, sets their thresholds from the production behavior of each service, and keeps them current as services change.

For each entry point of a service, Datadog creates three APM monitors:

| Monitor | Signal | Alerts when |
|---|---|---|
| High error rate | Errors | The error rate of the entry point goes above the threshold. |
| High latency | Latency | The latency of the entry point goes above the threshold. |
| Low traffic | Requests | The request rate of the entry point goes below the threshold. |

An entry point is a server or consumer operation (`span.kind:server` or `span.kind:consumer`) where requests come into the service from outside it. Datadog skips health checks and entry points that receive fewer than 700 requests in 7 days.

Datadog does not change or delete monitors that your team creates. Datadog skips a signal when one of your monitors already covers it for the same service, entry point, and environment.

## Set up Baseline Monitors

Anyone with Monitors Read (`monitors_read`) can view the Baseline Monitors settings. To change the settings, you need Monitors Write (`monitors_write`) or Monitor Configuration Policy Write (`monitor_config_policy_write`).

### Enable Baseline Monitors

1. Go to [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Automation & Agents{{< /ui >}}][1].
1. Click the {{< ui >}}Enable Baseline Monitors{{< /ui >}} toggle.
1. Under {{< ui >}}Coverage{{< /ui >}}, choose where Datadog creates Baseline Monitors:
   - {{< ui >}}Entire organization{{< /ui >}}: Every APM service, including new ones.
   - {{< ui >}}Specific teams and services{{< /ui >}}: Only the teams and services that you add. A team covers every service that the team owns in its service definition.
1. Under {{< ui >}}Environments{{< /ui >}}, confirm that at least one environment is selected. See [Choose environments](#choose-environments).

Datadog creates the first monitors within about one hour.

### Choose environments

Datadog creates Baseline Monitors only in the environments that you select. Each environment where a service reports data gets its own set of monitors.

<div class="alert alert-warning">Datadog does not create any Baseline Monitors until you select at least one environment.</div>

When you first enable Baseline Monitors, Datadog selects `prod`, `production`, and `prd`, but only the ones that your services report. If your services report none of them, add an environment yourself. You can add or remove environments at any time. Removing an environment deletes its Baseline Monitors. See [Delete Baseline Monitors](#delete-baseline-monitors).

## How Datadog manages Baseline Monitors

Datadog checks each enabled organization every hour. In each check, Datadog creates the monitors that are missing, tunes the existing monitors, and deletes the monitors that are no longer needed.

### Monitor creation

Datadog creates a monitor for an entry point only when all of these conditions are true:

- The service is in scope.
- The service reports data in one of the [environments that you selected](#choose-environments).
- The entry point received at least 700 requests (about 100 a day) in the last 7 days.
- None of your monitors already covers the same signal for the entry point.

Each monitor is scoped to the service, the entry point, and the environment. Its message describes what is happening and links to related telemetry for the service.

### Monitor tuning

Datadog checks the threshold of each draft and published Baseline Monitor about every 7 days. Datadog changes the threshold only when all of these conditions are true:

- The new recommended threshold differs from the current threshold by 20% or more.
- Datadog has high confidence in the new recommendation.
- Datadog did not change the threshold of that monitor in the last 7 days.
- The new threshold passes the same [noise check](#noise-protection) that Datadog runs before it creates a monitor.

If you edit the alert threshold of a Baseline Monitor, Datadog stops tuning that monitor.

### Tag policies

If your organization uses [monitor tag policies][2], Baseline Monitors get the required tags from the [service definition][3] of each service. Set each required tag to one allowed value in the `metadata.tags` list of the definition. For example, if your tag policy requires the `cost-center` tag, the following definition adds `cost-center:retail` to every Baseline Monitor of the `shopping-cart` service:

{{< code-block lang="yaml" filename="entity.datadog.yaml" >}}
apiVersion: v3
kind: service
metadata:
  name: shopping-cart
  owner: shopping-team
  tags:
    - cost-center:retail
{{< /code-block >}}

Service definitions that use schema v2.2 or earlier do not have a `metadata` section. In those definitions, add the tags to the top-level `tags` list. For the full schema, see [Entity Model][3].

Datadog creates the monitor without the required tag when the service definition:

- Does not set the tag.
- Sets more than one value for the tag.
- Sets a value that the tag policy does not allow.

After Datadog creates a monitor, it keeps the tag up to date, including on drafts:

- If the monitor does not have the required tag, Datadog adds it, including a tag that a user deleted.
- If the service definition changes the value, Datadog updates the tag on the monitor.
- If a user sets a different value on the monitor, Datadog keeps the user's value.

### Disabled Baseline Monitors

When you disable Baseline Monitors, Datadog stops managing the monitors, but it does not delete them. Datadog stops creating and tuning Baseline Monitors, and it stops moving noisy monitors to draft. The existing monitors keep evaluating, and published monitors keep sending notifications.

Datadog still deletes the monitors that leave the scope. If you remove a team, service, or environment while Baseline Monitors is disabled, Datadog deletes its monitors within about one hour. See [Reduce the scope](#reduce-the-scope). Datadog does not run the other [automatic deletions](#automatic-deletion) while Baseline Monitors is disabled.

When you enable Baseline Monitors again, Datadog resumes managing the monitors on its next run.

## Delete Baseline Monitors

You cannot delete a Baseline Monitor yourself. Datadog deletes Baseline Monitors when they leave the scope or stop matching their service. Datadog never deletes monitors that your team creates.

### Reduce the scope

To have Datadog delete Baseline Monitors, reduce the scope. Datadog deletes the monitors that leave the scope on its next run, within about one hour.

| To delete the monitors of | Do this |
|---|---|
| A specific environment | Remove the environment. |
| All environments | Remove every environment. |
| A team or service | With {{< ui >}}Specific teams and services{{< /ui >}} selected, remove the team or service. Services that another team or service in the list still covers keep their monitors. |
| Every team and service that you don't list | Switch from {{< ui >}}Entire organization{{< /ui >}} to {{< ui >}}Specific teams and services{{< /ui >}}. |

### Automatic deletion

Datadog also deletes a Baseline Monitor when:

- The entry point stops receiving traffic.
- The monitor stays in the **No Data** state for more than 7 days.
- The monitor no longer matches its service, entry point, or environment. For example, a user removes the `service` or `env` tag from the query scope.

## Notifications

### Draft and published monitors

A Baseline Monitor is either **draft** or **published**. Both draft and published monitors evaluate their queries and show their status, but only published monitors send notifications.

By default, Datadog creates every Baseline Monitor as a draft. Review the monitors, and publish them when you want them to send notifications.

### Noise protection

Before Datadog creates a monitor, it replays the monitor over the last 7 days. Datadog creates the monitor as a draft if, in that period, the monitor would have:

- Changed into the alert state more than 3 times.
- Been in the alert state for more than 10% of the time.
- Been in the alert state at the end of the period.

Datadog also checks published Baseline Monitors over time. If a published monitor becomes too noisy, Datadog first tries a new threshold. If the new threshold does not fix the noise, Datadog moves the monitor to draft, so it stops sending notifications. The monitor and its history stay available for review. Datadog never moves a monitor to draft if you published, edited, or muted it.

### Alert routing

Every Baseline Monitor has the tag `managed_monitor:true`. When you enable Baseline Monitors, Datadog creates one [monitor notification rule][5] that matches this tag. The rule sends each alert to the notification channels of the monitor's team.

To receive Baseline Monitor alerts:

1. Assign an owning team to each service in its [service definition][3].
1. Configure notification channels for each team in [Teams][6].

If the team of a monitor has no notification channels, the alert goes to no one.

To stop all Baseline Monitor notifications for your organization, disable the Baseline notification rule. If you delete the rule, Datadog creates it again.

## Find Baseline Monitors

- On the [{{< ui >}}Automation & Agents{{< /ui >}}][1] tab, each team, service, and environment shows the number of error rate, latency, and traffic monitors. Click a count to open those monitors.
- On the [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}List{{< /ui >}}][7] page, search for `tag:"managed_monitor:true"`.

**Note**: The {{< ui >}}Auto-managed{{< /ui >}} value of the {{< ui >}}Automatically managed{{< /ui >}} facet includes Baseline Monitors, Bits Detection monitors, and other monitors that Datadog manages. To see only Baseline Monitors, use the tag search.

## Edit Baseline Monitors

Datadog manages the query and evaluation settings of Baseline Monitors, so the edit form locks those fields. You can change these fields:

- Name, message, tags, and priority
- Draft or published status
- Alert and warning thresholds
- Query scope (filter tags) and query group-by tags

If you try to change a locked field, Datadog rejects the update.

Some edits change how Datadog manages the monitor:

- **Any edit**: Datadog no longer moves the monitor to draft. Publishing a draft or moving a monitor to draft does not count as an edit.
- **Alert threshold**: Datadog stops tuning the monitor.
- **Query scope**: You can add tags. If you remove the `service` or `env` tag, Datadog deletes the monitor and creates a new one.

To mute a Baseline Monitor, use a [downtime][8].

## Baseline Monitors and Bits Detection

Bits Detection is a separate feature that also creates monitors automatically. The two features don't share monitors, so an endpoint that both features cover can have two sets of monitors. To learn how the two features differ, see [Compare Baseline Monitors and Bits Detection][9].

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/monitors/settings/automation
[2]: /monitors/settings/#tag-policies
[3]: /internal_developer_portal/catalog/entity_model/
[4]: /monitors/draft/
[5]: /monitors/notify/notification_rules/
[6]: /account_management/teams/manage/
[7]: https://app.datadoghq.com/monitors/manage
[8]: /monitors/downtimes/
[9]: /monitors/guide/baseline-monitors-and-bits-detection/
