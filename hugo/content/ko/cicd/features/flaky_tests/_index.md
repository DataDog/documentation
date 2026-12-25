---
aliases:
- /ko/continuous_integration/guides/find_flaky_tests/
- /ko/continuous_integration/guides/flaky_test_management/
- /ko/tests/guides/flaky_test_management/
- /ko/tests/flaky_test_management/
- /ko/tests/flaky_tests/
description: 불안정하고 신뢰할 수 없는 테스트를 식별합니다.
further_reading:
- link: /continuous_integration/tests/
  tag: 설명서
  text: Test Optimization에 대해 알아보기
- link: https://www.datadoghq.com/knowledge-center/flaky-tests/
  tag: 지식 센터
  text: 불안정한 테스트 개요
title: 불안정한 테스트 다루기
---
## 개요 {#overview}

불안정한 테스트는 동일한 커밋에 대해 여러 번의 테스트 실행에서 통과 및 실패 상태를 모두 보이는 테스트입니다. 코드를 커밋하고 CI를 통해 실행했을 때 테스트가 실패하고, CI를 통해 다시 실행했을 때 테스트가 통과한다면, 해당 테스트는 품질 코드에 대한 증거로서 신뢰할 수 없습니다.

불안정한 테스트는 CI 시스템과 최종 제품에 위험과 예측 불가능성을 초래합니다. 사람들이 어떤 테스트가 불안정한지 기억해야 할 때, 테스트 결과에 대한 신뢰를 잃게 되며 파이프라인 재시도에 엄청난 시간과 자원이 낭비됩니다.

각 브랜치에 대해 이 목록은 커밋으로 인해 새로 도입된 불안정한 테스트 수, 불안정한 커밋 수, 총 테스트 시간 및 브랜치의 최신 커밋 세부 정보를 보여줍니다.

불안정한 테스트의 우선순위를 지정할 때 다음 정보를 참고하세요.

* {{< ui >}}Average duration{{< /ui >}}: 테스트를 실행하는 데 걸리는 평균 시간입니다.
* {{< ui >}}First flaked{{< /ui >}} 및 {{< ui >}}Last flaked{{< /ui >}}: 테스트가 처음으로 그리고 가장 최근에 불안정한 동작을 보인 날짜와 커밋 SHA입니다.
* {{< ui >}}Commits flaked{{< /ui >}}: 테스트가 불안정한 동작을 보인 커밋 수입니다.
* {{< ui >}}Failure rate{{< /ui >}}: 이 테스트가 처음 불안정한 동작을 보인 이후 실패한 테스트 실행의 비율입니다.
* {{< ui >}}Trend{{< /ui >}}: 불안정한 테스트가 수정되었는지 아니면 여전히 불안정한 상태인지 나타내는 시각화입니다.

수정하려는 불안정한 테스트를 찾은 후 해당 테스트를 클릭하여 가장 최근에 실패한 테스트 실행이나 처음으로 불안정한 동작을 보인 테스트 실행으로 이동하는 링크를 확인하세요.

{{< img src="continuous_integration/flaky_test_options.png" alt="불안정한 테스트를 위한 고급 옵션" style="width:100%;">}}

불안정한 테스트가 지난 30일 동안 실패하지 않은 경우, 표에서 자동으로 제거됩니다. 테스트 행 위로 마우스를 가져갈 때 나타나는 휴지통 아이콘을 클릭하여 불안정한 테스트를 수동으로 제거할 수도 있습니다. 불안정한 동작이 다시 나타나면 다시 추가됩니다.

## 불안정한 테스트와 관련된 태그 {#tags-related-to-flaky-tests}

Datadog은 별도의 태그를 사용하여 불안정한 테스트를 분류합니다.

- **Flaky** (`is_flaky`): 동일한 커밋에 대해 여러 번 실행하는 동안 테스트가 성공과 실패를 반복할 때 적용됩니다. 불안정한 테스트를 일반적으로 식별하는 데 사용됩니다.

