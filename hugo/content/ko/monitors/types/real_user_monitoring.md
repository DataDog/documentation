---
aliases:
- /ko/monitors/monitor_types/real_user_monitoring
- /ko/monitors/create/types/real_user_monitoring/
description: RUM 데이터를 사용하여 웹 및 모바일 애플리케이션에서 실제 사용자가 경험하는 성능과 오류를 모니터링하고 고객 경험을 개선하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM 데이터 탐색
- link: /monitors/notify/
  tag: 설명서
  text: 모니터 알림 설정하기
- link: /monitors/downtimes/
  tag: 설명서
  text: 모니터 뮤트를 위한 가동 중지 예약
- link: /monitors/status/
  tag: 설명서
  text: 모니터 상태 점검하기
title: RUM 모니터
---
## 개요 {#overview}

Datadog의 [Real User Monitoring(RUM)][1]은 웹 및 모바일 애플리케이션에서 개별 사용자 활동을 실시간으로 파악할 수 있게 해줍니다. 성능 추적, 오류 관리, 분석 및 지원 사용 사례를 다룹니다. [RUM without Limits™][8]를 사용하면 메트릭 기반 모니터를 사용하여 샘플링되지 않은 전체 트래픽에 대해 경보를 설정할 수 있으며, 15개월 분량의 데이터를 통해 이상 탐지와 같은 고급 경보 조건을 설정할 수 있습니다.

조직에 RUM을 활성화한 후 RUM 모니터를 생성하여 특정 RUM 이벤트 유형이 주어진 기간 동안 미리 정의된 임계값을 초과할 때 경보를 받을 수 있습니다.

## RUM 모니터 생성 {#create-a-rum-monitor}

