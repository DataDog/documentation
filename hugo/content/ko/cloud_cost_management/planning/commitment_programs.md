---
description: Learn how to manage the performance and status of your cloud discount
  programs.
further_reading:
- link: /cloud_cost_management/
  tag: 설명서
  text: Learn about Cloud Cost Management
- link: /cloud_cost_management/cost_changes/monitors/
  tag: 설명서
  text: Cloud Cost Monitors 알아보기
title: Commitment Programs
---
<div class="alert alert-info">
  CCM Commitment Programs는 다음 클라우드 약정을 지원합니다.
  <ul>
    <li><strong>AWS:</strong> EC2, RDS 및 ElastiCache용 Reserved Instances; Compute, EC2 Instance 및 Database Savings Plans.</li>
    <li><strong>Azure:</strong> 모든 적격 서비스에 대한 예약, 절감형 플랜 및 선구매 플랜. 사용률, 미사용 비용 및 선구매 플랜 잔액을 보려면 <a href="/cloud_cost_management/setup/azure/#unused-commitment-costs">청구 계정 범위 내보내기</a>가 필요합니다.</li>
    <li><strong>Google Cloud:</strong> Compute 유연한 약정 사용 할인(CUDs). 약정 날짜, 약정 금액 및 만료 경보를 보려면 <a href="/cloud_cost_management/setup/google_cloud/#optional-enable-committed-use-discounts-metadata-export">CUD 메타데이터 내보내기</a>가 필요합니다.</li>
  </ul>
{{< site-region region="gov,gov2" >}}
**참고**: 다음의 {{< region-param key="dd_site_name" >}} 사이트에서 Commitment Programs는 AWS 약정만 지원합니다. Azure 및 Google Cloud 약정은 아직 지원되지 않습니다.
{{< /site-region >}}
</div>

## 개요 {#overview}

Cloud providers offer commitment-based discount programs, such as {{< tooltip text="Reserved Instance (RI)" tooltip="A billing discount for committing to use a specific instance configuration for a one- or three-year term." >}} and {{< tooltip text="Savings Plans" tooltip="Flexible cloud discount programs that provide lower prices in exchange for a commitment to a consistent amount of usage (measured in $/hour) over a term." >}}, to help you save on predictable usage. Datadog's Commitment Programs feature helps you monitor, optimize, and maximize the value of these discounts across your cloud environments.

