---
aliases:
- /ko/real_user_monitoring/explorer/search/
- /ko/real_user_monitoring/explorer/analytics/
description: 유형, 속성 및 전체 텍스트 쿼리로 RUM 이벤트를 검색하고 필터링하여 사용자 세션, 성능 및 오류를 분석하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/group/
  tag: 설명서
  text: 쿼리된 RUM 이벤트 그룹화
- link: /real_user_monitoring/investigate_problems/explore_retained_data/visualize/
  tag: 설명서
  text: 이벤트에 시각화 적용
title: RUM 이벤트 검색
---
## 개요 {#overview}

오른쪽 상단에서 시간 범위를 적용한 후, RUM 탐색기에서 `key:value` 쌍과 전체 텍스트 검색을 사용하여 이벤트를 찾을 수 있습니다.

## 이벤트 유형 {#event-types}

RUM은 이벤트를 자동으로 캡처하지만, 사용자 지정 이벤트를 캡처할 수도 있습니다. 모든 자동 캡처 및 사용자 지정 이벤트는 [browser][1], [iOS][2], [Android][3] 및 [React Native][4] 애플리케이션에 대해 8가지 이벤트 유형으로 저장되며 검색 가능하도록 인덱싱됩니다.

| 이벤트 유형 | 보존 | 설명                                                                                                                                                                                                                                                               |
|------------|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| 세션    | 30일   | 사용자 세션은 사용자가 웹 애플리케이션 탐색을 시작할 때 시작됩니다. 여기에는 사용자(브라우저, 장치, 지리적 위치 등)에 대한 상위 수준 정보가 포함됩니다. 사용자 세션은 사용자 여정 중에 수집된 모든 RUM 이벤트를 고유한 `session.id` 속성으로 집계합니다. |
| 뷰       | 30일   | 뷰 이벤트는 사용자가 웹 애플리케이션의 페이지를 방문할 때마다 생성됩니다. 사용자가 동일한 페이지에 머무르는 동안 리소스, 긴 작업, 오류 및 작업 이벤트는 `view.id` 속성을 통해 관련 RUM 뷰에 연결됩니다.                                   |
| 작업     | 30일   | RUM 작업 이벤트는 사용자 세션 중의 사용자 상호 작용을 추적하며, 사용자 지정 작업을 모니터링하기 위해 수동으로 전송할 수 있습니다.                                                                                                                                                  |
| 오류      | 30일   | RUM은 브라우저에서 발생하는 모든 프런트엔드 오류를 수집합니다.                                                                                                                                                                                                                 |
| 리소스   | 15일   | 리소스 이벤트는 웹 페이지에 로드된 이미지, XHR, Fetch, CSS 또는 JS 라이브러리에 대해 생성됩니다. 여기에는 상세한 로딩 타이밍 정보가 포함됩니다.                                                                                                                          |
| 긴 작업  | 15일   | 긴 작업 이벤트는 브라우저에서 메인 스레드를 50ms 초과하여 차단하는 모든 작업에 대해 생성됩니다.                                                                                                                                                                |
| Vital      | 15일   | 사용자 지정 기간 Vital마다 Vital 이벤트가 생성됩니다.                                                                                                                                                                                                                |
| 작업  | 15일   | 작업 이벤트는 사용자 여정의 중요한 단계를 시작부터 성공 또는 실패까지 추적합니다. [중요 작업 모니터링][10]을 참조하세요.                                                                                                                                   |

RUM 이벤트를 검색하려면 검색창 왼쪽에 있는 드롭다운 메뉴에서 이벤트 유형을 선택하세요. 

{{< img src="real_user_monitoring/explorer/search/rum-explorer-search-4.png" alt="RUM Explorer" style="width:100%;">}}

## 검색 쿼리 {#search-query}

지난 하루 동안 실제 사용자가 특정 애플리케이션에서 생성한 세션을 필터링하려면 상단 탐색 메뉴에서 애플리케이션 선택기를 사용한 다음 `@session.type:user`과 같은 사용자 지정 쿼리를 생성하고 시간 범위를 `1d`로 설정하세요.

**참고:** 쿼리에 패싯을 포함하는 경우 먼저 패싯을 생성해야 합니다.

### 검색 구문 {#search-syntax}

