---
aliases:
- /ko/real_user_monitoring/dashboards/performance_overview_dashboard/
- /ko/real_user_monitoring/dashboards/resources_dashboard
- /ko/real_user_monitoring/dashboards/mobile_dashboard
- /ko/real_user_monitoring/platform/dashboards/performance_overview_dashboard/
- /ko/real_user_monitoring/platform/dashboards/resources_dashboard
- /ko/real_user_monitoring/platform/dashboards/mobile_dashboard
- /ko/real_user_monitoring/platform/dashboards/performance
description: Core Web Vitals, 로딩 시간, 리소스 성능 및 모바일 메트릭을 다루는 대시보드로 애플리케이션 성능을 시각화하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM Explorer에 대해 자세히 알아보기
title: 성능 Dashboards
---
## 웹 앱 성능 {#web-app-performance}


웹 앱 성능 대시보드는 RUM 웹 애플리케이션의 전체적인 뷰를 제공합니다. 다음을 표시합니다.

- **Core Web Vitals**: 
  모든 뷰에 대해 Largest Contentful Paint, First Input Delay 및 Cumulative Layout Shift와 같은 추가 브라우저 KPI가 강조 표시됩니다. 로드 시간과 같은 기타 성능 텔레메트리도 사용할 수 있습니다.
- **XHR 및 Fetch 요청과 리소스**:
  모든 뷰에 대해 애플리케이션이 로드될 때 병목 현상을 식별하세요.
- **긴 작업**: 브라우저의 메인 스레드를 50ms 넘게 차단하는 이벤트입니다.

{{< img src="real_user_monitoring/dashboards/dashboard-performance -web-app.png" alt="기본 제공 RUM 웹 앱 성능 개요 Dashboard" style="width:100%" >}}

표시되는 데이터에 대한 자세한 내용은 [RUM 브라우저 데이터 수집][1]을 참조하세요.

## 모바일 앱 성능 {#mobile-app-performance}


모바일 앱 성능 대시보드는 RUM 모바일 애플리케이션에 대한 개요를 제공합니다. 다음을 표시합니다.

- **모바일 바이탈**:
  모든 화면에 대해 느린 렌더링, 초당 CPU 틱, 정지된 프레임 및 메모리 사용량과 같은 추가 모바일 KPI가 강조 표시됩니다. 충돌 없는 세션과 같은 기타 성능 텔레메트리도 사용할 수 있습니다.
- **리소스 분석**:
  모든 화면에 대해 애플리케이션이 콘텐츠를 요청할 때 병목 현상을 식별하세요.
- **충돌 및 오류**:
  애플리케이션에서 충돌 및 오류가 발생할 수 있는 위치를 파악하세요.

{{< img src="real_user_monitoring/dashboards/dashboard-performance -mobile-app.png" alt="즉시 사용 가능한 RUM 모바일 앱 성능 개요 Dashboard" style="width:100%" >}}

표시된 데이터에 대한 자세한 내용은 각 플랫폼의 설명서([iOS RUM][2], [Android RUM][3], [React Native RUM][4], [Flutter RUM][5])를 참조하세요.

## 리소스 {#resources}


RUM 리소스 대시보드는 애플리케이션에 가장 큰 영향을 미치는 리소스를 파악하는 데 도움이 됩니다. 다음을 표시합니다.

- **가장 많이 요청된 리소스**:
  가장 많이 로드되는 리소스를 시각화하고 해당 리소스의 크기와 로드 시간을 측정하세요.
- **XHR 및 Fetch 요청**:
  요청 분포, 메서드 및 오류 상태 코드.
- **리소스 로드 타이밍**:
  브라우저 SDK에서 수집한 리소스 타이밍(DNS 조회, 초기 연결, 첫 바이트까지의 시간, 다운로드)의 추세를 모니터링하세요.
- **타사 리소스**:
  어떤 타사 리소스가 애플리케이션에 가장 큰 영향을 미치는지 파악하세요.

{{< img src="real_user_monitoring/dashboards/dashboard-performance-resources.png" alt="즉시 사용 가능한 RUM 리소스 Dashboard" style="width:100%" >}}

표시되는 데이터에 대한 자세한 내용은 [RUM 브라우저 데이터 수집][1]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=android
[4]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter