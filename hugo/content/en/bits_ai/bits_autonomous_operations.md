---
title: Bits Autonomous Operations
description: "Assign ongoing operational work to Bits so it can detect, investigate, and remediate issues in a single operational loop."
further_reading:
- link: "/bits_ai/"
  tag: "Documentation"
  text: "Bits AI Overview"
- link: "/bits_ai/bits_detection/"
  tag: "Documentation"
  text: "Bits Detection"
- link: "/bits_ai/bits_investigation/"
  tag: "Documentation"
  text: "Bits Investigation"
- link: "/bits_ai/bits_remediation/"
  tag: "Documentation"
  text: "Bits Remediation"
---

## Overview

With Autonomous Operations, Bits joins your team as a first responder for production alerts: Bits triages alerts, investigates the issues that need attention, and proposes next steps. When a remediation action is approved, Bits runs it and verifies whether the issue is resolved, reducing the time from alert to resolution and keeping your systems healthy.

Autonomous Ops connects [Bits Detection][1], [Bits Investigation][2], and [Bits Remediation][3]. It can handle application issues, such as rising error rates or latency on an endpoint, and infrastructure issues across hosts, containers, and serverless functions.

You can work with Autonomous Ops in Datadog, in Slack, or through the [Datadog MCP Server][4]. 

## Autonomous Ops workflow

The following diagram demonstrates how Bits Autonomous Ops handles a production alert, from triage and investigation through human review of the proposed fix:

{{< img src="bits_ai/autonomous_ops_workflow.svg" alt="Bits triages production alerts, investigates issues that need attention, and recommends next steps. A human can approve an action for Bits to run within guardrails, or defer or decline it." style="width:100%;" >}}

In the triage stage, Bits evaluates each production alert and assigns it one of the following outcomes, which determine what Bits does next:

- **Combine**: Attach the alert to an existing run.
- **Dismiss**: No action is needed.
- **Investigate**: Find the likely cause and supporting evidence, then recommend next steps.
- **Inconclusive**: Request human input.
- **Watch**: Reassess as conditions change.

In the investigation stage, Bits uses [Bits Investigation][2] to form hypotheses about the likely cause and test them against your telemetry, such as metrics, traces, logs, and recent changes. Bits then reports a conclusion with the root cause, impact, and supporting evidence. Finally, Bits recommends next steps, such as a code fix or an infrastructure action.

In the remediation stage, Bits handles a proposed fix based on your remediation mode and guardrails. The diagram shows a human-reviewed remediation where Bits runs a supported action within its configured guardrails only after you approve the action. For more information about the different remediation modes that Bits supports, see [Remediation modes](/bits_ai/bits_remediation/#remediation-modes).

## Setup

### Prerequisites

Before you create your first Autonomous Ops scope, complete the following prerequisites:

- [Create monitors][7] that alert when your systems might be unhealthy.
- Get the following permissions to create and manage scopes. For more information, see [Datadog Role Permissions][9].
  - Bits Investigations Read
  - Bits Investigations Write
  - Monitors Write
- (Recommended) Install the [Slack integration][19] and add Bits to your team's ops channel.
- (Optional) [Enable automatic code fixes][16] to let Bits create pull requests for code fixes.
- (Optional) Set up infrastructure actions that Bits can take after you approve them:
  1. Set up the type of action that you want Bits to take:
     - For Kubernetes, see [Kubernetes actions][20].
     - For Amazon EC2, Amazon ECS, and AWS Lambda, see [AWS actions][21].
  1. [Create one or more guardrails][18] to authorize Bits to take action.

### Create a scope {#scopes}

{{< callout url="#" btn_hidden="true" header="false" >}}
Some scope options are in Preview and might not be available in your organization. Contact your account manager for access.
{{< /callout >}}

You enable Autonomous Ops by creating one or more _scopes_. Each scope defines where Bits detects, triages, and investigates health and performance issues.

These steps describe how to create a scope in Datadog. You can also ask Bits to create a scope from [Bits Chat][6], Slack, or the [Datadog MCP Server][4].

To create a scope:

1. Go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}}][24] and click {{< ui >}}Create scope{{< /ui >}}.
1. Under {{< ui >}}Give Bits a job{{< /ui >}}, choose **Add Bits as an alert responder** or **Let Bits find and fix issues**, then follow the steps for that option:

   {{< tabs >}}
   {{% tab "Add Bits as an alert responder" %}}

   1. Choose how Bits receives alerts, then complete the corresponding fields:

      | Option | Description | How to configure |
      |---|---|---|
      | {{< ui >}}Watch&nbsp;an&nbsp;alert&nbsp;channel&nbsp;in&nbsp;Slack{{< /ui >}} | <p>Bits replies to each alert message in the channel, tells you which alerts are actionable, and automatically investigates them.</p><p>This option requires the [Slack integration][19].</p> | <ol><li>Under {{< ui >}}Choose your Slack channel{{< /ui >}}, select the channel for Bits to watch.</li><li>(Optional) Under {{< ui >}}Exclude any monitors by Tag{{< /ui >}}, enter tags for monitors that Bits should ignore. Bits watches all monitors that don't have these tags.</li></ol> |
      | {{< ui >}}Watch&nbsp;for&nbsp;actionable&nbsp;alerts{{< /ui >}} | Bits analyzes alerts from monitors with matching tags and automatically investigates the alerts that are actionable. | <ol><li>Enter monitor tags. Bits watches all alerts from monitors with these tags.</li><li>Review the list of matching monitors and how many alerts Bits would have analyzed in the past 7 days. All matching monitors are selected by default. Clear any monitors whose alerts you want Bits to ignore.</li></ol> |

   1. Click {{< ui >}}Continue{{< /ui >}}.

   [18]: /bits_ai/bits_remediation/guardrails/
   [19]: /integrations/slack/
   {{% /tab %}}
   {{% tab "Let Bits find and fix issues" %}}

   <div class="card callout-card mb-4"><div class="card-body d-flex flex-column"><p class="card-text">This option is in Preview and might not be available in your organization. Contact your account manager for access.</p></div></div>

   1. Under {{< ui >}}Choose your services or infrastructure{{< /ui >}}, enter tags for the resources that you want Bits to watch.
   1. Review the matching resources. To narrow the scope, refine your search or clear any resources that you want Bits to skip.
   1. Click {{< ui >}}Continue{{< /ui >}}.

   {{% /tab %}}
   {{< /tabs >}}
