---
description: 프로토콜을 사용하여 재사용 가능한 실험 기본값을 정의하면 모든 팀이 동일한 메트릭, 무작위화 설정 및 통계 분석 계획을 사용하여
  실험을 실행할 수 있습니다.
further_reading:
- link: /experiments/plan_and_launch_experiments
  tag: 설명서
  text: 실험 계획 및 시작
- link: /experiments/defining_metrics
  tag: 설명서
  text: 실험 메트릭 생성
- link: /experiments/statistics/analysis_methods
  tag: 설명서
  text: 분석 방법
- link: https://www.datadoghq.com/blog/best-practices-for-scaling-ab-testing-with-experiment-protocols/
  tag: 블로그
  text: 실험 프로토콜로 A/B 테스트를 확장하기 위한 모범 사례
title: 프로토콜을 사용한 실험 표준화
---
## 개요 {#overview}

프로토콜은 실험 설정을 위한 재사용 가능한 템플릿입니다. 여기에는 팀이 특정 유형의 실험에 적용하는 메트릭, 무작위화 설정, 기간 및 통계 분석 계획이 저장됩니다.

대부분의 팀은 동일한 종류의 실험을 반복적으로 실행합니다. 제품 팀은 모든 기능 출시마다 동일한 메트릭 세트를 측정합니다. 검색 팀은 매번 동일한 통계 방법을 사용하여 순위 변경 사항을 테스트합니다. 프로토콜은 이러한 선택 사항을 한 번만 기록합니다. 그러면 실험자는 각 설정을 다시 구성하는 대신 프로토콜을 선택합니다.

프로토콜을 사용하여 다음을 수행합니다.

- 실험자가 실험을 생성할 때 내려야 하는 결정의 수를 줄입니다.
- 실험 그룹 전체에 동일한 메트릭과 통계 방법을 적용합니다.
- 팀이 선택할 수 있는 승인된 실험 설계 세트를 제공합니다.

## 전제 조건 {#prerequisites}

시작하기 전에 다음 사항을 확인하세요.

- 올바른 [권한][11]에 대한 액세스 권한. `product_analytics_experiments_read` 권한은 읽기 액세스 권한을 부여합니다. `product_analytics_experiments_write` 권한은 프로토콜을 생성, 편집, 게시, 보관 및 삭제할 수 있는 액세스 권한을 부여합니다.
- Datadog이 실험을 무작위화할 수준을 설정하기 위한 [주체 유형][3].
- (선택 사항) 모든 실험의 결정 메트릭을 설정하기 위한 하나 이상의 [실험 메트릭][2].

## 프로토콜 생성 {#create-a-protocol}

프로토콜을 생성하려면 다음 단계를 따르세요.

1. Datadog Product Analytics에서 [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Protocols{{< /ui >}}][1]로 이동합니다.
1. {{< ui >}}Create Protocol{{< /ui >}}를 클릭하여 대화 상자를 엽니다.
1. {{< ui >}}Protocol name{{< /ui >}}을 입력합니다. 이름은 조직 내에서 고유해야 합니다.
1. (선택 사항) 프로토콜을 언제 사용할지 설명하는 내용을 {{< ui >}}Description{{< /ui >}} 필드에 입력합니다.
1. {{< ui >}}Create Protocol{{< /ui >}}를 클릭합니다.

Datadog은 프로토콜을 초안으로 생성하고 설정 페이지를 엽니다. [프로토콜 구성][10]으로 계속 진행합니다.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_list.png" alt="프로토콜 페이지에는 프로토콜 생성 버튼, 필터 필드, 초안 및 게시됨으로 설정된 상태 필터, 그리고 프로토콜 이름, 상태, 주체 유형, 기본 메트릭, 실험 수, 마지막 업데이트 시간 열이 있는 게시된 프로토콜과 초안 프로토콜 목록 표가 표시됩니다. 행에는 Pricing and promotions test 및 Backend migration guardrail과 같은 게시된 프로토콜과 Search Engine Optimization이라는 초안 프로토콜이 포함되어 있습니다." style="width:90%;" >}}

