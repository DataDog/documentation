---
title: Commitment Programs
description: Learn how to manage the performance and status of your cloud discount programs.
further_reading:
- link: "/cloud_cost_management/"
  tag: "Documentation"
  text: "Learn about Cloud Cost Management"
- link: "/cloud_cost_management/cost_changes/monitors/"
  tag: "Documentation"
  text: "Learn about Cloud Cost Monitors"
---

<div class="alert alert-info">
  CCM Commitment Programs supports the following cloud commitments:
  <ul>
    <li><strong>AWS:</strong> Reserved Instances and Savings Plans for EC2, RDS, and ElastiCache.</li>
    <li><strong>Azure:</strong> Reservations, savings plans, and pre-purchase plans for all eligible services. Viewing utilization, unused costs, and pre-purchase plan balances requires <a href="/cloud_cost_management/setup/azure/#unused-commitment-costs">billing account scope exports</a>.</li>
    <li><strong>Google Cloud:</strong> Compute flexible committed use discounts (CUDs).</li>
  </ul>
</div>

## Overview

Cloud providers offer commitment-based discount programs, such as {{< tooltip text="Reserved Instance (RI)" tooltip="A billing discount for committing to use a specific instance configuration for a one- or three-year term." >}} and {{< tooltip text="Savings Plans" tooltip="Flexible cloud discount programs that provide lower prices in exchange for a commitment to a consistent amount of usage (measured in $/hour) over a term." >}}, to help you save on predictable usage. Datadog's Commitment Programs feature helps you monitor, optimize, and maximize the value of these discounts across your cloud environments.

