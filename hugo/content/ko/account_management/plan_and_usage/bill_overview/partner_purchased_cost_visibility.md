---
description: 파트너를 통해 Datadog을 구매하는 경우, 청구 개요에서 일별 분석 및 제품 및 하위 조직 수준의 세부 정보와 함께 예상
  월간 누적 비용 및 과거 Datadog 비용을 확인할 수 있습니다.
further_reading:
- link: /account_management/plan_and_usage/bill_overview/
  tag: 설명서
  text: 청구 개요
- link: /account_management/plan_and_usage/
  tag: 설명서
  text: 플랜 및 사용량
title: 파트너를 통해 구매하는 고객을 위한 비용 가시성
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">파트너를 통해 구매하는 고객을 위한 비용 가시성은 선택한 <a href="/getting_started/site">Datadog 사이트</a>에서 사용할 수 없습니다 ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

파트너를 통해 Datadog을 구매하는 경우, Datadog 조직의 [청구 개요][1] 페이지를 통해 Datadog 비용에 대한 가시성을 높일 수 있습니다. 청구 개요는 예상 월간 누적 비용 및 과거 비용에 대한 단일 뷰, 일별 비용 분석, 그리고 제품 및 하위 조직별로 비용을 그룹화하는 기능을 제공하므로 청구 기간 중 언제든지 Datadog 지출을 파악할 수 있습니다.

{{< img src="account_management/plan_and_usage/bill-overview-main-light.png" alt="비용 요약 헤더와 일별 비용 분석 누적 막대 차트를 보여주는 청구 개요 페이지." >}}

## 주요 기능 {#key-features}

- **예상 월간 누적 비용**: 청구서를 기다릴 필요 없이 월 중 언제든지 Datadog 비용의 누계액을 확인하세요.
- **과거 비용**: 각 월이 마감된 후 이전 달의 비용을 검토하세요. 데이터는 파트너가 요금을 게시한 모든 계약에 대해 최대 15개월까지 제공됩니다. 계약이 변경되더라도 이전 달에는 이전 계약 요금으로 비용이 계속 표시됩니다.
- **일별 비용 분석**: 비용 변화가 발생할 때 파악할 수 있도록 일별 비용 막대 차트를 확인하세요.
- **제품별 그룹화**: 인프라 호스트, 인덱싱된 로그 또는 사용자 지정 메트릭과 같은 제품 범주 및 청구 차원별로 비용을 분석하세요.
- **하위 조직별 그룹화**: 여러 Datadog 하위 조직을 사용하는 경우, 각 하위 조직의 비용을 개별적으로 필터링하여 확인하세요.

## 작동 방식 {#how-it-works}

파트너가 귀하의 요금을 Datadog과 공유합니다. Datadog은 해당 요금과 귀하의 사용량 데이터를 사용하여 Datadog 비용을 계산하고 비용 가시성 기능에 데이터를 제공합니다.

## 제한 사항 {#limitations}

### 기능 가용성 {#feature-availability}

- **고급 비용 가시성 기능은 지원되지 않습니다.** 여기에는 예상 비용, Cost by Tag 및 Cloud Cost Management의 [Datadog Costs][2]가 포함됩니다.
- **차감 계약이 없는 Cloud Marketplace 고객은 지원되지 않습니다.** AWS, Google Cloud 또는 Azure Marketplace를 통해 Datadog을 구매하고 차감 계약이 없는 경우, 비용 가시성을 사용할 수 없습니다. 이는 일부 직접 고객에게도 영향을 미치는 플랫폼 전체의 제한 사항입니다.
- **레거시 관리형 서비스 제공업체(MSP) 계약(단일 계약 하의 다수 고객)은 지원되지 않습니다.**
- **두 채널 파트너를 통해 동시에 조달하는 고객은 지원되지 않습니다.** Datadog 제품이 두 리셀러를 거쳐 흐르는 경우(예: Datadog에서 파트너 1로, 파트너 1에서 파트너 2로, 파트너 2에서 귀하에게로 이어지는 경우)에는 비용 가시성을 사용할 수 없습니다.

### 예상 비용 정확도 {#estimated-cost-accuracy}

- **백분율 기반 제품은 지원되지 않습니다.** Audit Trail 또는 Premier Support SKU에 대한 비용 데이터는 표시되지 않습니다.
- **모든 비용은 추정치입니다.** 비용은 파트너가 제공하는 요금을 기준으로 계산되므로, 월이 마감된 후에도 과거 비용은 추정치입니다. 대부분의 경우 청구 개요의 비용은 파트너 청구서와 일치합니다. 청구 계산의 미묘한 차이로 인해 사소한 차이(몇 센트)가 발생할 수 있습니다. 상당한 차이가 발견되면 파트너에게 문의하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/plan_and_usage/bill_overview/
[2]: /ko/cloud_cost_management/datadog_costs/