## 프로토콜 구성 {#configure-the-protocol}

설정 페이지에는 6개의 번호가 매겨진 단계가 표시됩니다. Datadog은 작업하는 동안 초안 프로토콜에 대한 변경 사항을 저장하므로 별도의 저장 작업이 필요하지 않습니다.

바닥글에서 진행 상황을 추적합니다. 프로토콜을 게시할 준비가 되면 {{< ui >}}Required steps complete{{< /ui >}} 표시가 나타납니다. 그때까지는 {{< ui >}}Complete steps 1 and 2{{< /ui >}}와 같이 여전히 입력이 필요한 단계를 명시합니다.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_setup.png" alt="Cart Optimization이라는 초안 프로토콜의 설정 페이지로, 이름, 설명, 소유자가 있는 1단계 프로토콜 세부 정보와 기본 메트릭 및 두 개의 보조 메트릭이 있는 2단계 결정 메트릭 기본값이 표시됩니다. 바닥글에는 게시 버튼 옆에 필수 단계 완료가 표시됩니다." style="width:90%;" >}}

### 1단계: 프로토콜 세부 정보 {#step-1-protocol-details}

프로토콜의 식별 정보를 설정합니다.

1. {{< ui >}}Protocol name{{< /ui >}} 항목을 검토하거나 편집합니다. 이 필드는 필수입니다.
1. (선택 사항) {{< ui >}}Description{{< /ui >}} 항목을 편집합니다.

{{< ui >}}Owner{{< /ui >}} 필드에는 프로토콜을 생성한 사용자가 표시됩니다. 이 필드는 읽기 전용입니다.

### 2단계: 결정 메트릭 기본값 {#step-2-decision-metric-defaults}

이 프로토콜에서 생성된 실험의 결과를 측정하는 메트릭을 설정합니다.

1. {{< ui >}}Calculate metrics by{{< /ui >}} 드롭다운을 사용하여 주체 유형을 검토하거나 변경합니다. Datadog은 프로토콜을 생성할 때 이 필드를 조직의 기본 주체 유형으로 설정합니다. 필드는 비워둘 수 없습니다.
1. (선택 사항) {{< ui >}}Primary metric{{< /ui >}}에서 {{< ui >}}Select a primary metric{{< /ui >}} 버튼을 클릭하고 주요 결과를 측정하는 메트릭을 선택합니다. Datadog은 이 메트릭을 사용하여 실험의 성공 여부를 결정합니다.
1. (선택 사항) {{< ui >}}Secondary metrics{{< /ui >}}에서 {{< ui >}}Add secondary metrics{{< /ui >}} 버튼을 클릭하여 가드레일 메트릭을 추가합니다. 가드레일 메트릭은 성능, 참여도 또는 수익과 같은 다른 영역에 의도치 않은 악영향이 있는지 확인합니다.

이 단계에서 필수 필드는 주체 유형뿐입니다. 기본 메트릭이 없는 프로토콜을 게시할 수 있으며, 실험자는 각 실험에서 결정 메트릭을 선택하게 됩니다. 이 프로토콜에서 생성된 모든 실험이 동일한 결과를 측정하도록 하려면 기본 메트릭을 설정합니다.

메트릭은 기본 메트릭이거나 보조 메트릭일 수 있지만 둘 다일 수는 없습니다.

메트릭을 선택한 후 주체 유형을 변경하면 Datadog이 {{< ui >}}Change subject type?{{< /ui >}} 대화 상자를 엽니다. 대화 상자에는 새 주체 유형과 호환되지 않는 메트릭이 나열됩니다. 확인하면 Datadog이 해당 메트릭을 프로토콜에서 제거합니다.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_decision_metrics.png" alt="프로토콜의 결정 메트릭 기본값 단계로, Calculate metrics by 드롭다운이 User로 설정되어 있고 기본 메트릭은 Add to Cart Conversion이며 Checkout Conversion 및 Revenue라는 두 개의 보조 메트릭이 표시됩니다." style="width:80%;" >}}