Datadog's Commitment Programs feature helps you monitor, optimize, and maximize the value of these discounts across your cloud environments.
- Track and address unused or underused commitments
- Target high {{< tooltip text="on-demand" tooltip="Cloud resources billed at standard rates, without any commitment or discount program." >}} spend with additional commitments
- Monitor expirations and plan timely renewals
- [약정 경보](#commitment-alerts)를 설정하여 낮은 사용률, 낮은 커버리지 또는 만료 예정인 약정에 대해 팀에 알림을 보내세요.

## Getting started {#getting-started}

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

## Commitments overview {#commitments-overview}

Review these Key Performance Indicators (KPIs) for your cloud providers and services:

{{< img src="cloud_cost/planning/commitments-inventory.png" alt="Commitments Overview dashboard showing key savings metrics and a bar chart comparing commitment costs to equivalent on-demand costs over time." style="width:100%;" >}}

- {{< ui >}}Effective Savings Rate (ESR){{< /ui >}}: Percentage of cost savings achieved by your discount programs compared to on-demand prices, factoring in both utilized and underutilized commitments.
  - _예: RI는 62% 할인을 제공할 수 있지만, ESR이 45%에 불과하면 활용도가 낮은 약정으로 인해 실제 절감액이 줄어듭니다._
- {{< ui >}}Realized Savings{{< /ui >}}: Total dollar amount saved by using commitment programs versus on-demand rates.
  - _Example: You spent $10,000 on cloud services last month, but would have spent $14,000 at on-demand rates, so your absolute savings is $4,000._

## On-demand hot-spots {#on-demand-hot-spots}

On-demand hot-spots highlight areas with high on-demand costs, which may indicate opportunities to purchase additional commitments.

{{< img src="cloud_cost/planning/commitments-on-demand-2.png" alt="On-Demand Hot-Spots table for AWS RDS showing region, instance family, DB engine, coverage percentage, and on-demand cost." style="width:100%;" >}}

Use the {{< ui >}}Cost{{< /ui >}} and {{< ui >}}Hours{{< /ui >}} tabs to toggle between on-demand spend in dollars or usage in hours. Use the available filters to narrow results—filters vary based on the selected product.

The table columns correspond to the filters for the selected product, showing the dimensions that characterize the on-demand usage (such as region, instance family, or database engine), along with {{< ui >}}Coverage{{< /ui >}} (percentage of usage covered by commitments) and {{< ui >}}On-Demand Cost{{< /ui >}} (sorted in descending order to surface the highest-spend hot-spots first).

## Commitments inventory {#commitments-inventory}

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

## Least used savings plans {#least-used-savings-plans}

Least Used Savings Plans helps you identify which savings plans are generating the most waste. Use this section to determine when that waste occurs and take action to improve utilization.

{{< img src="cloud_cost/planning/commitment-programs-least-used-savings-plans-1.png" alt="Least Used Savings Plans section showing a bar chart of daily average unused savings plan spend by day of week, a table of the most wasteful savings plans with waste amount, utilization, and ARN, and a heat map of hourly unused committed spend percentage by day of week." style="width:100%;" >}}

{{< ui >}}Daily average unused Savings Plans{{< /ui >}}: A bar chart showing the average daily cost of unused savings plan spend for each day of the week. Use this to spot patterns, such as higher waste on weekends when workloads may be lower.

{{< ui >}}Savings Plans with most waste{{< /ui >}}: A table listing underutilized savings plans, sorted by total waste. Columns include:

- {{< ui >}}Waste{{< /ui >}}: Total dollar amount of unused committed spend during the selected period.
- {{< ui >}}Utilization{{< /ui >}}: Percentage of the savings plan being used, shown as a percentage and progress bar.
- {{< ui >}}Savings Plan ARN{{< /ui >}}: Unique identifier for the savings plan.

{{< ui >}}Hourly unused committed spend percentage{{< /ui >}}: A heat map showing the percentage of committed spend that went unused, broken down by hour (UTC) and day of week. Darker cells indicate higher unused percentages, making it possible to identify specific time windows where commitments are consistently underused.

## Savings Plan simulation {#savings-plan-simulation}

<div class="alert alert-info">Savings Plan simulation is in Preview. It supports AWS Savings Plans and runs at the <a href="https://docs.aws.amazon.com/organizations/latest/userguide/orgs_getting-started_concepts.html#management-account">AWS management account</a> level.</div>

Savings Plan simulation lets you estimate the impact of a new Savings Plan on your bill before you purchase it. Instead of stitching together Cost Explorer exports and spreadsheets, you can model a commitment against your historical usage. The results show the projected coverage, utilization, and savings.

The simulation is retrospective. It re-prices your on-demand usage from the selected period as if the Savings Plan had been active. The results show what your cost and savings _would have been_, not a forecast of future usage.

{{< img src="cloud_cost/planning/commitment-simulation.png" alt="Savings Plan simulation showing the input parameters, an Estimated Impact summary with a before-and-after metrics table, and a Simulated Cost time series chart." style="width:100%;" >}}

### Run a simulation {#run-a-simulation}

1. Go to the [**Simulator**][2] tab in **Cloud Cost > Planning > Commitment Programs**.
2. Choose the Savings Plan type, then set your commitment preferences: the owner account, term, and payment model.
3. Enter an additional hourly commitment and choose the usage period to simulate against, up to the last 3 months. The period defaults to the past 30 days.
4. Review the projected results in the {{< ui >}}Estimated Impact{{< /ui >}} and {{< ui >}}Estimated Service Breakdown{{< /ui >}} sections.

If [AWS Cost Optimization Hub][3] has a Savings Plan recommendation for your organization, it appears in a callout. The callout shows the suggested hourly commitment, term, and payment option. Click it to apply those settings to the simulation. Cost Optimization Hub generates these recommendations for Compute Savings Plans only.

To receive these recommendations, make sure your AWS integration IAM role includes the `cost-optimization-hub:GetRecommendation` and `cost-optimization-hub:ListRecommendations` permissions. For setup steps, see [Permissions for AWS Cost Optimization Hub recommendations][4].

### Interpret the results {#interpret-the-results}

All outputs are estimates based on your usage during the selected period, and actual savings depend on your future usage. Because Savings Plans are shared across a [Consolidated Billing Family][5], a commitment can apply to usage in multiple accounts. If Datadog is missing cost data for the period, the simulator flags the results as incomplete.

Results appear in two sections:

- {{< ui >}}Estimated Impact{{< /ui >}}: Compares your key metrics before and after the simulated commitment, alongside a {{< ui >}}Simulated Cost{{< /ui >}} chart over the selected period.
- {{< ui >}}Estimated Service Breakdown{{< /ui >}}: Breaks down the estimated cost and coverage by AWS service.

## 약정 경보 {#commitment-alerts}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">약정 경보는 다음에서 사용할 수 없습니다. {{< region-param key="dd_site_name" >}} 사이트에서 지원되지 않습니다.</div>
{{< /site-region >}}

약정 경보를 사용하면 Commitment Programs에서 직접 Datadog [Cloud Cost 비용 모니터][7]를 생성하고 관리할 수 있습니다. 이를 사용하여 약정 사용률이나 커버리지가 떨어지거나 약정 만료가 다가올 때 팀에 알림을 보낼 수 있습니다.

| 경보 유형 | 지원되는 공급자 및 범위 | 모니터링 대상 |
|---|---|---|
| {{< ui >}}Under-utilization{{< /ui >}} | **Azure**: 모든 적격 서비스에 대한 예약 및 절감형 플랜. [청구 계정 범위 내보내기][8]가 필요합니다. | 완료된 청구일 기준 1일, 7일 또는 30일 동안 평균 약정 사용률이 백분율 임계값 아래로 떨어짐. |
| {{< ui >}}Under-coverage{{< /ui >}} | **Azure**: 모든 적격 서비스에 대한 예약 및 절감형 플랜. | 완료된 청구일 기준 1일, 7일 또는 30일 동안 적격 사용량에 대한 평균 약정 적용 범위가 백분율 임계값 아래로 떨어짐. |
| {{< ui >}}Upcoming expiration{{< /ui >}} | **AWS**: EC2, RDS 및 ElastiCache Reserved Instances; Compute, EC2 Instance 및 Database Savings Plans.<br>**Azure**: 예약 및 절감형 플랜(선구매 플랜 제외).<br>**Google Cloud**: Compute flexible CUDs. [CUD 메타데이터 내보내기][9]가 필요합니다. 종료 날짜가 없는 약정은 모니터링되지 않습니다. | 만료까지 설정된 일수 이내인 활성 약정(선택적 경고 임계값 포함). |

### 약정 경보 설정 {#set-up-a-commitment-alert}

약정 경보를 생성, 편집, 테스트 또는 삭제하려면 `cloud_cost_management_write` 및 `monitors_write` 권한이 필요합니다. 자세한 내용은 [Cloud Cost Management 권한][10]을 참조하세요.

1. [**Cloud Cost > Planning > Commitment Programs**][1]으로 이동하여 {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Alerts{{< /ui >}}을 선택하거나 [Commitment Alerts 페이지][6]를 엽니다.
2. 구성하려는 경보에서 {{< ui >}}Create{{< /ui >}}을 클릭합니다.
3. 경보 조건을 설정합니다.
   - {{< ui >}}Under-utilization{{< /ui >}} 및 {{< ui >}}Under-coverage{{< /ui >}}의 경우, 선택적 그룹화 태그, 백분율 임계값 및 평균화 기간(1일, 7일 또는 30일)을 선택합니다.
   - {{< ui >}}Upcoming expiration{{< /ui >}}의 경우, 클라우드 공급자, 일 단위 경보 임계값 및 선택적 일 단위 경고 임계값을 선택합니다.
4. 알림 수신자를 추가하고, 선택적으로 {{< ui >}}Send test{{< /ui >}}을 클릭하여 전달을 확인한 다음 {{< ui >}}Save{{< /ui >}}을 클릭합니다.

### Monitors에서 약정 경보 사용자 지정 {#customize-a-commitment-alert-in-monitors}

각 약정 경보는 30분마다 평가되는 [Cloud Cost 비용 모니터][7]를 생성합니다. 사용자 지정 필터, 사용자 지정 메시지 또는 모니터 복제와 같은 고급 옵션을 보려면 경보를 열고 {{< ui >}}Customize in Monitors{{< /ui >}}을 클릭합니다.

Monitors에서 Commitment Alerts 페이지가 지원하지 않는 방식으로 모니터를 변경하면 경보 상태가 {{< ui >}}Customized{{< /ui >}} 상태로 변경됩니다. Monitors에서 계속 편집하거나 {{< ui >}}Reset to default{{< /ui >}}을 클릭하여 Monitors에서 적용한 사용자 지정 사항을 버리고 Commitment Programs에서 다시 관리할 수 있습니다.

## Example use cases {#example-use-cases}

### Identify underutilized commitments {#identify-underutilized-commitments}

**Scenario**: Your Effective Savings Rate (ESR) is lower than expected, even though your coverage is high.

**How to use commitment programs**:  
1. Go to the {{< ui >}}Commitments Overview{{< /ui >}} and check the utilization KPI.
2. In the {{< ui >}}Commitments inventory{{< /ui >}}, sort by utilization in ascending order to identify the least-used commitments. For savings plans, also check the {{< ui >}}Savings Plans with most waste{{< /ui >}} table in the [Least used savings plans](#least-used-savings-plans) section.
3. Reallocate workloads to use these commitments more effectively, or consider modifying or selling unused commitments if your cloud provider allows it.

### Plan for expiring commitments {#plan-for-expiring-commitments}

**Scenario**: Several Reserved Instances are expiring soon, and you want to avoid unexpected on-demand charges.

**How to use commitment programs**: 
1. In the {{< ui >}}Commitments Explorer{{< /ui >}}, review the list of commitments and their expiration dates.
2. Use the filters to focus on soon-to-expire commitments.
3. Plan renewals or replacements in advance to maintain coverage and maximize savings.

### Target high on-demand spend {#target-high-on-demand-spend}

**Scenario**: Your cloud costs show consistently high on-demand usage for a particular service or region.

**How to use commitment programs**:
1. Use {{< ui >}}On-demand hot-spots{{< /ui >}} to identify which services, regions, or accounts have significant and steady on-demand costs.
2. Analyze usage patterns to confirm they are predictable.
3. Purchase new commitments to cover the consistent usage and reduce costs.

### Reduce waste by shifting workloads to cover unused savings plans {#reduce-waste-by-shifting-workloads-to-cover-unused-savings-plans}

**Scenario**: You have underutilized savings plans and high on-demand costs running in parallel.

**How to use commitment programs**:
1. Use the {{< ui >}}Least used savings plans{{< /ui >}} section to identify recurring patterns of low utilization—for example, consistently unused capacity on certain days or hours.
2. Identify on-demand workloads that could be scheduled during those low-utilization windows to take advantage of unused savings plan coverage.
3. Shift or reschedule those workloads to reduce on-demand spend and improve savings plan utilization.

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/plan/commitment-programs
[2]: https://app.datadoghq.com/cost/plan/commitment-programs/simulator
[3]: https://docs.aws.amazon.com/cost-management/latest/userguide/cost-optimization-hub.html
[4]: /ko/cloud_cost_management/setup/aws/#permissions-for-aws-cost-optimization-hub-recommendations
[5]: https://docs.aws.amazon.com/savingsplans/latest/userguide/sp-applying.html
[6]: https://app.datadoghq.com/cost/plan/commitment-programs/alerts
[7]: /ko/cloud_cost_management/cost_changes/monitors/
[8]: /ko/cloud_cost_management/setup/azure/#unused-commitment-costs
[9]: /ko/cloud_cost_management/setup/google_cloud/#optional-enable-committed-use-discounts-metadata-export
[10]: /ko/cloud_cost_management/setup/permissions/