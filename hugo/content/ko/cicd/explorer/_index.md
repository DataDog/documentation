---
aliases:
- /ko/continuous_integration/explorer/
cascade:
  algolia:
    rank: 70
    tags:
    - ci/cd
    - continuous integration
description: CI Visibility 탐색기에서 파이프라인 실행을 검색하고 필터링하는 방법을 알아보세요.
further_reading:
- link: /continuous_integration/pipelines/
  tag: 설명서
  text: 파이프라인 데이터를 탐색하여 빌드 문제 해결하기
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: 블로그
  text: Datadog CI 모니터로 파이프라인 알림 구성하기
title: Continuous Integration Visibility 탐색기
---
## 개요 {#overview}

CI Visibility 탐색기를 사용하면 모든 태그를 사용하여 여러 수준에서 파이프라인 실행을 [검색 및 필터링](#search-and-filter), [시각화](#visualize) 및 [내보내기](#export)할 수 있습니다.

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][5]로 이동하여 {{< ui >}}Pipeline{{< /ui >}}, {{< ui >}}Stage{{< /ui >}}, {{< ui >}}Job{{< /ui >}}, {{< ui >}}Step{{< /ui >}} 및 {{< ui >}}Command{{< /ui >}} 수준 전반의 CI 파이프라인 실행 결과를 확인하세요.

{{< img src="/continuous_integration/pipeline_executions.png" text="CI Pipeline Executions page" style="width:100%" >}}

## 기본 CI 패싯 {#default-ci-facets}

왼쪽의 {{< ui >}}CI{{< /ui >}} 패널에는 파이프라인 실행을 검색하는 데 사용할 수 있는 기본 패싯이 나열되어 있습니다.

| 패싯 | 설명 |
|---|---|
| CI 상태 | CI 실행의 상태: `Success`, `Failure` 또는 `Canceled`입니다. |
| CI 인스턴스 | CI 공급자의 인스턴스 이름입니다. |
| 실행 시간 | 파이프라인이 실행되는 데 걸린 시간입니다. |
| 파이프라인 ID | 파이프라인의 ID입니다. |
| CI 공급자 | CI 공급자의 이름입니다. |
| 노드 레이블 | 노드의 레이블입니다. |
| 노드 이름 | 노드의 이름입니다. |
| 부분 파이프라인 | 재시도, 수동 승인 또는 기타 불완전한 시퀀스를 포함하는 CI 파이프라인 실행을 의미합니다. |
| 부분 재시도 | CI 실행이 이전 실행의 재시도였는지 여부를 나타냅니다. |
| 수동 트리거 | CI 실행이 수동으로 트리거되었는지 여부를 나타냅니다. |
| 매개변수 | 파이프라인 또는 작업이 트리거될 때 사용자가 정의한 매개변수입니다. |
| 파이프라인 번호 | 파이프라인의 번호입니다. |
| 파이프라인 URL | 파이프라인의 URL입니다. |
| 대기 시간 | 작업 또는 태스크가 실행되기 전 CI 대기열에서 대기한 총 시간입니다. |
| 배포 | CI 파이프라인으로 배포된 GitLab 환경입니다. |
| 배포 작업 | GitLab의 배포된 환경 내에서 수행된 작업입니다. |
| 명령 이름 | CI 파이프라인 내의 특정 명령에 대해 사용자가 정의한 식별자입니다. |
| 명령 | 사용자 지정 파이프라인 스팬을 생성하기 위해 실행된 명령줄입니다. |
| 다운스트림 파이프라인 | 이 파이프라인이 다른 파이프라인의 다운스트림인지 여부를 나타냅니다. |
| 업스트림 파이프라인 ID | 현재 파이프라인보다 앞서 실행되고 이를 트리거하는 파이프라인 실행에 대한 식별자입니다. |
| 단계 이름 | CI 파이프라인 내의 특정 단계에 할당된 이름입니다. |
| 오류 도메인 | 공급자 오류, 사용자 오류 또는 알 수 없는 오류 등 CI 실행 오류의 유형입니다. |
| 실행 시간 | CI 파이프라인을 실행하는 데 소요된 총 시간입니다. |
| 대기 시간 | CI 실행 내에서 수동 승인을 기다리는 데 소요된 총 시간입니다. |
| 배포 여부 | 파이프라인 내의 작업이 배포를 시작했는지 여부를 나타냅니다. |
| 배포 포함 여부 | 파이프라인에 배포를 트리거하는 작업이 포함되어 있는지 여부를 나타냅니다. |
| 임계 경로 여부 | 작업이 CI 파이프라인 실행의 임계 경로에 있는지 여부를 나타냅니다. |

