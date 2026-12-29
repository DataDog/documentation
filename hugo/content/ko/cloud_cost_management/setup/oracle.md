---
aliases:
- /ko/cloud_cost_management/oracle/
further_reading:
- link: /cloud_cost_management/
  tag: 설명서
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/aws
  tag: 설명서
  text: AWS 청구서에 대한 인사이트 확보
- link: /cloud_cost_management/azure
  tag: 설명서
  text: Azure 청구서에 대한 인사이트 확보
- link: /cloud_cost_management/setup/google_cloud
  tag: 설명서
  text: Google Cloud 청구서에 대한 인사이트 확보
- link: https://www.datadoghq.com/blog/monitor-oracle-ai-database-across-clouds/
  tag: 블로그
  text: Datadog을 사용하여 클라우드 전반의 Oracle AI Database 모니터링
title: Oracle
---
## 개요 {#overview}

Datadog에서 Oracle Cloud Infrastructure(OCI)용 Cloud Cost Management를 설정하려면 다음을 수행해야 합니다.
1. OCI 테넌시 보유
2. Datadog에 [OCI 통합][1] 설치 완료

## 설정 {#setup}

### OCI 통합 구성 {#configure-the-oci-integration}
[Setup & Configuration][2]로 이동하여 OCI 계정을 추가하고 단계에 따라 상위 테넌시에 대한 OCI 통합을 구성합니다.

**참고**: QuickStart 방법을 사용하지 않고 OCI 통합을 생성한 경우, [문서][3]에 따라 QuickStart 마이그레이션을 수행해야 합니다.

### Cloud Cost Management 활성화 {#enable-cloud-cost-management}
통합이 생성되면 Cloud Cost Management 토글을 활성화합니다.

{{< img src="cloud_cost/oci/oci_ccm_enablement.png" alt="Cloud Cost Management 활성화 토글" style="width:100%;" >}}

### 과거 데이터 가져오기 {#getting-historical-data}

Oracle Cloud Infrastructure는 비용 보고서를 1년간 보관합니다. Cloud Cost Management를 활성화하면 Datadog은 이러한 보관된 보고서에서 최대 15개월 분량의 사용 가능한 과거 비용 데이터를 자동으로 수집합니다(Oracle의 보관 정책에 따라 최대 1년).

Oracle은 비용 보고서에 이미 보관된 데이터 외에 추가적인 과거 데이터를 백필(backfill)하는 프로세스를 제공하지 않습니다.

## 비용 유형 {#cost-types}
다음 비용 유형을 사용하여 수집된 데이터를 시각화할 수 있습니다.

| 비용 유형                                       | 설명 |
|-------------------------------------------------| ----------------------------------|
| `oci.cost.amortized`                            | 일정 기간 동안 사용 시점에 할당된 리소스의 총비용입니다. 비용에는 적용 가능한 모든 할인이 포함됩니다. |
| `oci.cost.ondemand`                             | 공개 요금 기준의 총 온디맨드 비용으로, 일정 기간 동안 공개 할인 및 비공개 할인이 적용되기 전의 리소스 비용입니다. |

### 기본 제공 태그 {#out-of-the-box-tags}
Datadog은 수집된 비용 데이터에 기본 제공 태그를 추가하여 비용을 더욱 세분화하고 할당할 수 있도록 돕습니다. 이 태그는 [FOCUS cost export][4]에서 도출되며, 이를 통해 비용 데이터를 더 쉽게 탐색하고 이해할 수 있습니다.

다음 기본 제공 태그를 사용하여 데이터를 필터링하거나 그룹화할 수 있습니다.

