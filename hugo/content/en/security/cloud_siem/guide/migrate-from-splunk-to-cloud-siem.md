---
title: Migrate from Splunk to Cloud SIEM
description: Plan and run a SIEM migration from Splunk Enterprise Security, or another legacy SIEM, to Datadog Cloud SIEM. Covers migration approaches, dual shipping, data source onboarding, detection rule migration, parity validation, cutover, and retiring the legacy SIEM.
further_reading:
- link: "/security/cloud_siem/detect_and_monitor/migrate_detection_rules/"
  tag: "Documentation"
  text: "Migrate Detection Rules to Datadog"
- link: "/security/cloud_siem/ingest_and_enrich/content_packs/"
  tag: "Documentation"
  text: "Content Packs"
- link: "/security/cloud_siem/guide/customize-which-logs-cloud-siem-analyzes/"
  tag: "Documentation"
  text: "Customize which logs Cloud SIEM analyzes"
- link: "/observability_pipelines/"
  tag: "Documentation"
  text: "Observability Pipelines"
- link: "/logs/migration/migration_tools/"
  tag: "Documentation"
  text: "Migrate Splunk queries, alerts, and dashboards with Migration Tools"
---

## Overview

This guide is a framework for planning a migration from a legacy SIEM to Datadog Cloud SIEM, based on how organizations have run their migrations. It isn't exhaustive: the steps are illustrative and might not match your setup. Adapt them to your environment, budget, timeline, and compliance requirements.

<div class="alert alert-info">The guide uses Splunk terms, but most steps also apply to migrations from other SIEMs, such as IBM QRadar. Many migrations involve a partner or a managed security service provider (MSSP); see the <a href="#identify-owners">Identify owners</a> and <a href="#selecting-a-partner">Selecting a partner</a> sections.</div>

A migration has three phases. You plan once, then migrate data sources in waves: each wave is migrated, validated, and cut over before the next one starts. Training runs alongside the waves, and you retire the legacy SIEM after the last wave.

{{< img src="security/cloud_siem/guide/siem_migration_phases.png" alt="The three migration phases. After planning, each wave of data sources is onboarded and analyzed, has its content migrated and its parity validated, and is cut over before the next wave starts. Team training runs alongside the waves, and the legacy SIEM is retired after the last wave." style="width:100%;" >}}

Each step ends with an output that later steps depend on:

