---
aliases:
- /ko/real_user_monitoring/explorer/visualize/
description: RUM 데이터를 사용하여 목록, 시계열, 표, 그래프를 포함한 시각화 자료를 생성하여 성능 및 사용자 행동 추세를 분석하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: 설명서
  text: 이벤트 검색
title: 시각화
---
## 개요 {#overview}

시각화는 [RUM Explorer][1]에 표시되는 필터 및 집계의 결과를 정의합니다. 검색 쿼리에서 필요한 정보를 표시하려면 적절한 시각화 유형을 선택하세요.

## 목록 {#lists}

목록은 페이지별로 표시되는 이벤트 결과로, 개별 결과가 중요할 때 유용합니다. 목록을 사용하기 위해 일치하는 결과를 정의하는 요소에 대한 사전 지식은 필요하지 않습니다.

{{< img src="real_user_monitoring/explorer/visualize/rum_explorer_lists-1.mp4" alt="RUM Explorer의 목록" video="true" style="width:70%;" >}}

검색하는 정보는 열에 표시됩니다. 다음 항목을 관리할 수 있습니다.

- 첫 번째 행에 사용 가능한 상호 작용이 표시된 표. 열을 정렬, 재배치 및 제거할 수 있습니다.
- 왼쪽의 패싯 패널 또는 오른쪽의 RUM [이벤트 사이드 패널][2]. 필드에 대한 열을 추가할 수 있습니다. 

기본적으로 목록 시각화의 RUM 이벤트는 타임스탬프별로 정리되며, 가장 최근 이벤트가 먼저 나열됩니다. 패싯 등을 사용하여 원하는 방식으로 이벤트를 정렬할 수 있습니다. 측정값의 최저 또는 최고 값을 가진 RUM 이벤트를 먼저 표시한 다음, 패싯의 고유 값에 대해 이벤트를 사전순으로 정렬하세요. 이렇게 하면 패싯에 따라 열이 정렬됩니다.

열에 속성과 태그를 추가할 수 있지만, Datadog은 먼저 [패싯을 선언][3]했다면 표를 정렬할 것을 권장합니다. 표의 항목에 대한 사용자 지정 속성 값을 보려면 열에 패싯으로 지정되지 않은 속성을 추가할 수 있지만, 해당 열은 올바르게 정렬되지 않을 수 있습니다.

RUM 이벤트 표 구성은 문제 해결 컨텍스트의 추가 요소와 함께 [Saved Views][4]에 저장됩니다.

### 목록 위젯 {#list-widget}

[대시보드의 목록 위젯][8]은 RUM 데이터를 포함하여 지정된 데이터 소스에 대한 개별 이벤트를 보여줍니다. 목록 위젯을 사용하여 대시보드에서 특정 페이지의 모든 오류와 같은 RUM 이벤트를 볼 수 있습니다. 

대시보드 외에도 목록 위젯을 Notebooks에서 사용할 수 있으므로 보고서 및 조사 작업의 일부로 RUM 이벤트를 추가할 수 있습니다. 

## 시계열 {#timeseries}

선택한 기간 동안 단일 측정값(또는 [패싯][5]의 고유 값 수)의 변화를 시각화하고, 필요한 경우 사용 가능한 [패싯][5]별로 분할하세요.

{{< img src="real_user_monitoring/explorer/visualize/timeseries-2.png" alt="RUM Explorer의 시계열 그래프" style="width:90%;" >}}

시계열 그래프는 지난 하루 동안 모든 뷰 경로에 대해 Shopist 애플리케이션의 페이지 뷰 수 변화를 나타냅니다.

다음과 같은 추가 표시 옵션을 선택할 수 있습니다.

- 표시: 결과는 막대(개수 및 고유 개수에 권장), 선(통계 집계에 권장), 영역으로 표시되며 여러 색상 세트를 사용할 수 있습니다.
- 롤업 간격: 막대를 구성하는 버킷의 너비를 결정합니다.

## 상위 목록 {#top-list}

선택한 측정값을 기준으로 패싯의 상위 값을 시각화하세요.

{{< img src="real_user_monitoring/explorer/visualize/top-list-2.png" alt="RUM Explorer의 상위 목록 막대 그래프" style="width:90%;" >}}