With Commitment Programs, you can:
- Track and address unused or underused commitments
- Target high {{< tooltip text="on-demand" tooltip="Cloud resources billed at standard rates, without any commitment or discount program." >}} spend with additional commitments
- Monitor expirations and plan timely renewals
- Set up [commitment alerts](#commitment-alerts) to notify your team about low utilization, low coverage, or upcoming expirations

## Getting started

Use Commitment Programs to understand and optimize your cloud commitments.

1. Go to [**Cloud Cost > Planning > Commitment Programs**][1] in Cloud Cost Management.
2. Use the product selector to choose a commitment type and the time frame selector to set the reporting period.
3. Gain insights into your KPIs, commitment costs, and renewal recommendations:
   - Review KPIs in the [Commitments overview](#commitments-overview) section.
   - Analyze areas of on-demand spend to understand how to improve your coverage in the [On-demand hot-spots](#on-demand-hot-spots) section.
   - View active commitments by type in the [Commitments inventory](#commitments-inventory) table.
   - Identify savings plans generating the most waste in [Least used savings plans](#least-used-savings-plans).
4. Take action based on these insights:
   - Adjust workloads to better use your commitments and avoid extra on-demand charges.
   - Update commitments by buying or changing them based on your usage data.
   - Plan renewals or retire commitments before they expire.
   - Optimize spend using Datadog's recommendations to save more and reduce waste.

## Commitments overview

Review these Key Performance Indicators (KPIs) for your cloud providers and services:

{{< img src="cloud_cost/planning/commitments-inventory.png" alt="Commitments Overview dashboard showing key savings metrics and a bar chart comparing commitment costs to equivalent on-demand costs over time." style="width:100%;" >}}

- {{< ui >}}Effective Savings Rate (ESR){{< /ui >}}: Percentage of cost savings achieved by your discount programs compared to on-demand prices, factoring in both utilized and underutilized commitments.
  - _Example: Your RIs may offer a 62% discount, but if your ESR is only 45%, underutilized commitments are reducing your actual savings._
- {{< ui >}}Realized Savings{{< /ui >}}: Total dollar amount saved by using commitment programs versus on-demand rates.
  - _Example: You spent $10,000 on cloud services last month, but would have spent $14,000 at on-demand rates, so your absolute savings is $4,000._

## On-demand hot-spots

On-demand hot-spots highlight areas with high on-demand costs, which may indicate opportunities to purchase additional commitments.

{{< img src="cloud_cost/planning/commitments-on-demand-2.png" alt="On-Demand Hot-Spots table for AWS RDS showing region, instance family, DB engine, coverage percentage, and on-demand cost." style="width:100%;" >}}

Use the {{< ui >}}Cost{{< /ui >}} and {{< ui >}}Hours{{< /ui >}} tabs to toggle between on-demand spend in dollars or usage in hours. Use the available filters to narrow results—filters vary based on the selected product.

The table columns correspond to the filters for the selected product, showing the dimensions that characterize the on-demand usage (such as region, instance family, or database engine), along with {{< ui >}}Coverage{{< /ui >}} (percentage of usage covered by commitments) and {{< ui >}}On-Demand Cost{{< /ui >}} (sorted in descending order to surface the highest-spend hot-spots first).

## Commitments inventory

Commitments Inventory provides a detailed view of commitments active during the selected time frame, organized by commitment type. This includes commitments expiring soon (within 30 days) and commitments that have already expired at the time of viewing.

{{< img src="cloud_cost/planning/commitments-inventory-1.png" alt="Commitments Inventory section showing the Savings Plans tab with a utilization chart and a table of EC2 savings plan commitments." style="width:100%;" >}}

Use the {{< ui >}}Savings Plans{{< /ui >}} and {{< ui >}}Reserved Instances{{< /ui >}} tabs to switch between commitment types. Each tab shows:

- {{< ui >}}Utilization{{< /ui >}}: Percentage of the commitment type being used during the selected period.
- {{< ui >}}Unused spend{{< /ui >}}: Total spend on unused commitments.
- {{< ui >}}Daily chart{{< /ui >}}: Tracks used and unused commitment spend alongside the utilization rate over time.

Use the {{< ui >}}Only show Expiring{{< /ui >}} checkbox to filter the table to commitments nearing their end date.

The table lists your active commitments. Columns vary depending on the product and commitment type, but common columns include:

| Column | Description |
|---|---|
| Savings Plan ARN, Reservation ARN, or Commitment ID | Unique identifier for the commitment (Commitment ID for Azure). |
| Benefit Name | Name of the Azure savings plan or reservation benefit. |
| Payment Model | Payment option (for example, No Upfront, Partial Upfront, All Upfront). |
| Term | Duration of the commitment (for example, 1 Year, 3 Years). |
| Type | The commitment type (for example, `ComputeSavingsPlans`). |
| Committed Spend/HR | Hourly spend committed under the plan. |
| End Date | Date the commitment expires. |
| Utilization | Percentage of the commitment used during the selected period. |

Use the {{< ui >}}Columns{{< /ui >}} button to show or hide additional columns.

## Least used savings plans

Least Used Savings Plans helps you identify which savings plans are generating the most waste. Use this section to determine when that waste occurs and take action to improve utilization.

{{< img src="cloud_cost/planning/commitment-programs-least-used-savings-plans-1.png" alt="Least Used Savings Plans section showing a bar chart of daily average unused savings plan spend by day of week, a table of the most wasteful savings plans with waste amount, utilization, and ARN, and a heat map of hourly unused committed spend percentage by day of week." style="width:100%;" >}}

{{< ui >}}Daily average unused Savings Plans{{< /ui >}}: A bar chart showing the average daily cost of unused savings plan spend for each day of the week. Use this to spot patterns, such as higher waste on weekends when workloads may be lower.

{{< ui >}}Savings Plans with most waste{{< /ui >}}: A table listing underutilized savings plans, sorted by total waste. Columns include:

- {{< ui >}}Waste{{< /ui >}}: Total dollar amount of unused committed spend during the selected period.
- {{< ui >}}Utilization{{< /ui >}}: Percentage of the savings plan being used, shown as a percentage and progress bar.
- {{< ui >}}Savings Plan ARN{{< /ui >}}: Unique identifier for the savings plan.

{{< ui >}}Hourly unused committed spend percentage{{< /ui >}}: A heat map showing the percentage of committed spend that went unused, broken down by hour (UTC) and day of week. Darker cells indicate higher unused percentages, making it possible to identify specific time windows where commitments are consistently underused.

## Savings Plan simulation

<div class="alert alert-info">Savings Plan simulation is in Preview. It supports AWS Savings Plans and runs at the <a href="https://docs.aws.amazon.com/organizations/latest/userguide/orgs_getting-started_concepts.html#management-account">AWS management account</a> level.</div>

Savings Plan simulation lets you estimate the impact of a new Savings Plan on your bill before you purchase it. Instead of stitching together Cost Explorer exports and spreadsheets, you can model a commitment against your historical usage. The results show the projected coverage, utilization, and savings.

The simulation is retrospective. It re-prices your on-demand usage from the selected period as if the Savings Plan had been active. The results show what your cost and savings _would have been_, not a forecast of future usage.

{{< img src="cloud_cost/planning/commitment-simulation.png" alt="Savings Plan simulation showing the input parameters, an Estimated Impact summary with a before-and-after metrics table, and a Simulated Cost time series chart." style="width:100%;" >}}

### Run a simulation

1. Go to the [**Simulator**][2] tab in **Cloud Cost > Planning > Commitment Programs**.
2. Choose the Savings Plan type, then set your commitment preferences: the owner account, term, and payment model.
3. Enter an additional hourly commitment and choose the usage period to simulate against, up to the last 3 months. The period defaults to the past 30 days.
4. Review the projected results in the {{< ui >}}Estimated Impact{{< /ui >}} and {{< ui >}}Estimated Service Breakdown{{< /ui >}} sections.

If [AWS Cost Optimization Hub][3] has a Savings Plan recommendation for your organization, it appears in a callout. The callout shows the suggested hourly commitment, term, and payment option. Click it to apply those settings to the simulation. Cost Optimization Hub generates these recommendations for Compute Savings Plans only.

To receive these recommendations, make sure your AWS integration IAM role includes the `cost-optimization-hub:GetRecommendation` and `cost-optimization-hub:ListRecommendations` permissions. For setup steps, see [Permissions for AWS Cost Optimization Hub recommendations][4].

### Interpret the results

All outputs are estimates based on your usage during the selected period, and actual savings depend on your future usage. Because Savings Plans are shared across a [Consolidated Billing Family][5], a commitment can apply to usage in multiple accounts. If Datadog is missing cost data for the period, the simulator flags the results as incomplete.

Results appear in two sections:

- {{< ui >}}Estimated Impact{{< /ui >}}: Compares your key metrics before and after the simulated commitment, alongside a {{< ui >}}Simulated Cost{{< /ui >}} chart over the selected period.
- {{< ui >}}Estimated Service Breakdown{{< /ui >}}: Breaks down the estimated cost and coverage by AWS service.

## Commitment alerts

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">Commitment alerts are not available on the {{< region-param key="dd_site_name" >}} site.</div>
{{< /site-region >}}

Commitment alerts let you create and manage Datadog [Cloud Cost monitors][7] directly from Commitment Programs so your team is notified when commitment performance drops or commitments approach expiration.

| Alert type | Supported providers and scope | What it monitors | Default settings |
|---|---|---|---|
| {{< ui >}}Under-utilization{{< /ui >}} | **Azure**: Reservations and savings plans for all eligible services. Requires [billing account scope exports][8]. | Average commitment utilization falling below a percentage threshold over 1, 7, or 30 complete billing days. | Below 85% over 7 days, grouped by `benefitid` and `benefitname`. |
| {{< ui >}}Under-coverage{{< /ui >}} | **Azure**: Reservations and savings plans for all eligible services. | Average commitment coverage of eligible usage falling below a percentage threshold over 1, 7, or 30 complete billing days. | Below 80% over 7 days, grouped by `azure_product`. |
| {{< ui >}}Upcoming expiration{{< /ui >}} | **AWS**: EC2, RDS, and ElastiCache Reserved Instances; Compute, EC2 Instance, and Database Savings Plans.<br>**Azure**: Reservations and savings plans (excludes pre-purchase plans).<br>**Google Cloud**: Compute flexible CUDs. Requires the [CUD metadata export][9]; commitments without an end date are skipped. | Active commitments reaching or falling below a whole number of days from expiration, with an optional warning threshold. | Alert at 7 days, warn at 30 days. |

### Permissions

- Viewing commitment alerts requires the `cloud_cost_management_read` permission.
- Creating, editing, testing, or deleting commitment alerts requires both the `cloud_cost_management_write` and `monitors_write` permissions.

For more information, see [Cloud Cost Management Permissions][10].

### Set up a commitment alert

1. Go to [**Cloud Cost > Planning > Commitment Programs**][1] and select {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Alerts{{< /ui >}}, or open the [Commitment Alerts page][6].
2. Click {{< ui >}}Create{{< /ui >}} on the row you want to configure (or {{< ui >}}Edit{{< /ui >}} for an active alert).
3. Under {{< ui >}}Specify alert conditions{{< /ui >}}:
   - For {{< ui >}}Under-utilization{{< /ui >}} and {{< ui >}}Under-coverage{{< /ui >}}: optionally select up to 10 tags in {{< ui >}}For any{{< /ui >}} to group alerts, enter a percentage threshold from 0 to 100, and choose an averaging window ({{< ui >}}1 day{{< /ui >}}, {{< ui >}}7 days{{< /ui >}}, or {{< ui >}}30 days{{< /ui >}}).
   - For {{< ui >}}Upcoming expiration{{< /ui >}}: select one or more cloud providers under {{< ui >}}For commitments from{{< /ui >}}, set the {{< ui >}}Alert{{< /ui >}} threshold in whole days (0 or more), and optionally set a {{< ui >}}Warn{{< /ui >}} threshold greater than the alert threshold.
4. Under {{< ui >}}Choose who to notify{{< /ui >}}, add notification recipients such as email addresses, Slack channels, or Microsoft Teams channels.
5. Optionally click {{< ui >}}Send test{{< /ui >}} to send a test notification with your selected settings before saving.
6. Click {{< ui >}}Save{{< /ui >}}.

### Manage and customize commitment alerts

Each alert creates and manages one [Cloud Cost monitor][7] tagged `ccm_managed:commitments_alert`, `ccm_provider:<provider>`, and `ccm_commitments_alert:<type>` (`utilization`, `coverage`, or `expiration`). Commitment monitors evaluate every 30 minutes:

- **Under-utilization and under-coverage** alerts evaluate over complete billing days (excluding incomplete days) using original, unadjusted costs. Groups with no spend do not trigger an alert.
- **Upcoming expiration** alerts evaluate each active commitment individually, grouped by `commitment_id`, `commitment_name`, `provider`, `program`, and `product`.

To manage existing alerts:

- **Delete an alert**: Open the row actions menu on the Alerts page and click {{< ui >}}Delete{{< /ui >}}. This deletes the underlying monitor.
- **Customize in Monitors**: For advanced options—such as custom filters, custom notification messages, workflows, or cloning a monitor to create multiple configurations—open the alert modal and click {{< ui >}}Customize in Monitors{{< /ui >}}.
- **Handle customized monitors**: If you edit a managed monitor's query or notification message in Monitors outside the options supported by the Alerts page, its status changes to {{< ui >}}Customized{{< /ui >}}. Open the alert modal to click {{< ui >}}Edit in Monitors{{< /ui >}}, or click {{< ui >}}Reset to default{{< /ui >}} to restore the default settings and manage it from Commitment Programs.
- **Return from a monitor status page**: On a managed commitment monitor's status page, click {{< ui >}}Edit in Commitment Programs{{< /ui >}} to open the alert settings in Commitment Programs.

## Example use cases

### Identify underutilized commitments

**Scenario**: Your Effective Savings Rate (ESR) is lower than expected, even though your coverage is high.

**How to use commitment programs**:  
1. Go to the {{< ui >}}Commitments Overview{{< /ui >}} and check the utilization KPI.
2. In the {{< ui >}}Commitments inventory{{< /ui >}}, sort by utilization in ascending order to identify the least-used commitments. For savings plans, also check the {{< ui >}}Savings Plans with most waste{{< /ui >}} table in the [Least used savings plans](#least-used-savings-plans) section.
3. Reallocate workloads to use these commitments more effectively, or consider modifying or selling unused commitments if your cloud provider allows it.

### Plan for expiring commitments

**Scenario**: Several Reserved Instances are expiring soon, and you want to avoid unexpected on-demand charges.

**How to use commitment programs**: 
1. In the {{< ui >}}Commitments Explorer{{< /ui >}}, review the list of commitments and their expiration dates.
2. Use the filters to focus on soon-to-expire commitments.
3. Plan renewals or replacements in advance to maintain coverage and maximize savings.

### Target high on-demand spend

**Scenario**: Your cloud costs show consistently high on-demand usage for a particular service or region.

**How to use commitment programs**:
1. Use {{< ui >}}On-demand hot-spots{{< /ui >}} to identify which services, regions, or accounts have significant and steady on-demand costs.
2. Analyze usage patterns to confirm they are predictable.
3. Purchase new commitments to cover the consistent usage and reduce costs.

### Reduce waste by shifting workloads to cover unused savings plans

**Scenario**: You have underutilized savings plans and high on-demand costs running in parallel.

**How to use commitment programs**:
1. Use the {{< ui >}}Least used savings plans{{< /ui >}} section to identify recurring patterns of low utilization—for example, consistently unused capacity on certain days or hours.
2. Identify on-demand workloads that could be scheduled during those low-utilization windows to take advantage of unused savings plan coverage.
3. Shift or reschedule those workloads to reduce on-demand spend and improve savings plan utilization.

## Further reading
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/commitment-programs
[2]: https://app.datadoghq.com/cost/plan/commitment-programs/simulator
[3]: https://docs.aws.amazon.com/cost-management/latest/userguide/cost-optimization-hub.html
[4]: /cloud_cost_management/setup/aws/#permissions-for-aws-cost-optimization-hub-recommendations
[5]: https://docs.aws.amazon.com/savingsplans/latest/userguide/sp-applying.html
[6]: https://app.datadoghq.com/cost/plan/commitment-programs/alerts
[7]: /cloud_cost_management/cost_changes/monitors/
[8]: /cloud_cost_management/setup/azure/#unused-commitment-costs
[9]: /cloud_cost_management/setup/google_cloud/#optional-enable-committed-use-discounts-metadata-export
[10]: /cloud_cost_management/setup/permissions/