### 3단계: 모든 실험에 추가할 추가 메트릭 {#step-3-additional-metrics-to-add-to-every-experiment}

결정 메트릭 외에도 Datadog이 모든 실험에 첨부하는 메트릭을 추가합니다.

1. (선택 사항) {{< ui >}}Set maximum number of metrics on the experiment to:{{< /ui >}}을 켜고 양의 정수를 입력합니다. Datadog은 실험자가 이 프로토콜에서 생성된 실험에 대해 이 제한을 초과하지 못하도록 차단합니다.
1. (선택 사항) 메트릭 그룹 추가:
   1. {{< ui >}}Add metric group{{< /ui >}}을 클릭하여 메트릭 선택기를 열고 포함할 메트릭을 선택합니다. 메트릭을 선택하면 Datadog이 그룹을 생성합니다.
   1. 나타나는 필드에 그룹 이름을 입력합니다.
   1. 기존 그룹에 메트릭을 더 추가하려면 해당 그룹의 {{< ui >}}Add Metrics{{< /ui >}}을 클릭합니다.
1. (선택 사항) 이 과정을 반복하여 그룹을 더 만듭니다.

메트릭 그룹은 실험 결과 페이지에서 관련 메트릭을 구성합니다.

### 4단계: 무작위화 기본값 {#step-4-randomization-defaults}

이 프로토콜에서 생성된 실험에 대해 Datadog이 트래픽을 분할하는 방법을 설정합니다. {{< ui >}}Environment{{< /ui >}} 및 {{< ui >}}Targeting rules{{< /ui >}} 설정은 Datadog Feature Flags에만 적용됩니다.

1. (선택 사항) 드롭다운에서 {{< ui >}}Environment{{< /ui >}}을 선택합니다. 타겟팅 규칙이나 트래픽 노출을 구성하려면 먼저 환경을 선택해야 합니다.
1. (선택 사항) {{< ui >}}Targeting rules{{< /ui >}}에서 필터를 추가하여 사용자 역할이나 구독 등급과 같은 사용자 지정 속성별로 실험 대상을 제한합니다.
1. {{< ui >}}Traffic exposure{{< /ui >}} 아래에서 실험에 포함할 일치하는 사용자의 비율을 설정합니다. 시간이 지남에 따라 트래픽을 늘리기 위한 롤아웃 단계를 정의할 수도 있습니다.
1. (선택 사항) {{< ui >}}Require splitting traffic equally between variants{{< /ui >}} 설정을 켭니다. 이는 이 프로토콜에서 생성된 실험이 변형 간 균등 분할을 사용해야 함을 기록합니다.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_randomization.png" alt="프로토콜의 무작위화 기본값 단계로, 프로덕션으로 설정된 환경 드롭다운, 필터 추가 및 저장된 필터 추가 옵션이 있는 타겟팅 규칙 섹션, 단계별 롤아웃 추가 옵션과 함께 타겟팅된 트래픽의 100%로 설정된 트래픽 노출, 변형 간 트래픽을 동일하게 분할하도록 요구하는 토글이 표시됩니다." style="width:80%;" >}}

### 5단계: 기간 기본값 {#step-5-duration-default}

이 프로토콜에서 생성된 실험이 실행되는 기간을 설정합니다.

1. (선택 사항) {{< ui >}}Add a duration{{< /ui >}}를 클릭한 다음 숫자를 입력하고 단위를 선택합니다. 이 값은 실험의 목표 기간이 됩니다. 최소 실험 기간을 설정하려면 먼저 이 기본 기간을 설정해야 합니다.
1. {{< ui >}}Enforcements{{< /ui >}}에서 실험 기간에 대한 기대치를 설정합니다.
   - {{< ui >}}Enforce a minimum experiment duration of{{< /ui >}}을 켜고 숫자를 입력한 다음 {{< ui >}}days{{< /ui >}} 또는 {{< ui >}}weeks{{< /ui >}}을 선택합니다. 최소 기간이 기본 기간을 초과할 수 없으므로 먼저 기본 기간을 설정합니다.
   - 이 프로토콜에서 생성된 실험에 기간이 필요함을 기록하려면 {{< ui >}}Require a duration to start the experiment{{< /ui >}}를 켭니다.

