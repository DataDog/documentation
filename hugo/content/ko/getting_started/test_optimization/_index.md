---
algolia:
  tags:
  - test visibility
  - ci test
  - ci tests
  - flaky test
  - flaky tests
  - test run
  - test runs
  - test span
  - test spans
aliases:
- /ko/getting_started/test_visibility
description: CI 환경 전반에서 테스트 성능을 파악하고 불안정한 테스트, 성능 회귀 및 실패를 식별하세요.
further_reading:
- link: https://www.datadoghq.com/blog/ci-test-visibility-with-rum/
  tag: 블로그
  text: CI Test Visibility 및 RUM을 사용한 엔드투엔드 테스트 문제 해결
- link: /tests/
  tag: 설명서
  text: Test Optimization에 대해 알아보기
- link: /tests/flaky_test_management/
  tag: 설명서
  text: 불안정한 테스트(Flaky Test) 관리에 대해 알아보기
- link: /tests/developer_workflows
  tag: 설명서
  text: Datadog에서 개발자 워크플로를 향상하는 방법
- link: https://learn.datadoghq.com/courses/getting-started-test-optimization
  tag: 학습 센터
  text: Test Optimization 시작하기
title: Test Optimization 시작하기
---
## 개요 {#overview}

[Test Optimization][1]을 사용하면 테스트 상태를 더 잘 이해하고, 불안정한 테스트를 유발하는 커밋을 식별하고, 성능 회귀를 파악하며, 복잡한 테스트 실패 문제를 해결할 수 있습니다. 

{{< img src="getting_started/test_visibility/list.png" alt="Test Optimization의 테스트 서비스 목록" style="width:100%;" >}}

테스트 실행 성능을 추적으로 시각화할 수 있으며, 여기서 스팬은 테스트의 여러 부분에 대한 실행을 나타냅니다.

Test Optimization은 테스트 성능, 불안정성 및 실패에 대한 통찰력을 제공하여 개발 팀이 CI 환경 전반에서 소프트웨어 테스트를 디버깅, 최적화 및 가속화할 수 있도록 지원합니다. Test Optimization은 각 테스트를 자동으로 계측하고 [Test Impact Analysis][2]를 사용하여 지능형 테스트 선택을 통합함으로써 테스트 효율성을 높이고 중복을 줄입니다. 

팀은 과거 테스트 데이터를 통해 성능 회귀를 이해하고, 기능 브랜치와 기본 브랜치의 테스트 결과를 비교하며, 성능 벤치마크를 설정할 수 있습니다. Test Optimization을 사용하여 팀은 [개발자 워크플로][14]를 개선하고 품질 높은 코드 결과물을 유지할 수 있습니다. 

## 테스트 서비스 설정 {#set-up-a-test-service}

Test Optimization은 CI 테스트의 성능과 결과를 추적하고 테스트 실행 결과를 표시합니다.

테스트 계측 및 실행을 시작하려면 다음 언어 중 하나에 대한 설명서를 참조하세요.

{{< card-grid card_width="75px" >}}
  {{< image-card href="/tests/setup/dotnet/" src="integrations_logos/dotnet_avatar.svg" alt=".net" >}}
  {{< image-card href="/tests/setup/go/" src="integrations_logos/golang-avatar.png" alt="go" >}}
  {{< image-card href="/tests/setup/java/" src="integrations_logos/java_avatar.svg" alt="java" >}}
  {{< image-card href="/tests/setup/javascript/" src="integrations_logos/javascript.png" alt="javascript" >}}
  {{< image-card href="/tests/setup/python/" src="integrations_logos/python_avatar.svg" alt="python" >}}
  {{< image-card href="/tests/setup/ruby/" src="integrations_logos/ruby_avatar.svg" alt="ruby" >}}
  {{< image-card href="/tests/setup/swift/" src="integrations_logos/swift_avatar.svg" alt="swift" >}}
  {{< image-card href="/tests/setup/junit_xml/" src="integrations_logos/junit_xml.png" alt="Datadog에 junit 테스트 업로드" >}}
{{< /card-grid >}}

Test Optimization은 모든 CI 공급자와 호환되며 CI Visibility에서 지원하는 공급자로 제한되지 않습니다. 지원되는 기능에 대한 자세한 내용은 [Test Optimization][3]을 참조하세요.

## CI 테스트 데이터 활용 {#use-ci-test-data}

테스트 메트릭(실행 횟수, 소요 시간, 소요 시간 분포, 전체 성공률, 실패율 등)에 액세스하여 CI 파이프라인 전반에서 수집된 테스트 데이터를 사용하여 중요한 추세와 패턴을 식별하기 시작하세요.

