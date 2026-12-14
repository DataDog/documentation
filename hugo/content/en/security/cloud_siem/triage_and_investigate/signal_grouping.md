---
title: Group Signals into Cases
description: Add related signals to an existing case instead of opening a new case for each signal.
private: true
further_reading:
  - link: "/security/notifications/#cases"
    tag: "Documentation"
    text: "Create cases automatically with Notification Rules"
  - link: "/security/cloud_siem/triage_and_investigate/investigate_security_signals/"
    tag: "Documentation"
    text: "Investigate Security Signals"
  - link: "/incident_response/work_management/settings/"
    tag: "Documentation"
    text: "Case Management settings"
---

<div class="alert alert-info">Signal grouping is in Preview.</div>

## Overview

When a [Notification rule][1] sends security signals to a case project, Datadog creates a case for each signal. If the same detection fires multiple times for the same user or IP address, you get duplicate cases about the same activity.

With signal grouping, Datadog first looks for related signals that are already associated with a case. If it finds one, it adds the new signal to that case instead of creating a new one.

Signal grouping has two parts:

- **Grouping strategies** define when two signals are related to the same activity. You configure grouping strategies once for your organization.
- **Automatic case creation** uses the grouping strategies you configured to decide which case to associate a new signal with.

For example, a detection rule grouped by `@usr.id` fires three times in one hour for the same user. Without grouping, you get three cases. With grouping, you get one case with three signals associated with it.

### Permissions

Before you begin, make sure you have the required permissions for modifying grouping strategies:

| Action                                                | Required permissions                            |
|-------------------------------------------------------|-------------------------------------------------|
| View grouping strategies                              | `Security Signals Read`                         |
| Create or update grouping strategies                  | `Security Signal Grouping Strategies Write`     |
| View the strategies used by automatic case creation   | `Work Items Read` and `Security Signals Read`   |
| Select the strategies used by automatic case creation | `Work Items Write` and `Security Signals Write` |

See [Role Based Access Control][3] for more information.

## Grouping strategies

A grouping strategy defines when signals are related to the same activity.

### Repeated detection

By default, Datadog provides the repeated detection strategy, which groups signals that have all of the same:

- Detection rule
- Rule version
- Group-by values (for example, the same `@usr.id` or `@network.client.ip`)

Datadog looks for related signals in a time window, called the lookback, before the new signal. To edit the lookback for the repeated detection strategy:
1. In Datadog, go to {{< ui >}}Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Grouping Strategies{{< /ui >}}][5].
1. Open {{< ui >}}Repeated detection{{< /ui >}} and select a lookback period.

<div class="alert alert-info">
  <ul>
    <li>Repeated detection only applies to Cloud SIEM log detection signals that have group-by values. Signals without group-by values always get their own case.</li>
    <li>A new rule version counts as a different detection, because it can match different conditions. Signals from before and after a rule change are not grouped together.</li>
  </ul>
</div>

### Create a grouping strategy

1. In Datadog, go to {{< ui >}}Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > [{{< ui >}}Grouping Strategies{{< /ui >}}][5].
1. Click {{< ui >}}Create Grouping Strategy{{< /ui >}}. The New strategy page opens.
1. Under {{< ui >}}Name your strategy{{< /ui >}}, enter a {{< ui >}}Name{{< /ui >}} and, optionally, a {{< ui >}}Description{{< /ui >}} for your strategy.
1. Under {{< ui >}}Filter signals that trigger this strategy{{< /ui >}}, write a query for signals you want the strategy to look at. If you leave it blank, the strategy looks at all signals.
1. Under {{< ui >}}Choose values to compare{{< /ui >}}:
   1. Choose one or more values from each signal that you want the strategy to compare. The values you can choose from are:
      - Hostname
      - IP Address
      - User Name
      - Email Address
      - URL String
      - Endpoint
   1. For each value, a default list of attributes where the strategy should look for that value appears. The strategy uses the first attribute it can find a value for. If required, add or modify the default attributes, up to a maximum of five per value. To use an attribute that isn't in the list, type its name.