CI Visibility Explorer에서 검색 쿼리의 일부로 사용할 수 있는 공통 패싯에 대한 자세한 내용은 [파이프라인 실행 패싯][3]을 참조하세요. 

## 파이프라인 실행 세부 정보 및 추적 {#pipeline-executions-details-and-traces}

선택한 기간 동안의 파이프라인 실행에 대한 집계 데이터를 볼 수 있습니다. 검색 필드와 패싯을 사용하여 조사하려는 실행으로 목록 범위를 좁힙니다. 상단의 버튼을 사용하여 목록에 파이프라인, 스테이지 또는 작업을 표시합니다.

아래에는 각각 가장 활발한 파이프라인의 실행 시간, 시간 경과에 따른 실패한 파이프라인, 파이프라인 실행을 시각화하는 세 가지 그래프가 있으며, 세 번째 그래프는 누적 실행 시간으로 전환할 수 있습니다. 이 그래프는 왼쪽 상단에서 선택한 수준({{< ui >}}Pipeline{{< /ui >}}, {{< ui >}}Stage{{< /ui >}}, {{< ui >}}Job{{< /ui >}} 등)으로 범위가 지정됩니다.

{{< img src="ci/pipeline_explorer_trends.png" alt="탐색기 보기의 실행 시간, 오류 발생 및 실행 추세 그래프" style="width:100%;">}}

각 파이프라인 실행은 스테이지 및 작업 정보가 포함된 추적으로 보고됩니다. 목록에서 실행을 클릭하여 개별 파이프라인, 스테이지 및 작업 실행 추적에 액세스하세요(파이프라인 세부 정보 보기에서 파이프라인 실행을 클릭하는 것과 유사함).

CI 파이프라인 데이터는 [대시보드][6] 및 [노트북][7]에서 사용할 수 있으므로, 빌드 엔지니어링 팀은 우선순위가 높은 작업 및 시간에 따른 CI 추세에 대한 커뮤니케이션을 사용자 지정할 수 있습니다.

## 검색 및 필터링 {#search-and-filter}

왼쪽의 패싯을 클릭하거나 검색창에 사용자 지정 쿼리를 작성하여 파이프라인 실행의 하위 집합으로 범위를 좁히거나 넓히거나 초점을 전환할 수 있습니다. 패싯을 선택하거나 선택 해제하면 검색창에 변경 사항이 자동으로 반영됩니다. 마찬가지로 검색창 쿼리를 수정하거나 검색창에 쿼리를 새로 작성하여 왼쪽의 패싯을 선택하거나 선택 해제할 수 있습니다.

- 파이프라인을 검색하는 방법을 알아보려면 [검색 및 관리][1]를 참조하세요.
- 쿼리를 만드는 방법을 알아보려면 [검색 구문][2]을 참조하세요.

## 분석 {#analyze}

정보를 추출하거나 통합하기 위해 쿼리로 조회한 파이프라인 실행을 필드, 패턴, 트랜잭션과 같은 상위 수준 엔터티로 그룹화합니다. 속성을 검색하기 위해 만들 필요가 없는 [패싯][3]을 사용하여 다음 작업을 수행할 수 있습니다.

- CI/CD 파이프라인에서 실행 중인 테스트를 검색하고 진행 상황을 추적합니다.
- 모든 CI/CD 작업 실행을 조사하여 실패한 테스트 실행을 식별하고 문제를 해결합니다.

## 시각화 {#visualize}

시각화 유형을 선택하여 필터 및 집계 결과를 시각화하고 파이프라인 실행을 더 잘 이해합니다. 예를 들어, 파이프라인 실행을 목록으로 확인하여 파이프라인 데이터를 열로 구성하거나, [시계열 그래프][8]로 확인하여 시간에 따른 파이프라인 데이터를 측정할 수 있습니다.

## 내보내기 {#export}

나중에 또는 다른 컨텍스트에서 재사용할 수 있도록 CI Visibility 탐색기에서 [보기를 내보냅니다][4].

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/continuous_integration/search
[2]: /ko/continuous_integration/explorer/search_syntax
[3]: /ko/continuous_integration/explorer/facets
[4]: /ko/continuous_integration/explorer/saved_views
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://app.datadoghq.com/dashboard/lists
[7]: https://app.datadoghq.com/notebook/list
[8]: https://app.datadoghq.com/ci/pipeline-executions?viz=timeseries