1. Under {{< ui >}}Tell Bits which actions to take{{< /ui >}}, choose how much autonomy Bits has in this scope. By default, {{< ui >}}Investigate and Remediate{{< /ui >}} is selected: Bits automatically investigates critical alerts, finds the root cause, and then applies and verifies a fix within the [guardrails][18] that govern the scope. To limit Bits to {{< ui >}}Detection Only{{< /ui >}}, where Bits triages alerts and responds with recommended actions, clear {{< ui >}}Investigate and Remediate{{< /ui >}}.
1. Click {{< ui >}}Continue{{< /ui >}}.
1. (Optional) If you selected the {{< ui >}}Let Bits find and fix issues{{< /ui >}} option, select {{< ui >}}Autonomous Service Monitoring{{< /ui >}} to let Bits create and continuously manage service monitors that fill critical monitoring gaps.
1. Click {{< ui >}}Continue{{< /ui >}}.
1. (Optional) Under {{< ui >}}Give Bits any extra guidance{{< /ui >}}, describe in natural language how your team decides which alerts are worth acting on. For example, describe the criteria that you use to gauge severity, or known issues that are safe to ignore. To define steps for Bits to follow when it responds to an alert, click {{< ui >}}Add a Runbook Step{{< /ui >}}.
1. Click {{< ui >}}Continue{{< /ui >}}.
1. (Optional) Under {{< ui >}}Tell Bits how to communicate activity{{< /ui >}}, select a Slack workspace and channel for Bits to post to, then click {{< ui >}}Add Channel{{< /ui >}}. Repeat for each channel that you want to add. These can be different from the channel that Bits watches, for example, to send actionable information to an escalation channel.
1. Click {{< ui >}}Continue{{< /ui >}}.
1. Under {{< ui >}}Here is what Bits will do{{< /ui >}}, review the summary of how Bits works in this scope:
   1. For {{< ui >}}Remediation Guardrails{{< /ui >}}, check which guardrails apply to the scope. Without a guardrail, Bits investigates issues and proposes fixes, but can't apply them. To add a guardrail, click {{< ui >}}Add a Guardrail{{< /ui >}}. If guardrails already apply, click {{< ui >}}Manage Guardrails{{< /ui >}} to change them. For more information, see [Bits Guardrails][18].
   1. For {{< ui >}}Scope{{< /ui >}}, review the scope's configuration. To make any changes, click {{< ui >}}Edit{{< /ui >}}.
1. Click {{< ui >}}Create Scope{{< /ui >}}.

   After you create a scope, Bits watches the monitors, Slack channel, or resources in the scope for issues. Bits triages and investigates issues, then creates a remediation plan. Bits can apply the remediation plan within the [guardrails][18] that you set.

For information about how to add a quota for AI credit usage to your scopes, see the [Manage credit usage](#manage-credit-usage) section.

## View and manage scopes

To view your scopes, go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Scopes{{< /ui >}}][24]. For each scope, the list shows its status, what it covers, its most recent run, and how many runs Bits has for it. From the list, you can search, filter, and pin scopes, and open a scope to review its recent runs.

The page for each scope lists recent runs in the scope, with the triage verdict or remediation steps for each run. It also shows the scope's configuration. To change a scope's settings, click {{< ui >}}Edit scope{{< /ui >}}.

<div class="alert alert-info">After you create a scope, you can't change its type. For example, if you create a scope that watches for actionable alerts, you can't edit that scope to watch a Slack channel instead. To cover other services, monitors, or Slack channels, create additional scopes.</div>

## Manage credit usage

Autonomous Ops runs consume [AI Credits][22].