Datadog에서 RUM 모니터를 생성하려면 먼저 {{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > [{{< ui >}}Real User Monitoring{{< /ui >}}][2]로 이동하세요.

<div class="alert alert-info">계정당 RUM 모니터는 기본적으로 1000개로 제한됩니다. 이 제한에 도달한 경우 <a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">다중 경보</a>를 사용하거나 <a href="/help/">Contact Support</a>를 이용하는 것을 고려하세요.</div>

다음으로, 다음 방법 중 하나를 선택하여 모니터를 생성하세요.

- {{< ui >}}Start with a template{{< /ui >}}: Datadog은 오류율, 성능 필수 지표, 가용성 검사와 같은 일반적인 RUM 모니터링 시나리오를 위한 여러 사전 구축된 템플릿을 제공합니다. [전체 템플릿 갤러리][9]를 탐색하여 시작하세요.
- {{< ui >}}Build a custom monitor{{< /ui >}}: 기본 제공 메트릭 또는 사용자 지정 메트릭 중에서 선택한 다음 애플리케이션, 특정 페이지 또는 뷰로 범위를 지정하세요.

### 검색 쿼리 정의 {#define-the-search-query}

검색 필터를 확장하면 검색창 위의 그래프가 업데이트됩니다.

1. [RUM 탐색기 검색][3]과 동일한 논리를 사용하여 검색 쿼리를 구성하세요.
2. [전체 트래픽 메트릭 또는 보존된 이벤트][10]를 모니터링하도록 선택하세요.
3. RUM 이벤트 수, [패싯][4] 또는 [측정값][5]을 모니터링하도록 선택하세요.
    * {{< ui >}}Monitor over a RUM event count{{< /ui >}}: 검색 창(선택 사항)을 사용하고 패싯이나 측정값을 **선택하지** 마세요. Datadog은 선택한 시간 범위 동안의 RUM 이벤트 수를 평가한 다음 임계값 조건과 비교합니다.
    * {{< ui >}}Monitor over a facet{{< /ui >}}: [패싯][4]을 선택하면 모니터가 패싯의 {{< ui >}}Unique value count{{< /ui >}}에 대해 경보를 울립니다.
    * {{< ui >}}Monitor over measure{{< /ui >}}: [측정값][5]을 선택하면 모니터가 RUM 패싯의 수치 값에 대해 경보를 울립니다(메트릭 모니터와 유사). 집계 유형(`min`, `avg`, `sum`, `median`, `pc75`, `pc90`, `pc95`, `pc98`, `pc99` 또는 `max`)을 선택합니다.
4. RUM 이벤트를 여러 차원별로 그룹화합니다(선택 사항).
  쿼리와 일치하는 모든 RUM 이벤트는 최대 4개의 패싯 값을 기준으로 그룹으로 집계됩니다. 차원이 여러 개인 경우 먼저 첫 번째 차원을 기준으로 상위 값을 결정하고, 그 상위 값 내에서 두 번째 차원의 상위 값을 결정하는 방식으로 마지막 차원까지 순차적으로 결정합니다. 차원 제한은 전체 차원 수에 따라 달라집니다.
   * **1개 패싯**: 상위 1,000개 값
   * **2개 패싯**: 패싯당 상위 30개 값(최대 900개 그룹)
   * **3개 패싯**: 패싯당 상위 10개 값(최대 1,000개 그룹)
   * **4개 패싯**: 패싯당 상위 5개 값(최대 625개 그룹)

5. 여러 쿼리를 추가하고 수식 및 함수를 적용합니다(선택 사항).

    * **여러 쿼리**: {{< ui >}}Add Query{{< /ui >}}을 클릭하여 서로 다른 여러 RUM 데이터 세트 간의 관계를 분석합니다.
    * **수식 및 함수**: 원하는 쿼리를 추가한 후 {{< ui >}}Add Function{{< /ui >}} 아이콘을 클릭하여 수학적 계산을 추가합니다. 아래 예시는 수식 `(a/b)*100`를 사용하여 장바구니 페이지의 오류율을 계산합니다.

   {{< img src="monitors/monitor_types/rum/rum_multiple_queries_3.png" alt="장바구니 페이지의 오류율에 대해 경보를 울리도록 구성된 모니터입니다. 이 모니터에는 두 개의 쿼리(a 및 b)가 있으며 (a/b)*100 수식이 포함되어 있습니다." style="width:80%;" >}}

   선택적으로 [사용자 지정 일정][12]을 추가하여 특정 평가 시간을 설정하고 모니터의 평가 빈도를 제어할 수 있습니다.

### 경보 조건 설정 {#set-alert-conditions}

메트릭이 임계값을 넘을 때마다 경보가 트리거됩니다.

* 메트릭이 `above`, `above or equal to`, `below` 또는 `below or equal to`일 때 트리거됩니다.
* 지난 `5 minutes`, `15 minutes`, `1 hour` 또는 `custom` 동안의 임계값으로 5분에서 48시간 사이의 값을 설정합니다.
* 경보 임계값 `<NUMBER>`.
* 주의 임계값 `<NUMBER>`.

#### 데이터 없음 및 하한 경보 {#no-data-and-below-alerts}

애플리케이션이 RUM 이벤트 전송을 중단했을 때 알림을 받으려면 조건을 `below 1`로 설정하세요. 이는 지정된 시간 범위 내의 모든 집계 그룹에서 모니터 쿼리와 일치하는 RUM 이벤트가 없을 때 알림을 보냅니다.

모니터를 임의의 차원(태그 또는 패싯)으로 분할하고 `below` 조건을 사용하면, 경보는 특정 그룹에 RUM 이벤트가 있고 그 수가 임계값 미만인 경우 또는 **모든** 그룹에 RUM 이벤트가 없는 **경우에만** 트리거됩니다.

#### Alerting 예시 {#alerting-examples}

예를 들어, 이 모니터는 모든 애플리케이션에 대한 RUM 이벤트가 없을 때만 트리거됩니다.

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_application_id-1.png" alt="검색 쿼리가 비어 있고, 모든 RUM 이벤트의 수로 설정되며, 지난 5분 동안 @application.id별로 그룹화된 모니터 구성 페이지입니다. Set alert conditions 섹션은 값이 임계값인 1 미만일 때 경보가 트리거되도록 구성되어 있으며, 데이터가 5분 넘게 누락되면 값을 0으로 평가하도록 구성되어 있습니다." style="width:70%;" >}}

이 모니터는 애플리케이션 `Shop.ist`에 대한 RUM 이벤트가 없을 때 트리거됩니다.

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_shopist-1.png" alt="검색 쿼리에 Application Id:Shopist가 입력되어 있고, 지난 5분 동안 해당 애플리케이션과 일치하는 모든 RUM 이벤트의 수로 설정된 모니터 구성 페이지입니다. Set alert conditions 섹션은 값이 임계값인 1 미만일 때 경보가 트리거되도록 구성되어 있으며, 데이터가 5분 넘게 누락되면 값을 0으로 평가하도록 구성되어 있습니다." style="width:70%;" >}}

#### 고급 경보 조건 {#advanced-alert-conditions}

평가 지연과 같은 고급 경보 옵션에 대한 자세한 내용은 [모니터 구성][6]을 참조하세요.

### Notifications {#notifications}

{{< ui >}}Configure notifications and automations{{< /ui >}} 섹션에 대한 자세한 내용은 [Notifications][7]을 참조하세요.

### 권한 및 감사 알림 {#permissions-and-audit-notifications}

{{< ui >}}Define permissions and audit notifications{{< /ui >}} 섹션에 대한 자세한 내용은 [권한][11]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/search/
[4]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/?tab=facets#setup-facets-measures
[5]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/?tab=measures#setup-facets-measures
[6]: /ko/monitors/configuration/#advanced-alert-conditions
[7]: /ko/monitors/notify/
[8]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
[9]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[10]: /ko/real_user_monitoring/guide/alerting-with-rum/#choosing-between-monitoring-metrics-and-events
[11]: /ko/monitors/configuration/?tab=evaluateddata#permissions
[12]: /ko/monitors/guide/custom_schedules/?tab=day