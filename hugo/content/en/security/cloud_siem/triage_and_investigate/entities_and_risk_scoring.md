---
title: Entity Risks
aliases:
- /security/cloud_siem/entities_and_risk_scoring
further_reading:
    - link: "/security/cloud_siem/ingest_and_enrich/entity_packs/"
      tag: "Documentation"
      text: "Sync user identities into Cloud SIEM with Entity Packs"
    - link: "https://www.datadoghq.com/blog/risk-prioritization-entity-analytics/"
      tag: Blog
      text: "Accelerate investigations with Datadog Cloud SIEM Risk-based Insights and AWS Entity Analytics"
    - link: "https://www.datadoghq.com/blog/ai-powered-threat-analysis"
      tag: "Blog"
      text: "AI in cloud security investigations: The role of UEBA and better telemetry"
    - link: "https://www.datadoghq.com/blog/cloud-siem-whats-new-rsa-2026"
      tag: "Blog"
      text: "What's new in Cloud SIEM: AI-powered investigations, enhanced threat intelligence, and scalable security operations"
    - link: "https://www.datadoghq.com/blog/cloud-siem-investigate-user-entity-risks/"
      tag: "Blog"
      text: "Investigate the person behind the risk with Datadog Cloud SIEM"
---

## Overview

[Cloud SIEM's Entity Risks][4] consolidates multiple data sources, such as SIEM threats and Cloud Security insights, into a profile representing a single security entity, such as an IAM user.

<div class="alert alert-info">Entity Risks was previously known as Risk Insights.</div>

With Entity Risks, you can:

- Explore entities, filtering them by attributes such as entity provider, entity type, entity name, [risk score severity](#risk-scoring), risk score, and configuration risks.
- View all data relevant to an entity, such as signals, misconfigurations, and identity risks.
- Group risks by user identity to see one row per person, with their total risk across every account they act through, or switch to the Users view to see only people.
- Configure notifications so you can address risky entities, or risky people, as they emerge.
- Triage relevant items in bulk.
- Take mitigation steps such as creating a global suppression, creating a case, or running a workflow for an entity.

## Prerequisites

- To use Entity Risks, send logs from at least one [supported log source](#supported-log-sources) to Cloud SIEM. The source needs an active Open Cybersecurity Schema Framework (OCSF) pipeline.
- Many supported sources use an [out-of-the-box OCSF pipeline][8] that requires no additional configuration. If a supported source is not producing entities, see [Troubleshoot missing entities](#troubleshoot-missing-entities).
- Datadog recommends configuring an [Entity Pack][9] for your identity provider (Okta, Google Workspace, or Microsoft Entra ID) on the [Content Packs][10] page. When user identities sync, Entity Risks resolves each person's accounts into a single user identity and rolls up their risk. User identity notifications also become available. Without an Entity Pack, entities are only ever scored and alerted on individually. See [Risk grouped by user identity](#risk-grouped-by-user-identity).
- (Optional) To view associated Cloud Security insights in the entity panel, [Cloud Security must be configured][2].

### Supported log sources

**Sources that provide identity and resource entities**: AWS, Azure, GCP, GitHub, Microsoft 365, and Okta. These sources produce entities such as users, service identities, assumed roles, compute instances, and storage containers.

**Sources that provide user entities**: The following sources produce user entities from the OCSF actor fields that their out-of-the-box pipeline populates. Entity Risks identifies the user by the first field that has a value, in this order: email address (`ocsf.actor.user.email_addr`), username (`ocsf.actor.user.name`), then user ID (`ocsf.actor.user.uid`).

| Source                                    | Email address | Username  | User ID   |
|-------------------------------------------|:-------------:|:---------:|:---------:|
| 1Password                                 | {{< X >}}     | {{< X >}} | {{< X >}} |
| Atlassian Organization Audit Logs         | {{< X >}}     | {{< X >}} | {{< X >}} |
| Auth0                                     |               | {{< X >}} | {{< X >}} |
| Box                                       | {{< X >}}     | {{< X >}} | {{< X >}} |
| Check Point Harmony Email & Collaboration | {{< X >}}     | {{< X >}} | {{< X >}} |
| Cisco Duo                                 | {{< X >}}     | {{< X >}} | {{< X >}} |
| Claude Compliance                         | {{< X >}}     |           | {{< X >}} |
| Cloudflare                                | {{< X >}}     | {{< X >}} | {{< X >}} |
| CrowdStrike                               | {{< X >}}     | {{< X >}} | {{< X >}} |
| GitHub Audit Log Streaming                | {{< X >}}     | {{< X >}} | {{< X >}} |
| Google Workspace                          | {{< X >}}     | {{< X >}} | {{< X >}} |
| JumpCloud                                 | {{< X >}}     | {{< X >}} | {{< X >}} |
| Kandji                                    |               |           | {{< X >}} |
| Keeper Security                           | {{< X >}}     | {{< X >}} |           |
| Kubernetes Audit Logs                     |               | {{< X >}} | {{< X >}} |
| LastPass                                  | {{< X >}}     | {{< X >}} |           |
| Linux Audit Logs                          |               | {{< X >}} | {{< X >}} |
| Microsoft 365 Endpoint DLP                | {{< X >}}     | {{< X >}} | {{< X >}} |
| Netskope                                  | {{< X >}}     | {{< X >}} |           |
| Palo Alto Networks Firewall               |               | {{< X >}} |           |
| Salesforce                                | {{< X >}}     |           | {{< X >}} |
| SentinelOne                               |               | {{< X >}} | {{< X >}} |
| Slack                                     | {{< X >}}     | {{< X >}} | {{< X >}} |
| Snowflake                                 |               | {{< X >}} |           |
| SSH (sshd)                                |               | {{< X >}} |           |
| Sysmon                                    |               | {{< X >}} |           |
| Twilio                                    |               |           | {{< X >}} |
| Windows Event Logs                        |               | {{< X >}} | {{< X >}} |
| Wiz                                       | {{< X >}}     | {{< X >}} | {{< X >}} |
| Workday Audit Logs                        | {{< X >}}     | {{< X >}} |           |
| Zscaler Internet Access (ZIA)             | {{< X >}}     | {{< X >}} |           |
| Zscaler Private Access (ZPA)              | {{< X >}}     | {{< X >}} | {{< X >}} |

Other security log sources can also produce user entities if a [custom OCSF pipeline][5] maps the user to the OCSF actor fields above.


## Explore Entity Risks

### Query and filter entities

On the [Entity Risks][4] page, you can view all entities that have a non-zero risk score associated to them.

{{< img src="security/entities/entities-explorer4.png" alt="The Entity Risks page listing risks and their scores, with one user identity row expanded to show the entities beneath it" style="width:100%;" >}}

### Risk grouped by user identity

In a federated environment, one person typically acts through many separate entities, such as several email aliases, an IAM user, assumed roles, and a code repository account. Viewed individually, none of these entities shows that person's total risk.

When you configure an [Entity Pack][9] for your identity provider, Cloud SIEM syncs user identities from that provider. It then resolves the entities that belong to each one. Entities that resolve to one person are grouped under a single user identity row, named for that person. That row's risk score is the sum of the risk scores of the entities beneath it. Grouping is applied automatically whenever an identity provider is connected.

To investigate a user identity:

1. In [Entity Risks][4], find a row with an expand arrow and a count of associated entities.
1. Click the arrow to expand the row and see each entity resolved to that user identity, along with its own risk score, type, source, and signal count.
1. Click an entity to open its side panel and continue investigating, as described in [Quickly build context on an entity](#quickly-build-context-on-an-entity).

<div class="alert alert-info">Entity Risks only groups entities that resolve unambiguously to a user identity. Entities that cannot resolve to a single identity continue to appear as individual rows, so the same person may still appear more than once.</div>

#### Focus on users

To focus on people instead of every entity, click {{< ui >}}Users{{< /ui >}} at the top of [Entity Risks][4]. The Users view lists only the user identities synced from your identity provider, the same users that appear in [User Inventory][11]. Click {{< ui >}}All Entities{{< /ui >}} to return to every entity.

{{< img src="security/entities/entity-risks-users-view.png" alt="The Users view in Entity Risks, listing user identities with their risk scores, linked identities, log sources, and risk change, with one user expanded to show their entities" style="width:100%;" >}}

Each row shows a user's rolled-up risk score, their linked identities, the log sources that contributed to their risk, and how their risk changed over the selected time frame. Expand a row to see the entities resolved to that user. To narrow the list, filter by severity, identity source, principal ID, or department.

The Users view requires an [Entity Pack][9] for Okta, Google Workspace, or Microsoft Entra ID. If you haven't configured one, the Users view is empty. Click {{< ui >}}View Entity Packs{{< /ui >}} to set one up.

### Quickly build context on an entity

Click an entity in [Entity Risks][4] to open the entity side panel.

{{< img src="security/entities/entity-side-panel5.png" alt="The side panel for an entity, showing the What Happened summary with the rule diversity boost and the Risk Contributors list grouped by detection rule" style="width:90%;" >}}

The {{< ui >}}What Happened{{< /ui >}} section of the panel summarizes the entity's risk score, how many signals and distinct detection rules contributed to it, and how much [rule diversity](#risk-scoring) boosted the score, as well as any potential configuration risks.

The {{< ui >}}Risk Contributors{{< /ui >}} section groups signals by the detection rule that generated them, and lists relevant misconfigurations and identity risks. For each rule, {{< ui >}}Base Score Impact{{< /ui >}} shows the points the rule contributes before the rule diversity boost. Expand a rule to see its signals.

The {{< ui >}}What Happened{{< /ui >}} and {{< ui >}}Risk Contributors{{< /ui >}} sections include only the signals, misconfigurations, and identity risks that contribute points to the entity's risk score. To see all signals associated with the entity, including those that do not affect the score, click {{< ui >}}View All Related Signals{{< /ui >}}; for misconfigurations and identity risks, click {{< ui >}}View in Vulnerability Explorer{{< /ui >}}.

### Triage and mitigate threats in bulk

The {{< ui >}}Risk Contributors{{< /ui >}} section of the entity side panel includes the available mitigation steps. Select the items you want to act on, then use the inline actions to set a triage state, assign an item, create a security case, declare an incident, or create a suppression.

### Run workflows on an entity

Use [Workflow Automation][12] to respond to a risky entity without leaving Entity Risks. For example, suspend a user account, reset its credentials, or revoke its active sessions.

Entity Risks suggests workflows based on [blueprints][13] including:

- Disable Entra ID User
- Suspend Google Workspace User and Credential Reset
- Suspend Okta Account and Revoke Sessions
- Suspend Suspicious Okta User

A suggested workflow appears after you [create a workflow from its blueprint][13] and configure its connection to the identity provider.

To run a workflow on an entity:

1. Click an entity in [Entity Risks][4] to open the entity side panel.
2. Click the {{< ui >}}Workflows{{< /ui >}} tab.
3. Under {{< ui >}}Suggested{{< /ui >}}, click {{< ui >}}Run Workflow{{< /ui >}} next to the workflow you want to run. If the workflow isn't listed, click {{< ui >}}Search and Run Workflows{{< /ui >}}, then search for and select a workflow.
4. If the workflow requires input variables, enter the values, then click {{< ui >}}Run{{< /ui >}}.

The workflow runs against the selected entity. The {{< ui >}}History{{< /ui >}} section lists the workflows previously run on the entity.

Working with workflows in Entity Risks requires the following [permissions][14]:

- **SIEM Entities Admin**: See the {{< ui >}}Workflows{{< /ui >}} tab in the entity side panel.
- **Workflows Read**: View workflows.
- **Workflows Run**: Run workflows.
- **Workflows Write**: Create or edit workflows.

To run a workflow, you also need access to the workflow and to the connection it uses. For more information, see [Access and Authentication][15].

## Configure notifications for Entity Risks

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Notification rules are not supported for the {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

You can configure Datadog to send you notifications as soon as it detects new threats that match your criteria.

1. Navigate to the {{< ui >}}Create a new Entity Risk notification{{< /ui >}} page. There are two ways to do this:
   - In Datadog, go to the [Entity Risks][4] page, then click {{< ui >}}Create Notification Rule{{< /ui >}}.
   - In Datadog, go to {{< ui >}}Cloud SIEM{{< /ui >}} > {{< ui >}}Settings{{< /ui >}}. Under {{< ui >}}Products{{< /ui >}}, in the {{< ui >}}Cloud SIEM{{< /ui >}} section, click [{{< ui >}}Entity Risks{{< /ui >}}][7]; then, under {{< ui >}}Notification rules{{< /ui >}}, click {{< ui >}}New notification rule{{< /ui >}}.
1. Under {{< ui >}}Group risk by{{< /ui >}}, choose what the rule measures:
   - {{< ui >}}Individual entity{{< /ui >}}: The rule evaluates each entity's own risk score.
   - {{< ui >}}User identity{{< /ui >}}: The rule evaluates a user identity's rolled-up risk score, which sums the scores of every entity resolved to that person. This option is available after you configure an Entity Pack and user identities are syncing. See [Notify on rolled-up user identity risk](#notify-on-rolled-up-user-identity-risk).
   <div class="alert alert-warning">You cannot change a rule's grouping after you create the rule. To use a different grouping, create another rule.</div>
1. Under {{< ui >}}Define entity attributes{{< /ui >}}, specify the attributes that should trigger notifications when Datadog detects them on an entity. Beside {{< ui >}}Entities matching{{< /ui >}}, start typing entity attributes and values. As you type, the preview table dynamically displays the entities that match your criteria.
   <div class="alert alert-info">This step is optional, but if you don't enter any attributes, the notification defaults to sending alerts for all entities.</div>
1. Under {{< ui >}}Set notification conditions{{< /ui >}}, set the trigger condition based on entity severity or risk score value:
   - {{< ui >}}Entity severity{{< /ui >}}: Triggers a notification when an entity reaches a certain severity level. Select an operator, then select a severity level. For the risk score that corresponds to each severity level, see [Entity severity thresholds](#entity-severity-thresholds).
   - {{< ui >}}Risk score value{{< /ui >}}: Triggers a notification when the entity's risk score crosses a specified threshold. Specify the threshold for notifications.
1. Under {{< ui >}}Configure notification{{< /ui >}}, enter a name for the notification, add a custom message body, and specify recipients to send it to.
   - Optionally, you can also turn on re-notifications, and specify the period of time that should pass before Datadog re-notifies the recipients that the entity still meets the criteria you specified.
1. To verify your setup, click {{< ui >}}Test Notification{{< /ui >}} to send a test notification to the configured recipients.
1. Click {{< ui >}}Save Notification{{< /ui >}}.

### Notify on rolled-up user identity risk

A rule grouped by {{< ui >}}User identity{{< /ui >}} notifies you when one person's total risk across all of their entities crosses a threshold. This helps you identify risk that is spread across several entities, where no single entity crosses your individual entity threshold.

Rules grouped by user identity differ from individual entity rules in the following ways:

- **Matching attributes are user attributes.** Instead of entity attributes, you query the attributes of the resolved user identity, consistent with what you see in User Inventory. For example, you can query by identity provider, user type, department, job title, or office location. The preview table shows the matching user identities and their rolled-up risk scores.
- **Conditions evaluate the rolled-up score.** As with individual entity rules, you can trigger on either an entity severity level or a risk score value, and the same [entity severity thresholds](#entity-severity-thresholds) apply. In both cases, the condition is evaluated against the user identity's rolled-up risk score rather than any single entity's score.
- **Notifications fire on threshold crossing.** Datadog notifies you when a user identity enters the above-threshold state, not on every evaluation while it remains above it. If a user identity is already above the threshold when you create the rule, Datadog sends one notification. Use re-notifications to be reminded while the user identity stays above the threshold.
- **Message content is person-centric.** Template variables include the user identity's display name, identity provider, rolled-up risk score, the number of contributing entities, and the top contributing entities with their scores.
- **The notification links to User Inventory.** The notification's primary link opens the user identity's side panel in User Inventory.

Rules grouped by user identity and rules grouped by individual entity coexist, and the rules list labels each rule with its grouping. Both kinds of rule count toward the same limit of 100 notification rules per organization.

## Risk scoring

An entity's risk score approximates the entity's risk level over the past 14 days of activity. Datadog calculates the risk score from the entity's associated signals, misconfigurations, and identity risks.

Signals count by the distinct detection rules that generated them, so a single noisy rule cannot inflate an entity's score:

- **Repeated signals are capped.** By default, at most `5` signals from the same rule count toward the score. Additional signals from that rule still appear in the entity side panel, but add no points.
- **Distinct rules increase the score.** When signals from several different rules fire on an entity, Datadog increases the score, up to 1.5 times the points from those signals.

Both behaviors are on by default. To count every signal individually instead, go to the [Entity Risks settings page][7] and, under {{< ui >}}Customize Risk Contributors{{< /ui >}}, turn off {{< ui >}}Improve signal-to-noise{{< /ui >}}. The change applies from the next risk score refresh, and your notification rules may trigger differently afterward.

### View and customize signal score impacts

Each signal has a score impact based on its severity. Datadog assigns a default number of points to each signal severity. To view or override the default score impacts for your organization, as well as impacts for misconfigurations and identity risks, go to the [Entity Risks settings page][7].

If you change the score impacts, Datadog immediately and retroactively applies them to all existing entity risk scores. You can use the updated scores to assess the impact of your changes on your Entity Risks notifications moving forward, so you can reduce the noise and increase the signal they provide.

<div class="alert alert-info">A signal's score impact lasts for 14 days, after which the score drops to <code>0</code>.</div>

| Signal Severity | Number of points |
|-----------------|------------------|
| `Critical`      | `100`            |
| `High`          | `50`             |
| `Medium`        | `5`              |
| `Low` and `Info`| `0`              |

### Entity severity thresholds

The severity threshold of an entity is based on its risk score. The same thresholds apply to a user identity: its severity is derived from its rolled-up risk score, which is the sum of the risk scores of every entity resolved to it.

| Severity Threshold          | Risk score                                         |
|-----------------------------|----------------------------------------------------|
| `Critical`                  | Greater than or equal to `100`.                    |
| `High`                      | Greater than or equal to `50` and less than `100`. |
| `Medium`                    | Greater than or equal to `25` and less than `50`.  |
| `Low`                       | Greater than or equal to `10` and less than `25`.  |
| `Info`                      | Less than `10`.                                    |

## Troubleshoot missing entities

If you expect a user from a log source to appear in Entity Risks and they don't, check the following:

1. Confirm that the source is listed in [Supported log sources](#supported-log-sources).
1. Confirm that the source's logs generate security signals. Entity Risks scores entities from signals, so a source with no signals produces no entities.
1. In the [Log Explorer][6], search the source's logs for `@ocsf.actor.user.email_addr:*`, `@ocsf.actor.user.name:*`, or `@ocsf.actor.user.uid:*`. If none of these fields has a value:
   - Confirm that the source's [out-of-the-box OCSF pipeline][8] is active. Pipelines that predate OCSF support, and customized pipelines, may not include the required OCSF processing.
   - If your pipeline maps the user to a source-specific attribute (such as `usr.name` or `db.user`), use the [OCSF processor][5] to map it to the OCSF actor fields.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[2]: https://docs.datadoghq.com/security/cloud_security_management/setup
[3]: https://app.datadoghq.com/security
[4]: https://app.datadoghq.com/security/siem/entity-risks
[5]: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/ocsf_processor/
[6]: https://app.datadoghq.com/logs
[7]: https://app.datadoghq.com/security/configuration/siem/entity-risks
[8]: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/#supported-out-of-the-box-ocsf-pipelines
[9]: /security/cloud_siem/ingest_and_enrich/entity_packs
[10]: /security/cloud_siem/ingest_and_enrich/content_packs
[11]: /security/cloud_siem/triage_and_investigate/user_inventory/
[12]: /actions/workflows/
[13]: /actions/workflows/build/#build-a-workflow-from-a-blueprint
[14]: /account_management/rbac/permissions/#workflow-automation
[15]: /actions/workflows/access_and_auth/
