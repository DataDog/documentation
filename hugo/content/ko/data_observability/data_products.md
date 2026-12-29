---
description: 데이터 자산을 데이터 제품으로 그룹화하고, 용어집에 비즈니스 용어를 정의하며, 이 둘을 도메인으로 구성합니다.
further_reading:
- link: /data_observability/data_catalog/
  tag: 설명서
  text: 데이터 카탈로그
- link: /data_observability/lineage/
  tag: 설명서
  text: Lineage
- link: /data_observability/quality_monitoring/
  tag: 설명서
  text: Quality Monitoring
title: 데이터 제품, 도메인 및 용어집
---
{{< callout url="#" btn_hidden="true" header="미리 보기" >}}
데이터 제품, 도메인 및 용어집 용어는 미리 보기 상태입니다.
{{< /callout >}}

## Overview {#overview}

Data Observability [Catalog][1]은 비즈니스 용어로 자산을 구성할 수 있습니다.

- **데이터 제품**은 수익 보고서와 같이 사람들이 의존하는 항목을 뒷받침하는 표, 작업, 모델 및 대시보드를 그룹화합니다. 이 그룹에 하나의 상태 지표와 소유자, 모니터를 부여합니다.
- **용어집 용어**는 '순수익'과 같은 비즈니스 용어에 하나의 합의된 정의를 부여하고 이를 구현하는 자산에 연결합니다.
- **도메인**은 상거래 또는 재무처럼 데이터 제품과 용어집 용어를 소유한 사업 부문별로 이들을 그룹화합니다.

이를 찾으려면 {{< ui >}}Data Observability{{< /ui >}} > {{< ui >}}Catalog{{< /ui >}}으로 이동하여 {{< ui >}}Domains{{< /ui >}}, {{< ui >}}Data products{{< /ui >}} 또는 {{< ui >}}Glossary{{< /ui >}}을 선택합니다.

## 권한 {#permissions}

도메인, 데이터 제품 및 용어집 용어를 생성, 편집, 삭제하려면 **Data Observability Catalog Write** 권한이 필요합니다. 데이터 제품의 모니터를 생성하려면 **Monitors Write** 권한도 필요합니다.

## 데이터 제품 {#data-products}

데이터 제품 생성 방법:

1. {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Data products{{< /ui >}}로 이동하여 {{< ui >}}Create data product{{< /ui >}}을 클릭합니다.
2. 이름을 입력합니다. 선택적으로 Markdown 설명, 도메인 및 소유자(사용자 또는 팀)를 추가합니다.
3. {{< ui >}}Create Data Product{{< /ui >}}을 클릭합니다.
4. 데이터 제품 페이지에서 {{< ui >}}Add Assets{{< /ui >}}을 클릭하고 데이터 제품을 구성하는 자산을 선택합니다.

자산을 데이터 제품에 추가해도 자산이 이동하거나 변경되지 않으며, 하나의 자산이 여러 데이터 제품에 포함될 수 있습니다. 자산의 카탈로그 페이지에는 해당 자산이 포함된 데이터 제품과 해당 데이터 제품의 도메인이 나열됩니다.

### 공개 자산 {#public-assets}

데이터 제품의 **공개** 자산은 분석가가 쿼리하는 최종 표와 같이 데이터 제품 외부의 사용자가 사용해야 하는 자산입니다. 스테이징 표와 이를 생성하는 작업 같은 나머지 자산은 데이터 제품을 만드는 데 사용됩니다. 자산을 공개로 표시하면 소비자에게 어떤 자산에 의존해야 하는지 알려줍니다.

공개 자산은 데이터 제품의 {{< ui >}}Summary{{< /ui >}}에 나열되며 계보에서 {{< ui >}}Public{{< /ui >}}로 표시됩니다.

자산을 공개로 표시하려면 데이터 제품의 {{< ui >}}Assets{{< /ui >}} 탭에서 해당 자산에 대한 {{< ui >}}Public{{< /ui >}}을 켜세요. {{< ui >}}Edit assets{{< /ui >}}에서 각 자산에 대해 설정할 수도 있습니다. {{< ui >}}Public{{< /ui >}}을 끄거나 데이터 제품에서 자산을 제거하면 공개 표시가 해제됩니다.

{{< img src="data_observability/data_products/public-assets.png" alt="두 개의 Snowflake 표에 대해 공개 토글이 켜져 있는 데이터 제품의 자산 탭" style="width:100%;" >}}

### 데이터 제품 페이지 {#the-data-product-page}

데이터 제품의 {{< ui >}}Summary{{< /ui >}} 탭에는 다음이 표시됩니다.

- 데이터 제품을 모니터링하는 모니터, 소유자, 세부 정보 및 설명.
- 공개 자산.
- 데이터 제품에 공급되는 항목, 자산, 그리고 해당 자산에서 읽어오는 항목에 대한 계보 요약이 포함된 상태. 각 그룹은 가장 좋지 않은 모니터 상태를 보여줍니다. 전체 그래프를 보려면 {{< ui >}}View lineage{{< /ui >}}을 클릭하세요.

{{< img src="data_observability/data_products/data-product-summary.png" alt="모니터, 소유자, 세부 정보, 공개 자산, 상태 및 계보 요약이 표시된 데이터 제품의 요약 탭" style="width:100%;" >}}

상태는 다음 중 하나입니다:

{{< ui >}}ALERT{{< /ui >}}
: 데이터 제품 자산 중 하나에 대한 모니터가 Alert 또는 Warn 상태입니다.

{{< ui >}}AT RISK{{< /ui >}}
: 데이터 제품의 상위 항목에 있는 모니터만 Alert 또는 Warn 상태입니다.

{{< ui >}}OK{{< /ui >}}
: 데이터 제품의 자산이나 그 상위 자산 중 Alert 또는 Warn 상태인 모니터가 없습니다. 모니터가 없는 데이터 제품도 {{< ui >}}OK{{< /ui >}}을 표시하므로, {{< ui >}}Summary{{< /ui >}} 탭에서 모니터 수를 확인하여 모니터링 대상을 확인하세요.

다른 탭에는 데이터 제품의 {{< ui >}}Assets{{< /ui >}}이 나열되며 {{< ui >}}Lineage{{< /ui >}} 및 {{< ui >}}Monitors{{< /ui >}}이 표시됩니다. 표를 포함하는 데이터 제품의 경우 {{< ui >}}Queries{{< /ui >}} 및 {{< ui >}}Schema Changes{{< /ui >}} 탭에서 해당 표를 다룹니다.

### 데이터 제품 모니터링 {#monitor-a-data-product}

{{< ui >}}Monitors{{< /ui >}} 탭에서는 전체 데이터 제품을 다루는 모니터를 권장합니다.

{{< ui >}}Freshness{{< /ui >}}
: 데이터 제품의 표가 일정에 맞춰 업데이트되지 않으면 경고합니다.

{{< ui >}}Row count{{< /ui >}}
: 데이터 제품의 표에서 행이 예기치 않게 추가되거나 삭제되면 경고합니다.

작업 실패
: 데이터 제품의 작업이 실패하면 경고합니다. 각 모니터는 {{< ui >}}dbt model failures{{< /ui >}} 같은 하나의 작업 유형을 다룹니다.

{{< img src="data_observability/data_products/data-product-monitors.png" alt="사용자 지정 모니터 카드 옆에 신선도, 행 개수, dbt 모델 실패 모니터 추천이 표시된 데이터 제품의 모니터 탭" style="width:100%;" >}}

{{< ui >}}Add monitor{{< /ui >}}을 클릭하고 기본적으로 데이터 제품 소유자로 설정된 수신자를 확인합니다. 이 모니터는 데이터 제품의 멤버십을 따르므로 나중에 추가하는 자산도 포함합니다. 데이터 제품에 스키마가 포함된 경우, 해당 스키마 내의 표도 포함합니다.

다른 모니터를 만들려면 {{< ui >}}Custom monitor{{< /ui >}} 카드에서 {{< ui >}}Create monitor{{< /ui >}}을 클릭합니다. 모니터는 처음에 데이터 제품의 표로 범위가 지정됩니다.

데이터 제품을 삭제해도 해당 자산은 삭제되지 않습니다. 데이터 제품을 위해 생성된 모니터는 데이터 제품과 함께 삭제됩니다.

## 용어집 {#glossary}

용어집 용어 생성 방법:

1.  {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Glossary{{< /ui >}}로 이동하여 {{< ui >}}Create term{{< /ui >}}를 클릭합니다.
2. 이름을 입력합니다. 선택적으로 Markdown 정의, 도메인 및 소유자를 추가합니다.
3. {{< ui >}}Create Glossary Term{{< /ui >}}를 클릭합니다.
4. 용어 페이지에서 {{< ui >}}Add Related Assets{{< /ui >}}를 클릭하고 용어가 설명하는 자산을 선택합니다.

자산에서 용어를 연결할 수도 있습니다. 자산의 {{< ui >}}Glossary terms{{< /ui >}} 섹션에서 {{< ui >}}Add term{{< /ui >}}를 클릭합니다. 그러면 용어와 해당 정의가 자산 페이지에 나타납니다.

{{< img src="data_observability/data_products/glossary-term-on-asset.png" alt="데이터 제품과 도메인이 세부 정보에 표시되고 정의와 함께 순수익 용어집 용어가 표시된 표의 카탈로그 페이지" style="width:100%;" >}}

## 도메인 {#domains}

도메인을 만들려면 {{< ui >}}Catalog{{< /ui >}} > {{< ui >}}Domains{{< /ui >}}로 이동하여 {{< ui >}}Create domain{{< /ui >}}를 클릭합니다. 그런 다음 해당 페이지에서 {{< ui >}}Edit data products{{< /ui >}} 및 {{< ui >}}Edit glossary terms{{< /ui >}}을 사용해 구성원을 추가합니다. 데이터 제품이나 용어집 용어를 만들거나 편집할 때 도메인을 선택할 수도 있습니다.

데이터 제품이나 용어집 용어는 최대 하나의 도메인에 속합니다. 새 도메인에 할당하면 이전 도메인에서 제거됩니다. 도메인 페이지에는 데이터 제품(각 제품의 모니터 상태 및 소유자 포함)과 용어집 용어(정의 포함)가 나열됩니다.

{{< img src="data_observability/data_products/domain-summary.png" alt="데이터 제품(모니터 상태 포함)과 용어집 용어(정의 포함)가 나열된 도메인의 요약 탭" style="width:100%;" >}}

도메인을 삭제해도 해당 데이터 제품이나 용어집 용어는 삭제되지 않습니다. 도메인에서 해당 항목이 제거됩니다.

## 제한 {#limits}

- 이름: 최대 256자, 조직 내 각 유형별로 고유해야 합니다.
- 설명 및 정의: 최대 10,000자.
- 데이터 제품 또는 용어집 용어당 자산: 1,000개.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/data_observability/data_catalog/