{{< img src="getting_started/test_visibility/tests_dashboard.png" alt="Datadog의 기본 제공 Test Optimization 대시보드" style="width:100%;" >}}

테스트 내에서 발생하는 불안정한 테스트, 성능 회귀 및 테스트 실패를 모니터링하기 위한 [대시보드][4]를 만들 수 있습니다. 또는 Test Optimization에서 수집된 데이터로 채워진 위젯이 포함된 [기본 제공 대시보드][5]를 활용하여 CI 테스트 세션, 모듈, 테스트 모음 및 테스트의 상태와 성능을 시각화할 수 있습니다.

## 불안정한 테스트 관리 {#manage-flaky-tests}

[불안정한 테스트][6]는 동일한 커밋에 대해 여러 번의 테스트 실행에서 통과 및 실패 상태를 모두 보이는 테스트입니다. 코드를 커밋하고 CI를 통해 실행했을 때 테스트가 실패하고, CI를 통해 다시 실행했을 때 동일한 테스트가 통과한다면 해당 테스트는 신뢰할 수 없으며 불안정한 것으로 표시됩니다.

테스트 실행 개요 페이지의 {{< ui >}}Flaky Tests{{< /ui >}} 섹션에서 또는 [{{< ui >}}Test List{{< /ui >}} 페이지][7]의 테스트 서비스 목록에서 열로 불안정한 테스트 정보를 확인할 수 있습니다.

{{< img src="getting_started/test_visibility/commit_flaky_tests.png" alt="테스트 실행의 커밋 섹션에서 무시할 수 있는 불안정한 테스트" style="width:100%;" >}}

각 브랜치에 대해 목록은 새로운 불안정한 테스트 수, 테스트로 인해 불안정해진 커밋 수, 총 테스트 시간, 브랜치의 최신 커밋 세부 정보를 보여줍니다. 

평균 소요 시간
: 테스트를 실행하는 데 걸리는 평균 시간입니다.

최초 불안정 발생 및 최근 불안정 발생
: 테스트가 처음으로 그리고 가장 최근에 불안정한 동작을 보인 날짜와 커밋 SHA입니다. 

불안정한 커밋
: 테스트가 불안정한 동작을 보인 커밋의 수입니다. 

실패율
: 테스트가 처음 불안정해진 이후 해당 테스트에서 실패한 테스트 실행의 비율입니다. 

추세
: 불안정한 테스트가 수정되었는지 아니면 여전히 불안정한 상태인지 나타내는 시각화 자료입니다.

Test Optimization은 커밋의 {{< ui >}}Flaky Tests{{< /ui >}} 섹션에서 불안정한 테스트 추세와 불안정한 테스트가 미치는 영향을 이해하는 데 도움이 되도록 다음 그래프를 표시합니다.

새로운 불안정한 테스트 실행
: 새로운 불안정한 테스트가 감지되는 빈도입니다.

알려진 불안정한 테스트 실행
: 추적 중인 불안정한 테스트와 관련된 모든 테스트 실패입니다. 불안정한 테스트가 '불안정해질' 때마다 표시됩니다.

불안정한 테스트가 잘못 감지되었다고 판단한 커밋의 새로운 불안정한 테스트를 무시하려면 드롭다운 옵션이 있는 {{< ui >}}New Flaky{{< /ui >}} 값이 포함된 테스트를 클릭한 다음 {{< ui >}}Ignore flaky tests{{< /ui >}}을 클릭하세요. 자세한 내용은 [불안정한 테스트 관리][8]를 참조하세요.

## Test Optimization Explorer에서 결과 검토 {#examine-results-in-the-test-optimization-explorer}

Test Optimization Explorer를 사용하면 테스트에서 수집된 데이터를 사용하여 시각화를 만들고 테스트 스팬을 필터링할 수 있습니다. 각 테스트 실행은 테스트 요청에 의해 생성된 추가 스팬을 포함하는 추적으로 보고됩니다. 

