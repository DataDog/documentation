---
aliases:
- /ko/real_user_monitoring/explorer/watchdog_insights/
description: Watchdog Insights를 사용하여 RUM 애플리케이션의 문제를 조사하는 방법을 알아보세요.
further_reading:
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: 블로그
  text: RUM을 통한 Core Web Vitals 모니터링
- link: https://www.datadoghq.com/blog/datadog-mobile-rum/
  tag: 블로그
  text: Datadog Mobile RUM을 통한 모바일 사용자 경험 개선
- link: /watchdog/insights
  tag: 설명서
  text: Watchdog Insights 개요
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: 설명서
  text: RUM Explorer 검색 방법
title: Watchdog Insights for RUM
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)은 RUM Explorer에서 상황별 인사이트를 통해 문제의 근본 원인을 파악할 수 있도록 Watchdog Insights를 제공합니다. Watchdog Insights는 일부 사용자에게 영향을 미치는 이상치와 잠재적인 성능 병목 현상을 제시하여 전문 지식과 직관을 보완합니다. 

자세한 내용은 [Watchdog Insights][1]를 참조하세요.

## 수집된 인사이트 탐색 {#explore-collected-insights}

분홍색 Watchdog Insights 배너가 [RUM Explorer][2]에 나타나며 특정 기간 동안의 검색 쿼리에 대한 인사이트를 표시합니다. 이 예시는 Watchdog Insights가 `view.url_host:www.shopist.io`의 배포된 애플리케이션 인스턴스에서 주어진 시간 범위(예: 지난 하루) 동안 일정 수의 오류를 일으킨 문제를 어떻게 찾아내는지 보여줍니다.

{{< img src="real_user_monitoring/explorer/watchdog_insights/overview.png" alt="RUM Explorer의 Watchdog Insights 배너 카드" style="width:100%;" >}}

[오류](#error-outliers) 또는 [지연 시간 이상치](#latency-outliers)를 클릭하여 사이드 패널에 포함된 시각화와 상호 작용하고 영향을 받는 이벤트 목록에서 뷰를 찾으세요. {{< ui >}}View all{{< /ui >}}를 클릭하여 사이드 패널에서 확인해야 할 모든 오류 이상치를 살펴보세요. 

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_m_card-3.png" alt="RUM Explorer의 오류 이상치 배너 카드 및 사이드 패널 카드 뷰" style="width:100%;" >}}

배너의 카드 위에 마우스를 올리고 {{< ui >}}Filter on Insight{{< /ui >}}을 클릭하여 인사이트에서 포착된 이상 동작을 검색 쿼리에 추가하세요. 예를 들어, 특정 뷰 경로 또는 `North America`와 같은 특정 대륙에 집중할 수 있습니다. 

{{< ui >}}View in Analytics{{< /ui >}}을 클릭하여 {{< ui >}}Group into fields{{< /ui >}} 수식을 자동으로 설정하고 검색 쿼리 아래에서 {{< ui >}}Visualize as{{< /ui >}} 유형을 선택하여 카드의 이상치 동작을 반영하세요. 예를 들어, 검색 수식에서 `synthetics.test_id`을 사용하여 Synthetic 테스트의 비정상적으로 높은 오류율에 대한 시계열 그래프를 만들고 이를 모니터나 대시보드로 내보낼 수 있습니다.

## 오류 이상치 {#error-outliers}

오류 이상치는 현재 검색 쿼리와 일치하는 오류의 특성을 포함하는 [패싯 태그 또는 속성][3]과 같은 필드를 표시합니다. 오류에서 통계적으로 과도하게 나타나는 `key:value` 쌍은 문제의 근본 원인에 대한 힌트를 제공할 수 있습니다. 오류 이상치의 일반적인 예로는 `env:staging`, `version:1234` 및 `browser.name:Chrome`가 있습니다.

{{< ui >}}banner card{{< /ui >}} 보기에서 다음을 확인할 수 있습니다:

* 필드 이름
* 필드가 기여하는 전체 오류 및 전체 RUM 이벤트의 비율
* 관련 태그

{{< ui >}}full side panel{{< /ui >}}에서 필드가 포함된 RUM 오류의 총 수에 대한 시계열 그래프와 영향 원형 차트, 그리고 해당 필드가 포함된 RUM 이벤트 목록을 확인할 수 있습니다.

{{< img src="real_user_monitoring/explorer/watchdog_insights/error_outlier_side_panel-1.png" alt="오류 이상치 전체 사이드 패널" style="width:100%;" >}}

## 지연 시간 이상치 {#latency-outliers}

지연 시간 이상치는 현재 검색 쿼리와 일치하는 성능 병목 현상과 관련된 [패싯 태그 또는 속성][3]과 같은 필드를 표시합니다. 기준선보다 성능이 저조한 `key:value` 쌍은 실제 사용자 하위 집합 간의 성능 병목 현상에 대한 힌트를 제공할 수 있습니다.

지연 시간 이상치는 First Contentful Paint, First Input Delay, Cumulative Layout Shift 및 [로드 시간][5]과 같은 [Core Web Vitals][4]에 대해 계산됩니다. 자세한 내용은 [페이지 성능 모니터링][4]을 참조하세요.

{{< ui >}}banner card{{< /ui >}} 보기에서 다음을 확인할 수 있습니다:

* 필드 이름
* 해당 필드가 포함된 성능 텔레메트리 값과 나머지 데이터의 기준선

{{< ui >}}full side panel{{< /ui >}}에서 `p50`, `p75`, `p99` 및 `max` 간격의 X축으로 표시된 성능 텔레메트리의 시계열 그래프와 해당 필드가 포함된 RUM 이벤트 목록을 확인할 수 있습니다. 

{{< img src="real_user_monitoring/explorer/watchdog_insights/latency_outlier_side_panel-1.png" alt="지연 시간 이상치 전체 사이드 패널 보기" style="width:100%;" >}}

이 시계열 그래프에서 성능 문제의 근본 원인에 대한 조사를 시작할 수 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/watchdog/insights/
[2]: /ko/real_user_monitoring/investigate_problems/explore_retained_data
[3]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/search/#facets
[4]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#event-timings-and-core-web-vitals
[5]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#view-loading-time