1. Under {{< ui >}}Define when signals are related{{< /ui >}}:
   1. Write an expression that uses all of the values from the previous step. The expression defines which values must match for the strategy to determine that signals are related. If the expression leaves out a value, an error appears.
   1. Optionally, define criteria to further filter down signals.
   1. Optionally, select a lookback period of up to 7 days. The strategy looks for related signals over this period.
1. Under {{< ui >}}Preview{{< /ui >}}, click a sample signal to see the related signals from your strategy.
1. Click {{< ui >}}Save Strategy{{< /ui >}}. The New strategy page closes, and your updated list of strategies appears.

## Turn on signal grouping

You must enable grouping strategies to use them for automatic case creation.

1. In Datadog, go to {{< ui >}}Security{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Cloud SIEM{{< /ui >}} > [{{< ui >}}Security Cases{{< /ui >}}][2].
1. Under {{< ui >}}Group related signals into cases{{< /ui >}}, toggle on the grouping strategies for automatic case creation to use, and click {{< ui >}}Save Changes{{< /ui >}}.

<div class="alert alert-info">
  <ul>
    <li>If you don't have any grouping strategies toggled on, automatic case creation creates one case for each signal.</li>
    <li>The selected strategies apply to all case projects in your organization.</li>
    <li>Changes apply only to new signals. Existing cases don't change.</li>
  </ul>
</div>

## How Datadog picks a case

When a new signal is sent to a case project, Datadog:

1. Runs each selected grouping strategy to find related signals.
1. Looks at the cases of those related signals, and keeps the eligible ones. An eligible case:
   - is in the same case project,
   - has the status {{< ui >}}Open{{< /ui >}} or {{< ui >}}In Progress{{< /ui >}},
   - is not archived, deleted, or merged into another case.
1. Adds the new signal to the most recently updated eligible case. If there is none, Datadog creates a new case.

Datadog also adds the related signals that are not yet in an eligible case. Related signals that are already in an eligible case stay where they are.

Datadog follows these rules:

- Closed cases are never reopened. If the only related case is closed, Datadog creates a new case.
- If the new signal is already in an {{< ui >}}Open{{< /ui >}} or {{< ui >}}In Progress{{< /ui >}} case, it stays in that case.
- When a case is full, Datadog creates a new rollover case. See [Limits](#limits).
- Adding a signal does not change the case title, priority, or assignee.
- The [Signal Attachment Settings][4] still apply to the signals added to a case.

## Limits

| Limit | Value |
| --- | --- |
| Lookback for repeated detection | Preset options from 1 hour to 2 days. |
| Lookback for custom grouping strategies | Preset options from 1 hour to 7 days. |
| Related signals per strategy | Each strategy keeps the 100 most recent related signals it finds in the lookback. |
| Signals per case | Signal grouping adds up to 100 signals to a case. When a case is full, Datadog creates a new rollover case for the remaining related signals. |
| Grouping strategies | Up to 30 enabled strategies per Datadog organization. |

The limit of signals per case only applies to signal grouping. You can still add more signals to the case in other ways.

## See why a signal was grouped

Each case that automatic case creation creates or updates has an entry in its timeline. The entry shows the signal that triggered it, the related signals that Datadog added to the case, and the grouping strategies that found them. You can open each signal and strategy from the entry. If a strategy found more related signals than its limit, the entry says that some may be missing.

What Datadog does depends on the situation:

| Situation | What Datadog does |
| --- | --- |
| No grouping strategy is enabled. | Creates a case with only the signal. |
| No strategy found a related signal, or no strategy could run on this signal (for example, the signal has no value for a grouping attribute). | Creates a case with only the signal. |
| Related signals were found, but none are in an eligible case. | Creates a case and adds the related signals. |
| A related signal is in an eligible case. | Adds the signal and its new related signals to that case. |
| The signal is already in an eligible case. | Keeps the signal in that case and adds its new related signals. |
| The eligible case is full. | Creates a rollover case. The timeline of the full case links to the new case, and the two cases become related. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/notifications/rules/
[2]: https://app.datadoghq.com/security/configuration/siem/case-management
[3]: /account_management/rbac/
[4]: /security/cloud_siem/triage_and_investigate/investigate_security_signals/#manage-default-behavior-for-signals-and-security-cases
[5]: https://app.datadoghq.com/security/configuration/signal-grouping-strategies