---
further_reading:
- link: /cloud_cost_management/
  tag: 설명서
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/aws
  tag: 설명서
  text: AWS 청구서에 대한 인사이트 확보
- link: /cloud_cost_management/setup/azure
  tag: 설명서
  text: Azure 청구서에 대한 인사이트 확보
- link: /cloud_cost_management/setup/google_cloud
  tag: 설명서
  text: Google Cloud 청구서에 대한 인사이트 확보
- link: /cloud_cost_management/setup/oracle
  tag: 설명서
  text: Oracle 청구서에 대한 인사이트 확보
title: Nebius Cloud
---
## 전제 조건 {#prerequisites}

Nebius Cloud용 Cloud Cost Management를 설정하기 전에 다음 항목이 있는지 확인합니다.

- Nebius Cloud 계정

## 설정 {#setup}

### Nebius Cloud 통합 구성 {#configure-the-nebius-cloud-integration}
[클라우드 비용 페이지의 Provider Settings][1]로 이동하여 Nebius Cloud 계정을 추가하고 단계에 따라 Nebius Cloud 통합을 구성합니다.

### 비용 내보내기 구성 {#configure-a-cost-export}
Nebius 콘솔에서 **Billing > Export > Periodic Export**로 이동하여 FinOps Open Cost and Usage Specification(FOCUS) 형식으로 Nebius Object Storage 버킷에 내보내기를 생성합니다. Datadog은 이 버킷에서 내보낸 비용 보고서를 직접 읽습니다.

### Cloud Cost Management 활성화 {#enable-cloud-cost-management}
Nebius Cloud 통합 타일에서 Cloud Cost Management 토글을 활성화하고 다음 정보를 제공합니다.
- 비용 보고서가 내보내지는 Object Storage 버킷 이름, 리전 및 접두사 경로
- 버킷에 대한 읽기 권한이 있는 서비스 계정의 액세스 키 쌍

### 과거 데이터 {#historical-data}

Datadog은 Nebius 비용 내보내기에서 최대 12개월 분량의 사용 가능한 과거 비용 데이터를 자동으로 수집합니다.

## 비용 유형 {#cost-types}
다음 비용 유형을 사용하여 수집된 데이터를 시각화할 수 있습니다.

| 비용 유형                                       | 설명 |
|-------------------------------------------------| ----------------------------------|
| `nebius.cost.amortized`                            | 일정 기간 동안 사용 시점에 할당된 리소스의 총비용입니다. 비용에는 적용 가능한 모든 할인이 포함됩니다. |
| `nebius.cost.ondemand`                             | 일정 기간 동안 공개 할인 및 비공개 할인이 적용되기 전, 리소스의 공시된 온디맨드 요금 기준 총비용입니다. |
| `nebius.usage`                                    | 일정 기간 동안의 리소스 사용량입니다. |

### 기본 제공 태그 {#out-of-the-box-tags}
Datadog은 수집된 비용 데이터를 더욱 세분화하고 비용을 할당할 수 있도록 기본 제공 태그를 추가합니다. 이 태그는 FOCUS 비용 내보내기에서 파생되며 비용 데이터를 탐색하고 이해하는 데 도움이 됩니다.

다음 기본 제공 태그를 사용하여 데이터를 필터링하거나 그룹화할 수 있습니다.

| 태그 이름                         | 태그 설명       |
| ---------------------------- | ----------------- |
| `billingaccountid`           | 제공업체가 결제 계정에 할당한 식별자입니다.|
| `billingaccountname`          | 결제 계정에 할당된 표시 이름입니다.|
| `billingcurrency`            | 리소스 또는 서비스 요금이 청구된 통화를 나타내는 식별자입니다.|
| `chargecategory`              | 결제 행에서 최상위 수준의 요금 유형입니다.|
| `chargedescription`                | 요금의 목적과 가격을 설명하는 독립형 요약입니다.|
| `chargefrequency`  | 요금이 발생하는 빈도를 나타내며, 반복 여부를 확인하고 향후 요금을 예측하는 데 도움이 됩니다.|
| `chargesubcategory`| 청구 방식의 특성에 따라 요금을 하위 수준으로 분류한 것입니다.|
| `commitmentdiscountcategory`| 약정 할인이 사용량 기준인지 비용(지출) 기준인지 나타냅니다.|
| `commitmentdiscountid`| 제공업체가 약정 할인에 할당한 식별자입니다.|
| `commitmentdiscountname`| 약정 할인에 할당된 표시 이름입니다.|
| `commitmentdiscounttype`| 적용된 약정 할인 유형을 식별하기 위해 제공업체가 할당한 이름입니다.|
| `invoiceissuer` | 소비된 리소스 또는 서비스에 대한 청구서 발행을 담당하는 엔티티입니다.|
| `pricingcategory` | 사용 또는 구매 시점에 요금에 적용된 가격 책정 모델을 설명합니다.|
| `pricingunit` | 단가를 결정하기 위한 제공업체 지정 측정 단위로, 제공업체가 블록 가격 책정과 같은 가격 책정 규칙을 적용한 후 측정된 사용량 및 구매 수량에 요금을 책정하는 방법을 나타냅니다.|
| `providername` | 리소스 또는 서비스를 구매할 수 있도록 제공한 엔티티의 이름입니다.|
| `publishername` | 구매한 리소스 또는 서비스를 생산하는 엔티티의 이름입니다.|
| `region` | 리소스가 프로비저닝되거나 서비스가 제공되는 격리된 지리적 영역에 대해 제공업체가 할당한 표시 이름입니다.|
| `resourceid` | 제공업체가 리소스에 할당한 식별자입니다.|
| `resourcename` | 리소스에 할당된 표시 이름입니다.|
| `resourcetype` | 요금이 적용되는 리소스의 종류를 설명합니다.|
| `servicecategory` | 서비스의 핵심 기능에 기반한 서비스의 최상위 분류입니다.|
| `servicename` | 제공업체로부터 구매할 수 있는 제품(예: 클라우드 가상 머신, SaaS 데이터베이스 또는 시스템 통합업체의 전문 서비스)입니다.|
| `skuid` | 특정 SKU를 나타내는 제공업체 지정 고유 식별자입니다.|
| `subaccountid` | 액세스, 비용 또는 둘 다를 관리하는 데 자주 사용되는 리소스 또는 서비스 그룹에 할당된 ID입니다.|
| `subaccountname` | 액세스, 비용 또는 둘 다를 관리하기 위해 리소스 또는 서비스 그룹에 할당된 이름입니다.|
| `usageunit` | 제공업체가 측정된 사용량 및 구매 수량에 요금을 책정하는 방식을 나타내는 제공업체 지정 측정 단위입니다.|

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/setup