| 태그 이름                         | 태그 설명       |
| ---------------------------- | ----------------- |
| `availabilityzone`             | 고가용성과 내결함성을 제공하는 리전 내 물리적으로 분리되고 격리된 영역에 대해 공급자가 할당한 식별자입니다.|
| `billingaccountid`           | 공급자가 청구 계정에 할당한 식별자입니다.|
| `billingaccountname`          | 청구 계정에 할당된 표시 이름입니다.|
| `billingcurrency`            | 리소스 또는 서비스에 대한 요금이 청구된 통화를 나타내는 식별자입니다.|
| `chargecategory`              | 청구 내역의 한 행에 표시된 요금의 최상위 유형입니다.|
| `chargedescription`                | 요금의 목적과 금액을 설명하는 독립적인 요약입니다.|
| `chargefrequency`  | 요금이 발생하는 빈도를 나타내며, 반복 여부를 확인하고 향후 요금을 예측하는 데 도움이 됩니다.|
| `chargesubcategory`| 청구 방식의 특성에 따라 요금을 하위 수준으로 분류한 것입니다.|
| `commitmentdiscountcategory`| 사용량이 예약되었으나 실제로 사용되지 않았는지 여부입니다.|
| `commitmentdiscountid`| 제공업체가 약정 할인에 할당한 식별자입니다.|
| `commitmentdiscountname`| 약정 할인에 할당된 표시 이름입니다.|
| `commitmentdiscounttype`| 적용된 약정 할인 유형을 식별하기 위해 제공업체가 할당한 이름입니다.|
| `invoiceissuer` | 사용된 리소스 또는 서비스에 대한 청구를 담당하는 엔티티입니다.|
| `pricingcategory` | 사용 또는 구매 시점에 요금에 적용된 가격 책정 모델을 설명합니다.|
| `pricingunit` | 단가를 결정하기 위한 제공업체 지정 측정 단위로, 블록 가격 책정과 같은 가격 책정 규칙을 적용한 후 제공업체가 측정된 사용량 및 구매 수량에 요금을 매기는 방법을 나타냅니다.|
| `providername` | 리소스 또는 서비스를 구매할 수 있도록 제공한 엔티티의 이름입니다.|
| `publishername` | 구매한 리소스 또는 서비스를 생산하는 엔티티의 이름입니다.|
| `region` | 리소스가 프로비저닝되거나 서비스가 제공되는 격리된 지리적 영역에 대해 제공업체가 할당한 표시 이름입니다.|
| `resourceid` | 제공업체가 리소스에 할당한 식별자입니다.|
| `resourcename` | 리소스에 할당된 표시 이름입니다.|
| `resourcetype` | 요금이 적용되는 리소스의 종류를 설명합니다.|
| `servicecategory` | 서비스의 핵심 기능에 기반한 서비스의 최상위 분류입니다.|
| `servicename` | 제공업체로부터 구매할 수 있는 상품입니다(예: 클라우드 가상 머신, SaaS 데이터베이스, 시스템 통합업체의 전문 서비스).|
| `skuid` | 특정 SKU를 나타내는 제공업체 지정 고유 식별자입니다.|
| `skupriceid` | 사용 또는 구매한 리소스나 서비스와 관련된 특정 SKU 가격을 나타내는 제공업체 지정 고유 식별자입니다.|
| `subaccountid` | 액세스 및/또는 비용을 관리하는 데 자주 사용되는 리소스 또는 서비스 그룹에 할당된 ID입니다.|
| `subaccountname` | 액세스 및/또는 비용을 관리하는 데 자주 사용되는 리소스 또는 서비스 그룹에 할당된 이름입니다.|
| `usageunit` | 제공업체가 측정된 사용량 및 구매 수량에 요금을 책정하는 방식을 나타내는 제공업체 지정 측정 단위입니다.|


#### 비용과 관측 가능성의 상관관계 분석 {#cost-and-observability-correlation}

비용을 관측 가능성 데이터 맥락에서 조회하는 것은 인프라 변경이 비용에 미치는 영향을 이해하고, 비용 변동 원인을 파악하며, 비용과 성능을 모두 고려해 인프라를 최적화하는 데 중요합니다.

Datadog은 관측 가능성 메트릭과 비용 메트릭을 쉽게 연관 분석할 수 있도록 주요 OCI 제품의 비용 데이터에서 리소스 식별 태그를 업데이트합니다. 예를 들어 각 Compute 인스턴스의 비용 및 사용률을 확인하려면 `oci.cost.amortized`, `oci.computeagent.cpu_utilization`, `oci.computeagent.memory_utilization` (또는 다른 Compute 메트릭)을 포함하는 표를 만들고 `host` 기준으로 그룹화할 수 있습니다. Object Storage 사용량과 비용을 나란히 확인하려면 `oci.objectstorage.stored_bytes`와 `oci.cost.amortized`를 `name` 기준으로 그룹화하여 그래프로 표시할 수 있습니다.

다음 기본 제공 태그를 사용할 수 있습니다.
| OCI 제품        | 태그                        |
| -------------------| ----------------------------- |
| Compute            | `host`                        |
| Object Storage     | `name`                        |

또한 Datadog은 많은 관측 가능성 메트릭과 함께 사용할 수 있는 다음과 같은 태그를 제공합니다. 예를 들어 각 컴파트먼트별 OCI Functions의 비용과 실행 시간을 확인하려면 `oci.cost.amortized` 및 `oci.faas.function_execution_duration`을 포함하는 표를 만들고 `compartment_id` 기준으로 그룹화할 수 있습니다.
| 태그 이름                         | 태그 설명       |
| ---------------------------- | ----------------- |
| `compartment_id`             | 컴파트먼트의 식별자(OCID)입니다.|
| `compartment_name`           | 컴파트먼트의 이름입니다.|
| `tenancy_ocid`          | OCI 테넌트의 식별자(OCID)입니다.|
| `tenancy_name`            | OCI 테넌트의 이름입니다.|
| `resource_id`              | 제공업체가 리소스에 할당한 식별자입니다.|
| `resource_type`                | 요금이 적용되는 리소스 종류를 설명합니다.|
| `dd_resource_key`  | 리소스의 정규 클라우드 리소스 식별자(CCRID)입니다. OCI의 OCID와 동일합니다.|

### 컨테이너 비용 할당 {#container-cost-allocation}
OCI에서는 컨테이너 비용 할당을 사용할 수 없습니다. 자세한 내용은 [컨테이너 비용 할당][5]을 참조하세요.

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/cost/setup
[3]: /ko/integrations/oracle-cloud-infrastructure/?tab=createvcnrecommended#oci-integration-manual-to-quickstart-migration
[4]: https://docs.oracle.com/en-us/iaas/Content/Billing/Concepts/costusagereportsoverview.htm
[5]: /ko/cloud_cost_management/allocation/container_cost_allocation/