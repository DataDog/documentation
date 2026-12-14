---
title: Telemetry Rules
description: Use telemetry rules to govern tags, indexing, and other characteristics of your metrics, logs, spans, events, and RUM data.
further_reading:
- link: '/api/latest/tag-rules/'
  tag: 'Documentation'
  text: 'Tag Visibility and Enforcement Rules API'
- link: '/account_management/governance_console/'
  tag: 'Documentation'
  text: 'Governance Console'
- link: '/account_management/governance_console/controls'
  tag: 'Documentation'
  text: 'Governance Console Controls'
- link: '/metrics/guide/tag-indexing-rules/'
  tag: 'Documentation'
  text: 'Tag Indexing Rules'
---

{{< site-region region="gov" >}}
<div class="alert alert-warning">Telemetry rules are not supported for your selected <a href="/getting_started/site">Datadog site</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

## Overview

Use telemetry rules in the Governance Console to govern the tags, indexing, and volume of metrics, logs, spans, events, and RUM data. Telemetry rules help standardize tagging, manage ingested and indexed volume, and reduce costs from unused or redundant telemetry.

## Prerequisites

You need the `telemetry_rules_read` permission to view telemetry rules. To create, edit, or delete rules, you need the `telemetry_rules_create` permission. To enable filtering on a rule, or to edit or delete a rule with filtering enabled, you also need the `telemetry_rules_activate` permission.

## Telemetry rule types

| Rule type | Telemetry type(s) | Applied at | Description |
|---|---|---|---|
| [Tag Visibility](#tag-visibility-rules) | Metrics, logs, spans, events, RUM | Ingest | Determines whether telemetry tags and values are compliant. |
| [Tag Enforcement](#tag-enforcement-rules) | Metrics, logs, spans, events | Ingest | Drops telemetry that doesn't comply with a tag visibility rule at ingest. |
| [Tag Indexing][3] | Metrics | Ingest | Determines custom metric tags that should be indexed for a given metric. |
| Metric Name Filtering | Metrics | Ingest | Drops custom metrics of a given name at ingest, before they are indexed. |

## Tag visibility rules

Tags such as `team`, `service`, and `env` connect telemetry to the people and systems that own it. Datadog uses these tags to attribute usage and cost, route notifications, and scope queries and access. Telemetry without consistent tags is difficult to attribute to an owner or charge back to a team.

Tag visibility rules measure how much of your telemetry meets your tagging standard and show which services don't. Visibility rules don't change or drop telemetry, so you can use them to find and fix tagging gaps before you enforce a standard.

### Create a tag visibility rule

1. Navigate to [Governance Console > Telemetry][4] and click **+ Create New Rule**.
2. Select the signal type (**Metrics**, **APM**, **Logs**, **Events**, or **RUM**) and the **Tag Visibility and Enforcement** rule type.
3. Select the scope. Choose **All [Spans/Metrics/Logs/Events/RUM]** to apply the rule to all telemetry of the selected type. Choose **Selected [Spans/Metrics/Logs/Events/RUM]** to scope the rule to a subset, then enter a tag query, for example, `service:web-store` or `env:prod AND team:payments`. The same query syntax used in Datadog monitors and dashboards applies here.
4. Define the tag key. Enter the tag key to require, for example, `env` or `team`. Select **Tag key must be present** to flag telemetry missing the key as non-compliant.

   <div class="alert alert-info">If <strong>Tag key must be present</strong> isn't selected, a rule only evaluates telemetry that already has the specified tag key. Telemetry without the key isn't evaluated and counts as compliant.</div>
5. Specify tag values. Select **Allowed tag values** to define an allowlist, or **Disallowed tag values** to define a denylist. Enter values as a comma-separated list. You can use wildcards, for example, `us*` matches `us-east-1` and `us-west-2`. To require the tag key with any value, select **Tag key must be present**, select **Allowed tag values**, and enter `*`.
6. Name your rule. Enter a name that describes what the rule requires, for example, *Require team tag on all resources*.

   <div class="alert alert-info">You can't toggle <strong>Filter data at ingest</strong> until after you create the rule.</div>
7. Click **Create Rule**.

{{< img src="account_management/governance_console/telemetry_rules/creating_telemetry_rule.mp4" alt="Creating a Tag Visibility rule in Governance Console" video="true" style="width:100%;" >}}

### Review tag visibility rule compliance

After you create a tag visibility rule, Datadog begins tracking compliance across all matching telemetry. Open a rule to see:

- **Compliance score**: The percentage of in-scope logs, spans, events, RUM events, or metric points that satisfy the rule over the selected time window. A score of 100% means all matching telemetry is compliant. A chart shows how the score has trended. The chart isn't available for metrics, and metric history is limited to the last 8 hours.
- **Non-compliant telemetry**: A table of telemetry that violates the rule, with details such as service and resource. Click a row for more details. Where available, Datadog also shows the top non-compliant services and tag values.

### Fix non-compliant telemetry

After you identify non-compliant telemetry, you can add missing tags in Datadog or ask the owning teams to fix tagging at the source.

- **Add tags with tag enrichment**: Use [tag enrichment rules][5] to add tags such as `team` without code changes or redeployment. Enrichment can take values from service metadata in Catalog, another tag, or a fixed value. Tags added by enrichment count toward compliance.
- **Notify owners**: To notify teams that send non-compliant metrics, logs, or spans, open the rule and click **Add Notifications**. Then, turn on **Notify Service Owners**. Datadog notifies the team in the `team` tag. If there isn't one, Datadog notifies the service owner in Catalog or the creator of the API key that sent the telemetry. To configure notification destinations, click **Manage notification settings**, which opens the **Tag Rule Violations** control in [Governance Console Controls][6]. See [Using controls][7].

## Tag enforcement rules

Tag enforcement is an optional feature of tag visibility rules. When enforcement is on, Datadog drops telemetry that doesn't comply with the rule at ingest. Only telemetry with the required tags is available in Datadog, which keeps telemetry attributed to an owner from the start. Datadog bills filtered telemetry as ingested but doesn't index it, which reduces indexing costs.

Filtering runs after tag enrichment and processing pipelines, and before Live Tail, metrics generation, indexing, and archiving.

### Enable filtering

<div class="alert alert-warning">Misconfigured filtering can cause permanent data loss. You can't recover filtered telemetry. After you create a tag visibility rule, you must wait 5 minutes before you can enable filtering.</div>

To enable filtering:

1. Open the tag visibility rule.
2. Review the rule description, compliance score, and non-compliant telemetry.
3. Under **Rule action**, turn on **Filter data at ingest**.
4. Enter the confirmation text and submit it.

The rule immediately begins to filter non-compliant telemetry at ingest. To see the volume of filtered telemetry over time, open the rule and view the graph.

{{< img src="account_management/governance_console/telemetry_rules/enforcing_telemetry_rule.mp4" alt="Enforcing a Tag Visibility rule and viewing filtered telemetry" video="true" style="width:100%;" >}}

### Show teams what was filtered

Datadog keeps samples and metrics for filtered telemetry, so teams can see what was filtered, which rule filtered it, and who sent it.

**Samples**: Datadog records samples of filtered telemetry in [Audit Trail][8]. To view them, open the rule and scroll through the **Non-compliant telemetry** table, or click **View in Audit Trail**.

**Metrics**: Datadog exposes the following metrics, which you can use in dashboards and monitors to keep teams informed. All metrics are tagged with `policy_id`, the ID of the rule that filtered the telemetry.

{{< tabs >}}
{{% tab "Logs, spans, and events" %}}

Replace `<type>` with `logs`, `spans`, or `feed` (events).

- `datadog.tag_policy.<type>.blocked.count`: Number of logs, spans, or events filtered.
- `datadog.tag_policy.<type>.blocked.owners`: Owners of filtered logs, spans, or events. Sends one point per owner when the owner is first detected, tagged with `owner_type` (`team`, `service`, `api_key`, or `unattributed`) and `owner`.

{{% /tab %}}
{{% tab "Metrics" %}}

- `datadog.tag_policy.metrics.blocked.volume.by_metric.points`: Number of metric points filtered, tagged with `metric_name` and the owning `team` or `service`.
- `datadog.tag_policy.metrics.blocked.volume.by_metric.distributions`: Number of distribution metric points filtered, with the same tags.

To get the total a rule filtered, sum across `metric_name`. Summing across `team` can count the same points more than once, because a series can belong to more than one team.

{{% /tab %}}
{{< /tabs >}}

## Limitations

- You can create up to 100 tag visibility rules for each telemetry type.
- A tag visibility rule can specify up to 30 tag values.

If your tagging strategy requires more rules or tag values, contact your Datadog account team to request a higher limit.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: #tag-visibility-rules
[2]: #tag-enforcement-rules
[3]: /metrics/guide/tag-indexing-rules/
[4]: https://app.datadoghq.com/governance/telemetry
[5]: /tracing/services/tag_enrichment/
[6]: https://app.datadoghq.com/governance/controls
[7]: /account_management/governance_console/controls/#using-controls
[8]: /account_management/audit_trail/