상위 목록에는 지난 하루 동안 Shopist 웹사이트를 방문하는 데 사용된 상위 브라우저가 포함되어 있습니다.

## 중첩 표 {#nested-tables}

선택한 [측정값][5](목록에서 선택한 첫 번째 측정값)을 기준으로 최대 3개의 [패싯][5]에서 상위 값을 시각화하고, 중첩 표에 표시되는 요소의 추가 측정값을 표시하세요. 검색 쿼리를 업데이트하거나 두 차원에 해당하는 RUM 이벤트를 조사하세요.

* 측정값이 여러 개일 경우 첫 번째 측정값에 따라 상단 또는 하단 목록이 결정됩니다.
* 상위 또는 하위 일부 항목만 표시되므로 소계는 그룹 내 값의 실제 총계와 다를 수 있습니다. 이 차원에 대한 null 또는 빈 값의 이벤트는 하위 그룹으로 표시되지 않습니다.

 **참고**: 단일 측정값과 단일 차원에 사용되는 표 시각화는 표시 방식만 다를 뿐 [상위 목록](#top-list)과 동일합니다.

 다음 RUM 분석 표는 지난 하루 동안 브라우저별로 그룹화된 **두 국가**(미국 및 일본)의 **상위 5개 URL 경로**를 보여줍니다.

{{< img src="real_user_monitoring/explorer/visualize/nested-table-4.png" alt="RUM Explorer의 중첩 표" style="width:90%;">}}

## 분포 {#distributions}

선택한 기간 동안 측정 속성의 분포를 표시하여 값의 변동을 확인할 수 있습니다. 

{{< img src="real_user_monitoring/explorer/visualize/distribution-2.png" alt="RUM Explorer의 분포 그래프" style="width:90%;">}}

분포 그래프는 Shopist 랜딩 페이지의 사용자 경험을 측정하는 Largest Contentful Paint의 분포를 표시합니다. 

## 지리적 맵 {#geomaps}

단일 [측정값][5](또는 [패싯][5]의 고유 값 개수)을 세계 지도에 시각화하세요.

{{< img src="real_user_monitoring/explorer/visualize/geomap-2.png" alt="RUM Explorer의 지리적 맵" style="width:90%;">}}

RUM Analytics 지리적 맵은 지난 하루 동안의 **Largest Contentful Paint** 제75백분위수를 보여줍니다.

## 퍼널 {#funnels}

퍼널 분석을 이용하면 주요 워크플로 전반의 전환율을 추적하여 엔드투엔드 사용자 워크플로에서 발생하는 병목 현상을 파악하고 이를 해결할 수 있습니다. 구체적으로 다음을 할 수 있습니다.

- 웹사이트 성능 저하로 인해 특정 지점에서 고객이 이탈하는지 확인
- 새로운 기능이 구축되고 시간이 지남에 따라 전환율이 어떻게 변화하는지 추적
- 워크플로에 새 단계를 추가하면 이탈률에 어떤 영향을 미치는지 측정

**참고**: 전환율은 전체 웹사이트 방문자 중 원하는 목표(전환)를 달성한 방문자의 비율입니다.

### 퍼널 구축 {#build-a-funnel}

퍼널을 구축하려면 시작 뷰 또는 작업을 선택하고 더하기 아이콘을 클릭하여 추가 단계를 구축하세요. 드래그 앤 드롭 기능을 사용하여 단계를 이동할 수도 있습니다.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-building-a-funnel-1.mp4" alt="검색을 통한 네트워크 맵 필터링" video=true >}}

### 제안된 다음 단계 {#suggested-next-steps}

시작 지점은 알고 있지만 사용자가 다음에 무엇을 했는지 확실하지 않은 경우, {{< ui >}}Search for View or Action Name{{< /ui >}}이라고 표시된 검색 입력 상자를 클릭하여 제안된 다음 단계를 확인하세요. 이 입력 상자는 사용자가 일반적으로 다음에 보고 수행하는 가장 일반적인 **뷰** 및 **작업**을 자동으로 로드합니다. 이를 통해 사용자가 순차적으로 이동하는 경로를 파악하여 퍼널을 더 빠르게 구축할 수 있습니다.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-suggested-next-steps-1.png" alt="퍼널 구축" style="width:90%;" >}}

**참고**: 퍼널의 두 단계 사이에서 발생하는 모든 작업이나 뷰는 단계별 또는 전체 전환율에 영향을 주지 않습니다. 주어진 세션에서 1단계와 2단계가 최소 한 번 올바른 순서로 발생하기만 하면 단일 전환 세션으로 간주됩니다.

### 필터링 {#filtering}

퍼널을 구성할 때 [기본 속성][2](코어, 장치, 운영 체제, 지리적 위치 및 사용자)과 [세션별][3] 속성을 추가하여 데이터를 더 자세히 분석할 수 있습니다. {{< ui >}}Add Filter{{< /ui >}} 버튼을 클릭하여 사용 가능한 전체 속성 목록을 확인하세요.

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-filtering.png" alt="퍼널 구성 시 속성을 사용한 정보 필터링" style="width:80%;" >}}

### 퍼널 분석 {#analyze-your-funnel}

퍼널을 구축한 후 {{< ui >}}View Funnel Insights{{< /ui >}} 항목을 클릭하여 성능 및 사용자 행동 추세에 대한 상관 데이터를 제공하는 {{< ui >}}Funnel Analysis{{< /ui >}} 패널을 엽니다. 이 정보는 전환율을 이해하는 데 도움이 됩니다.

- 상위 수준의 추세를 파악하려면 전체 워크플로의 엔드투엔드 전환율과 개별 단계 간 전환율 및 이탈률을 확인할 수 있습니다. 전환한 사용자와 이탈한 사용자의 상황이 어떤지 이해하고 싶다면 각 케이스에 대해 [Session Replay][4]를 시청할 수 있습니다.

  {{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-analyzing-funnel.jpg" alt="Funnel Insights 패널을 사용한 성능 및 사용자 행동 추세 검토" style="width:90%;" >}}

- {{< ui >}}Performance{{< /ui >}} 섹션에서는 성능 저하가 전환에 영향을 미쳤을 수 있는지 파악할 수 있습니다. 해당 페이지의 로드 시간과 전환율 간의 상관관계를 보여주는 그래프를 확인하고, 해당 페이지에서 [Error Tracking][5]으로 감지된 문제가 발생했는지도 확인할 수 있습니다.
- {{< ui >}}User Behavior{{< /ui >}} 섹션에서는 평균 좌절감 발생 횟수([좌절감 신호][6] 기준)를 전환율과 비교하고, 개별 동작에서 감지된 좌절감 신호를 추가로 분석할 수 있습니다. 이 섹션 옆에는 특정 국가별 전환율과 이탈률을 보여주는 차트가 있어 지리적 영역이 사용자의 전환에 영향을 미치는지 파악할 수 있습니다. 

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-user-behavior.jpg" alt="퍼널 분석 내 사용자 행동 섹션" style="width:90%;" >}}

## 파이 차트 {#pie-charts}
파이 차트를 사용하면 전체 대비 데이터의 비율을 구성하고 표시할 수 있습니다. 로그 데이터 내의 서비스, 사용자, 호스트, 국가 등과 같은 다양한 차원 간의 관계를 비교할 때 유용합니다.

다음 파이 차트는 **View Path**별 백분율 구성을 보여줍니다.

{{< img src="real_user_monitoring/explorer/visualize/pie-chart.png" alt="RUM Explorer의 파이 차트" style="width:90%;">}}

## 관련 이벤트 {#related-events}

모든 시각화에서 그래프의 일부를 선택하거나 그래프를 클릭하여 확대하거나 선택 항목에 해당하는 이벤트 목록을 확인하세요.

{{< img src="real_user_monitoring/explorer/visualize/related-events-2.png" alt="그래프 클릭 시 이용 가능한 관련 이벤트 링크" width="90%" >}}

나머지 시각화 옵션에서는 그래프를 클릭한 다음 {{< ui >}}View events{{< /ui >}} 항목을 클릭하여 선택 항목에 해당하는 이벤트 목록을 확인하세요. 

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/events/
[3]: /ko/logs/explorer/facets/
[4]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/
[5]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/search#setup-facets-and-measures
[6]: /ko/notebooks
[8]: /ko/dashboards/widgets/list/