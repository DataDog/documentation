---
aliases:
- /ko/real_user_monitoring/product_analytics/sankey
- /ko/product_analytics/sankey
- /ko/product_analytics/journeys/sankey
- /ko/product_analytics/journeys/pathways
further_reading:
- link: /dashboards/widgets/sankey/
  tag: 설명서
  text: Dashboards에서 Sankey 위젯 빌드
title: 경로
---
Pathways 차트는 애플리케이션 전반의 모든 사용자 여정을 시각화하여 중요 경로를 분석합니다.

{{< img src="/product_analytics/journeys/pathways/pathways_chart.png" alt="앱의 기본 Pathways 다이어그램입니다." style="width:90%;" >}}

각 노드는 사용자가 방문한 뷰 또는 수행한 액션을 나타냅니다. 각 노드의 두께는 해당 이벤트를 수행한 사용자 세션 수를 나타냅니다. 예를 들어, 방문자가 적은 페이지는 방문자가 많은 페이지보다 다이어그램에서 더 얇은 노드로 표시됩니다.

사용자가 세션 중에 동일한 페이지를 방문하거나 동일한 액션을 여러 번 수행하는 경우, 해당 세션은 한 번만 계산됩니다.

뷰, 액션, 사용자 지정 액션은 다이어그램에서 각각 고유한 색상으로 표시되므로 경로의 각 단계에서 이벤트 유형을 식별할 수 있습니다. Views와 Actions 토글을 사용하여 경로 노드로 표시할 이벤트 유형을 제어합니다. 


## Pathways 차트 만들기 {#create-a-pathways-chart}

원하는 뷰나 액션을 중심으로 Pathways 차트를 만든 다음, 사용자가 그 전후에 수행한 단계를 표시할지 선택합니다.

1. {{< ui >}}Product Analytics{{< /ui >}}에서 {{< ui >}}Create New{{< /ui >}} > {{< ui >}}Pathways{{< /ui >}}을 선택합니다.

1. {{< ui >}}Select a step{{< /ui >}} 사용자 여정에서 탐색할 항목을 선택하고, 인접한 드롭다운을 사용하여 해당 항목의 {{< ui >}}before{{< /ui >}} 또는 {{< ui >}}after{{< /ui >}} 단계를 표시합니다.

   <div class="alert alert-tip">Pathways 차트는 <a href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/#wildcards">Datadog 와일드카드</a>를 지원하므로, 다음과 같은 단일 항목으로 여러 뷰나 액션을 일치시킬 수 있습니다. <code>/department/*</code>를 검색하세요.</div>

1. (선택 사항) {{< ui >}}Filter by{{< /ui >}} 기준을 사용하여 국가 또는 장치 유형과 같은 속성을 기반으로 차트 결과를 필터링합니다.

## Pathways 차트 분석 {#analyze-a-pathways-chart}

Pathways 차트를 만들면 다이어그램에 선택한 단계 수에 걸쳐 사용자가 거친 가장 일반적인 경로가 표시됩니다.

각 노드는 이전 단계와 비교하여 해당 뷰나 액션에 도달한 세션의 비율과 수를 보여줍니다. 노드 위로 마우스를 가져가면 정확한 수를 확인할 수 있습니다. 이탈은 선택한 단계 수 내에서 다른 이벤트에 도달하기 전에 중단된 세션을 나타냅니다.

{{< img src="/product_analytics/journeys/pathways/pathways_analysis.png" alt="상위 경로 및 단계 컨트롤, 시간 범위 선택기, 다이어그램 노드, 열린 노드 메뉴, Build Funnel 버튼에 대한 번호가 매겨진 콜아웃이 있는 Pathways 차트입니다." style="width:90%;" >}}

분석하려는 경로에 집중할 수 있도록 다양한 방법으로 Pathways 차트를 구체화할 수 있습니다.

1. 보기 컨트롤을 사용하여 표시할 경로 수와 각 경로에 포함할 단계 수를 변경합니다.

2. 시간 범위 선택기를 사용하여 차트에서 분석할 데이터의 기간을 변경합니다.

3. 노드는 사용자가 방문한 뷰 또는 수행한 액션을 나타냅니다. 노드의 두께는 해당 이벤트를 수행한 세션 수를 반영합니다.

4. 노드를 클릭하여 해당 이벤트에서 어느 방향으로든 새 Pathways 차트를 시작하거나, 표시된 경로에서 노이즈가 많은 이벤트를 숨기거나, Live Feed에서 해당 이벤트의 모든 발생을 보거나, 샘플 세션 재생을 보거나, 히트맵 데이터(View 이벤트만 해당)를 볼 수 있는 옵션 메뉴를 엽니다.

5. {{< ui >}}Build Funnel{{< /ui >}}을 클릭한 다음 포함하려는 노드를 클릭합니다. {{< ui >}}Create Funnel From Selection{{< /ui >}}을 클릭하여 선택 항목을 고정된 순서의 단계를 통한 전환을 추적하는 차트인 [퍼널][1]로 변환합니다.

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/product_analytics/charts/funnel_analysis/