To control how many AI Credits your scopes can use, set quotas in [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Credit Usage{{< /ui >}}][23].

You can set:

- A default quota that applies to each scope
- A quota for an individual scope
- A total quota for all Autonomous Ops runs

<a id="review-bits-activity"></a>

## Review runs

The Autonomous Ops {{< ui >}}Runs{{< /ui >}} view shows runs across your scopes.

To review runs:

1. Go to [{{< ui >}}Bits AI{{< /ui >}} > {{< ui >}}Autonomous Ops{{< /ui >}} > {{< ui >}}Runs{{< /ui >}}][25]. You can also open a scope from the {{< ui >}}Scopes{{< /ui >}} view to review its runs.
1. Find the run that you want to review. To narrow the list, edit the search query, click {{< ui >}}Filters{{< /ui >}}, or change the time range.
1. Click the run to open its details. Review the triage decision, the hypotheses that Bits tested, and the conclusion, which includes the root cause and impact.
1. Under {{< ui >}}Remediation{{< /ui >}}, review the next steps from Bits. For each step, either approve the action or follow the provided steps to resolve the issue yourself.
1. After the fixes are applied, click the {{< ui >}}Verify resolution{{< /ui >}} next step. Bits checks whether the issue is resolved. For more information, see [Validate that issues are resolved][12].
1. (Recommended) Use the thumbs-up or thumbs-down buttons on the conclusion and the next steps to give Bits feedback on the investigation.

## Adoption best practices

- **Start with a focused scope.** Choose one team's services, a set of production monitors, or an ops channel with clear ownership. Avoid mixing unrelated services and response procedures during the initial rollout.
- **Provide operational context.** Describe important customer workflows, checks to perform when an alert fires, and runbooks to follow. Update scope guidance when investigations miss context or focus on the wrong issues.
- **Review results before expanding coverage.** Check whether Bits prioritizes meaningful issues, supports its conclusions with evidence, and proposes appropriate fixes. Use feedback to refine guidance, and review credit usage before adding scopes.

For example, add scope guidance such as:

> Prioritize production errors affecting checkout. Check recent deployments and upstream dependencies. Follow the checkout incident runbook, and include the affected services and customer impact in the investigation conclusion.

## Frequently asked questions

### Do existing alert notifications continue?

Yes. Bits triages alerts alongside your existing notifications. Keep your team's notification and response procedures in place as you evaluate Autonomous Ops. If your team works in Slack, see [Set up Bits in Slack][26].

### Can investigations run without remediation actions?

Yes. You can use investigations and recommendations without enabling one-click infrastructure actions. Configure those actions when your team is ready. See [Infrastructure Actions][27] for requirements.

### What controls which actions Bits can run?

[Guardrails][18] define which infrastructure actions Bits can run, the resources they apply to, and who can approve them. A guardrail must cover both the action and its target resource. An {{< ui >}}Ask{{< /ui >}} guardrail requires approval from a designated approver before Bits runs an action. Scope guidance does not grant that authorization.

### How does this differ from automatic investigations on individual monitors?

[Scopes](#scopes) let you manage automated work across resources, monitor queries, or Slack channels, with shared guidance for the scope. Define coverage around your team's operational responsibilities. To manage monitors enrolled individually in automatic investigations outside of Autonomous Ops, use [Legacy Monitor Investigations][28] in Bits AI Settings.

### What happens when a scope reaches its credit limit?

The scope completes work already in progress and pauses new runs until the applicable limit increases or the next billing cycle begins. For instructions on managing quotas, see [Manage credit usage](#manage-credit-usage).

### What if Bits dismisses an important alert or recommends an inappropriate action?

Review the alert and relevant telemetry using your team's response procedures, and update scope guidance with missing context. For investigations, give feedback using the [review workflow](#review-runs). If a proposed action is inappropriate, do not approve it; follow your team's procedures to resolve the issue.

## Further reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: /bits_ai/bits_detection/
[2]: /bits_ai/bits_investigation/
[3]: /bits_ai/bits_remediation/
[4]: /mcp_server/
[6]: /bits_ai/bits_chat/
[7]: /monitors/configuration/
[9]: /account_management/rbac/permissions/
[12]: /bits_ai/bits_remediation/#validate-that-issues-are-resolved
[16]: /bits_ai/bits_remediation/#enable-automatic-code-fixes
[18]: /bits_ai/bits_remediation/guardrails/
[19]: /integrations/slack/
[20]: /bits_ai/bits_remediation/infrastructure_actions/#kubernetes-actions
[21]: /bits_ai/bits_remediation/infrastructure_actions/#aws-actions
[22]: /account_management/billing/ai_credits/
[23]: https://app.datadoghq.com/bits/settings/usage
[24]: https://app.datadoghq.com/bits/autonomous-ops/scopes
[25]: https://app.datadoghq.com/bits/autonomous-ops/activity
[26]: /bits_ai/bits_chat/usage/#slack
[27]: /bits_ai/bits_remediation/infrastructure_actions/
[28]: https://app.datadoghq.com/bits/settings/legacy-monitor-investigations
