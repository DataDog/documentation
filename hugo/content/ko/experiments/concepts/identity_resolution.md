---
description: 서로 다른 식별자로 기록된 데이터 웨어하우스 실험 노출과 메트릭을 원래의 무작위화 대상을 유지하면서 연결합니다.
further_reading:
- link: /experiments/concepts/subject_types/
  tag: 설명서
  text: 대상 유형 구성
- link: /experiments/concepts/exposure_sql/
  tag: 설명서
  text: 노출 SQL 모델 생성
- link: /experiments/reading_results/
  tag: 설명서
  text: 실험 결과 읽기
title: ID 확인
---
## 개요 {#overview}

실험 노출과 메트릭 이벤트에 서로 다른 식별자가 사용되는 경우 식별자 연결을 사용합니다. 예를 들어, 방문자가 익명 ID로 결제 실험에 참여한 다음, 로그인하여 사용자 ID로 기록된 구매를 수행하는 경우가 있습니다.

노출 SQL 모델은 해당 ID 간의 관계를 제공합니다. Datadog은 구매를 익명 참가자와 연결하고 원래의 무작위화 대상을 사용하여 결과를 계산합니다.

| 대상 역할 | 의미 | 예시 |
|---|---|---|
| 무작위화 대상 | 참가자를 변형에 할당하는 데 사용되는 식별자이자 결과를 분석하는 데 사용되는 단위입니다. | 익명 브라우저 ID |
| 추가 대상 | 메트릭 이벤트를 무작위화 대상에 연결하는 데 사용되는 관련 식별자입니다. | 로그인한 사용자 ID |

각 실험은 하나의 무작위화 대상과 하나의 추가 대상을 지원합니다. 추가 대상을 추가해도 변형 할당은 변경되지 않습니다.

## 전제 조건 및 제한 사항 {#prerequisites-and-limitations}

시작에 앞서 다음 작업을 수행합니다.

- [데이터 웨어하우스 연결][1]을 설정하여 데이터 웨어하우스를 Datadog Experiments에 연결합니다.
- 두 개의 서로 다른 [대상 유형][2]을 구성합니다. 이 페이지의 예제는 {{< ui >}}Anonymous user{{< /ui >}} 및 {{< ui >}}User{{< /ui >}}를 사용합니다. 대상 유형 이름은 다를 수 있습니다.
- 무작위화 ID, 알려진 추가 ID, 노출 타임스탬프, 실험 키 및 변형을 사용하여 노출 데이터를 준비합니다.
- 하나 또는 두 대상 유형 모두와 일치하는 대상 열을 사용하여 [데이터 웨어하우스 메트릭][3]을 생성합니다.
- Exposure SQL Model 및 Metric SQL Models에 동일한 데이터 웨어하우스 연결을 사용합니다.
- 실험에 [실험 프로토콜][7]을 적용하지 않습니다. 프로토콜에서 생성된 실험에서는 식별자 연결이 지원되지 않습니다.

식별자 연결에는 데이터 웨어하우스 노출과 데이터 웨어하우스 메트릭이 필요합니다. 지원하지 않는 기능:

- Datadog에서 직접 쿼리된 Product Analytics 또는 RUM 메트릭.
- Holdout 실험, 표본 크기 계산 또는 상호 작용 효과 분석.
- 분자와 분모에 서로 다른 Metric SQL Model을 사용하는 비율 메트릭의 메트릭 속성별 세분화.

## 식별자 연결 설정 {#set-up-identity-resolution}

### 노출 데이터 준비 {#prepare-exposure-data}

[Create Exposure SQL Models][4]에 따라 두 식별자를 모두 반환하는 모델을 생성합니다. 이 쿼리를 데이터 웨어하우스 스키마에 맞게 조정합니다.

```sql
SELECT
  ANONYMOUS_ID,
  USER_ID,
  ASSIGNED_TS,
  EXPERIMENT,
  VARIANT
FROM analytics.experiment_exposures
```