최소 기간을 설정하거나 신뢰 구간 방법에서 기간이 필요한 경우 Datadog은 {{< ui >}}Require a duration to start the experiment{{< /ui >}}을 켬 상태로 고정합니다.

### 6단계: 추가 설정 기본값 {#step-6-additional-setting-defaults}

알림, 통계 분석 계획 및 차원 분석에 사용할 수 있는 속성을 설정합니다.

Datadog은 조직의 기본 실험 분석 설정에서 통계 분석 계획을 미리 채웁니다.

#### 알림 {#notifications}

{{< ui >}}Notifications{{< /ui >}}에서 {{< ui >}}Recipients{{< /ui >}} 드롭다운을 사용하여 알림을 받을 사람을 선택합니다. 수신자를 추가하면 모든 트리거가 선택된 {{< ui >}}Notify when{{< /ui >}} 목록이 나타납니다. 원하지 않는 트리거를 선택 해제하거나 {{< ui >}}Select all{{< /ui >}}을 클릭하여 복원합니다.

사용 가능한 트리거는 다음과 같습니다.

| 트리거 | 설명 |
| --- | --- |
| {{< ui >}}Experiment started{{< /ui >}} | 실험이 시작됩니다. |
| {{< ui >}}Experiment issue detected{{< /ui >}} | Datadog이 실험 문제를 감지합니다. |
| {{< ui >}}Warehouse data pipeline issue detected{{< /ui >}} | Datadog이 웨어하우스 데이터 파이프라인의 문제를 감지합니다. |
| {{< ui >}}Experiment results are statistically significant{{< /ui >}} | 메트릭이 통계적으로 유의해집니다. |
| {{< ui >}}Experiment reached target duration{{< /ui >}} | 실험이 목표 기간 동안 실행됩니다. |
| {{< ui >}}Experiment winner rolled out{{< /ui >}} | 팀이 성과가 가장 좋은 변형을 배포합니다. |
| {{< ui >}}Sample size calculator run completed{{< /ui >}} | 표본 크기 계산이 완료됩니다. |

Datadog은 이러한 알림 설정을 프로토콜에서 생성된 각 실험에 복사하며, 실험자는 이후 수신자를 조정할 수 있습니다.

알림을 프로토콜에서 제거하려면 모든 수신자를 지우거나 모든 트리거를 지우세요.

#### 통계 분석 계획 {#statistical-analysis-plan}

분석 방법 선택에 대한 지침은 [분석 방법][4]을 참조하세요.

1. {{< ui >}}Confidence interval method{{< /ui >}} 드롭다운에서 {{< ui >}}Sequential{{< /ui >}}, {{< ui >}}Fixed Sample{{< /ui >}}, {{< ui >}}Sequential Hybrid{{< /ui >}} 또는 {{< ui >}}Bayesian{{< /ui >}} 중 분석 방법을 선택합니다.
1. {{< ui >}}Confidence level{{< /ui >}} 드롭다운에서 백분율을 선택합니다.
1. {{< ui >}}Enable CUPED calculation{{< /ui >}}을 켜거나 끕니다. [CUPED][5]는 각 대상의 실험 전 데이터를 사용하여 메트릭의 분산을 줄입니다.
1. 가설군별 오류율을 제어하려면 {{< ui >}}Enable multiple testing correction{{< /ui >}}을 켭니다. 자세한 내용은 [다중 테스트 보정][6]을 참조하세요.
   - {{< ui >}}Bayesian{{< /ui >}} 방법을 선택하면 이 설정을 사용할 수 없습니다.

#### 차원 분석 속성 {#dimensional-analysis-properties}

