---
aliases:
- /ko/product_analytics/analytics_explorer/events
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: 설명서
  text: 이벤트 검색
title: 이벤트 사이드 패널
---
## 개요 {#overview}

Product Analytics Explorer는 개별 이벤트를 사이드 패널 형식으로 표시합니다.

{{< img src="real_user_monitoring/explorer/events/performance_side_panel.png" alt="Performance 탭의 애플리케이션 성능 그래프 및 Core Web Vitals" width="80%" >}}

일반 컨텍스트 정보는 상단에 제공됩니다. 이벤트 내용을 보려면 워터폴까지 스크롤하세요. 

OS, 국가, 코드 버전 등을 포함한 사용자와 애플리케이션에 대한 컨텍스트는 이벤트가 생성될 때 캡처됩니다. 컨텍스트는 이벤트 자체를 의미하기도 하며, 여기에는 이벤트 유형에 특정한 정보가 포함됩니다. 예를 들어, 이벤트 사이드 패널은 뷰 경로를 보여주는 반면 {{< ui >}}Errors{{< /ui >}} 사이드 패널은 오류 메시지를 보여줍니다.

## 이벤트 사이드 패널 {#event-side-panel}

[Analytics Explorer][1]에서 이벤트 사이드 패널을 열려면 {{< ui >}}List{{< /ui >}} 시각화 유형에서 표의 행을 클릭합니다. 또는 {{< ui >}}Show related events{{< /ui >}}을 클릭한 후 표시되는 사이드 패널 목록에서 항목을 클릭합니다. 

이벤트 사이드 패널은 Product Analytics 이벤트와 관련된 모든 정보를 표시합니다. 워터폴은 관련 뷰와 작업을 표시합니다.

## 속성 {#attributes}

Product Analytics는 기본적으로 컨텍스트 정보를 수집합니다. [Global Context API][2]를 사용하여 추가 컨텍스트 속성을 추가할 수도 있습니다.

{{< img src="real_user_monitoring/explorer/events/attributes.png" alt="속성 탭" width="80%" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/product-analytics/explorer
[2]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes