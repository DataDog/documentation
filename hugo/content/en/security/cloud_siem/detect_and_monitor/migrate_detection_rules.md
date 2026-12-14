---
title: Migrate Detection Rules to Datadog
description: Translate detection rules from third-party SIEMs into Cloud SIEM detection rules.
further_reading:
- link: "/security/cloud_siem/detect_and_monitor/custom_detection_rules/"
  tag: "Documentation"
  text: "Create custom detection rules"
- link: "/mcp_server/tools/#security"
  tag: "Documentation"
  text: "Datadog MCP Server security tools"
- link: "/security/cloud_siem/guide/migrate-from-splunk-to-cloud-siem/"
  tag: "Documentation"
  text: "Migrate from Splunk to Cloud SIEM"
---

{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">Detection rule migration is not available for the {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

{{< callout url="#" btn_hidden="true" header="Preview" >}}
Detection rule migration is in Preview. Features, behavior, and supported sources might change.
{{< /callout >}}

## Overview

Detection rule migration translates the detection logic of third-party SIEM rules that detect security threats, such as brute-force logins or privilege escalation, into Cloud SIEM detection rules. It supports Splunk and natural language.

Datadog uses AI to generate a proposed detection rule from the source rule and the logs your organization sends. Datadog doesn't create the rule until you publish or save the proposal, and the rule generates security signals only after you enable it.

All methods on this page use the same AI agent, so a rule gets the same translation whether you translate it alone or migrate it in bulk.

To migrate operational content, such as Splunk alerts on error rates, log searches, or dashboards, use [Migration Tools][4] instead.
They turn alerts into Datadog monitors and translate queries deterministically.

To plan a full SIEM migration, including the order in which to move logs, lookups, and rules, see [Migrate from Splunk to Cloud SIEM][12].

## Prerequisites

<div class="alert alert-warning">Before you migrate, send the logs your source rules query to Datadog. See <a href="/security/cloud_siem/ingest_and_enrich/">Ingest and Enrich</a>. Datadog uses these logs to map each source rule's fields and queries to Cloud SIEM. <strong>Without them, translations are less accurate.</strong></div>

- [Cloud SIEM][5] is enabled for your organization.
- You have the following [permissions][6]:

| Permission                                                                    | Required to                                                                                      |
|-------------------------------------------------------------------------------|--------------------------------------------------------------------------------------------------|
| {{< ui >}}Security Rules Read{{< /ui >}} (`security_monitoring_rules_read`)   | View migrations, proposals, and their statuses.                                                  |
| {{< ui >}}Security Rules Write{{< /ui >}} (`security_monitoring_rules_write`) | Create, update, start, cancel, and delete migrations, publish rules, and translate single rules. |

### Translate a single rule

| Method                                                        | Use case                                                                                                                                       |
|---------------------------------------------------------------|------------------------------------------------------------------------------------------------------------------------------------------------|
| [Rule editor UI](#translate-a-single-rule-in-the-rule-editor) | Chat with Bits Security Assistant in the Cloud SIEM rule editor. Paste or describe a source rule, then refine the draft until it matches your needs. |
| [MCP Server tool][1]                                          | Translate a single rule from an AI agent with the `propose_datadog_security_detection_rule` tool. Returns a proposed rule without creating it. |
| [Rule proposal API][2]                                        | Translate a single rule with an API call. Returns a proposed rule without creating it.                                                         |                                  |

### Translate a single rule in the rule editor

1. Open the [rule editor][7].
2. In {{< ui >}}What do you want to detect?{{< /ui >}} at the top of the rule editor, paste the source rule, describe what you want, and press Enter. Bits Security Assistant opens in a side panel on the right.

   For example, this prompt changes the rule's threshold and time window:

   ```text
   Convert this Splunk rule, but alert when a user logs in from 3+ IPs in 10 minutes instead of 2+ IPs in 5 minutes:

   `cloudtrail` eventName=ConsoleLogin
   | bin span=5m _time
   | stats dc(src) as distinct_ip_count values(src) as src by _time, user_name
   | where distinct_ip_count>1
   ```

3. Refine the draft in the chat or by editing the rule directly. Adjust settings such as the query, conditions, and description, and preview the matching logs. The chat and the rule editor stay in sync. For details on each setting, see [Create a Custom Rule][10].
4. Check the {{< ui >}}Enabled{{< /ui >}} toggle at the top of the rule editor, then save the rule. An enabled rule starts generating signals as soon as you save it.

{{< img src="security/cloud_siem/migrate_detection_rules/rule_editor_chat.png" alt="The Cloud SIEM rule editor with the Bits Security Assistant chat open. The chat shows a Splunk rule pasted as a prompt and the assistant's explanation, and the editor shows the generated query and condition." style="width:100%;" >}}

## Migrate rules in bulk

| Method                                                       | Use case                                                                                              |
|--------------------------------------------------------------|-------------------------------------------------------------------------------------------------------|
| [Bulk migration UI](#bulk-migrate-detection-rules-in-the-ui) | Upload a CSV export of your third-party SIEM rules, then review and publish a proposal for each rule. |
| [Batch migration API][3]                                     | Run the same bulk migration with API calls instead of the UI.       

### Bulk migrate detection rules in the UI

Export your rules from the source platform and upload them to Datadog. Datadog generates a detection rule proposal for each rule, which you review before you publish it to Cloud SIEM.

### Migrate from Splunk

1. Go to [Detection Rules][8], click the arrow next to {{< ui >}}New Rule{{< /ui >}}, and click {{< ui >}}Migrate from Splunk{{< /ui >}}.
2. Copy the export query, run it in Splunk, and export the results as a CSV file.
3. Upload one or more CSV files.
4. Name the migration and deselect any rules you don't want to migrate.
5. Click {{< ui >}}Start Migration{{< /ui >}}. Large migrations can take a few hours to complete.
6. [Review and publish the proposals](#review-and-publish-proposals), then [enable the published rules][11]. Published rules start disabled, so they don't generate signals until you enable them.

## Review and publish proposals

Open a migration from the [Migrations][9] page to follow its progress. Proposals appear as Datadog translates them, so you can start reviewing before the migration completes. Tabs group proposals by status:

{{< ui >}}Ready to publish{{< /ui >}}
: Datadog translated the rule. Open the proposal to compare the source rule with the proposed detection rule, then publish it. You can also select several proposals and publish them at once.

{{< ui >}}Needs review{{< /ui >}}
: Datadog couldn't translate the rule. Open it to read why the translation failed, then use that explanation to translate the rule manually in the [rule editor][7].

{{< ui >}}In progress{{< /ui >}}
: Datadog is still translating the rule.

Published rules start disabled, so they don't generate signals until you [enable them][11].

## Translation limitations

Proposals are AI-generated and might not detect the same activity as the source rule. Review each rule before you enable it. Common gaps:

Missing log sources
: If Datadog doesn't receive the logs a source rule queries, it can't check the proposal against real data, so the proposal is less accurate.

Different field names
: Source fields rarely map one-to-one to Datadog attributes. Check that the proposed query uses attributes your logs contain.

Unsupported logic
: Detection rule migration doesn't support some source rule logic, such as `lookup` tables or `calculated_risk_score` in Splunk. Rules that use it fail to translate and appear in {{< ui >}}Needs review{{< /ui >}}, or the proposal approximates the logic.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /mcp_server/tools/#propose_datadog_security_detection_rule
[2]: /api/latest/security-monitoring/start-a-rule-proposal/
[3]: /api/latest/security-monitoring/start-a-batch-migration/
[4]: /logs/migration/migration_tools/
[5]: /security/cloud_siem/
[6]: /account_management/rbac/permissions/#cloud-security-platform
[7]: https://app.datadoghq.com/security/siem/rules/new
[8]: https://app.datadoghq.com/security/siem/rules
[9]: https://app.datadoghq.com/security/siem/detections/migrations
[10]: /security/cloud_siem/detect_and_monitor/custom_detection_rules/create_rule/
[11]: /security/detection_rules/#enable-or-disable-rules
[12]: /security/cloud_siem/guide/migrate-from-splunk-to-cloud-siem/