{{< ui >}}Properties to compute for dimensional analysis{{< /ui >}}에서 실험자가 결과를 필터링하고 비교하는 데 사용할 속성을 선택합니다. 목록에 없는 속성을 추가하려면 이름을 입력하고 사용자 지정 속성으로 추가하는 옵션을 클릭합니다. 자세한 내용은 [속성별 메트릭 분류][7]를 참조하세요.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_additional_settings.png" alt="프로토콜의 기간 및 추가 설정 기본값으로, 최소 실험 기간 12일, 순차 신뢰 구간 방법, 95%의 신뢰 수준, CUPED 계산 활성화, 다중 테스트 보정 비활성화를 포함하는 통계 분석 계획을 보여줍니다." style="width:80%;" >}}

## 프로토콜 게시 {#publish-a-protocol}

실험자는 게시된 프로토콜만 선택할 수 있습니다. 프로토콜을 게시하려면 다음 단계를 따릅니다.

1. 필수 단계를 완료합니다. 바닥글에 {{< ui >}}Required steps complete{{< /ui >}}가 표시됩니다.
1. {{< ui >}}Publish{{< /ui >}}를 클릭합니다.

Datadog은 프로토콜의 메트릭, 대상 유형, 환경 및 기타 참조가 여전히 존재하는지 확인합니다. 참조가 누락된 경우 게시가 실패하고 Datadog이 문제를 보고합니다.

게시 후 프로토콜은 {{< ui >}}Overview{{< /ui >}} 탭과 {{< ui >}}Experiments{{< /ui >}} 탭이 있는 읽기 전용 보기로 열립니다. {{< ui >}}Experiments{{< /ui >}} 탭에는 해당 프로토콜을 사용하는 실험이 나열됩니다.

## 프로토콜에서 실험 만들기 {#create-an-experiment-from-a-protocol}

새 실험에 프로토콜을 적용하려면:

1. [{{< ui >}}Experiments{{< /ui >}} > {{< ui >}}Experiment List{{< /ui >}}][8]로 이동하여 {{< ui >}}Create Experiment{{< /ui >}}를 클릭합니다.
1. {{< ui >}}Experiment name{{< /ui >}}을 입력합니다.
1. {{< ui >}}Protocol{{< /ui >}}에서 프로토콜을 선택합니다. 목록에는 게시된 프로토콜만 포함됩니다. 필터 필드를 사용하여 이름, 설명, 대상 유형 또는 기본 메트릭별로 검색합니다.
   - 프로토콜 없이 실험을 만들려면 {{< ui >}}Start from scratch{{< /ui >}}을 선택합니다.
1. 프로토콜이 적용하는 기본값을 표시하는 요약 패널을 검토합니다.
1. {{< ui >}}Create Draft Experiment{{< /ui >}}를 클릭합니다.

프로토콜 자체에서 시작할 수도 있습니다. 게시된 프로토콜에서 {{< ui >}}Experiments{{< /ui >}} 탭을 열고 {{< ui >}}Create Experiment from Protocol{{< /ui >}}를 클릭합니다.

{{< img src="/product_analytics/experiment/protocols/exp_protocols_create_experiment.png" alt="프로토콜에서 열린 새 초안 실험 만들기 대화 상자에는 실험 이름 필드와 Pricing and promotions test에 대해 잠긴 프로토콜 선택 항목이 표시되며, 프로토콜이 적용하는 결정 메트릭 및 추가 메트릭 기본값을 나열하는 요약 패널이 함께 표시됩니다." style="width:90%;" >}}

### 프로토콜 적용 항목 {#what-the-protocol-applies}

프로토콜에서 실험을 생성하면 Datadog은 다음 설정을 적용합니다.

| 설정 | 실험에 미치는 영향 |
| --- | --- |
| 대상 유형 | 실험의 무작위화 단위를 설정합니다. |
| 기본 및 보조 메트릭 | 실험에 결정 메트릭을 연결합니다. |
| 메트릭 그룹 | 실험에 추가 메트릭 그룹을 연결합니다. |
| 통계 분석 계획 | 신뢰 구간 방법, 신뢰 수준, CUPED 및 다중 테스트 보정을 설정합니다. |
| 기간 | 프로토콜 기본값에서 실험의 목표 기간을 설정하고 최소 기간을 적용합니다. Datadog은 주 단위로 설정된 최소 기간을 일 단위로 변환합니다. |
| 무작위화 기본값 | 실험 설정 페이지에서 환경, 타겟팅 규칙 및 트래픽 노출을 미리 채웁니다. |
| Notifications | 프로토콜의 알림 수신자와 트리거를 실험에 복사합니다. |
| 차원 분석 속성 | 선택한 속성을 기준으로 결과를 세분화할 수 있도록 합니다. |

