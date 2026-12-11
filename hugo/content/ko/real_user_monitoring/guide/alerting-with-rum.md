---
description: RUM 이벤트에 대한 경보 생성 가이드.
further_reading:
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: 설명서
  text: RUM 대시보드
- link: /monitors/create/types/real_user_monitoring/
  tag: 설명서
  text: RUM 모니터
- link: /monitors/
  tag: 설명서
  text: 경보
title: RUM 데이터를 사용한 Alerting
---
## 개요 {#overview}

Real User Monitoring(RUM)을 사용하면 애플리케이션의 비정상적인 동작에 대한 경보를 생성할 수 있습니다. [RUM without Limits™][1]를 사용하면 메트릭 기반 모니터로 15개월간 보존되는 샘플링되지 않은 전체 트래픽에 대해 경고할 수 있습니다. 메트릭 기반 모니터는 이상 탐지와 같은 고급 Alerting 조건을 지원합니다.

## RUM 모니터 생성 {#create-a-rum-monitor}

Datadog에서 RUM 모니터를 생성하려면 먼저 [{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Real User Monitoring{{< /ui >}}][2]로 이동하세요.

다음으로 다음 방법 중 하나를 선택하여 모니터를 생성하세요.

- **[템플릿으로 시작][3]**: Datadog은 오류율, 핵심 성능 지표, 가용성 검사와 같은 일반적인 RUM 모니터링 시나리오를 위한 여러 사전 구축된 템플릿을 제공합니다. [전체 템플릿 갤러리][3]를 탐색하여 시작하세요.
- **사용자 지정 모니터 빌드**: 기본 제공 메트릭 또는 사용자 지정 메트릭 중에서 선택한 다음, 애플리케이션, 특정 페이지 또는 뷰로 범위를 지정하세요.

[RUM 모니터 생성][4]에 대해 자세히 알아보세요.

## 모니터링 메트릭과 이벤트 중 선택 {#choosing-between-monitoring-metrics-and-events}

사용 사례에 따라 모니터링할 대상을 선택하세요.

- **전체 트래픽 메트릭** - 가용성, 로딩 시간, 오류율 및 사용자 경험 추세를 모니터링하는 데 가장 적합합니다. RUM without Limits™ 고객의 경우, 메트릭 기반 모니터는 샘플링되지 않은 전체 트래픽에 대한 가시성(보존 필터 적용 전), 15개월의 보존 기간, 이상 탐지 및 예측과 같은 고급 기능을 제공합니다.
- **보존된 이벤트** - 전체 이벤트 컨텍스트가 필요한 중요하고 빈도가 낮은 문제를 감지하는 데 가장 적합합니다. 인덱싱된 데이터나 메트릭으로 사용할 수 없는 특정 속성에 대해 경고해야 할 때 이벤트 기반 모니터를 사용하세요. 관련 데이터가 캡처되도록 보존 필터를 구성하세요.


  이벤트 기반 모니터를 생성하려면 [RUM Explorer][5]에서 검색 쿼리를 내보낼 수 있습니다. RUM이 수집하는 모든 패싯([사용자 지정 패싯 및 측정값][6] 포함)과 로드 시간 및 오류 수와 같은 뷰 관련 카운트에 대한 `measure by` 필드를 사용하세요.

## RUM 홈페이지에서 쿼리 내보내기 {#export-queries-from-the-rum-homepage}

[RUM 홈페이지][12]에서 기존 쿼리를 내보내 모든 쿼리와 컨텍스트가 보존된 모니터를 생성할 수 있습니다. [RUM without Limits™][1] 고객의 경우, 해당 위젯을 구동하는 쿼리는 [기본 제공 메트릭][13]을 기반으로 합니다. 레거시 모델 고객의 경우, 해당 쿼리는 [이벤트][14]를 기반으로 합니다.

{{< img src="real_user_monitoring/guide/alerting-with-rum/create-monitor-homepage.png" alt="RUM Explorer 오른쪽 상단에 있는 내보내기 버튼" style="width:100%;" >}}

{{< ui >}}Export{{< /ui >}} > {{< ui >}}Create Monitor{{< /ui >}} 버튼을 클릭하여 위젯을 사전 구성된 RUM 모니터로 내보내세요. 자세한 내용은 [Export RUM Events][7]을 참조하세요. 이벤트 기반 모니터는 적절하게 구성된 보존 필터와 함께 사용해야 한다는 점을 기억하세요.

## 경보 라우팅 {#route-your-alert}

경보를 생성한 후 메시지를 작성하고 테스트 알림을 보내 사람이나 채널로 라우팅하세요. 자세한 내용은 [Notifications][8]을 참조하세요.

## Alerting 예시 {#alerting-examples}

다음 예시는 RUM 모니터의 일반적인 사용 사례를 보여줍니다. RUM without Limits 고객의 경우, 이러한 시나리오는 전체 트래픽에 대한 가시성과 고급 Alerting 기능을 제공하는 메트릭 기반 모니터를 사용하여 구현할 수 있습니다.

### 이상 탐지를 통한 트래픽 모니터링 {#traffic-monitoring-with-anomaly-detection}

세션 수 모니터링은 팀이 문제나 기회를 나타낼 수 있는 비정상적인 트래픽 패턴을 감지하도록 돕습니다. 임계값 기반 경보와 달리 이상 탐지는 정상적인 트래픽 패턴을 자동으로 학습하고 동작이 크게 벗어날 때 경고합니다.

이 예시는 이상 탐지를 사용하여 시간 경과에 따른 세션 수를 추적하는 RUM 모니터를 보여줍니다. 모니터를 특정 애플리케이션이나 서비스로 범위 지정하여 사용자 트래픽의 예상치 못한 급락이나 급증을 감지할 수 있습니다. 이상 탐지는 일일 및 주간 패턴에 적응하여 예상되는 트래픽 변동으로 인한 잘못된 경보를 줄여주므로 트래픽 모니터링에 특히 유용합니다.

{{< img src="real_user_monitoring/guide/alerting-with-rum/traffic-anomaly.png" alt="애플리케이션 이름별로 합산된 세션 수 메트릭을 보여주고 값이 예상 패턴에서 벗어날 때 트리거되는 이상 경보 조건이 구성된 RUM 모니터 쿼리" style="width:100%;" >}}

### 크래시 없는 세션 {#crash-free-sessions}

크래시 없는 세션 비율은 팀이 모바일 세션이 오류 없이 완료되는 빈도를 추적하는 데 도움이 됩니다.

이 예시는 모바일 RUM을 사용하여 릴리스 버전 전반의 애플리케이션 안정성을 평가합니다. 모니터는 특정 애플리케이션(예: `Shop.ist iOS`)으로 필터링되고 `version`별로 그룹화되어 특정 릴리스와 관련된 회귀를 식별하는 데 도움을 줍니다. 이 쿼리는 크래시 없는 세션과 총 세션을 결합하여 크래시 없는 세션 비율을 백분율로 계산합니다.

{{< img src="real_user_monitoring/guide/alerting-with-rum/crash-free-sessions.png" alt="Shop.ist iOS 앱으로 필터링되고 버전별로 그룹화된 크래시 없는 세션 및 비활성 세션에 대한 두 개의 RUM 메트릭 쿼리를 보여주는 쿼리 뷰로, 수식으로 결합되어 크래시 없는 세션 비율을 계산합니다." style="width:100%;" >}}

### 성능 핵심 지표 {#performance-vitals}

Real User Monitoring은 애플리케이션 성능을 [Core Web Vitals][10] 및 [Mobile Vitals][11]로 측정, 계산 및 점수화합니다. 예를 들어, Interaction to Next Paint (INP)는 사용자 상호작용부터 다음 페인트까지의 시간을 추적하여 응답성을 측정합니다. 널리 사용되는 벤치마크는 우수한 응답성을 위해 200밀리초 이하로 설정하는 것입니다.

이 예시는 특정 애플리케이션(예: `Shop.ist`)으로 필터링되고 `view name`별로 그룹화된 INP 메트릭용 RUM 모니터를 보여주며, 이를 통해 페이지별 성능을 추적할 수 있습니다. 뷰 이름별로 그룹화하면 어떤 페이지에 성능 문제가 있는지 정확히 파악하는 데 도움이 됩니다.
 
{{< img src="real_user_monitoring/guide/alerting-with-rum/core-web-vital-1.png" alt="뷰 이름별로 그룹화된 p75 집계의 Interaction to Next Paint (INP) 메트릭을 보여주며 주의 및 경보 수준에 대한 임계값 알림 조건이 설정된 RUM 모니터 쿼리" style="width:100%;" >}}

이 예시 모니터는 INP가 200밀리초를 초과하면 주의를 알리고 500밀리초를 초과하면 경고합니다. 메트릭 기반 모니터를 사용하면 이상 탐지로 성능 메트릭이 정상 패턴에서 벗어나는 시점을 파악하거나 예측 경보로 임계값을 초과할 수 있는 시점을 예측할 수도 있습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[4]: /ko/monitors/types/real_user_monitoring/#create-a-rum-monitor
[5]: https://app.datadoghq.com/rum/explorer
[6]: /ko/real_user_monitoring/guide/send-rum-custom-actions/#create-facets-and-measures-on-attributes
[7]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/export/
[8]: /ko/monitors/notify/
[9]: /ko/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes
[10]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=browser#all-performance-telemetry
[11]: /ko/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android#mobile-vitals
[12]: https://app.datadoghq.com/rum/performance-monitoring
[13]: /ko/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[14]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/events/