---
aliases:
- /ko/tests/test_health/
description: 불안정한 테스트의 영향과 Test Optimization이 CI 사용량을 어떻게 개선하는지 측정하세요.
further_reading:
- link: tests/flaky_test_management
  tag: 설명서
  text: 불안정한 테스트 관리 알아보기
- link: tests/flaky_test_management/auto_test_retries
  tag: 설명서
  text: 자동 테스트 재시도에 대해 알아보기
- link: tests/test_impact_analysis
  tag: 설명서
  text: Test Impact Analysis 알아보기
- link: tests/flaky_test_management/early_flake_detection
  tag: 설명서
  text: Early Flake Detection에 대해 알아보기
- link: pr_gates
  tag: 설명서
  text: PR 게이트에 대해 알아보기
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: 학습 센터
  text: Test Optimization 시작하기
title: 테스트 상태
---
## 개요 {#overview}

[Test Health][5] 대시보드는 팀이 CI에서 테스트를 관리하고 최적화하도록 돕는 분석 기능을 제공합니다. 여기에는 테스트 불안정성의 현재 영향과 Test Optimization이 이러한 문제를 어떻게 완화하고 있는지 보여주는 섹션이 포함됩니다. 

또한 대시보드는 [Test Health 권장 사항](#test-health-recommendations)을 제공하여 불안정한 테스트 실패를 줄이고 CI 시간을 복구하기 위해 활성화할 수 있는 특정 Datadog 기능 및 전략을 제안합니다.

저장소에서 [CI Visibility][7]를 활성화한 경우, Test Health 대시보드에 표시되는 데이터는 CI Visibility 데이터와 연관됩니다. 이는 테스트 성능과 전반적인 CI 상태 간의 관계에 대한 향상된 인사이트를 제공합니다.

{{< img src="tests/test-health-2.png" alt="Test Health 대시보드" style="width:100%;" >}}

## 요약 메트릭 {#summary-metrics}

현재 기간과 적용된 필터를 기준으로 대시보드에서 다음 주요 메트릭을 강조합니다.

- [{{< ui >}}Pipelines Failed{{< /ui >}}](#pipelines-failed): 불안정한 테스트로 인해 실패한 파이프라인의 총합
- [{{< ui >}}Time Wasted in CI{{< /ui >}}](#time-wasted-in-ci): 불안정한 테스트로 인해 CI에서 소요된 총 시간
- [{{< ui >}}Pipelines Saved{{< /ui >}}](#pipelines-saved): Auto Test Retries로 실패를 방지한 파이프라인 수
- [{{< ui >}}Time Saved in CI{{< /ui >}}](#time-saved-in-ci): Test Impact Analysis 및 Auto Test Retries로 절약된 시간

### 실패한 Pipelines {#pipelines-failed}

이 표는 파이프라인 실행, 실패 및 개발자 경험에 미치는 영향에 대한 세부 정보를 제공합니다. 

| 메트릭 | 설명 |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}}    | 하나 이상의 테스트 세션이 포함된 파이프라인 실행 수. |
| {{< ui >}}Failures Due to Flaky Tests{{< /ui >}}       | 오직 불안정한 테스트 때문에 실패한 파이프라인 실행 횟수. 실패한 모든 테스트에는 `@test.is_known_flaky` 또는 `@test.is_new_flaky` 태그 중 하나 이상이 포함되어 있습니다. |
| {{< ui >}}Failures Due to Non-Flaky Tests{{< /ui >}}   | 불안정성이 전혀 없는 테스트로 인해 실패한 파이프라인 실행 횟수 실패한 테스트 중 `@test.is_known_flaky`, `@test.is_new_flaky` 및 `@test.is_flaky` 태그를 가진 테스트는 없습니다. |
| {{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} | 불안정하지 않은 테스트의 실패 대비 불안정한 테스트 실패의 비율 파이프라인이 테스트로 인해 실패할 경우, 얼마나 자주 불안정한 테스트가 원인이 됩니까? 불안정한 테스트 실패 비율이 높을수록 테스트 결과에 대한 신뢰도가 떨어집니다. 개발자는 실패한 테스트에 주의를 기울이지 않고, 이를 불안정한 테스트로 간주하여 수동으로 재시도할 수 있습니다. |

**참고**: [CI Visibility][7]가 활성화된 경우, 실패한 테스트는 전체 파이프라인이 아닌 해당 테스트가 실행된 작업이 실패한 경우에만 이러한 메트릭에 포함됩니다.

### CI에서 낭비된 시간 {#time-wasted-in-ci}

이 표는 테스트 시간, 실패로 인해 손실된 시간, 그리고 개발자 경험에 미치는 영향에 대한 세부 정보를 제공합니다.

| 메트릭 | 설명 |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}               | 모든 테스트 세션의 총 지속 시간 |
| {{< ui >}}Time Lost Due to Flaky Tests{{< /ui >}}     | 불안정한 테스트 때문에만 실패한 테스트 세션의 총 지속 시간 실패한 모든 테스트에는 `@test.is_known_flaky`, `@test.is_new_flaky` 또는 `@test.is_flaky` 태그 중 하나 이상이 포함되어 있습니다. |
| {{< ui >}}Time Lost Due to Non-Flaky Tests{{< /ui >}} | 불안정성이 전혀 없는 테스트로 인해 실패한 테스트 세션의 총 지속 시간 실패한 모든 테스트에는 `@test.is_known_flaky`, `@test.is_new_flaky` 및 `@test.is_flaky` 태그가 포함되어 있지 않습니다. |
| {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}} | 불안정하지 않은 테스트의 실패로 인해 손실된 시간 대비 불안정한 테스트의 실패로 인해 손실된 시간의 비율 테스트로 인해 시간이 손실될 때, 그중 얼마나 많은 시간이 불안정한 테스트 때문입니까? 불안정한 테스트 실패로 인해 손실된 시간의 비율이 높을수록 개발자의 불만이 커집니다. |

**참고**: [CI Visibility][7]가 활성화된 경우, 지속 시간은 테스트 세션이 아닌 작업의 지속 시간을 기준으로 합니다. 또한, 테스트 세션이 있는 작업만 메트릭을 산출할 때 고려됩니다.

### 실패를 면한 Pipelines {#pipelines-saved}

이 표는 [Auto Test Retries][1]가 얼마나 많은 파이프라인의 실패를 방지했는지 보여줍니다. 

<div class="alert alert-info">이 메트릭에는 불안정한 테스트가 실패한 후 자동으로 재시도되어 통과된 테스트 세션이 포함됩니다. 최신 버전의 테스트 라이브러리는 테스트 재시도에 관한 더 정확한 텔레메트리를 포함하므로 더 정확한 결과를 제공합니다.</div>

| 메트릭 | 설명 |
|--------|-------------|
| {{< ui >}}Pipeline Executions with Tests{{< /ui >}} | 하나 이상의 테스트 세션이 있는 파이프라인 실행 횟수 |
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}     | `@test.is_retry:true` 및 `@test.is_new:false` 태그가 지정된 테스트가 포함된 통과한 테스트 세션이 있는 CI 파이프라인 수 |

**참고**: [CI Visibility][7]가 활성화된 경우, 통과된 테스트는 테스트가 실행된 작업(전체 파이프라인이 아님)이 통과된 경우에만 이러한 메트릭에 포함됩니다.

### CI에서 절약된 시간 {#time-saved-in-ci}

이 표는 [Test Impact Analysis][4] 및 [Auto Test Retries][1]가 얼마나 많은 CI 사용 시간을 절약했는지 보여줍니다.

| 메트릭 | 설명 |
|--------|-------------|
| {{< ui >}}Total Testing Time{{< /ui >}}            | 모든 테스트 세션의 지속 시간 합계 |
| {{< ui >}}Total Time Saved{{< /ui >}}              | Test Impact Analysis 및 Auto Test Retries로 절약된 시간의 합계 {{< ui >}}% of Testing Time{{< /ui >}}은 전체 테스트 시간 중 절약된 시간의 비율입니다. 불필요한 파이프라인 및 작업 재시도를 많이 방지하면 총 절약 시간이 총 테스트 시간을 초과할 수 있습니다. |
| {{< ui >}}Saved by Test Impact Analysis{{< /ui >}} | `@test_session.itr.time_saved`로 표시된 총 지속 시간 |
| {{< ui >}}Saved by Auto Test Retries{{< /ui >}}    | 일부 테스트가 처음에는 실패했지만 Auto Test Retries로 나중에 통과한, 최종적으로 통과한 테스트 세션의 총 지속 시간 이 테스트들은 `@test.is_retry:true` 및 `@test.is_new:false`로 태그가 지정됩니다. |

**참고**: [CI Visibility][7]가 활성화된 경우, 지속 시간은 테스트 세션의 지속 시간이 아닌 작업의 지속 시간을 기준으로 합니다. 또한, 테스트 세션이 있는 작업 중 통과한 작업만 메트릭에 반영됩니다.

## 사용 사례 {#use-cases}

### 개발자 경험 향상 {#enhance-developer-experience}
{{< ui >}}Dev Experience - Test Failure Breakdown{{< /ui >}} 및 {{< ui >}}Dev Experience - Time Lost Breakdown{{< /ui >}}을 사용하여 특히 불안정한 테스트가 얼마나 자주 실패를 유발하고 CI 시간을 낭비하는지 파악하세요. 

이러한 Test Optimization 기능은 테스트 실패와 낭비되는 시간을 줄여 개발자 경험을 향상시킵니다.
- **[Auto Test Retries][1]**는 불안정한 테스트로 인해 파이프라인이 실패할 가능성을 줄여줍니다. 여기에는 이미 알려진 불안정한 테스트와 아직 식별되지 않은 불안정한 테스트가 포함됩니다. 또한 테스트에 실제로 결함이 있다면 모든 재시도에서 실패하므로, 개발자가 테스트 결과를 신뢰할 수 있습니다.
- **[Early Flake Detection][2]**은 **[Quality Gates][3]**와 결합하여 불안정한 새로운 테스트가 기본 브랜치에 들어오는 것을 방지합니다.
- **[Test Impact Analysis][4]**는 코드 커버리지를 기반으로 관련 테스트만 실행하여 실행되는 불안정한 테스트를 최소화합니다. 관련 없는 테스트를 건너뛰면 개발자를 위한 피드백 루프도 단축됩니다. 

### 파이프라인 효율성 극대화 및 비용 절감 {#maximize-pipeline-efficiency-and-reduce-costs}
긴 테스트 모음은 개발자가 피드백을 받기까지 걸리는 시간을 늘리고, 관련 없는 테스트를 실행하면 불필요한 비용이 발생합니다. 

이러한 Test Optimization 기능은 CI 시간과 비용을 절약하는 데 도움이 됩니다.
- **[Auto Test Retries][1]**: 세션 중에 불안정한 테스트 하나가 실패하면 CI 작업의 전체 시간이 낭비됩니다. Auto Test Retries는 불안정한 테스트를 재실행하여 통과할 가능성을 높여줍니다.
- **[Test Impact Analysis][4]**: 코드 변경 사항과 관련된 테스트만 실행함으로써 테스트 세션의 전체 기간을 단축합니다. 또한 관련 없는 불안정한 테스트를 건너뛰면 해당 테스트로 인해 파이프라인이 실패하는 것을 방지할 수 있습니다.

## Test Health 권장 사항 {#test-health-recommendations}

Test Health 대시보드는 테스트의 신뢰성과 효율성을 개선하기 위한 데이터 기반의 저장소별 제안을 제공합니다. 전구 아이콘이 있는 저장소를 선택하여 권장 기능을 확인하고, 토글을 사용하여 대시보드에서 직접 기능을 켜세요.

{{< img src="tests/test-health-recommendations.png" alt="Test Health 대시보드에서 열린 권장 사항 측면 패널" style="width:100%;" >}}

각 권장 사항은 특정 Test Optimization 기능을 활성화하여 테스트 실패와 CI 시간을 얼마나 줄일 수 있는지 추정합니다. 권장 사항에는 다음이 포함될 수 있습니다.

- **[Auto Test Retries][1]**: 불안정한 테스트로 인해 빌드가 실패하지 않도록 실패한 테스트를 재시도하세요.
- **[Test Impact Analysis][4]**: 변경된 코드를 기준으로 해당 커밋에 관련된 테스트만 자동으로 선택하여 실행합니다.

대시보드는 [지원되는][6] 프로그래밍 언어 및 테스트 프레임워크를 기반으로, 특정 저장소에서 사용 가능한 기능만 권장합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/flaky_test_management/auto_test_retries/
[2]: /ko/tests/flaky_test_management/early_flake_detection/
[3]: /ko/pr_gates/
[4]: /ko/tests/test_impact_analysis/
[5]: https://app.datadoghq.com/ci/test/health
[6]: /ko/tests/#supported-features
[7]: /ko/continuous_integration/