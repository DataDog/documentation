---
aliases:
- /ko/real_user_monitoring/dashboards
- /ko/real_user_monitoring/platform/dashboards/
description: 기본 제공 RUM 대시보드를 사용하여 애플리케이션의 데이터 및 성능에 대해 자세히 알아보세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM Explorer에 대해 자세히 알아보기
- link: https://www.datadoghq.com/blog/datadog-geomaps/
  tag: 블로그
  text: 지오맵을 사용하여 위치별로 앱 데이터 시각화하기
- link: https://www.datadoghq.com/blog/datadog-executive-dashboards
  tag: 블로그
  text: Datadog으로 효과적인 임원 대시보드 설계하기
title: RUM Dashboards 사용
---
## 개요 {#overview}

RUM 애플리케이션을 생성하면 Datadog은 [데이터를 수집][1]하고 애플리케이션의 성능, 오류, 리소스 및 사용자 세션에 대한 대시보드를 생성합니다. 

{{< img src="real_user_monitoring/dashboards/rum-dashboards-performance-summary.png" alt="RUM 애플리케이션 개요 페이지" style="width:90%;" >}}

[{{< ui >}}Dashboard List{{< /ui >}}][2]의 검색 쿼리에서 `RUM`로 필터링하거나 애플리케이션 요약 페이지({{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Performance Summary{{< /ui >}} 및 {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Product Analytics{{< /ui >}} > {{< ui >}}Analytics Summary{{< /ui >}})에서 RUM 대시보드에 액세스하세요.

{{< img src="real_user_monitoring/dashboards/available-rum-dashboards.png" alt="기본 제공 RUM Dashboards" style="width:90%;" >}}

{{< whatsnext desc="다음과 같은 기본 제공 RUM 대시보드를 탐색할 수 있습니다." >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/performance" >}}<u>성능 Dashboards</u>: 웹사이트/앱 성능 및 인구 통계에 대한 전체적인 보기를 확인합니다. {{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/testing_and_deployment" >}}<u>테스트 및 배포 Dashboards</u>: 브라우저 테스트의 애플리케이션 커버리지를 평가하고 RUM 및 Synthetics 데이터를 사용하여 추적할 애플리케이션 내 인기 요소를 식별합니다. {{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/usage" >}}<u>사용량 Dashboards</u>: 불만족 신호를 포함하여 RUM 애플리케이션에 대한 사용자 세션 및 사용량 데이터를 분석합니다. {{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/errors" >}}<u>오류 Dashboards</u>: 브라우저 및 장치 유형별로 사용자 콘솔에 나타나는 오류를 관찰합니다. {{< /nextlink >}}
{{< /whatsnext >}}

## RUM 대시보드와 상호 작용 {#interact-with-rum-dashboards}

[대시보드][3]를 복제하고 사용자 지정하여 [RUM Explorer][4]에서 애플리케이션 데이터를 탐색할 수 있습니다.

### 템플릿 변수 {#template-variables}

생성된 RUM 대시보드에는 기본 템플릿 변수 세트가 자동으로 포함됩니다. 템플릿 변수 드롭다운을 사용하여 값을 선택하고 검색 범위를 좁히세요. 자세한 내용은 [템플릿 변수][5] 설명서를 참조하세요.

### RUM 이벤트 보기 {#view-rum-events}

개별 이벤트를 탐색하려면 그래프를 클릭한 다음 {{< ui >}}View RUM events{{< /ui >}}을 클릭하세요. 그러면 미리 선택된 검색 필터가 적용된 RUM Explorer로 리디렉션됩니다.

{{< img src="real_user_monitoring/dashboards/rum-view-events-2.mp4" alt="RUM 이벤트 보기" video=true style="width:80%;" >}}

### 대시보드 사용자 지정 {#customize-dashboards}

RUM 대시보드를 복제하려면 {{< ui >}}Settings{{< /ui >}} 아이콘을 클릭하고 {{< ui >}}Clone dashboard{{< /ui >}} 항목을 선택하세요. 더 많은 위젯, 파워팩 또는 앱을 추가하려면 맨 아래까지 스크롤하여 {{< ui >}}\+{{< /ui >}} 아이콘을 클릭하세요. 

템플릿 변수를 수정하고 [저장된 뷰][6]를 만들 수도 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/data_collected/
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /ko/dashboards/
[4]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/
[5]: /ko/dashboards/template_variables
[6]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/