---
aliases:
- /ko/tests/explorer/
description: Test Optimization Explorer에서 테스트 실행을 검색하고 필터링하는 방법을 알아보세요.
further_reading:
- link: /continuous_integration/tests/
  tag: 설명서
  text: 테스트 데이터를 탐색하여 문제 테스트를 찾고 수정하기
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: 블로그
  text: Datadog CI 모니터로 파이프라인 알림 구성하기
- link: /continuous_testing/guide/view-continuous-testing-test-runs-in-test-optimization/
  tag: 가이드
  text: Test Optimization에서 Continuous Testing 테스트 실행 보기
title: Test Optimization Explorer
---
## 개요 {#overview}

Test Optimization Explorer를 사용하면 모든 태그를 사용하여 여러 수준에서 테스트 실행을 [검색 및 필터링](#search-and-filter), [시각화](#visualize)하고 [내보내기](#export)할 수 있습니다.

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}Test Optimization{{< /ui >}} > {{< ui >}}Test Runs{{< /ui >}}][6]로 이동하여 다음 수준({{< ui >}}Session{{< /ui >}}, {{< ui >}}Module{{< /ui >}}, {{< ui >}}Suite{{< /ui >}} 및 {{< ui >}}Test{{< /ui >}})의 CI 테스트 실행 결과를 확인하세요. 각 테스트 수준은 서로 다른 테스트 집계 수준을 나타냅니다.

{{< img src="/tests/explorer/test_runs.png" text="A list of test run results in the Test Optimization Explorer" style="width:100%" >}}

## 일반적인 패싯 {#common-facets}

왼쪽의 {{< ui >}}Test{{< /ui >}} 패널에는 테스트 실행을 검색하는 데 사용할 수 있는 기본 패싯이 나열되어 있습니다.

