---
aliases:
- /ko/real_user_monitoring/explorer/
- /ko/real_user_monitoring/rum_explorer
description: RUM 데이터를 탐색하고 분석하여 성능 문제를 조사하고, 사용자 세션을 탐색하며, 애플리케이션 오류를 해결하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: 설명서
  text: RUM Explorer의 검색에 대해 자세히 알아보기
- link: https://www.datadoghq.com/blog/core-web-vitals-monitoring-datadog-rum-synthetics/#what-are-the-core-web-vitals
  tag: 블로그
  text: RUM으로 Core Web Vitals 모니터링
- link: https://www.datadoghq.com/blog/modern-frontend-monitoring/
  tag: 블로그
  text: 단일 페이지 애플리케이션 모니터링 시작
- link: https://www.datadoghq.com/blog/rum-apm-retention-filters
  tag: 블로그
  text: 보존 필터로 프런트엔드 및 백엔드 데이터 통합 및 상호 연결
title: 보존된 데이터 탐색
---
## 개요 {#overview}

[Real User Monitoring (RUM) Explorer][1]를 사용하면 애플리케이션에서 수집된 데이터와 RUM 이벤트에 대한 세부 정보를 검토할 수 있습니다.

다음을 수행할 수 있습니다.

- [세션 연속성][2]을 사용하여 동일한 사용자의 세션 간 이동을 포함해 사용자 세션을 탐색하세요.
- 뷰, 리소스 또는 작업에 영향을 미치는 성능 문제를 조사하세요.
- 애플리케이션 오류와 긴 작업의 문제를 해결하세요.

{{< img src="real_user_monitoring/explorer/rum-explorer-2.png" alt="RUM Explorer" style="width:95%;" >}}

## 애플리케이션별 보기 {#view-by-application}

상단 탐색 메뉴의 애플리케이션 선택기를 사용하여 특정 애플리케이션을 선택하고 해당 애플리케이션의 모든 RUM 데이터를 확인하세요.

{{< img src="real_user_monitoring/explorer/application-selector-2.png" alt="애플리케이션 선택기를 클릭하여 특정 애플리케이션의 모든 RUM 데이터를 확인하세요." style="width:95%;" >}}

## 검색 및 필터링 {#search-and-filter}

[RUM Explorer][1]의 검색창에 입력하고 시각화 유형을 선택하여 RUM 이벤트를 검색하고 필터링하세요. 관심 있는 이벤트의 하위 집합을 좁히거나 넓히고, 초점을 다른 하위 집합으로 옮길 수 있습니다.
자동 완성 제안을 사용하여 패싯과 최근 쿼리를 확인하세요.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search/" >}}
    <h3>Search RUM Events</h3>
    Search and filter RUM events by type, attributes, and full-text queries.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/" >}}
    <h3>Search Syntax</h3>
    Create queries and use facets to search RUM data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/group/" >}}
    <h3>Group RUM Events</h3>
    Aggregate events into higher-level entities to identify patterns.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/visualize/" >}}
    <h3>Visualize</h3>
    Apply visualizations to your filters and aggregations.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/events/" >}}
    <h3>Events Side Panel</h3>
    Investigate the details of an individual RUM event.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/" >}}
    <h3>Saved Views</h3>
    Save and reuse queries, visualizations, and facets.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/export/" >}}
    <h3>Export RUM Events and Graphs</h3>
    Export RUM events and graphs for reporting and sharing.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/investigate_problems/explore_retained_data/watchdog_insights/" >}}
    <h3>Watchdog Insights for RUM</h3>
    Surface automatically detected anomalies in your RUM data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/sessions
[2]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/events/#navigate-between-user-sessions