RUM 이벤트 검색 및 시간 프레임 사용에 대한 자세한 내용은 [검색 구문][5] 및 [사용자 지정 시간 프레임][6]을 참조하십시오.

## 패싯 및 측정값 설정 {#setup-facets-and-measures}

모든 RUM 이벤트에는 RUM SDK에 의해 자동으로 수집되는 속성과 [이벤트 사이드 패널][7]에 표시되는 사용자 지정 속성이 포함되어 있습니다. 

대부분의 자동 수집 속성에는 패싯이 있습니다. 패싯이 없는 경우에도 사용자 지정 이벤트 속성을 검색할 수 있습니다. 사용자 지정 속성에 대한 패싯 또는 측정값을 생성하면 검색 및 [시각화][8]에서 자동 완성, 값 제안, 패싯 설명 및 유효성 검사를 활용할 수 있습니다.

### 패싯 {#facets}

패싯은 속성이나 태그의 모든 고유 멤버를 표시하며, 표시된 RUM 이벤트 수와 같은 기본 분석을 제공합니다. 패싯을 사용하면 주어진 속성을 기반으로 데이터 세트를 피벗하거나 필터링할 수 있습니다. 값을 선택하면 검색창에 필터가 적용됩니다.

{{< img src="real_user_monitoring/explorer/rum-facet-3.png" alt="이벤트 목록 왼쪽에 있는 패싯 목록" style="width:90%;">}}

패싯을 생성하려면 [이벤트 사이드 패널][7]에서 속성을 찾아 클릭하세요. 이렇게 하면 사이드 패널의 값에 대한 속성 섹션(예: 'Country subdivision')이 생성됩니다.

{{< img src="real_user_monitoring/explorer/create_facet.png" alt="패싯 생성" style="width:40%;">}}

왼쪽 사이드 패널에서 {{< ui >}}\+ Add{{< /ui >}}을 클릭한 다음 패싯 경로를 입력하거나 선택하여 세션의 메타데이터를 패싯(예: Virginia)으로 만들 수도 있습니다.

{{< img src="real_user_monitoring/explorer/create-facet-3.png" alt="패싯 목록에서 +Add 버튼을 사용하여 패싯 생성" style="width:40%;">}}

{{< ui >}}Advanced options{{< /ui >}}을 클릭하여 다른 표시 이름, 유형, 그룹 또는 설명을 제공하는 등 패싯을 추가로 사용자 지정할 수 있습니다.

{{< img src="real_user_monitoring/explorer/create-facet-2.png" alt="새 패싯에 대한 고급 옵션" style="width:40%;">}}

속성 값은 모든 새 뷰에 저장됩니다. 검색 창, {{< ui >}}Facets{{< /ui >}} 패널 및 [시각화][8]에서 이러한 속성에 액세스할 수 있습니다.

### 측정값 {#measures}

측정값은 RUM 이벤트에 포함된 수치 값을 가진 속성입니다.

측정값을 생성하려면 [이벤트 사이드 패널][7]에서 수치 속성을 찾아 클릭하세요.

{{< img src="real_user_monitoring/explorer/create_measure.png" alt="측정값 만들기" style="width:40%;">}}

이 속성의 값은 모든 새 RUM 이벤트에 저장됩니다. 검색 창, {{< ui >}}Facets{{< /ui >}} 패널 및 [시각화][8]에서 이러한 속성에 액세스할 수 있습니다.

{{< img src="real_user_monitoring/explorer/edit_measure.png" alt="측정값 편집" style="width:40%;">}}

모든 측정값에는 [RUM 탐색기][9]의 열과 [시각화][8]에 표시되는 단위가 있습니다. 

## 패싯 검색 {#search-for-facets}

특정 속성을 검색하려면 [패싯으로 추가](#facets)한 다음 검색 쿼리에 `@` 값을 입력하세요. 이는 패싯을 검색하고 있음을 지정합니다.

예를 들어 패싯 이름이 **url**이고 **url** 값 `www.datadoghq.com`에 대해 필터링하려면 `@url:www.datadoghq.com` 값을 입력하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=android
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /ko/real_user_monitoring/setup/install/?platform=react_native
[5]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
[6]: /ko/dashboards/guide/custom_time_frames
[7]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/events/
[8]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[9]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[10]: /ko/real_user_monitoring/track_critical_operations/