| 패싯 | 설명 |
|---|---|
| 테스트 상태 | 테스트 결과: `Passed`, `Failed` 또는 `Skipped`입니다. |
| 기간 | 테스트가 완료되는 데 걸리는 시간입니다. |
| 테스트 서비스 | CI Visibility로 계측된 [테스트 서비스][12]입니다. |
| 테스트 전체 이름 | 테스트 이름, 테스트 모음 이름, 그리고 존재하는 경우 구성이나 매개변수를 포함하는 테스트 식별자입니다. |
| 테스트 이름 | 테스트 케이스의 간결한 이름입니다. 테스트 자체에 정의되어 있습니다. |
| 테스트 모음 | 언어 및 테스트 프레임워크에 따라 동일한 코드 단위를 테스트하는 [테스트 그룹][13]입니다. |
| Flaky | 동일한 커밋에 대해 여러 테스트 실행에서 통과 및 실패 상태를 모두 나타냅니다. |
| 매개변수 포함 여부 | 테스트에 매개변수가 있는지 여부: `true` 또는 `false`입니다. |
| 알려진 Flaky | 테스트가 Flaky로 알려져 있는지 여부: `true` 또는 `false`입니다. <br><br>이 테스트 실행은 실패했으며 해당 테스트는 현재 브랜치 또는 기본 브랜치에서 Flaky 테스트로 식별되었습니다. |
| 언어 | 테스트를 생성한 라이브러리의 프로그래밍 언어입니다. |
| 새로운 Flaky 테스트 | 이 Flaky 테스트가 이전에 발생했는지 여부: `true` 또는 `false`입니다. <br><br>테스트 실행은 커밋에서 해당 테스트를 Flaky 테스트로 식별합니다. 해당 테스트는 현재 브랜치나 기본 브랜치에서 이전에 Flaky 테스트로 식별된 적이 없습니다. |
| 테스트 성능 저하 | 테스트 실행 시간이 평균의 5배이면서 기본 브랜치의 동일 테스트에서 기록된 최대 실행 시간보다 길 경우, 해당 테스트 실행은 테스트 성능 저하로 표시됩니다. |
| 기준 평균 | 테스트 성능 저하의 경우, 지난 1주간의 테스트 실행을 바탕으로 계산한 기본 브랜치의 동일 테스트의 평균 실행 시간을 나타냅니다. |
| 기준 표준 편차 | 테스트 성능 저하의 경우, 지난 1주간 기본 브랜치에서 실행한 동일 테스트의 실행 시간을 바탕으로 계산한 표준 편차를 나타냅니다. |
| 절대 변화량 | 테스트 성능 저하의 경우, 기준 평균과 비교한 테스트 실행 시간의 절대 변화량을 나타냅니다. |
| 상대 변화량 | 테스트 성능 저하의 경우, 기준 평균과 비교한 테스트 실행 시간의 상대 변화량을 나타냅니다. |
| 표준 편차 변화 | 테스트가 새로 추가되었는지 여부를 나타냅니다. |
| 테스트 코드 소유자 | 저장소 구성에서 추론된 테스트 코드 소유자의 이름입니다. |
| 테스트 지문 | 개별 테스트 실행에 대한 고유 식별자입니다. |
| 테스트 지문(FQN) | 저장소 ID와 테스트의 완전 정규화된 이름(FQN)의 해시에서 파생된, 테스트(`@test.fingerprint_fqn`)의 모든 실행에 걸쳐 유지되는 안정적인 고유 식별자입니다. 시간이 지나도 동일한 테스트를 일관되게 식별하는 데 사용하세요. 이는 [Flaky Tests Management API][19]에서 사용하는 식별자이기도 합니다. |
| 테스트 프레임워크 | 테스트를 생성하고 실행하는 데 사용되는 기본 프레임워크 또는 도구 세트입니다. |
| 테스트 명령 | 테스트를 실행하는 데 사용된 명령입니다. |
| 테스트 번들 | 테스트 모듈과 동일합니다. 이는 이전 Datadog 테스트 라이브러리 버전에서 사용됩니다. |
| 테스트 전체 이름 | 테스트의 전체 이름입니다. |
| 테스트 모듈 | 테스트가 속한 모듈로, 언어에 따라 다릅니다.<br><br>.NET에서 테스트 모듈은 동일한 단위 테스트 프로젝트에서 실행되는 모든 테스트를 그룹화합니다.<br>Swift에서 테스트 모듈은 특정 번들에 대해 실행되는 모든 테스트를 그룹화합니다.<br>JavaScript에서 테스트 모듈은 테스트 세션과 일대일로 매핑됩니다.<br>Java에서 테스트 모듈은 동일한 Maven Surefire, Failsafe 또는 Gradle Test 작업 실행으로 실행되는 모든 테스트를 그룹화합니다.<br>Python에서 테스트 모듈은 일반적으로 `unittest` 또는 `pytest`과 같은 프레임워크로 관리되는 테스트 모음의 일부로, 동일한 `.py` 파일에서 실행되는 모든 테스트를 그룹화합니다.<br>Ruby에서 테스트 모듈은 일반적으로 `RSpec` 또는 `Minitest`와 같은 프레임워크로 관리되는 동일한 테스트 파일에서 실행되는 모든 테스트를 그룹화합니다. |
| 테스트 특성 | `category:flaky`과 같은 테스트의 특성입니다. |
| 테스트 유형 | `unit benchmark` 또는 `browser`와 같은 테스트 유형입니다. |
| RUM 활성 | 테스트가 활성 [Real User Monitoring][14] 웹 세션 내에서 실행되었는지 여부를 나타냅니다. |
| 신규 여부 | 테스트가 새로 추가되었는지 여부를 나타냅니다. |
| 재시도 여부 | 테스트가 재시도의 결과로 실행되었는지 여부를 나타냅니다. |
| Code Coverage 활성화됨 | [Test Impact Analysis][16]가 해당 세션의 각 테스트에 대해 [Code Coverage][17]를 활성화했는지 여부를 나타냅니다. |
| ITR에 의해 건너뜀 | 세션 중 Test Impact Analysis에 의해 건너뛴 테스트 수입니다. |
| 테스트 건너뛰기 활성화됨 | Test Impact Analysis가 테스트 세션 또는 모듈을 건너뛸 수 있는지 여부입니다. |
| 테스트 건너뛰기 유형 | 건너뛸 테스트를 결정하기 위해 Test Impact Analysis에서 사용하는 방법 또는 기준입니다. |
| 테스트 건너뜀 | 테스트 세션 중에 실행되지 않은 총 테스트 수이며, 건너뛰도록 구성되었거나 수동 제외로 설정된 테스트가 포함될 수 있습니다. |
| 절감된 시간 | Test Impact Analysis 사용으로 세션에서 절감된 시간입니다. |
| Early Flake Detection 활성화됨 | [Early Flake Detection][15]을 사용하여 테스트가 실행되었는지 여부를 나타냅니다. |
| Early Flake Detection 중단 사유 | 테스트에 대한 Early Flake Detection 중단 사유를 나타냅니다. |

Test Optimization Explorer에서 검색 쿼리의 일부로 사용할 수 있는 일반적인 패싯에 대한 자세한 내용은 [테스트 실행 패싯][3]을 참조하세요.

### 세션 {#sessions}

테스트 세션은 가장 높은 수준의 집계입니다. 이는 `yarn test`, `mvn test` 또는 `dotnet test`와 같은 테스트 명령에 일대일로 대응합니다.

JUnit 보고서 업로드의 경우 업로드된 보고서 파일당 1개의 세션이 있습니다.

