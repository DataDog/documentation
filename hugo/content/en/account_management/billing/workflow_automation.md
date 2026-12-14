---
title: Workflow Automation
---

<a id="definition-of-workflow-execution"></a>

## Pricing model

Datadog [Workflow Automation][8] is billed per run. A run is one full pass of a published workflow, regardless of how many steps, actions, iterations, or retries it includes. A run can be triggered manually through a Datadog interface, programmatically with the API, or automatically through event-based triggers.

Workflow Automation billing is recorded one time when a run starts. All published runs are billed after they successfully start, regardless of success or failure. For information about runs that are not billed, see the [Workflow runs exempt from billing](#workflow-runs-exempt-from-billing) section.

### Committed and on-demand runs {#billing-metrics}
You're billed per committed run or on-demand run, depending on your billing plan. Committed runs are purchased in advance and cost less than on-demand runs, which are billed as they occur. For pricing, see the [Workflow Automation pricing page][13].

### Workflow runs exempt from billing

The following runs are not billed:
* Runs of unpublished (test or draft) workflows.
* Runs that are rejected _before_ they start. For example, a spec validation error, an admission limit, or an inactive workflow can cause a run to be rejected.
* Runs triggered by a product that includes Workflow Automation in its SKU pricing. See the [Included automations](#included-automations) section.

<div class="alert alert-info">
Failed runs are <em>not</em> exempt from billing. This includes runs that:
<ul>
    <li> Fail due to an error.
    <li> Are interrupted or canceled.
    <li> Time out mid-run.
</ul>
</div>

### Included automations
Workflows triggered automatically or manually by events from the following products are free and included in their respective SKU pricing:
- [**Incident Management**][9]
- [**On-Call**][10]
- [**App Builder**][11]
- [**Security**][14]
  <div class="alert alert-info">
  Free security-triggered runs apply to all Datadog Security SKUs and pricing plans, including all Cloud SIEM pricing plans. The trigger that starts the run determines your billing, rather than your SKU.
  </div>

If your automation originates from one of these services, those runs don't count toward your Workflow Automation bill. For example, a workflow triggered by an incident creation, an on-call handover, or a security signal does not incur a cost.

### Workflows triggered from other workflows
When a workflow triggers another workflow, billing is determined by the original (root) trigger of the chain. If the root trigger is a billed source (such as a monitor or API call), every workflow in the chain is billed. If the root trigger is a free source (for example, Incident Management, On-Call, App Builder, or Security), the entire chain is free, regardless of depth.

### Workflows that run agents
A [**Run Agent**][15] step doesn't change how the workflow run is billed. Like any other workflow, the run is either billed or free based on its trigger. Separately, the agent consumes [AI Credits][16] each time the step runs, including in workflows that are free under [Included automations](#included-automations).

## Usage tracking
The [Plan & Usage][1] page continuously tracks run usage and applies billing rules, so its usage and cost breakdowns reflect your bill.

To view your Workflow Automation usage:
1. Go to [Plan & Usage][1].
1. Under {{< ui >}}Products{{< /ui >}}, select only {{< ui >}}Workflow Runs{{< /ui >}} for the filter.

   If you have multiple Datadog orgs, you can filter for them under {{< ui >}}Sub-Orgs{{< /ui >}}. You can also filter further by team or any other tag in the {{< ui >}}Usage Attribution{{< /ui >}} tab.

The following sources show run activity but don't reflect billing:
* [Workflow Automation API][7]: View granular information, such as [all instances of a given workflow][12].
* [Workflows Overview dashboard][2]: Shows run metrics before billing rules are applied. For example, it counts runs from [included automations](#included-automations), which aren't billed, so its totals can be higher than your billed usage.

[1]: https://app.datadoghq.com/billing/usage?selected_cost_products=workflow_execution
[2]: https://app.datadoghq.com/dash/integration/30994/workflows-overview?fromUser=false&refresh_mode=sliding&from_ts=1760203373269&to_ts=1762885373269&live=true
[7]: /api/latest/workflow-automation/
[8]: /actions/workflows/
[9]: /incident_response/incident_management/
[10]: /incident_response/on-call/
[11]: /actions/app_builder/
[12]: /api/latest/workflow-automation/#list-workflow-instances
[13]: https://www.datadoghq.com/pricing/?product=workflow-automation#products
[14]: /security/
[15]: /actions/agents/#agent-orchestration
[16]: /account_management/billing/ai_credits/