{{< tabs >}}
{{% tab "세션" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101]로 이동하여 {{< ui >}}Session{{< /ui >}}을 선택하면 테스트 세션 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/test_visibility/session.png" alt="Shopist 저장소를 기준으로 필터링한 Test Optimization Explorer의 테스트 세션 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Asession

{{% /tab %}}
{{% tab "모듈" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101]로 이동하여 {{< ui >}}Module{{< /ui >}}을 선택하면 테스트 모듈 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/test_visibility/module.png" alt="Shopist 저장소를 기준으로 필터링한 Test Optimization Explorer의 테스트 모듈 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Amodule

{{% /tab %}}
{{% tab "모음" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101]로 이동하여 {{< ui >}}Suite{{< /ui >}}을 선택하면 테스트 모음 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/test_visibility/suite.png" alt="Shopist 저장소를 기준으로 필터링한 Test Optimization Explorer의 테스트 모음 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Asuite

{{% /tab %}}
{{% tab "테스트" %}}

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][101]로 이동하여 {{< ui >}}Test{{< /ui >}}을 선택하면 테스트 스팬 결과 필터링을 시작할 수 있습니다. 

{{< img src="/getting_started/test_visibility/test.png" alt="Shopist 저장소를 기준으로 필터링한 Test Optimization Explorer의 테스트 결과" style="width:100%" >}}

[101]: https://app.datadoghq.com/ci/test-runs?query=test_level%3Atest

{{% /tab %}}
{{< /tabs >}}

[패싯][9]을 사용하여 검색 쿼리를 사용자 지정하고 테스트 실행의 각 수준에서 소요된 시간의 변화를 파악하세요.

{{< ui >}}Test List{{< /ui >}} 페이지에서 테스트를 클릭하면 {{< ui >}}Trace{{< /ui >}} 탭에서 플레임 차트나 스팬 목록을 볼 수 있습니다. 

{{< img src="/getting_started/test_visibility/failed_test_trace.png" alt="Test List 페이지에서 실패한 테스트 실행의 스택 트레이스" style="width:100%" >}}

테스트 실행에서 병목 현상을 식별하고 실행 시간 비율이 가장 큰 것부터 작은 것 순으로 순위가 지정된 개별 수준을 검사할 수 있습니다.

## 테스트에 사용자 지정 측정값 추가 {#add-custom-measures-to-tests}

CI Visibility Tests API 엔드포인트를 사용하여 프로그래밍 방식으로 테스트 이벤트를 검색하고 관리할 수 있습니다. 자세한 내용은 [API 설명서][10]를 참조하세요.

CI 테스트에서 수집된 데이터를 향상시키려면 테스트 실행 중에 생성된 스팬에 태그나 측정값(예: 메모리 사용량)을 프로그래밍 방식으로 직접 추가할 수 있습니다. 자세한 내용은 [테스트에 사용자 지정 측정값 추가][11]를 참조하세요.

## CI 모니터 생성 {#create-a-ci-monitor}

테스트 실패나 새로운 불안정한 테스트가 발생하면 조직의 관련 팀에 테스트 성능 회귀를 경고하세요. 

{{< img src="/getting_started/test_visibility/test_monitor.png" alt="테스트 실패 횟수가 1회를 초과할 때 경보를 트리거하는 CI 테스트 모니터" style="width:100%" >}}

테스트 실패 횟수가 임계값 1회를 초과할 때 경고하는 모니터를 설정하려면 다음 단계를 따릅니다.

1. [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}}][12]로 이동하여 {{< ui >}}CI{{< /ui >}}을 선택합니다. 
1. 시작하려면 CI 테스트의 일반적인 모니터 유형(예: 코드베이스에 새로운 불안정한 테스트가 추가될 때 경보를 트리거하는 `New Flaky Test`, 테스트 실패 시 경보를 트리거하는 `Test Failures`, 테스트 성능 회귀 시 경보를 트리거하는 `Test Performance`)을 선택하거나 검색 쿼리를 직접 사용자 지정하세요. 이 예제에서는 `Branch (@git.branch)` 패싯을 선택하여 `main` 브랜치에서 테스트 실행을 필터링합니다.
1. `Evaluate the query over the` 섹션에서 지난 15분을 선택합니다. 
1. 평가된 값이 임계값보다 높을 때 트리거되도록 경보 조건을 설정하고, `Alert threshold > 1`와 같이 경보 또는 경고 임계값에 대한 값을 지정합니다.
1. 모니터 알림을 정의합니다.
1. 모니터에 대한 권한을 설정합니다.
1. {{< ui >}}Create{{< /ui >}}를 클릭합니다.

자세한 내용은 [CI Monitor 문서][13]를 참조하세요. 

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/
[2]: /ko/tests/test_impact_analysis
[3]: /ko/tests/#supported-features
[4]: /ko/dashboards/
[5]: https://app.datadoghq.com/dash/integration/30897/ci-visibility---tests-dashboard
[6]: /ko/glossary/?product=ci-cd#flaky-test
[7]: https://app.datadoghq.com/ci/test-services
[8]: /ko/tests/flaky_test_management/
[8]: https://app.datadoghq.com/ci/test-runs
[9]: /ko/continuous_integration/explorer/facets/?tab=testruns
[10]: /ko/api/latest/ci-visibility-tests/
[11]: /ko/tests/guides/add_custom_measures/
[12]: https://app.datadoghq.com/monitors/create
[13]: /ko/monitors/types/ci/?tab=tests#track-new-flaky-tests
[14]: /ko/tests/developer_workflows