| Phase | Step | Output |
|-------|------|--------|
| 1. Plan your migration | [1.1 Identify owners](#identify-owners) | Named owners and the stakeholders who sign off on each step. |
| | [1.2 Inventory your legacy SIEM and environment](#inventory-your-legacy-siem-and-environment) | An inventory of data sources, content, and workflows. |
| | [1.3 Choose a migration approach](#choose-a-migration-approach) | The chosen approach, the overlap end date, and the historical data decision. |
| | [1.4 Prioritize use cases, data, and content](#prioritize-use-cases-data-and-content) | The waves, and what to migrate, redesign, or retire. |
| | [1.5 Define completion metrics](#define-completion-metrics) | Completion metrics and a baseline. |
| | [1.6 Agree on cutover and retirement criteria](#agree-on-cutover-and-retirement-criteria) | Signed-off cutover criteria for each wave. |
| 2. Migrate each wave of data sources | [2.1 Onboard integrations and activate Content Packs](#onboard-integrations-and-activate-content-packs) | Each source sends logs to Datadog, with its Content Pack active or a filter in place. |
| | [2.2 Send logs to both SIEMs](#send-logs-to-both-siems) | The wave's logs arrive in both SIEMs, with a switch-off date. |
| | [2.3 Confirm logs are ingested and analyzed](#confirm-logs-are-ingested-and-analyzed) | Data parity confirmed for every source in the wave. |
| | [2.4 Prepare rule dependencies](#prepare-rule-dependencies) | The gaps in out-of-the-box coverage, and lookups available in Datadog. |
| | [2.5 Migrate rules in bulk](#migrate-rules-in-bulk) | Reviewed and published detection rules. |
| | [2.6 Migrate suppressions and remaining content](#migrate-remaining-content) | The wave's prioritized content is live in Datadog. |
| | [2.7 Validate parity against the completion metrics](#validate-parity-against-the-completion-metrics) | Wave sign-off against the cutover criteria. |
| 3. Operationalize | [3.1 Train your team and update runbooks](#train-your-team-and-update-runbooks) | Trained analysts and updated runbooks. |
| | [3.2 Cut over each wave](#cut-over-each-wave) | The wave runs only in Datadog. |
| | [3.3 After the migration](#after-the-migration) | The legacy SIEM is retired. |

Read the entire guide before you start, because early decisions shape later phases. For example, the approach you pick in the [Choose a migration approach](#choose-a-migration-approach) section decides whether you follow the [Send logs to both SIEMs](#send-logs-to-both-siems) section. The waves you define in the [Prioritize use cases, data, and content](#prioritize-use-cases-data-and-content) section drive phase 2.

## Prerequisites

- You've decided to move to Cloud SIEM and completed any evaluation or proof of value.
- Cloud SIEM is enabled for your organization. Some steps depend on your Cloud SIEM product; see [Determine the Cloud SIEM product your organization is using][1].
- If you plan to dual ship, you have a way to route logs to both SIEMs. See the [Send logs to both SIEMs](#send-logs-to-both-siems) section.

<div class="alert alert-info">Some features in this guide depend on your Cloud SIEM product or Datadog site, or are in Preview. For example, detection rule migration is in Preview and isn't available on the US1-FED and US2-FED sites. Check availability on each linked page.</div>

## 1. Plan your migration {#plan-your-migration}

<div class="alert alert-tip">Use planning to decide what to modernize, not to copy the legacy SIEM as is.</div>

### 1.1 Identify owners {#identify-owners}

- Name one accountable migration owner and an executive sponsor in your organization.
- Name a technical owner, and the stakeholders who sign off on each step. For example, the security operations center (SOC) lead or the chief information security officer (CISO). The security lead, not the implementer, approves converted detections and accepts residual risk.
- If you work with a partner or MSSP, identify the partner and the individual owners on their side. Agree on the statement of work (SOW) scope, deliverables, and acceptance criteria. See the [Selecting a partner](#selecting-a-partner) section.
- Identify your contacts at Datadog, such as your account team. See the [Where Datadog can help](#where-datadog-can-help) section.

**Output**: Named owners and the stakeholders who sign off on each step.

### 1.2 Inventory your legacy SIEM and environment {#inventory-your-legacy-siem-and-environment}

Map your data flows and workflows, both human and automated. Documentation is often incomplete, so check the inventory with the people who use the SIEM every day.

| Area | What to record |
|------|----------------|
| Legacy SIEM | Product, deployment, version, and contract end date. For example, Splunk Enterprise Security on Splunk Cloud or on-premises, or QRadar SIEM or QRadar SaaS. The contract end date can set the timeline. |
| Data sources and volumes | Source type, daily volume, and owner. Collection method, such as agent, syslog, API, HTTP Event Collector, or forwarder. Log format, such as JSON, Common Event Format (CEF), Log Event Extended Format (LEEF), or raw syslog. |
| Pipelines | Pipelines in use, such as Splunk Universal or Heavy Forwarders, Cribl, syslog-ng, or Kafka. They decide how you dual ship; see the [Send logs to both SIEMs](#send-logs-to-both-siems) section. |
| Storage and retention | Searchable days, archive tier, and compliance retention, such as PCI DSS, HIPAA, or SOX. |
| Detection rules | Correlation searches, and scheduled searches that alert on security activity. Record each rule's last-fired date, alert volume, severity, owner, and MITRE ATT&CK technique where you track them. |
| Supporting content | Lookups, macros, enrichment data, allow lists, and threat intelligence feeds. Include identity and asset context and risk-based alerting, such as Splunk Enterprise Security assets and identities. Their Cloud SIEM equivalents are [Entity Packs][3] for user identities, [Reference Tables][18] for asset lists, [Entity Risks][4], and [threat intelligence][5]. |
| Suppressions and exceptions | Inventory them separately from rules, because they are often undocumented. |
| Alerts and alert integrations | Notification routing, paging tools such as PagerDuty, chat tools such as Slack and Microsoft Teams, and severity mapping. |
| Dashboards, reports, saved searches, and operational alerts | How often each one is viewed or run. Operational alerts, such as alerts on error rates, become monitors, not detection rules. |
| Automation | Security orchestration, automation, and response (SOAR) playbooks, scripts, and scheduled searches that maintain lookups or summary indexes. |
| Access | Users, roles, role-based access control (RBAC), and data access restrictions. |
| External workflows | Ticketing and case management tools such as ServiceNow and Jira, MSSP handoffs, and compliance reporting. |

**Output**: An inventory that drives the [migration approach](#choose-a-migration-approach), the [waves](#prioritize-use-cases-data-and-content), and the [per-wave migration](#migrate-each-wave).

### 1.3 Choose a migration approach {#choose-a-migration-approach}

<div class="alert alert-tip">Datadog recommends dual shipping per wave with a fixed end date, and cutting each wave over after it reaches parity.</div>

| Approach | Trade-offs | Best for |
|----------|------------|----------|
| **Direct cutover**: Switch everything to Cloud SIEM on a set date. | **Pros**: Fastest. No double licensing or ingestion. A clean break for the team.<br>**Cons**: Highest risk. Nothing to compare against. Analysts learn the new tool under pressure. | Small environments, few custom detections, or a hard contract end date. |
| **Phased**: Move data sources and their detections in waves, and cut each wave over after you validate it. | **Pros**: Manageable risk. Lessons from early waves improve later ones. The work is spread out.<br>**Cons**: Analysts work across two consoles for a while. Correlation rules that span sources in different waves can break. | Environments with many data sources or teams. |
| **Dual shipping**: Send the same data to both SIEMs and compare results before you cut over. | **Pros**: Lowest risk. Real evidence of detection parity. Analysts train on live data.<br>**Cons**: Double ingestion cost and double alert triage. Needs a firm end date, or it drags on. | Environments where detection gaps during the migration aren't acceptable. |

Organizations often dual ship during the last months of their legacy SIEM contract; how long depends on the complexity of the environment.

- **Set a maximum overlap per wave.** Dual shipping is transitional: the overlap doubles ingestion cost. Align the overlap with your license dates.
- **Decide which SIEM handles triage during the overlap.** For example, the legacy SIEM keeps paging until a wave reaches parity, while Cloud SIEM signals go to a separate, non-paging channel. This prevents duplicate triage and alert fatigue.

**How Datadog helps**: [Observability Pipelines][6] routes and filters logs to both destinations, so turning off the legacy destination at cutover is a configuration change.

#### Historical data {#historical-data}

Most organizations don't migrate historical data to Cloud SIEM: they forward new logs only. To keep historical data available, keep the legacy SIEM read-only until the data ages out, or export it to low-cost storage. For compliance lookups on data in Datadog, use [Log Archives][7] and [rehydrate][8] the logs you need.

**Output**: The chosen approach, the overlap end date, and the historical data decision.

### 1.4 Prioritize use cases, data, and content {#prioritize-use-cases-data-and-content}

A migration is a good time to re-evaluate your environment: not everything is worth migrating.

- **Sort each rule, source, and dashboard** into migrate, redesign, or retire. Base the decision on usage where your SIEM records it. For example, keep rules that led to investigations in the last 6 to 12 months, and dashboards used in the last 60 to 90 days. Flag anything compliance requires, even if it's rarely used.
- **Check out-of-the-box coverage first.** [Content Packs][9] and [out-of-the-box detection rules][10] can replace custom rules, which reduces what you need to convert.
- **Group the work into waves.** For example, wave 1 covers identity, cloud audit, and endpoint sources, and later waves cover network, application, and custom sources. Each wave bundles sources, their detections, dependent lookups, and dashboards. Sources with a Datadog integration and a Content Pack are a good place to start, because they ease the transition in early waves.

**Output**: The number of waves, the data sources in each wave, and what to migrate, redesign, or retire.

### 1.5 Define completion metrics {#define-completion-metrics}

Data parity
: For example, the percentage of in-scope data sources that are onboarded and analyzed by Cloud SIEM.

Detection parity
: For example, the percentage of prioritized use cases that generate signals in Cloud SIEM, with a target for each priority level.

Dashboard, reporting, and visibility parity
: Compliance and executive reports are produced from Datadog.

Record a baseline before you migrate: legacy alert volume, false positive rate, mean time to detect (MTTD), and mean time to respond (MTTR). Use them as no-regression guardrails at cutover, not as improvement targets.

**Output**: Completion metrics and a baseline.

### 1.6 Agree on cutover and retirement criteria {#agree-on-cutover-and-retirement-criteria}

- **Cutover criteria**: Operational readiness, the maximum overlap per wave, and the no-regression guardrails.
- **Retirement prerequisites**: Retention obligations met, open cases closed or exported, an agreed read-only access period, and the license end date.

**Output**: Signed-off cutover criteria for each wave, used again when you [cut over](#cut-over-each-wave).

## 2. Migrate each wave of data sources {#migrate-each-wave}

Repeat this phase for each wave. At the end of each wave, its data sources and detection rules are in Cloud SIEM, and the [completion metrics](#define-completion-metrics) show it. Then [cut the wave over](#cut-over-each-wave) and start the next one.

### 2.1 Onboard integrations and activate Content Packs {#onboard-integrations-and-activate-content-packs}

For each source in the wave, look for a Content Pack first, then an integration, then fall back to custom logs:

| The source has | What to do |
|----------------|------------|
| A Content Pack | Find it on the [Content Packs][9] page in Cloud SIEM, and follow its instructions to configure the integration. Then activate the Content Pack. |
| An integration, but no Content Pack | Install the integration from the [integration library][38], then add a filter so that Cloud SIEM analyzes its logs. |
| Neither | Send the logs as [custom logs][43], parse them, and add a filter so that Cloud SIEM analyzes them. |

Depending on your Cloud SIEM product, the filter is a Security Filter or the Cloud SIEM index filter. See [Customize which logs Cloud SIEM analyzes][11].

To parse custom logs, use [log pipelines][12]:

- Use a [Grok parser][13] to extract the fields that detection rules query from raw logs.
- Map fields to [standard attributes][14], so one rule works across similar sources.

<div class="alert alert-warning">Installing an integration alone isn't enough: Cloud SIEM analyzes a source only after you activate its Content Pack or add a filter for it.</div>

**How Datadog helps**: [Content Packs][9] bundle detection rules, dashboards, and workflows for common sources, such as AWS CloudTrail, Okta, and Microsoft 365.

**Output**: Each source in the wave sends logs to Datadog, with its Content Pack active or a filter in place.

### 2.2 Send logs to both SIEMs {#send-logs-to-both-siems}

Skip this step if you chose a direct cutover. To route the wave's logs to both SIEMs, use one of the following:

- **[Observability Pipelines][6]**: Route, filter, and send logs to both destinations, and redact sensitive data before it leaves your network.
- **A third-party pipeline, such as Cribl**: Add Datadog as a destination.
- **Existing forwarders or syslog**: Configure a second destination. This option suits small environments.

<div class="alert alert-warning">Dual shipping roughly doubles ingestion cost. Keep the overlap short, and send only security-relevant logs.</div>

Record the date when this wave's legacy destination is switched off.

<div class="alert alert-warning">Don't remove data sources or heavily retune rules during the overlap: you need full data to compare results.</div>

**How Datadog helps**: Observability Pipelines filters and routes logs in one place, so the switch-off at cutover is a configuration change.

**Output**: The wave's logs arrive in both SIEMs, with a switch-off date.

### 2.3 Confirm logs are ingested and analyzed {#confirm-logs-are-ingested-and-analyzed}

1. **Confirm that Cloud SIEM analyzes each source**:
   - For sources with a Content Pack, check the content pack and logs health KPIs on the [Cloud SIEM Overview page][15] for warning or broken states.
   - For all sources, depending on your Cloud SIEM product, check the `datadog.cloud_siem` tag on the source's logs in Logs Explorer. See the [Troubleshoot Security Filters][16] section of Customize which logs Cloud SIEM analyzes.
2. **Compare daily event counts** for each source between the two SIEMs. Without dual shipping, compare them with the legacy SIEM's recent daily counts.
3. **Get alerted when a source stops sending**: Watch the Content Pack status for sources with a Content Pack, and create [log monitors][17] for other sources.

**Output**: Data parity confirmed for every source in the wave.

### 2.4 Prepare rule dependencies {#prepare-rule-dependencies}

Migrate content in this order: out-of-the-box rules and lookups, then converted rules, then suppressions and everything that depends on rules.

1. **Review the out-of-the-box rules that already apply.** [Out-of-the-box detection rules][10] start analyzing a source's logs after you activate its Content Pack. They might already cover a use case, so you convert only the gaps.
2. **Move lookups to Reference Tables and Entity Packs.** Rules that use lookups depend on them, so move them before you convert rules.
   - [Reference Tables][18]: Custom lookups, such as privileged users, asset owners, and allow lists. Plan how they stay up to date.
   - [Entity Packs][3]: Sync identity context from supported identity providers instead of maintaining lists by hand.

**Output**: The gaps in out-of-the-box coverage, and lookups available in Datadog.

### 2.5 Migrate rules in bulk {#migrate-rules-in-bulk}

Detection rule migration translates rules in bulk, so detection engineers review rules instead of rewriting them. You upload the rules exported from Splunk, and Datadog proposes a Cloud SIEM detection rule for each one. Then you review and publish each proposal, and enable the published rules. For the steps, availability, and limitations, see [Migrate Detection Rules][2].

Before you start:

- **Onboard and analyze all the wave's log sources.** Without their logs, proposals are less accurate.
- **Deselect searches that aren't security detections.** The export includes every enabled, scheduled search, such as scheduled reports, operational alerts, and searches that populate summary indexes or lookups.
- **Plan to rewrite rules that use Splunk `lookup` tables or risk scores (`calculated_risk_score`).** Detection rule migration doesn't translate them. Rewrite their lookups with [Reference Tables][18], and redesign risk-based alerting rules around [Entity Risks][4].

{{< img src="security/cloud_siem/guide/siem_migration_proposals.png" alt="A detection rule migration in Cloud SIEM. A progress bar counts proposals to publish, failed, and in progress, and a table lists each Splunk rule with its status and translation details." style="width:100%;" >}}

Have a detection engineer review each proposed rule, and check the following:

- The fields the rule queries exist in your logs and are populated.
- The rule detects the expected activity in real or replayed events.
- The thresholds fit the volume and shape of your data in Datadog.

**Output**: Reviewed and published detection rules.

### 2.6 Migrate suppressions and remaining content {#migrate-remaining-content}

1. **Migrate rule [suppressions][19].** They are separate from rules and often missed.
2. **Set up [Bits Security Analyst][20]** so that analysts start from an investigated signal instead of a raw alert, for supported sources.
3. **Rebuild dashboards, notifications, ticketing, and workflows**:
   - **Dashboards**: Migrate only the dashboards you kept when you [prioritized content](#prioritize-use-cases-data-and-content). Start from Content Pack dashboards. To convert Splunk dashboards, use [Migration Tools][21], or ask [Bits Chat][44] to build custom dashboards in natural language.
   - **Operational alerts**: Convert Splunk alerts on operational data, such as error rates, into monitors with [Migration Tools][21].
   - **Notifications**: Set up [notifications][22] that follow the triage decision you made for the overlap.
   - **Ticketing**: Use [Work Management][24], and connect ServiceNow or Jira with [ticketing integrations][23].
   - **SOAR playbooks**: Rebuild them in [Workflow Automation][25].

**Output**: The wave's prioritized content is live in Datadog.

### 2.7 Validate parity against the completion metrics {#validate-parity-against-the-completion-metrics}

Measure the wave against the [completion metrics](#define-completion-metrics). You confirmed data parity when you [checked ingestion](#confirm-logs-are-ingested-and-analyzed); this step covers detection, dashboard, and reporting parity.

- **Detection parity**: For each prioritized use case, confirm that both SIEMs detect the same activity, and investigate every difference.
- **No-regression check**: Compare MTTD, false positive rate, and alert volume with the baseline, and tune rules before cutover.

**Output**: Wave sign-off against the [cutover criteria](#agree-on-cutover-and-retirement-criteria). Then [cut the wave over](#cut-over-each-wave) and start the next wave.

## 3. Operationalize {#operationalize}

At the end of this phase, the SOC runs on Datadog, the legacy SIEM is retired, and detection keeps improving after cutover. Training runs alongside the waves, cutover repeats after each wave, and retirement happens once, after the last wave.

### 3.1 Train your team and update runbooks {#train-your-team-and-update-runbooks}

- **Train your team on Cloud SIEM.** Start before the overlap, so analysts triage real Cloud SIEM signals during it. Cover log search, [signal investigation][26], Work Management, Workflow Automation, and Bits Security Analyst. Pair analysts across both SIEMs at first, then move primary triage to Datadog wave by wave.
- **Update manual runbooks** to point to Datadog pages, fields, and escalation paths.
- **Check automated playbooks**: Confirm that the workflows you rebuilt in [Workflow Automation][25] trigger on Cloud SIEM signals.

**How Datadog helps**: Learning Center courses, such as [Introduction to Cloud SIEM][27] and [Detect and Investigate Threats with Cloud SIEM][28]. See also the [Terminology map](#terminology-map) section.

**Output**: Trained analysts and updated runbooks, which meet the operational readiness criterion.

### 3.2 Cut over each wave {#cut-over-each-wave}

1. **Confirm the cutover criteria**: The wave passed [parity validation](#validate-parity-against-the-completion-metrics) and meets the [cutover criteria](#agree-on-cutover-and-retirement-criteria). The stakeholders you named in the [Identify owners](#identify-owners) section approve the cutover.
2. **Check readiness**:
   - The wave's sources are live and monitored.
   - Prioritized detections are live and validated.
   - Paging, notifications, and ticketing route from Datadog.
   - Analysts are trained and runbooks are updated.
   - Compliance and executive reports for this wave's sources come from Datadog.
3. **Preserve open cases**: Close this wave's open cases in the legacy SIEM, or move them to Datadog.
4. **Switch off the legacy destination**: Remove the legacy SIEM as a destination for this wave's sources in your pipelines or forwarders.

**How Datadog helps**: If you route logs through Observability Pipelines, the switch-off is a configuration change, not a redeployment.

**Output**: The wave runs only in Datadog.

### 3.3 After the migration {#after-the-migration}

- **Tune on a regular cadence**, for example monthly: review noisy rules, rules that never fire, and coverage gaps.
- **Add lower-priority use cases, rules, and log sources**: Bring in what you deferred when you [prioritized content](#prioritize-use-cases-data-and-content). Include sources that were too costly to collect in the legacy SIEM.
- **Don't optimize too early.** Get the team working in Datadog first, instead of waiting for a perfect setup.
- **Retire the legacy SIEM**:
  1. Confirm the [retirement prerequisites](#agree-on-cutover-and-retirement-criteria): retention obligations met, open cases handled, and the license end date.
  2. Export the closed case history, and carry out your [historical data](#historical-data) decision. If compliance requires it, keep read-only access for an agreed period.
  3. Remove agents and collectors that only the legacy SIEM uses, after you confirm that Datadog ingestion doesn't depend on them. Then end the license.

**How Datadog helps**: Track coverage with the [MITRE ATT&CK Map][29], and use the rule tuning suggestions from [Bits Security Analyst][30] to reduce noisy rules. [Flex Logs][31] keeps high-volume logs available for investigation and hunting at a lower cost.

**Output**: The legacy SIEM is retired.

## Appendices

### Common pitfalls

| Pitfall | What to do instead |
|---------|--------------------|
| Migrating everything as is. | Sort content into migrate, redesign, or retire. See the [Prioritize use cases, data, and content](#prioritize-use-cases-data-and-content) section. |
| Dual shipping without an end date. | Set a maximum overlap per wave and align it with license dates. See the [Choose a migration approach](#choose-a-migration-approach) section. |
| Both SIEMs page analysts during the overlap. | Decide which SIEM handles triage during the overlap. See the [Choose a migration approach](#choose-a-migration-approach) section. |
| Installing an integration without activating its Content Pack. | Activate the Content Pack, or add a filter, so that Cloud SIEM analyzes the source. See the [Onboard integrations and activate Content Packs](#onboard-integrations-and-activate-content-packs) section. |
| Removing data sources or retuning rules during the overlap. | Keep full data until the wave reaches parity. See the [Send logs to both SIEMs](#send-logs-to-both-siems) section. |
| Converting rules before their logs and lookups are in Datadog. | Onboard sources and move lookups first. See the [Prepare rule dependencies](#prepare-rule-dependencies) section. |
| Migrating operational alerts as detection rules. | Convert alerts on operational data into monitors with Migration Tools. See the [Migrate suppressions and remaining content](#migrate-remaining-content) section. |
| Forgetting suppressions. | Inventory and migrate them separately from rules. See the [Migrate suppressions and remaining content](#migrate-remaining-content) section. |
| Optimizing too early. | Get the team working in Datadog first. See the [After the migration](#after-the-migration) section. |

### Terminology map

Two tools translate Splunk content, depending on what the content is used for:

| Splunk content | Datadog result | Tool | How it translates |
|----------------|----------------|------|-------------------|
| Correlation searches, and scheduled searches that alert on security activity | Detection rules | [Detection rule migration][2] | AI proposes a detection rule for each search. You review and publish each proposal. |
| Log searches | Log search syntax queries | [Migration Tools][21] | Deterministic Search Processing Language (SPL) translation. |
| Alerts on operational data, such as error rates | Monitors | [Migration Tools][21] | Deterministic SPL translation. |
| Dashboards | Dashboards | [Migration Tools][21] | Deterministic SPL translation. |

The following table maps other Splunk terms to their Datadog equivalents:

| Splunk term | Datadog equivalent |
|-------------|--------------------|
| Index | [Log index][32]. Indexes set retention and quotas: scope queries with `source`, `service`, and tags instead. |
| Sourcetype | Reserved [`source` attribute][41] |
| Search Processing Language (SPL) | [Log search syntax][33] |
| Correlation search (Splunk ES 8: detection) | [Detection rule][34] |
| Scheduled search that alerts on security activity | [Detection rule][34] |
| Alert on operational data | [Log monitor][17] |
| Dashboard | [Dashboard][40] |
| Notable event (Splunk ES 8: finding) | [Security signal][26] |
| Lookup | [Reference Table][18] |
| Assets and identities | [Entity Packs][3] for user identities, and [Reference Tables][18] for assets |
| Risk-based alerting (RBA) | [Entity Risks][4]. Entity Risks scores entities from signal severity, so redesign RBA rules instead of converting them. |
| Field extraction | [Log pipelines][12] and [Grok parser][13] |
| Common Information Model (CIM) | [Standard attributes][14] and [Open Cybersecurity Schema Framework (OCSF)][35] |
| Universal or Heavy Forwarder | [Datadog Agent][36] or [Observability Pipelines Worker][6] |
| HTTP Event Collector (HEC) | [Logs HTTP API][42], or the [Observability Pipelines Splunk HEC source][37] to keep existing HEC senders |
| Splunkbase app or Technology Add-on (TA) | [Integration][38] and [Content Pack][9] |
| Threat intelligence framework | [Threat intelligence][5] |
| Notable event suppression | [Suppressions][19] |
| SOAR playbook | [Workflow Automation][25] |
| Adaptive response action | [Notifications][22] and [Workflow Automation][25] |
| Incident Review (Splunk ES 8: analyst queue) | [Signals Explorer][26] and [Work Management][24] |
| Frozen data | [Log Archives][7] |

### Selecting a partner

When you choose a partner or MSSP to help with the migration, look for the following:

- Experience migrating SIEMs, including from your legacy SIEM to Cloud SIEM.
- Detection engineering skills to convert, test, and tune detection rules.
- A clear SOW scope, with deliverables, acceptance criteria, and a handoff plan.
- References from organizations with a migration of similar size and complexity.

### Where Datadog can help

| Phase | Tools and resources |
|-------|---------------------|
| [Plan your migration](#plan-your-migration) | [Determine the Cloud SIEM product your organization is using][1], [Content Packs][9] and [out-of-the-box detection rules][10] to check existing coverage, [Observability Pipelines][6] to plan routing, and your Datadog account team for planning guidance. |
| [Migrate each wave of data sources](#migrate-each-wave) | [Content Packs][9], [Observability Pipelines][6], [log pipelines][12], [Reference Tables][18], [Entity Packs][3], [threat intelligence][5], [detection rule migration][2], [suppressions][19], [Bits Security Analyst][30], [Migration Tools][21] for log searches, operational alerts, and dashboards, [Workflow Automation][25], and [Work Management][24]. |
| [Operationalize](#operationalize) | [Learning Center][39] courses, [Bits Security Analyst][30], [MITRE ATT&CK Map][29], [Flex Logs][31], and [Log Archives][7] with [rehydration][8]. |

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /security/cloud_siem/guide/determine-cloud-siem-product/
[2]: /security/cloud_siem/detect_and_monitor/migrate_detection_rules/
[3]: /security/cloud_siem/ingest_and_enrich/entity_packs/
[4]: /security/cloud_siem/triage_and_investigate/entities_and_risk_scoring/
[5]: /security/threat_intelligence/
[6]: /observability_pipelines/
[7]: /logs/log_configuration/archives/
[8]: /logs/log_configuration/rehydrating/
[9]: /security/cloud_siem/ingest_and_enrich/content_packs/
[10]: /security/default_rules/#cat-cloud-siem-log-detection
[11]: /security/cloud_siem/guide/customize-which-logs-cloud-siem-analyzes/
[12]: /logs/log_configuration/pipelines/
[13]: /logs/log_configuration/parsing/
[14]: /logs/log_configuration/attributes_naming_convention/#standard-attributes
[15]: /security/cloud_siem/#content-pack-and-logs-health-kpis
[16]: /security/cloud_siem/guide/customize-which-logs-cloud-siem-analyzes/#troubleshoot-security-filters
[17]: /monitors/types/log/
[18]: /reference_tables/
[19]: /security/suppressions/
[20]: /bits_ai/bits_security_analyst/#set-up-bits-security-analyst
[21]: /logs/migration/migration_tools/
[22]: /security/notifications/
[23]: /security/ticketing_integrations/
[24]: /incident_response/work_management/
[25]: /actions/workflows/
[26]: /security/cloud_siem/triage_and_investigate/investigate_security_signals/
[27]: https://learn.datadoghq.com/courses/intro-to-cloud-siem
[28]: https://learn.datadoghq.com/courses/cloud-siem-detect-investigate-threats
[29]: /security/cloud_siem/detect_and_monitor/mitre_attack_map/
[30]: /bits_ai/bits_security_analyst/
[31]: /logs/log_configuration/flex_logs/
[32]: /logs/log_configuration/indexes/
[33]: /logs/explorer/search_syntax/
[34]: /security/detection_rules/
[35]: /security/cloud_siem/ingest_and_enrich/open_cybersecurity_schema_framework/
[36]: /agent/
[37]: /observability_pipelines/sources/splunk_hec/
[38]: /integrations/
[39]: https://learn.datadoghq.com/
[40]: /dashboards/
[41]: /logs/log_configuration/attributes_naming_convention/#reserved-attributes
[42]: /api/latest/logs/#send-logs
[43]: /logs/log_collection/
[44]: /bits_ai/bits_chat/
