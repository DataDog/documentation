---
aliases:
- /ko/experiments/exposure_sql
- /ko/experiments/exposure_sql/
description: Datadog Feature Flags 외부에서 무작위로 지정된 실험을 분석하려면 Exposure SQL Model을 사용하세요.
further_reading:
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: 설명서
  text: 데이터 웨어하우스 연결
- link: /experiments/defining_metrics/?tab=warehouse
  tag: 설명서
  text: 웨어하우스 데이터로 실험 메트릭 생성
- link: https://www.datadoghq.com/blog/experiments/
  tag: 블로그
  text: Datadog Experiments로 모든 제품 변경의 비즈니스 영향을 측정하세요
title: 노출 SQL 모델
---
## 개요 {#overview}

Datadog Experiments는 [Datadog Feature Flags][1] 또는 독립적인 무작위 지정 시스템으로 실행된 실험을 분석합니다. **Exposure SQL Model**은 웨어하우스에서 노출 레코드를 읽어 누가 언제 실험에 노출되었는지 Datadog에 알려줍니다. Datadog Feature Flags 외부에서 대상을 무작위로 지정하는 경우, 자체 무작위 지정을 위해 Exposure SQL Model을 생성하세요. 결정 메트릭에 웨어하우스 데이터를 사용하는 Datadog Feature Flag 실험의 경우, Exposure SQL Model은 Datadog에서 기본적으로 내보내는 노출 로그 대신 노출 레코드를 제공할 수 있습니다. 웨어하우스에 Datadog Feature Flags 노출을 기록하려면 [자체 데이터 저장소에 Feature Flag 노출 기록][7]을 참조하세요.


[Metric SQL Model][2]과 유사하게, Exposure SQL Model은 웨어하우스의 노출 데이터를 설명하는 SQL 쿼리입니다. Exposure SQL Model은 다음 열을 반환합니다.

| 열 | 필수 | 설명 |
|--------|----------|-------------|
| Subject Key | 예 | 실험에 무작위로 지정된 대상에 대한 고유 식별자입니다. Datadog이 노출 데이터를 메트릭 데이터와 결합할 수 있도록 모델은 실험의 대상 유형과 분석에 필요한 모든 대상 유형을 매핑해야 합니다. |
| Timestamp | 예 | 사용자가 실험에 노출된 타임스탬프입니다. |
| Experiment ID | 예 | 사용자가 노출된 실험입니다. 하나의 Exposure SQL Model로 여러 실험을 추적할 수 있으며, 이 열은 레코드를 특정 실험으로 필터링합니다. |
| Variant ID | 예 | 사용자가 할당된 변형입니다(예: `treatment` 또는 `control`). |
| Split-by properties | 아니요 | 고객 등급, 장치 유형, 지역 등 차원별 분할 차트를 만드는 데 사용되는 범주형 데이터입니다. |

실험을 생성할 때 Datadog Feature Flags와 웨어하우스 노출이 모두 플래그 선택 중에 나타납니다.

{{< img src="/product_analytics/experiment/exposure-sql/whn-flag-selection.png" alt="실험 생성 중의 기능 플래그 선택 인터페이스로, 목록에서 웨어하우스 노출 소스가 선택되어 있습니다." style="width:80%;" >}}

<div class="alert alert-info">Datadog SDK의 이벤트를 기반으로 구축된 메트릭은 Datadog Feature Flags 대신 웨어하우스에서 노출이 발생하는 경우 지원되지 않습니다.</div>

Datadog이 사용자를 대신하여 노출 데이터를 중복 제거합니다. 업스트림에서 중복 제거할 필요가 없습니다.

- 동일한 사용자-실험 쌍에 대해 여러 레코드가 존재하는 경우, Datadog은 첫 번째 레코드를 사용합니다.
- 한 사용자가 동일한 실험에서 여러 변형에 노출된 경우, Datadog은 해당 사용자를 분석에서 제외합니다.

## 전제 조건 {#prerequisites}

Exposure SQL Model을 생성하기 전에:

- [웨어하우스를 Datadog에 연결][3]합니다. Datadog은 BigQuery, Databricks, Redshift 및 Snowflake를 지원합니다.
- 실험 결과를 측정하기 위해 최소 하나의 [Metric SQL Model][2]과 웨어하우스 메트릭을 생성합니다.
- 위에 나열된 열을 사용하여 웨어하우스에 노출 레코드를 저장합니다.

## Exposure SQL Model 생성 {#create-exposure-sql-models}

### SQL 작성 {#write-your-sql}

Exposure SQL Model은 웨어하우스의 노출 데이터를 쿼리합니다. 예를 들면 다음과 같습니다.

```sql
SELECT
  user_id,
  exposed_at,
  experiment_id,
  variant_id,
  customer_tier
FROM analytics.experiment_exposures
```

Exposure SQL Model 생성 방법:

1. Datadog Product Analytics에서 {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Exposure SQL Models{{< /ui >}}로 이동합니다.
1. {{< ui >}}Create Exposure SQL Model{{< /ui >}}를 클릭합니다.
1. 필수 열을 반환하는 SQL 쿼리를 입력합니다. 쿼리의 열 이름은 Datadog 필드 이름과 일치할 필요가 없습니다.
1. {{< ui >}}Run{{< /ui >}}을 클릭하여 데이터를 미리 봅니다.

### 열을 Datadog에 매핑 {#map-columns-to-datadog}

1. 오른쪽의 매핑 패널에서 각 쿼리 열을 해당 Datadog 필드(주체 키, 타임스탬프, 실험 ID, 변형 ID 및 선택적 분할 기준 속성)에 매핑합니다.
1. {{< ui >}}Create Exposure SQL Model{{< /ui >}}를 클릭하여 모델을 저장합니다.

{{< img src="/product_analytics/experiment/exposure-sql/create-exposure-sql-model.png" alt="예시 노출 쿼리가 있는 SQL 편집기와 쿼리 열을 Datadog 필드에 매핑하는 매핑 패널을 보여주는 Exposure SQL Model 생성 페이지입니다." style="width:80%;" >}}

[ID 통합][6]을 사용하는 실험의 경우, 모델 출력에 두 식별자를 모두 포함하고 {{< ui >}}Subject columns{{< /ui >}} 아래에 매핑합니다. 추가 식별자를 알 수 없는 행을 유지하여 해당 참가자들이 실험 모집단에 남도록 합니다.

대규모 노출 테이블의 경우 [SQL 템플릿 변수][5]를 사용하여 Datadog의 날짜 필터를 쿼리에 적용하고 실행할 때마다 웨어하우스가 스캔하는 데이터 양을 줄입니다.

## Exposure SQL Model을 사용한 실험 생성 {#create-experiments-using-exposure-sql-models}

Exposure SQL Model을 저장하면 Datadog은 모델에서 고유한 실험 및 변형 값을 스캔합니다. 웨어하우스 노출을 사용한 [실험 생성][4] 방법:

1. 실험 설정 페이지에서 기능 플래그 선택기를 엽니다.
1. 목록에서 웨어하우스 실험 ID를 선택하거나, 실험 ID가 최신 스캔에 나타나지 않으면 수동으로 입력합니다.

{{< img src="/product_analytics/experiment/exposure-sql/manually-add-flag.png" alt="최신 웨어하우스 스캔에서 찾을 수 없는 실험 ID를 수동으로 입력할 수 있는 텍스트 필드가 있는 기능 플래그 선택 모달입니다." style="width:80%;" >}}

3. 플래그를 추적하는 Exposure SQL Model을 선택합니다.

{{< img src="/product_analytics/experiment/exposure-sql/select-exposure-sql.png" alt="수동으로 입력한 실험 ID를 추적할 Exposure SQL Model을 선택하는 드롭다운이 있는 실험 설정 페이지입니다." style="width:80%;" >}}

## Datadog이 결과를 계산하는 방법 {#how-datadog-computes-results}

Exposure SQL Model에서 실험을 생성한 후, Datadog은 다음을 수행하는 데이터 파이프라인을 실행합니다.

1. 관련 실험 및 기간으로 노출을 필터링합니다.
1. 대상(사용자)별로 중복을 제거하고 여러 변형에 노출된 사용자를 제거합니다.
1. 사용자 및 타임스탬프별로 노출 이후에 발생한 메트릭 이벤트에 노출을 조인합니다.
1. 사용자 수준으로 집계하고 윈저라이제이션(극단적인 메트릭 값을 제한하여 분산을 줄이는 기법)을 적용합니다.
1. 변형 수준으로 집계하고 평균 및 분산을 포함한 요약 통계를 계산합니다.

### 업데이트 일정 {#update-schedule}

Datadog은 실험 결과를 매일 밤 업데이트합니다. 결과를 즉시 새로 고치려면 실험 개요 페이지를 열고 {{< ui >}}Run an update now{{< /ui >}}을 클릭합니다.

{{< img src="/product_analytics/experiment/exposure-sql/manual-trigger.png" alt="Run an update now 버튼이 강조 표시된 실험 결과 개요 페이지입니다." style="width:80%;" >}}

파이프라인 로직의 간소화된 버전을 보려면 원하는 웨어하우스 메트릭에서 {{< ui >}}Copy SQL{{< /ui >}}을 클릭합니다.

{{< img src="/product_analytics/experiment/exposure-sql/copy-sql.png" alt="웨어하우스 메트릭에서 Copy SQL 버튼이 강조 표시된 실험 결과 페이지입니다." style="width:80%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/feature_flags/
[2]: /ko/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /ko/experiments/guide/connecting_a_data_warehouse/
[4]: /ko/experiments/plan_and_launch_experiments/
[5]: /ko/experiments/concepts/sql_template_variables/
[6]: /ko/experiments/concepts/identity_resolution/
[7]: /ko/feature_flags/guide/record_exposures_in_your_own_data_store/