### 모듈 {#module}

모듈의 정의는 언어마다 약간씩 다릅니다.

* .NET에서 테스트 모듈은 동일한 [단위 테스트 프로젝트][9] 하에서 실행되는 모든 테스트를 그룹화합니다.
* Swift에서 테스트 모듈은 특정 번들에 대해 실행되는 모든 테스트를 그룹화합니다.
* JavaScript에서 테스트 모듈은 테스트 세션과 일대일로 매핑됩니다.
* Java에서 테스트 모듈은 동일한 Maven Surefire/Failsafe 또는 Gradle Test 작업 실행에 의해 실행되는 모든 테스트를 그룹화합니다.
* JUnit 보고서 업로드에서 테스트 모듈은 테스트 세션과 일대일로 매핑됩니다.

모듈의 예는 `SwiftLintFrameworkTests`이며, 이는 [`SwiftLint`][10]의 테스트 대상에 해당합니다.

### 스위트 {#suite}

테스트 모음은 동일한 코드 단위를 검증하는 테스트 그룹입니다.

테스트 모음의 예는 `src/commands/junit/__tests__/upload.test.ts`이며, 이는 [`datadog-ci`][11]의 테스트 파일에 해당합니다.

테스트 실행 데이터는 [대시보드][7] 및 [노트북][8]에서 사용할 수 있으므로 빌드 엔지니어링 팀은 우선순위가 높은 작업 및 시간 경과에 따른 CI 추세에 대한 커뮤니케이션을 사용자 지정할 수 있습니다.

## 검색 및 필터링 {#search-and-filter}

왼쪽의 패싯을 클릭하거나 검색창에 사용자 지정 쿼리를 작성하여 테스트 실행의 하위 집합에 대한 초점을 좁히거나 넓히거나 전환할 수 있습니다. 패싯을 선택하거나 선택 해제하면 검색창에 변경 사항이 자동으로 반영됩니다. 마찬가지로 검색창 쿼리를 수정하거나 검색창에 쿼리를 새로 작성하여 왼쪽의 패싯을 선택하거나 선택 해제할 수 있습니다.

- 테스트를 검색하는 방법을 알아보려면 [Explorer][1]를 참조하세요.
- 쿼리를 만드는 방법을 알아보려면 [검색 구문][2]을 참조하세요.

## 분석 {#analyze}

정보를 추출하거나 통합하기 위해 쿼리된 테스트 실행을 필드, 패턴, 트랜잭션과 같은 상위 수준 엔터티로 그룹화합니다. 속성을 검색하기 위해 만들 필요가 없는 [패싯][3]을 사용하여 다음 작업을 수행할 수 있습니다.

- CI/CD 파이프라인에서 실행 중인 테스트의 진행 상황을 검색하고 추적합니다.
- 모든 CI/CD 작업 실행을 조사하여 실패한 테스트 실행을 식별하고 문제를 해결합니다.
- 수정해야 할 [불안정한 테스트][5]를 식별합니다.

## 시각화 {#visualize}

시각화 유형을 선택하여 필터 및 집계 결과를 시각화하고 테스트 실행을 더 잘 이해하세요. 예를 들어 목록에서 테스트 결과를 확인하여 테스트 데이터를 열로 구성하거나 [시계열 그래프][18]에서 시간 경과에 따른 CI 테스트 데이터를 측정할 수 있습니다.

## 내보내기 {#export}

나중에 또는 다른 컨텍스트에서 재사용하려면 Test Optimization Explorer에서 [뷰를 내보내세요][4].

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/tests/explorer/
[2]: /ko/tests/explorer/search_syntax
[3]: /ko/tests/explorer/facets
[4]: /ko/tests/explorer/saved_views
[5]: /ko/tests/flaky_test_management
[6]: https://app.datadoghq.com/ci/test-runs
[7]: https://app.datadoghq.com/dashboard/lists
[8]: https://app.datadoghq.com/notebook/list
[9]: https://learn.microsoft.com/en-us/visualstudio/test/create-a-unit-test-project?view=vs-2022#to-create-a-unit-test-project
[10]: https://github.com/realm/SwiftLint/blob/7738f0c0a5990201ca6556bdb2f13f8e67b5191d/Package.swift#L71
[11]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/junit/__tests__/upload.test.ts
[12]: /ko/glossary/?product=ci-cd#test-service
[13]: /ko/glossary/?product=ci-cd#test-suite
[14]: /ko/real_user_monitoring/
[15]: /ko/tests/flaky_test_management/early_flake_detection/
[16]: /ko/intelligent_test_runner/
[17]: /ko/tests/code_coverage/
[18]: https://app.datadoghq.com/ci/test-runs?viz=timeseries
[19]: /ko/api/latest/test-optimization/