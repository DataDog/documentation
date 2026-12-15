---
title: Baseline Monitors
description: "Learn how Datadog creates, tunes, and removes APM monitors for the entry points of your services."
further_reading:
- link: "/monitors/types/apm/"
  tag: "Documentation"
  text: "APM Monitor"
- link: "/monitors/notify/notification_rules/"
  tag: "Documentation"
  text: "Monitor Notification Rules"
- link: "/bits_ai/bits_detection/"
  tag: "Documentation"
  text: "Bits Detection"
---

{{< callout url="#" btn_hidden="true" header="false">}}
  Baseline Monitors is in Preview. Contact your Datadog representative to request access.
{{< /callout >}}

## Overview

Baseline Monitors gives every APM service in scope a standard set of monitors. Datadog creates the monitors, sets their thresholds from the production behavior of each service, and keeps them current as services change. Your team does not have to create or maintain them by hand.

For each entry point of a service, Datadog creates three monitors:

| Monitor | Signal | Alerts when |
|---|---|---|
| High error rate | Errors | The error rate of the entry point goes above the threshold. |
| High latency | Latency | The latency of the entry point goes above the threshold. |
| Low traffic | Requests | The request rate of the entry point goes below the threshold. |

An entry point is a server or consumer operation (`span.kind:server` or `span.kind:consumer`) where requests come into the service from outside it. Datadog skips health checks and entry points that receive little traffic.

Your existing monitors stay in place. Baseline Monitors does not change or delete monitors that your team creates. If one of your monitors already covers the same signal for the same service, entry point, and environment, Datadog does not create a Baseline Monitor for it.

## Setup

### Permissions

| Action | Required permissions |
|---|---|
| View Baseline Monitors settings | Monitors Read (`monitors_read`) |
| Turn Baseline Monitors on or off for the organization, or cover all services | Monitors Write (`monitors_write`) or Monitor Configuration Policy Write (`monitor_config_policy_write`) |
| Add or remove a service | Monitors Write (`monitors_write`) or Monitor Configuration Policy Write (`monitor_config_policy_write`) |
| Add or remove a team | Monitors Write (`monitors_write`) or Monitor Configuration Policy Write (`monitor_config_policy_write`), or direct membership in the team |
| Add or remove an environment | Monitors Write (`monitors_write`) or Monitor Configuration Policy Write (`monitor_config_policy_write`) |

Users without the required permission can view the settings but cannot change them.

### Turn on the feature

1. Go to [**Monitors > Settings > Automation & Agents**][2].
1. In the **Baseline Monitors** section, select the **Org** scope and turn on **Baseline Monitors**.
1. Choose which services to cover:
   - To cover every service, turn on **Cover all services**.
   - To cover only some services, leave **Cover all services** off. Then select the **Team** or **Service** scope, and add each team or service that you want to cover. A team covers every service that the team owns in its service definition.
