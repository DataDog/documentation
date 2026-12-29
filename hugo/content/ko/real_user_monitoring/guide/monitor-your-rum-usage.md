---
description: RUM 사용량을 모니터링하고 예상치 못한 급증과 임계값에 근접했을 때 경보를 받는 방법을 알아보세요.
further_reading:
- link: /real_user_monitoring/
  tag: 설명서
  text: Real User Monitoring에 대해 알아보기
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM 이벤트를 쿼리하는 방법을 알아보세요.
- link: /monitors/
  tag: 설명서
  text: 모니터에 대해 알아보세요.
title: RUM 사용량 모니터링
---
## 개요 {#overview}

이 가이드의 목적은 다음을 사용하여 RUM 사용량을 모니터링하는 방법을 설명하는 것입니다.

- RUM 예상 사용량 메트릭
- 계정에 저장된 RUM 이벤트

이 가이드에서는 특정 SKU 또는 애플리케이션에 따라 가격이 책정된 RUM 세션 수를 추적하고, 예상되는 트래픽 급증에 대한 경보를 설정하며, 세션 예산 임계값에 가까워질 때 경보를 받는 방법을 다룹니다.

## RUM 사용량 메트릭 {#rum-usage-metrics}

이 메트릭은 무료이며 15개월 동안 사용할 수 있습니다.

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/estimated-usage-metric-details.png" alt="예상 사용 메트릭 세부정보 사이드 패널" style="width:90%" >}}

기본적으로 RUM `datadog.estimated_usage.rum.sessions` [메트릭][1]을 사용하여 다음 정보가 포함된 사용자 세션 수를 추적할 수 있습니다.

- 애플리케이션 ID: {{< ui >}}Application Overview{{< /ui >}} 페이지에서 사용할 수 있는 애플리케이션을 식별합니다.
- 서비스: 특정 팀에 속한 RUM 애플리케이션 내부의 범위입니다.
- 소스: 빌드에 사용된 프로그래밍 언어 또는 프레임워크입니다. 
- SKU: 세션 가격이 책정된 유료 플랜입니다.

### 애플리케이션의 세션 수 추적 {#track-count-of-sessions-for-an-application}

RUM 애플리케이션에서 생성된 세션 수를 추적하려면 [Dashboard List][2]로 이동하여 대시보드를 선택하고 RUM 사용량 추세를 추적합니다.

1. {{< ui >}}\+ Add Widgets{{< /ui >}}을 클릭하여 위젯 및 앱 사이드 패널을 엽니다.
2. {{< ui >}}Graphs{{< /ui >}}에서 {{< ui >}}Timeseries{{< /ui >}}을 선택합니다.
3. {{< ui >}}Graph your data{{< /ui >}} 섹션의 드롭다운 메뉴에서 {{< ui >}}Metrics{{< /ui >}} 및 `datadog.estimated_usage.rum.sessions`을 선택합니다.
4. `from` 절에서 추적하려는 애플리케이션 ID를 선택합니다. RUM 애플리케이션 ID는 해당 {{< ui >}}Application Overview{{< /ui >}} 페이지에서 확인할 수 있습니다. 
5. 표시 기본 설정을 지정하고 그래프 이름을 입력합니다.
6. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

### SKU에 따라 가격이 책정된 세션 수 추적 {#track-count-of-sessions-priced-under-a-sku}

특정 RUM SKU에 따라 가격이 책정된 세션 수를 추적하려면 [Dashboard List][2]로 이동하여 RUM 사용량 추세를 추적할 대시보드를 선택합니다.

1. 위젯 및 앱 측면 패널을 열려면 {{< ui >}}\+ Add Widgets{{< /ui >}}를 클릭합니다.
2. {{< ui >}}Graphs{{< /ui >}} 아래에서 {{< ui >}}Timeseries{{< /ui >}}를 선택합니다.
3. {{< ui >}}Graph your data{{< /ui >}} 섹션의 드롭다운 메뉴에서 {{< ui >}}Metrics{{< /ui >}} 및 `datadog.estimated_usage.rum.sessions`를 선택합니다.
4. `sum` 절의 드롭다운 메뉴에서 `sku` 태그를 선택합니다. 
5. 표시 기본 설정을 지정하고 그래프 이름을 입력합니다.
6. {{< ui >}}Save{{< /ui >}}를 클릭합니다.