- [**New Flaky**](#new-flaky-tests) (`is_new_flaky`): 현재 또는 기본 브랜치에서 _처음으로_ 불안정한 동작을 보이며, 이전에 불안정한 테스트로 식별되지 않았던 테스트에 적용됩니다. 최근에 도입된 테스트 신뢰성 문제를 식별하는 데 사용됩니다.

- [**Known Flaky**](#known-flaky-failed-tests) (`is_known_flaky`): 현재 또는 기본 브랜치에서 실패한 테스트가 이미 불안정한 테스트로 식별된 경우 적용됩니다. 테스트 실패가 테스트 중인 커밋된 변경 사항 때문이 아니라 테스트 자체의 불안정성 때문일 수 있음을 나타내는 데 사용됩니다.

## 기본 브랜치의 불안정한 테스트 {#flaky-tests-in-the-default-branch}

기본 브랜치의 불안정한 테스트 표에는 기본 브랜치에서 불안정한 동작을 보인 테스트와 기본 브랜치로 병합된 기능 브랜치에서 불안정한 동작을 보인 모든 테스트가 포함됩니다.

병합된 기능 브랜치의 불안정한 테스트는 Git 커밋 기록을 사용해 최근 5,000개의 커밋에서 불안정한 동작을 보인 테스트를 확인하여 찾습니다. Git 커밋 기록은 [Test Optimization 라이브러리][4]에 의해 수집되며, CI 빌드에서 특정 커밋의 테스트 단계가 실행될 때마다 테스트 결과와 함께 업로드됩니다.

제한 사항:
* 기능 브랜치에서 커밋을 스쿼시하거나 재설정한 후 강제로 푸시하면 커밋 기록이 변경되어 해당 브랜치에서 감지된 불안정한 테스트가 기본 브랜치에 표시되지 않습니다.
* 불안정한 테스트가 감지된 후 동일한 기능 브랜치에서 수정되더라도 수정 여부를 감지할 수 없으므로 기본 브랜치에는 여전히 불안정한 테스트로 표시됩니다. 하지만 [해당 불안정한 테스트를 불안정한 테스트 표에서 수동으로 제거할 수 있습니다][5].

### 불안정한 테스트 메트릭 {#flaky-test-metric}

기본 브랜치에서는 메트릭을 사용해 시간에 따른 불안정한 테스트의 변화를 추적합니다. 이 메트릭은 30분마다 생성되며 해당 시점에 기본 브랜치에 있는 모든 불안정한 테스트를 집계합니다.

기본 브랜치 보기에서 그래프 {{< ui >}}Total Flaky Tests{{< /ui >}} 아래에 있는 이 메트릭을 찾으세요.

{{< img src="continuous_integration/flaky_test_metric.png" alt="불안정한 테스트 메트릭" style="width:100%;">}}

이 메트릭은 [CI Visibility - 테스트 대시보드][6]에서도 확인할 수 있습니다.

## 신규 불안정한 테스트 {#new-flaky-tests}

신규 불안정한 테스트는 불안정한 동작을 보이며 저장소의 현재 브랜치 또는 기본 브랜치의 불안정한 테스트 표에 이전에 존재하지 않았던 테스트입니다.

<div class="alert alert-info">이 표에는 선택한 기간 동안 불안정한 동작을 보인 커밋 수가 가장 많은 불안정한 테스트 1000개만 표시됩니다.</div>

1. [Test Runs][2] 페이지로 이동하세요.
2. 왼쪽 사이드바의 패싯 목록에서 {{< ui >}}Test{{< /ui >}} 섹션의 {{< ui >}}New Flaky{{< /ui >}} 패싯을 확장하고 `true` 선택 항목을 체크합니다.
위 정의에 따라 처음으로 불안정한 동작을 보인 모든 테스트 실행이 표시됩니다.

### 실수로 감지된 신규 불안정한 테스트 무시 {#ignore-new-flaky-tests-detected-by-mistake}

해당 불안정한 테스트가 실수로 감지되었다고 판단되는 경우 특정 커밋에 대한 신규 불안정한 테스트를 무시할 수 있습니다. 커밋에서 다시 불안정성이 나타나면 테스트가 다시 표시됩니다.

{{< ui >}}New Flaky{{< /ui >}} 번호를 클릭한 다음 {{< ui >}}Ignore flaky tests{{< /ui >}} 항목을 클릭합니다.

{{< img src="ci/ignore-new-flaky-tests.png" alt="커밋에 대한 모든 신규 불안정한 테스트 무시" style="width:100%;">}}

## 알려진 불안정한 실패 테스트 {#known-flaky-failed-tests}

알려진 불안정한 실패 테스트는 저장소의 현재 브랜치 또는 기본 브랜치에서 불안정한 동작을 보이는 테스트입니다. 이러한 테스트에서 실패는 테스트 중인 커밋된 변경 사항보다는 테스트 자체의 불안정성 때문일 수 있습니다.

1. [Test Runs][2] 페이지로 이동하세요.
2. 왼쪽 사이드바의 패싯 목록에서 {{< ui >}}Test{{< /ui >}} 섹션의 {{< ui >}}Known Flaky{{< /ui >}} 패싯을 확장하고 `true` 선택 항목을 체크합니다.
위 정의에 따라 불안정한 것으로 알려진 실패한 테스트 실행이 표시됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/glossary/#flaky-test
[2]: https://app.datadoghq.com/ci/test-runs
[4]: /ko/tests/#use-ci-tests-data
[5]: /ko/tests/flaky_test_management/#ignore-new-flaky-tests-detected-by-mistake
[6]: https://app.datadoghq.com/dash/integration/ci_app_tests