Datadog은 실험이 사용하는 프로토콜을 기록합니다. 이러한 실험을 찾으려면 실험 목록에서 {{< ui >}}Protocol{{< /ui >}} 필터를 사용하세요.

[실험 계획 및 시작][9]으로 계속 진행하여 기능 플래그를 추가하고 실험을 시작합니다.

## 게시된 프로토콜 편집 {#edit-a-published-protocol}

게시된 프로토콜을 변경하려면:

1. [{{< ui >}}Protocols{{< /ui >}}][1] 페이지에서 프로토콜을 엽니다.
1. {{< ui >}}Edit{{< /ui >}}를 클릭합니다.
1. 설정을 업데이트합니다.
1. {{< ui >}}Save Changes{{< /ui >}}을 클릭하거나, 편집 내용을 취소하려면 {{< ui >}}Cancel{{< /ui >}}을 클릭합니다.

변경 사항은 저장 후 생성된 실험에 적용됩니다. 기존 실험은 생성 시점의 프로토콜 설정을 유지합니다.

## 프로토콜 관리 {#manage-protocols}

프로토콜을 열고 작업 메뉴를 사용합니다. 사용 가능한 작업은 {{< ui >}}Duplicate protocol{{< /ui >}}, {{< ui >}}Archive protocol{{< /ui >}}, {{< ui >}}Delete protocol{{< /ui >}}입니다. 동일한 작업이 [{{< ui >}}Protocols{{< /ui >}}][1] 목록의 각 행에 있는 작업 메뉴에 {{< ui >}}Duplicate{{< /ui >}}, {{< ui >}}Archive{{< /ui >}}, {{< ui >}}Delete{{< /ui >}}로 나타나며, 여기서 {{< ui >}}Archive{{< /ui >}}은 게시된 프로토콜에만 나타납니다.

### 프로토콜 복제 {#duplicate-a-protocol}

복제하면 설정이 새 초안으로 복사되고 해당 초안이 열립니다. Datadog은 복사본에 기본 이름을 지정하지만, 다른 이름을 원하면 [1단계: 프로토콜 세부 정보][12]에서 이름을 변경하세요. 복제는 승인된 디자인의 변형이 필요할 때 유용합니다.

### 프로토콜 보관 {#archive-a-protocol}

프로토콜을 보관하여 프로토콜 선택기에서 숨기면 실험자가 새 실험을 위해 해당 프로토콜을 선택할 수 없습니다. 이미 해당 프로토콜을 사용하는 실험은 설정을 유지하며 계속 실행됩니다.

**참고**: 보관은 취소할 수 없습니다.

### 프로토콜 삭제 {#delete-a-protocol}

프로토콜을 영구적으로 제거하려면 삭제합니다. Datadog은 삭제하기 전에 확인을 요청합니다. 삭제하면 해당 이름을 다시 사용할 수 있습니다.

실험에서 참조하는 프로토콜은 삭제할 수 없습니다. 대신 보관합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/experiments/protocols
[2]: /ko/experiments/defining_metrics
[3]: /ko/experiments/concepts/subject_types
[4]: /ko/experiments/statistics/analysis_methods
[5]: /ko/experiments/statistics/cuped
[6]: /ko/experiments/statistics/multiple_testing_correction
[7]: /ko/experiments/metric_property_breakouts
[8]: https://app.datadoghq.com/product-analytics/experiments
[9]: /ko/experiments/plan_and_launch_experiments
[10]: #configure-the-protocol
[11]: /ko/account_management/rbac/permissions/#product-analytics
[12]: #step-1-protocol-details