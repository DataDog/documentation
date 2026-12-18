---
aliases:
- /ko/experiments/subject_types
- /ko/experiments/subject_types/
description: Datadog이 실험을 무작위화하고 노출을 메트릭에 연결할 수 있도록 주제 유형을 구성합니다.
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: 설명서
  text: 실험 계획 및 시작
- link: /experiments/defining_metrics/?tab=warehouse
  tag: 설명서
  text: 데이터 웨어하우스 데이터에서 실험 메트릭 생성
- link: /experiments/reading_results
  tag: 설명서
  text: 실험 결과 읽기
- link: /experiments/guide/connecting_a_data_warehouse/
  tag: 설명서
  text: 데이터 웨어하우스 연결
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: 블로그
  text: 실험 프로토콜을 통한 A/B 테스트 확장을 위한 모범 사례
title: 주체 유형
---
## 개요 {#overview}

이 페이지에서 Datadog이 실험 트래픽을 무작위화하는 단위인 주제 유형(예: 사용자 또는 조직)을 구성합니다.

실험은 트래픽을 경험의 다른 변형에 할당하고 해당 그룹 전반의 결과를 측정합니다. 주제는 기본적으로 사용자이지만 다른 무작위화 단위를 정의할 수 있습니다.

특정 주제에 대해 Datadog SDK는 모든 평가에서 동일한 변형을 반환하여 세션과 장치 전반에서 경험을 일관되게 유지합니다.

주제 유형은 또한 Datadog이 통계 분석을 위해 메트릭 이벤트를 실험 노출과 연결하는 방식을 결정합니다.

## 코드에서 주제 식별자 지정 {#specify-the-subject-identifier-in-code}

Datadog SDK를 사용할 때 실험 주제의 고유 식별자를 `targetingKey`로 전달합니다.

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};
```

무작위화는 결정론적 해싱을 사용합니다. 사용자가 애플리케이션으로 돌아올 때마다, 타겟팅 규칙에 따라 사용자가 자격을 유지하는 한 Datadog은 동일한 변형을 할당합니다.

## 실험 노출을 메트릭에 매핑 {#map-experiment-exposures-to-metrics}

[실험을 계획할][1] 때 적절한 주제 유형을 선택합니다.

{{< img src="/product_analytics/experiment/subject_types/select_subject_type.png" alt="기본 메트릭 선택 위에 주제 유형 선택기가 있고 사용자 및 조직 옵션이 표시된 실험 설정 페이지" style="width:80%;" >}}

기본적으로 Datadog은 {{< ui >}}User{{< /ui >}} 주제 유형을 포함합니다. 주제 유형을 관리하려면 {{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Subject Types{{< /ui >}} 경로로 이동합니다.

{{< img src="/product_analytics/experiment/subject_types/subject_type_list.png" alt="사용자 및 조직 주제 유형이 나열된 주제 유형 설정 페이지" style="width:80%;" >}}

### 웨어하우스 메트릭 {#warehouse-metrics}

[Metric SQL Model][2]을 구성할 때 오른쪽 패널에서 웨어하우스 열을 주제 유형에 매핑합니다.

{{< img src="/product_analytics/experiment/subject_types/sql_model_setup.png" alt="오른쪽 패널에서 웨어하우스 열이 주제 유형에 매핑된 Metric SQL Model 설정 페이지" style="width:80%;" >}}

<div class="alert alert-info">주제 유형 페이지에서 기본 웨어하우스 열 ID를 추가하면(예: <code>user_id</code>), Datadog은 해당 이름의 열을 일치하는 주제 유형에 자동으로 매핑합니다.</div>

Datadog은 [웨어하우스 연결][4] 시 구성한 출력 스키마의 `g_exposures` 표에 실험 노출을 기록합니다. Datadog은 위에서 매핑한 주제 열을 기준으로 해당 표를 Metric SQL과 조인합니다. 주제 열의 값은 Datadog SDK로 전달하는 `targetingKey`와 일치해야 합니다.

예를 들어, Metric SQL Model이 실험 주제 유형에 `user_id` 열을 사용하는 경우, Datadog은 다음과 유사한 SQL로 결과를 분석합니다.

```sql
WITH assignments AS (
    -- Assignment deduplication and date filtering omitted for brevity
    SELECT * FROM g_exposures
),
measures AS (
    -- Your Metric SQL Model logic goes here
)
SELECT
    ...
FROM assignments
LEFT JOIN measures
    ON assignments.subject_id = measures.user_id
    AND measures.timestamp BETWEEN assignments.timestamp AND {{experiment_end_timestamp}}
```

### ID 연결 {#identity-resolution}

노출과 메트릭 이벤트에 서로 다른 식별자를 사용하는 웨어하우스 실험의 경우, 무작위화 주제와 추가 주제를 구성합니다. 예를 들어, 익명 노출을 로그인한 사용자 ID로 기록된 구매와 연결합니다. 데이터 요구 사항 및 설정 단계는 [ID 연결][5]을 참조하세요.

### Product Analytics 및 RUM 메트릭 {#product-analytics-and-rum-metrics}

각 주제 유형에는 연결된 **속성**이 있습니다. Datadog은 이 속성을 사용하여 Product Analytics 및 Real User Monitoring(RUM) 데이터를 실험 노출과 연결합니다. 속성 값은 `targetingKey`로 전달하는 식별자와 일치해야 합니다.

예를 들면 다음과 같습니다.

```js
const evaluationContext = {
    targetingKey: 'user_1234',
};

datadogRum.setUser({
    id: 'user_1234',
    name: 'John Doe',
    email: 'john@doe.com',
    plan: 'premium',
    ...
});
```

Datadog은 실험 결과를 계산할 때 주제 유형 속성을 기준으로 실험 노출을 Product Analytics 및 RUM 이벤트와 조인합니다. 기본적으로 분석에는 주제의 첫 번째 노출과 실험 종료 사이에 발생하는 이벤트가 포함됩니다. Datadog은 구성한 메트릭 정의(예: 개수 또는 합계)를 사용하여 해당 이벤트를 집계한 다음 실험에 대한 [통계 분석][3]을 실행합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ko/experiments/plan_and_launch_experiments/
[2]: /ko/experiments/defining_metrics/?tab=warehouse#create-a-sql-model
[3]: /ko/experiments/statistics/analysis_methods/
[4]: /ko/experiments/guide/connecting_a_data_warehouse/
[5]: /ko/experiments/concepts/identity_resolution/