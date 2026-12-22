---
aliases:
- /ko/continuous_integration/explorer/facets/
description: CI Visibility Explorer에서 파이프라인 실행을 검색하는 데 사용할 수 있는 기본 패싯에 대해 알아보세요.
further_reading:
- link: continuous_integration/search/
  tag: 설명서
  text: 파이프라인 검색 방법 알아보기
- link: continuous_integration/explorer/
  tag: 설명서
  text: CI Visibility Explore에 대해 알아보기
title: 파이프라인 실행 패싯
---
## 개요 {#overview}

패싯은 파이프라인에서 사용자가 정의한 태그와 속성입니다. 이는 [정성적](#qualitative-facets) 및 [정량적](#quantitative-measures) 데이터 분석 모두에 유용합니다. 패싯을 사용하면 [CI 파이프라인 모니터][1]와 [대시보드][2] 및 [노트북][3]에 나타나는 검색 쿼리에서 파이프라인을 조작할 수 있습니다.

[패싯 생성](#creating-facets)은 [파이프라인 실행 검색][5]에 **필수 사항이** 아닙니다. 자동 완성 기능은 기존 패싯을 사용하지만, 수신되는 파이프라인 실행과 일치하는 모든 입력도 사용할 수 있습니다.

## 일반적인 패싯 {#common-facets}

[**Software Delivery** > **CI Visibility** > **Executions**][7]로 이동하여 파이프라인 실행 목록 왼쪽의 패싯 목록을 확인합니다.

{{< img src="/continuous_integration/facets-pipelines.png" text="Facets list on the Pipeline Executions page of the CI Visibility Explorer" style="width:100%" >}}

[CI Visibility Explorer][4]에는 다음과 같은 기본 패싯이 포함되어 있습니다.

| 패싯 | 설명 |
|---|---|
| CI 제공자 | CI 제공자 이름(GitHub, GitLab 등). |
| 파이프라인 이름 | CI 파이프라인의 이름입니다. |
| 노드 이름 | 파이프라인, 스테이지 또는 작업을 실행한 CI 노드의 이름입니다. |
| 노드 라벨 | 파이프라인, 스테이지 또는 작업을 실행한 CI 노드와 연결된 라벨입니다. |
| 파이프라인 URL | 파이프라인 실행에 대한 제공자 URL입니다. |
| 파이프라인 ID | 파이프라인의 ID입니다. |
| 파이프라인 번호 | CI 제공자가 제공하는 CI 파이프라인의 실행 번호입니다. 이는 파이프라인을 부분적으로 재시도할 때 증가합니다. |
| 작업 URL | 작업 실행에 대한 제공자 URL입니다. |
| 스테이지 이름 | CI 스테이지의 이름입니다. |
| 작업 이름 | CI 작업의 이름입니다. |
| Kubernetes 네임스페이스 | Kubernetes 포드가 실행 중인 네임스페이스입니다. |
| Kubernetes 포드 이름 | Kubernetes 포드의 이름입니다. |
| 이미지 태그 | Kubernetes 컨테이너 이미지 태그입니다. |
| 컨테이너 이름 | Kubernetes 컨테이너 이름 태그입니다. |
| 이미지 이름 | Kubernetes 컨테이너 이미지 이름 태그입니다. |
| 컨테이너 ID | Kubernetes 컨테이너 ID입니다. |
| Kubernetes 컨테이너 이름 | Kubernetes 컨테이너의 이름입니다. |
| Kubernetes 배포 | 포드가 속한 Kubernetes 배포입니다. |
| Kubernetes StatefulSet | 포드가 속한 Kubernetes StatefulSet입니다. |
| 리포지토리 URL | Git 리포지토리의 URL입니다. |
| 리포지토리 ID | Git 리포지토리를 고유하게 식별하는 ID입니다. |
| 커밋 SHA | Git 커밋 SHA입니다. |
| 브랜치 | Git 브랜치입니다. |
| 태그 | Git 태그입니다. |
| 작성자 이메일 | Git 작성자 이메일입니다. |
| 커미터 이메일 | Git 커미터 이메일입니다. |
| 커미터 날짜 | Git 커미터 날짜입니다. |
| 작성자 날짜 | Git 작성자 날짜입니다. |
| 환경 | CI 파이프라인이 실행되는 환경입니다. |
| 리소스 | CI 파이프라인에서 활용하는 리소스입니다. |
| 작업 이름 | CI 파이프라인 내에서 수행되는 작업입니다. |
| 오류 유형 | CI 실행 중에 발생한 오류 유형입니다. |
| 유형 | CI 실행 또는 엔터티의 유형입니다. |
| 전체 트레이스 | CI 파이프라인 실행의 전체 트레이스입니다. |
| 실행 시간 | 실행 시간(초)입니다. |
| 버전 | 사용된 CI 파이프라인 또는 도구의 버전입니다. |
| 기본 브랜치 여부 | Git 리포지토리의 기본 브랜치에서 실행이 수행되었는지 여부를 나타냅니다. |

CI Visibility Explore에서 패싯을 사용하여 다음을 수행할 수 있습니다.

- [파이프라인 실행 검색 및 필터링][5]
- 파이프라인 분석 수행
- 파이프라인 완료 후 트러블슈팅 시작


### 정성적 패싯 {#qualitative-facets}

다음의 경우 정성적 패싯을 사용하세요.

- **값에 대한 상대적 인사이트를 확보합니다.**
- **고유 값 개수를 셉니다.**
- 파이프라인 실행을 특정 값에 따라 자주 **필터링**합니다. 예를 들어, 환경 태그에 패싯을 생성하여 문제 해결 범위를 개발, 스테이징 또는 프로덕션 환경으로 좁힐 수 있습니다.<br>

**참고:** 태그 필터링에 패싯이 반드시 필요한 것은 아니지만, 조사 중에 자주 사용하는 태그에 대해 패싯을 정의하면 해결 시간을 단축하는 데 도움이 될 수 있습니다.

### 정량적 측정값 {#quantitative-measures}

다음의 경우 정량적 측정을 사용하세요.

여러 파이프라인 실행의 값을 - **집계**합니다.
파이프라인 실행을 - **범위로 필터링**합니다.
해당 값을 기준으로 파이프라인 실행을 - **정렬**합니다.

#### 유형 {#types}

측정값은 동등한 기능에 대해 긴 정수 또는 이중 값을 갖습니다.

#### 단위 {#units}

측정값은 쿼리 및 표시 시 값의 크기를 처리하기 위해 단위(**시간**(초) 또는 **크기**(바이트))를 지원합니다. 단위는 필드가 아니라 측정값 자체의 속성입니다.

예를 들어, 나노초 단위의 `duration` 측정값을 살펴보겠습니다. `service:A`의 파이프라인 실행에 `duration:10000000`이 있다고 가정하면, 이는 `10 milliseconds`를 의미합니다. `service:B`의 파이프라인 실행에 `duration:5000000`이 있다고 가정하면, 이는 `5 milliseconds`를 의미합니다. `duration:>2ms`을 사용하여 두 서비스의 파이프라인 실행 태그를 한 번에 일관되게 쿼리하세요. 검색 쿼리에 대한 자세한 내용은 [검색 구문][6]을 참조하세요.

## 패싯 패널 {#facet-panel}

검색창은 데이터를 필터링하고 그룹화하기 위한 가장 포괄적인 상호 작용 세트를 제공합니다. 하지만 많은 경우 패싯 패널은 데이터를 탐색하는 간단한 방법입니다. 현재 쿼리 범위에 대한 내용 요약을 확인하려면 패싯을 여세요.

검색 창과 URL은 패싯 패널의 선택 사항을 자동으로 반영합니다.

- **패싯(정성적)**에는 고유 값의 상위 목록과 각 값에 일치하는 파이프라인 실행 수가 함께 제공됩니다.
- **측정값(정량적)**은 최소값과 최대값을 나타내는 슬라이더와 함께 제공됩니다. 슬라이더를 사용하거나 숫자 값을 입력하여 검색 쿼리의 범위를 다르게 조정할 수 있습니다.


### 패싯 그룹화 {#grouping-facets}

패싯은 패싯 목록에서 의미 있는 주제로 그룹화됩니다. 패싯에 그룹을 할당하거나 다시 할당하는 것은 패싯 목록에만 영향을 미치며, 검색이나 분석에는 영향을 주지 않습니다.

### 패싯 필터링 {#filtering-facets}

패싯 패널의 검색 패싯 상자를 사용하여 전체 패싯 목록의 범위를 좁히고 사용하려는 패싯으로 이동하세요. 검색 패싯은 패싯 표시 이름과 필드 이름을 사용하여 결과 범위를 좁힙니다.

## 패싯 생성 {#creating-facets}

파이프라인 실행 속성이나 태그에 패싯을 생성하는 것은 파이프라인 실행을 검색하기 위한 필수 단계가 아닙니다. 패싯은 특정 파이프라인 실행 속성에 의미 있는 설명을 추가하거나 속성 값이 패싯 목록에 나타나기를 원할 때 유용합니다.

### 파이프라인 실행 사이드 패널에서 패싯 생성 {#creating-facets-from-the-pipeline-executions-side-panels}

파이프라인 생성 사이드 패널에서 패싯을 추가하면 대부분의 패싯 세부정보가 미리 채워져 쉽게 패싯을 생성할 수 있습니다.

{{< img src="continuous_integration/create_facet.png" alt="CI 파이프라인 실행 사이드 패널에서 패싯 생성" style="width:100%;">}}

1. 패싯을 생성할 필드가 포함된 [CI Visibility Explorer][4]에서 관심 있는 파이프라인 실행으로 이동합니다.
2. 목록에서 파이프라인 실행을 선택하여 파이프라인 실행 사이드 패널을 엽니다.
3. 원하는 필드(파이프라인 실행 스팬의 경우 **Info** 탭)를 클릭하고 해당 필드에서 패싯을 생성합니다.

   - 필드에 숫자 값이 있는 경우 패싯 또는 측정값을 생성할 수 있습니다.
   - 필드의 값이 문자열인 경우에는 패싯 생성만 가능합니다.

### 패싯 목록에서 패싯 생성 {#creating-facets-from-the-facet-list}

원하는 필드가 있는 파이프라인 실행을 찾을 수 없는 경우 {{< ui >}}\+ Add{{< /ui >}}을(를) 클릭하여 패싯 패널에서 직접 패싯을 생성합니다.

{{< img src="continuous_integration/add_facet.png" alt="패싯 사이드 패널에서 패싯 추가" style="width:30%;">}}

이 패싯의 기본 필드(키) 이름을 다음과 같이 정의합니다.

- 인프라 태그에는 태그 키 이름을 사용합니다.
- 파이프라인 실행 속성에는 `@` 접두사가 붙은 속성 경로를 사용합니다.

현재 뷰 내 파이프라인 실행의 내용에 기반한 자동 완성은 적절한 필드 이름을 정의하는 데 도움을 줍니다. 다만, Datadog에서 아직 일치하는 파이프라인 실행을 수신하지 못한 경우에는 사실상 어떤 값이든 사용할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/monitors/types/ci
[2]: /ko/dashboards/
[3]: /ko/notebooks/
[4]: /ko/continuous_integration/explorer
[5]: /ko/continuous_integration/search
[6]: /ko/continuous_integration/explorer/search_syntax/
[7]: https://app.datadoghq.com/ci/pipeline-executions