1. Select at least one environment to monitor. See [Choose environments](#choose-environments).

A team or service gets Baseline Monitors only when Baseline Monitors is turned on for the organization.

When at least one environment is selected, Datadog creates the first monitors within about one hour.

### Turn off the feature

When you turn off Baseline Monitors for the organization, Datadog stops managing the monitors, but it does not delete them. Datadog stops creating, tuning, and deleting Baseline Monitors, and it stops moving noisy monitors to draft. The existing monitors stay in place and keep evaluating. Published monitors keep sending notifications.

When you turn Baseline Monitors on again, Datadog resumes managing the monitors on its next run.

You cannot delete Baseline Monitors yourself. To have Datadog delete them, keep Baseline Monitors on and reduce the scope. Datadog deletes the monitors that leave the scope, starting on its next run:

- To delete the monitors of some services, remove their teams or services from the scope. This works only when **Cover all services** is off. While **Cover all services** is on, Datadog ignores the team and service scopes, so removing a team or service deletes nothing.
- To delete the monitors of an environment, remove the environment. This works in both modes.
- To delete all Baseline Monitors, remove every environment. After Datadog deletes the monitors, you can turn off Baseline Monitors.

### Choose environments

Baseline Monitors creates monitors only for the environments that you select in the Baseline Monitors settings. **Datadog does not create any Baseline Monitors until you select at least one environment.**

When you first turn on Baseline Monitors, Datadog selects the environments `prod`, `production`, and `prd` for you, but only the ones that your services report. If your services do not report any of these environments, no environment is selected. Select one or more environments before you expect any monitors.

You can add or remove environments at any time. The environments apply to every service that Baseline Monitors covers. Datadog creates a separate set of monitors for each environment where a service reports data.

**Note**: When you remove an environment, Datadog deletes the Baseline Monitors of that environment on its next run. If you remove every environment, Datadog deletes all Baseline Monitors.

## How it works

Datadog checks each enabled organization **every hour**. In each check, Datadog creates the monitors that are missing, tunes the existing monitors, and deletes the monitors that are no longer needed.

### Monitor creation

Datadog creates a monitor for an entry point only when all of these conditions are true:

- The service is in an enabled scope.
- The service reports data in one of the [environments that you selected](#choose-environments).
- The entry point received steady traffic in the last 7 days.
- None of your monitors already covers the same signal for the entry point.

Each monitor is scoped to the service, the entry point, and the environment. Its message describes what is happening and links to related telemetry for the service.

### Required tags

Your organization's [monitor tag policies][3] can require a tag on every monitor. Datadog takes the value of that tag from the [service definition][4] of the monitor's service. Datadog adds the tag when it creates the monitor, and it keeps the tag on existing monitors, drafts included:

- If the monitor does not have the required tag, Datadog adds it. This includes a tag that a user deleted.
- If the service definition changes the value, Datadog updates the tag on the monitor.
- If a user sets a different value on the monitor, Datadog keeps the user's value.

Datadog creates the monitor without the required tag when the service definition:

- Does not set the tag.
- Sets more than one value for the tag.
- Sets a value that the tag policy does not allow.

For Baseline Monitors to have the required tags, set each required tag to one allowed value in the service definition. Add the tags to the `metadata.tags` list of the definition. For the full schema, see [Entity Model][4].

For example, suppose that your tag policy requires the `cost-center` tag. The following service definition sets `cost-center` to `retail`:

{{< code-block lang="yaml" filename="entity.datadog.yaml" >}}
apiVersion: v3
kind: service
metadata:
  name: shopping-cart
  owner: shopping-team
  tags:
    - cost-center:retail
{{< /code-block >}}

Datadog adds the tag `cost-center:retail` to every Baseline Monitor of the `shopping-cart` service.

**Note**: Service definitions that use schema v2.2 or earlier do not have a `metadata` section. In those definitions, add the tags to the top-level `tags` list:

{{< code-block lang="yaml" filename="service.datadog.yaml" >}}
schema-version: v2.2
dd-service: shopping-cart
team: shopping-team
tags:
  - cost-center:retail
{{< /code-block >}}

### Monitor tuning

Datadog checks the threshold of each Baseline Monitor, draft or published, about **once every 7 days**. Datadog changes the threshold only when:

- The new recommended threshold differs from the current threshold by 20% or more.
- Datadog has high confidence in the new recommendation.
- Datadog did not change the threshold of that monitor in the last 7 days.
- The new threshold passes the same [noise check](#noise-protection) that Datadog runs before it creates a monitor.

If you edit the alert threshold of a Baseline Monitor, Datadog does not change the threshold again.

### Monitor deletion

Datadog deletes a Baseline Monitor when:

- The service or the entry point leaves the enabled scope. For example, the entry point stops receiving traffic, or you remove the service or its environment from the scope.
- The monitor stays in the **No Data** state for more than 7 days.
- The monitor no longer matches its service, entry point, or environment. For example, a user removed the `service` or `env` tag from the query scope.

You cannot delete a Baseline Monitor yourself. To remove one, take its service or environment out of the scope. See [Turn off the feature](#turn-off-the-feature).

## Notifications

### Draft and published monitors

A Baseline Monitor is either **draft** or **published**. A draft monitor evaluates its query and shows its status, but it does not send notifications. A published monitor sends notifications.

During the Preview, Datadog creates every Baseline Monitor as a draft. Review the monitor, and publish it when you want it to send notifications.

### Noise protection

Before Datadog creates a monitor, it replays the monitor over the last 7 days. Datadog creates the monitor as a draft if, in that period, the monitor would have:

- Changed into the alert state more than 3 times.
- Been in the alert state for more than 10% of the time.
- Been in the alert state at the end of the period.

Datadog also checks published Baseline Monitors over time. If a published monitor becomes too noisy, Datadog first tries a new threshold. If the new threshold does not fix the noise, Datadog moves the monitor to draft, so it stops sending notifications. The monitor and its history stay available for review.

Datadog never moves a monitor to draft if you published it, edited it, or muted it.

### Alert routing

Every Baseline Monitor has the tag `managed_monitor:true`. Datadog creates one [monitor notification rule][5] that matches this tag. The rule sends each alert to the notification channels of the monitor's team.

To receive Baseline Monitor alerts:

1. Assign an owning team to each service in its [service definition][4].
1. Configure notification channels for each team in [Teams][6].

If the team of a monitor has no notification channels, the alert goes to no one.

To stop all Baseline Monitor notifications for your organization, disable the Baseline notification rule. If you delete the rule, Datadog creates it again.

## View the monitors

To list Baseline Monitors, go to [**Monitors > List**][7] and search for `tag:managed_monitor:true`.

**Note**: The **Auto-managed** filter in the left panel shows both Baseline Monitors and Bits Detection monitors. To see only Baseline Monitors, use the search above.

## Edit the monitors

Datadog manages Baseline Monitors, so you can edit only some of their fields.

You can change:

- Name
- Message
- Tags
- Priority
- Draft or published status
- Alert and warning thresholds
- Query scope (filter tags). You can add tags. If you remove the `service` or `env` tag, Datadog deletes the monitor and creates a new one.
- Query group-by tags

You cannot change:

- Metric
- Aggregation and functions
- Evaluation window
- Comparison operator (above or below)
- Other monitor options, such as no-data and renotification settings

If you try to change a field that you cannot change, Datadog rejects the update. You can also mute a Baseline Monitor with a [downtime][8].

After you edit a Baseline Monitor:

- Datadog does not move the monitor to draft.
- If you changed the alert threshold, Datadog does not change the threshold of the monitor again.

Publishing a draft or moving a monitor to draft does not count as an edit. Datadog never moves a monitor that you published back to draft.

## Enhance your automatic coverage with Bits

Baseline Monitors applies the same deterministic rules to every service in scope. To extend that coverage, use [Bits Detection][1]. Bits Detection uses AI reasoning to decide what to monitor. It identifies the endpoints that matter most to your users and business. It sets detection logic from production behavior and keeps that coverage current as your services change. Bits Detection also monitors resources beyond APM, such as hosts and serverless functions.

You can use both features at the same time. Baseline Monitors gives every service in scope a consistent minimum of coverage, and Bits Detection adds coverage where it matters most.

The following table compares the two features:

| | Baseline Monitors | Bits Detection |
|---|---|---|
| Resource types | APM services | APM services, hosts, and serverless functions |
| What it monitors | Every entry point of every service in scope | The endpoints that Bits identifies as critical to your users and business |
| Monitors per endpoint | Error rate, latency, and low traffic | Error rate, latency, and low traffic, plus service-level anomaly and Watchdog monitors |
| How you enable it | Monitor Settings | An Autonomous Ops scope |
| Notifications | Created as drafts during the Preview. A monitor sends notifications only after you publish it. | Created as published monitors. Alerts can start Bits investigations automatically. |
| Your edits | Datadog keeps your changes. | Datadog replaces your changes with its own configuration. |
| Deleted monitors | You cannot delete them. Reduce the scope to have Datadog delete them. | Created again on the next update, if the endpoint is still critical |
| Cost | Included at no additional cost | Consumes [AI Credits][9] |

**Note**: Each feature creates its own monitors. An endpoint that both features cover can have two sets of monitors.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_detection/
[2]: https://app.datadoghq.com/monitors/settings/posture
[3]: /monitors/settings/#tag-policies
[4]: /internal_developer_portal/catalog/entity_model/
[5]: /monitors/notify/notification_rules/
[6]: /account_management/teams/manage/
[7]: https://app.datadoghq.com/monitors/manage
[8]: /monitors/downtimes/
[9]: /account_management/billing/ai_credits/