## 예상치 못한 급증에 대한 경보 설정 {#alert-on-unexpected-spikes}

[이상 탐지 모니터][3]에서 RUM 메트릭을 사용할 수 있습니다.

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notification.png" alt="이상 모니터의 알림 메시지 예시" style="width:90%" >}}

예상치 못한 세션 수 급증에 대해 경보를 받기 위한 이상 탐지 모니터를 생성합니다.

1. RUM 애플리케이션의 {{< ui >}}Application Overview{{< /ui >}} 페이지로 이동하여 애플리케이션 ID를 복사합니다.
2. [이상 모니터를 생성합니다][4].
3. 드롭다운 메뉴에서 `datadog.estimated_usage.rum.sessions` 메트릭을 선택합니다.
4. `from` 절에서 RUM 애플리케이션에 트래픽 급증이 발생하거나 이벤트 전송이 중단될 경우 알림을 받도록 `application.id`을 입력합니다.
5. 사용 사례에 맞게 경보 조건을 설정합니다(예: 평가 기간 또는 예상 범위를 벗어난 횟수).
6. 실행 가능한 지침이 포함된 알림 메시지를 설정합니다.

   이 예시 알림 메시지에는 다음과 같은 컨텍스트 링크가 포함되어 있습니다.

   ```
   An unexpected amount of sessions has been captured for application.id {{application.id}}.

   1. [RUM Explorer에서 이 애플리케이션의 세션 수 확인](https://app.datadoghq.com/rum/explorer?query=%40type%3Asession%20%40application.id%{{application.id}}&viz=timeseries&from_ts=1649824870521&to_ts=1649828470521&live=true).
   2. [쿼리 엔진을 사용하여 이 세션 수가 특정 지역이나 장치에서 예상치 못한 수치인지 조사합니다](https://docs.datadoghq.com/ko/real_user_monitoring/investigate_problems/explore_retained_data/group/).
   ```

7. Set permissions and notification settings for this monitor.
8. Click {{< ui >}}Create{{< /ui >}}.

## Monitor RUM sessions with a fixed threshold 

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notifications-warning-rate.png" alt="이상 모니터의 경고 비율을 포함한 알림 메시지 예시" style="width:90%" >}}

세션 수가 예상치 못하게 증가하여 임계값에 가까워질 때 경보를 받기 위한 이상 탐지 모니터를 생성합니다.

1. [Datadog RUM Explorer][5] 보기로 이동합니다.
2. 모니터링할 볼륨을 나타내는 검색 쿼리를 작성합니다. 모든 사용자 세션을 모니터링하려면 쿼리를 비워 둡니다.
3. {{< ui >}}Export to monitor{{< /ui >}}를 클릭합니다.
4. `warning` 또는 `error`로 설정할 비율을 정의합니다.
5. 구체적인 알림 메시지를 설정합니다.

   이 예시 알림 메시지에는 다음과 같은 실행 가능한 지침이 포함되어 있습니다.

   ```
   Shopist.io is sending too many user sessions. Go to the application's codebase and decrease the sample rate. Here is the (documentation)[https://docs.datadoghq.com/real_user_monitoring/guide/sampling-browser-plans] for how to do so.

   {{#is_warning}}@slack-Shopist-alerts {{/is_warning}}

   {{#is_alert}}@pagerduty-shopist{{/is_alert}}
   ```

6. Set permissions and notification settings for this monitor.
7. Click {{< ui >}}Create{{< /ui >}}.

You are notified about the amount of sessions captured in any scope (such as the `application.id`, `geography`, `device`, and more) for your application.

## Further Reading 

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/account_management/billing/usage_metrics/
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /ko/monitors/types/anomaly/
[4]: https://app.datadoghq.com/monitors/create/anomaly
[5]: https://app.datadoghq.com/rum/explorer?query=%40type%3Asession