1. 쿼리 출력을 미리 보려면 {{< ui >}}Run{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Subject columns{{< /ui >}}에서 {{< ui >}}Anonymous user{{< /ui >}} → `ANONYMOUS_ID`, {{< ui >}}User{{< /ui >}} → `USER_ID`로 매핑합니다.
1. {{< ui >}}Timestamp column{{< /ui >}} → `ASSIGNED_TS`, {{< ui >}}Experiment key column{{< /ui >}} → `EXPERIMENT`, {{< ui >}}Variant ID column{{< /ui >}} → `VARIANT`로 매핑합니다.
1. {{< ui >}}Create Exposure SQL Model{{< /ui >}} 항목을 클릭하거나, 기존 모델을 편집하는 경우 {{< ui >}}Update Exposure SQL Model{{< /ui >}} 항목을 클릭합니다.

이 페이지의 스크린샷은 샘플 결제 데이터를 사용합니다. [익명 노출을 구매에 연결](#example-connect-an-anonymous-exposure-to-a-purchase) 예제는 동일한 열 이름을 가진 더 작은 데이터 세트를 사용합니다.

{{< img src="/experiments/concepts/identity_resolution/exposure-model.png" alt="ANONYMOUS_ID에 매핑된 익명 사용자 및 USER_ID에 매핑된 사용자와 타임스탬프, 실험 키, 변형 매핑이 표시된 Exposure SQL Model입니다." caption="노출 모델은 익명 ID와 사용자 ID를 모두 매핑합니다." style="width:90%;" >}}

`USER_ID` 값이 null인 노출 행을 유지합니다. 이를 제거하면 로그인하지 않은 참가자가 제외됩니다. 관계가 다른 표에 저장되어 있는 경우, `LEFT JOIN`을 사용하여 일치하지 않는 노출을 유지합니다.

ID 데이터를 모델에 조인할 때 원래 노출 타임스탬프를 유지합니다. 이를 로그인 타임스탬프로 대체하면 노출 후 로그인 전에 발생한 메트릭 활동이 제외될 수 있습니다.

### 실험 대상 선택 {#select-the-experiment-subjects}

1. [실험 초안 생성][6] 후 Exposure SQL Model에서 웨어하우스 실험 키를 선택합니다.
1. {{< ui >}}Calculate metrics by{{< /ui >}} 아래에서 대상 선택기가 하나만 나타나면 {{< ui >}}\+{{< /ui >}} 항목을 클릭합니다.
1. {{< ui >}}Randomization subject{{< /ui >}}에 {{< ui >}}Anonymous user{{< /ui >}} 항목을, {{< ui >}}Additional subject{{< /ui >}}에 {{< ui >}}User{{< /ui >}} 항목을 선택합니다.
1. 무작위화 대상이 변형을 할당하는 데 사용된 식별자와 일치하는지 확인합니다.

**참고**: 메트릭이 없는 초안의 경우, Datadog이 두 대상을 모두 자동으로 채울 수 있습니다. 실험을 시작하기 전에 확인합니다. 실험이 시작되면 대상 역할이 잠깁니다.

대상을 변경하거나 제거하면 기존 메트릭이 호환되지 않을 수 있습니다. {{< ui >}}Remove incompatible metrics?{{< /ui >}}에서 목록을 검토한 후 {{< ui >}}Remove metrics and save{{< /ui >}} 항목을 클릭합니다.

### 실험에 메트릭 추가 {#add-metrics-to-the-experiment}

실험에 웨어하우스 메트릭을 추가합니다. 구매 Metric SQL Model은 {{< ui >}}User{{< /ui >}} 항목을 `USER_ID`에 매핑하고, `EVENT_TS` 값을 타임스탬프로 사용하며, 구매 금액을 `REVENUE`에 기록합니다.

{{< img src="/experiments/concepts/identity_resolution/purchase-model.png" alt="User를 USER_ID에 매핑하고 EVENT_TS를 타임스탬프로, REVENUE를 측정값으로 사용하는 구매 수익 Metric SQL Model입니다." caption="구매 모델은 User를 USER_ID로 매핑하고 수익 이벤트를 기록합니다." style="width:90%;" >}}

각 메트릭은 하나의 대상을 사용하여 이벤트를 노출과 일치시킵니다.

| 메트릭의 SQL 모델에서 지원하는 대상 유형 | 새로 추가된 메트릭에 대해 선택된 대상 |
|---|---|
| 무작위화 대상만 | 무작위화 대상 |
| 추가 대상만 | 추가 대상 |
| 두 대상 모두 | 무작위화 대상 |
| 두 대상 모두 아님 | 해당 메트릭은 선택할 수 없습니다. |

예를 들어, {{< ui >}}Anonymous user{{< /ui >}}만 지원하는 클릭 메트릭은 무작위화 대상을 사용합니다. {{< ui >}}User{{< /ui >}}만 지원하는 구매 메트릭은 추가 대상을 사용합니다. 둘 다 지원하는 메트릭은 처음 추가될 때 {{< ui >}}Anonymous user{{< /ui >}}를 사용합니다. Datadog은 이를 두 번 계산하지 않습니다.

실험에 이미 포함된 메트릭은 호환성이 유지되는 경우 선택된 대상을 그대로 유지합니다. 비율 메트릭의 경우 분자와 분모 모두 해당 대상을 지원해야 합니다.

{{< img src="/experiments/concepts/identity_resolution/experiment-setup.png" alt="익명 사용자 및 사용자 대상 역할을 포함하고, 구매 수익을 기본 메트릭으로, 결제 클릭을 보조 메트릭으로 사용하는 실험 설정 초안입니다." caption="이 초안에서 익명 사용자는 무작위화 대상이고 사용자는 추가 대상입니다. 구매 수익과 결제 클릭이 결정 메트릭으로 선택되었습니다." style="width:90%;" >}}

### 실험 시작 {#start-the-experiment}

1. [실험 설정][6]에서 변형 매핑, 예상 트래픽 분할 및 실험 날짜를 완료합니다.
1. {{< ui >}}Create Experiment{{< /ui >}}를 클릭합니다. Datadog은 Exposure SQL Model과 Metric SQL Model을 사용하여 분석을 시작합니다.

분석이 완료되면 [실험 결과 검토][5]를 수행합니다. 추가 ID를 통해 일치하는 이벤트는 원래 무작위화 대상의 결과에 기여합니다.

## 예: 익명 노출을 구매에 연결 {#example-connect-an-anonymous-exposure-to-a-purchase}

Exposure SQL Model이 `checkout_test`에 대해 다음 행을 반환한다고 가정합니다. 이 예시의 모든 타임스탬프는 같은 날의 시각을 나타내며 UTC를 사용합니다.

| `ANONYMOUS_ID` | `USER_ID` | `ASSIGNED_TS` | `EXPERIMENT` | `VARIANT` |
|---|---|---|---|---|
| `anon_123` | `NULL` | `10:00:00` | `checkout_test` | `control` |
| `anon_123` | `user_456` | `10:05:00` | `checkout_test` | `control` |
| `anon_789` | `NULL` | `10:01:00` | `checkout_test` | `treatment` |

두 번째 행은 `user_456`와 `anon_123`를 연결합니다. `anon_123`에 대한 첫 번째 노출은 `10:00:00`로 유지됩니다.

구매 Metric SQL Model은 {{< ui >}}User{{< /ui >}} 항목을 `USER_ID`에 매핑하고 다음을 반환합니다.

| `USER_ID` | `EVENT_TS` | `REVENUE` |
|---|---|---:|
| `user_456` | `09:55:00` | 10 |
| `user_456` | `10:02:00` | 30 |
| `user_unlinked` | `10:10:00` | 15 |

### 예상 기여 {#expected-attribution}

노출 시점에 시작하여 `10:10:00` 이후에 종료되는 관찰 기간을 가진 {{< ui >}}Sum of{{< /ui >}} 구매 메트릭의 경우:

- `09:55:00`에서의 구매는 노출보다 앞서 발생하므로 구매 {{< ui >}}Sum of{{< /ui >}}에 기여하지 않습니다.
- `10:02:00`에서의 구매는 대조군에서 `anon_123`에 30만큼 기여합니다. 모델이 `10:05:00`에 ID 관계를 처음 보여주더라도 기여 분석은 원래 노출 시간부터 시작됩니다.
- `user_unlinked` 노출 모델에 일치하는 관계가 포함되어 있지 않으므로 어떠한 이벤트도 기여하지 않습니다.
- `anon_789` 기여된 구매 이벤트 없이 실험 모집단에 남아 있습니다. 해당 구매 {{< ui >}}Sum of{{< /ui >}}은 0입니다.

이 예시는 두 참가자만으로 통계적 결론을 내리는 것이 아니라 이벤트 기여 분석을 설명합니다.

## 누락되었거나 모호한 관계 {#missing-or-ambiguous-relationships}

Datadog은 구성된 노출 날짜 범위 내에서 선택한 실험의 노출을 사용하여 관계를 해결합니다.

| 노출 모델의 관계 | 동작 |
|---|---|
| 무작위화 ID에 추가 ID가 없습니다. | 참가자는 모집단에 남지만 추가 ID가 필요한 메트릭에 귀속되는 이벤트는 없습니다. |
| 추가 ID가 여러 무작위화 ID와 함께 나타납니다. | Datadog은 해당 추가 ID를 포함하는 가장 이른 노출 행에서 무작위화 ID를 선택합니다. 추가 ID는 한 명의 참가자에게만 기여합니다. |
| 여러 후보 관계가 동일한 가장 이른 타임스탬프를 가집니다. | Datadog은 무작위화 ID를 기준으로 동점을 결정론적으로 해소합니다. |
| 선택된 무작위화 ID는 여러 변형에 노출되었으므로 제외됩니다. | Datadog은 관계를 다른 참가자로 이동하는 대신 제외합니다. |
| 하나의 무작위화 ID에 여러 추가 ID가 있습니다. | 해당 ID의 메트릭 이벤트는 동일한 무작위화 대상에 기여합니다. |

공유 계정이나 장치의 경우, 이러한 규칙이 실험에서 측정하려는 모집단과 일치하는지 확인하세요.

업데이트된 관계는 결과가 다시 계산될 때 과거 귀속을 변경할 수 있습니다. 노출 데이터를 수정한 후, [실험 결과를 업데이트하고][8] 다시 확인합니다.

## 문제 해결 {#troubleshooting}

| 증상 | 확인할 사항 |
|---|---|
| 설정 중에 추가 대상이 누락되었습니다. | Exposure SQL Model이 {{< ui >}}Subject columns{{< /ui >}} 하위의 두 대상 유형을 모두 매핑하는지 확인합니다. {{< ui >}}Calculate metrics by{{< /ui >}} 하위에서 {{< ui >}}\+{{< /ui >}}을 클릭하여 두 번째 선택기를 추가합니다. |
| 메트릭을 사용할 수 없거나 대상 유형 불일치가 표시됩니다. | Metric SQL Model이 실험 대상을 지원하고 동일한 웨어하우스 연결을 사용하는지 확인하십시오. 비율 메트릭의 경우 분자 및 분모 모델을 모두 확인하십시오. |
| 예상되는 메트릭 이벤트가 누락되었습니다. | 노출 및 메트릭 쿼리를 미리 봅니다. ID 값, 실험 키, 변형, 분석 날짜 및 메트릭의 관찰 기간을 확인합니다. 일치하지 않는 노출 행을 유지하고 원래 노출 타임스탬프를 보존합니다. |
| 공유된 ID가 예상치 못한 참가자에게 기여합니다. | 해당 ID를 포함하는 노출 행을 비교합니다. 가장 빠른 타임스탬프, 동점 여부, 그리고 선택된 참가자가 여러 변형을 받아 제외되었는지 확인합니다. |
| 관계를 수정한 후에도 결과가 변경되지 않았습니다. | 모델 출력에 수정된 관계가 포함된 후 [실험 결과를 업데이트][8]한 다음, 완료된 결과를 검토합니다. |

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/experiments/guide/connecting_a_data_warehouse/
[2]: /ko/experiments/concepts/subject_types/
[3]: /ko/experiments/defining_metrics/?tab=warehouse
[4]: /ko/experiments/concepts/exposure_sql/
[5]: /ko/experiments/reading_results/
[6]: /ko/experiments/plan_and_launch_experiments/
[7]: /ko/experiments/protocols/
[8]: /ko/experiments/concepts/exposure_sql/#update-schedule