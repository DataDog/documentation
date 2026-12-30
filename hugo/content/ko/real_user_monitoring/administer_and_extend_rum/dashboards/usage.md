---
aliases:
- /ko/real_user_monitoring/dashboards/frustration_signals_dashboard
- /ko/real_user_monitoring/dashboards/user_sessions_dashboard
- /ko/real_user_monitoring/platform/dashboards/frustration_signals_dashboard
- /ko/real_user_monitoring/platform/dashboards/user_sessions_dashboard
- /ko/real_user_monitoring/platform/dashboards/usage
description: 사용자 세션, 불만 신호 및 애플리케이션 사용 패턴을 보여주는 대시보드로 사용자 참여와 행동을 추적하세요.
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: 설명서
  text: RUM Explorer에 대해 자세히 알아보기
title: 사용 Dashboard
---
## 웹 사용 {#web-usage}


RUM 웹 앱 사용 대시보드는 고객이 애플리케이션을 어떻게 사용하고 있는지에 대한 인사이트를 제공합니다. 다음을 표시합니다.

- **애플리케이션 사용**:
  평균 세션 시간, 세션당 페이지 뷰, 세션당 작업 및 세션당 오류 그래프를 확인하세요. 아래 표에는 처음 방문한 페이지와 마지막으로 방문한 페이지를 기준으로 한 사용 메트릭이 나열되어 있습니다.
- **사용자 여정**:
  사용자가 가장 많은 시간을 보내는 페이지를 확인하고, 애플리케이션에서 세션이 시작되고 끝나는 위치를 확인하세요.
- **참여 매트릭스**:
  각 작업을 수행하는 사용자의 비율을 확인하세요.
- **사용자 인구 통계**:
  국가별 세션 수와 애플리케이션의 상위 국가, 장치 및 운영 체제를 확인하세요. 상위 브라우저 사용 점유율 그래프도 볼 수 있습니다.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-web-app.png" alt="기본 제공 RUM 웹 앱 사용 대시보드" style="width:100%" >}}

표시된 데이터에 대한 자세한 내용은 [RUM 브라우저 데이터 수집][1]을 참조하세요.

## 모바일 사용 {#mobile-usage}


RUM 모바일 앱 사용 대시보드는 고객이 애플리케이션을 어떻게 사용하고 있는지에 대한 인사이트를 제공합니다.

- **애플리케이션 사용**:
  사용자가 어떤 애플리케이션 버전, Datadog SDK 버전 및 장치를 사용하고 있는지 파악하여 사용자를 더 잘 이해하세요. 이번 주와 지난주의 세션을 비교하세요. 전체 이탈률을 확인하세요.
- **사용자 여정**:
  사용자가 가장 많은 시간을 보내는 화면을 확인하고, 애플리케이션에서 세션이 시작되고 끝나는 위치를 확인하세요.
- **참여 매트릭스**:
  각 작업을 수행하는 사용자의 비율을 확인하세요.
- **사용자 인구 통계**:
  국가별 세션 수와 애플리케이션의 상위 국가, 장치 및 운영 체제를 확인하세요. 상위 장치 사용 점유율 그래프도 볼 수 있습니다.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-mobile-app.png" alt="기본 제공 RUM 모바일 앱 사용 대시보드" style="width:100%" >}}

표시된 데이터에 대한 자세한 내용은 각 플랫폼의 설명서인 [iOS RUM][2], [Android RUM][3], [React Native RUM][4], [Flutter RUM][5]를 참조하세요.

## 사용자 인구 통계 {#user-demographics}


RUM 사용자 인구 통계 대시보드는 애플리케이션의 지역별 도입 현황에 대한 인사이트를 제공합니다.

- **글로벌 데이터**: 
  전 세계 사용자 현황을 살펴보고 어떤 국가, 지역, 도시에서 애플리케이션을 가장 많이 사용하는지 확인하세요.
- **대륙별 비교 및 국가별 비교**:
  사용자가 대륙 및 국가에 따라 애플리케이션을 어떻게 다르게 경험하는지 확인하세요.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-user-demographics.png" alt="기본 제공 RUM 사용자 인구 통계 대시보드" style="width:100%" >}}

표시된 데이터에 대한 자세한 내용은 [RUM 브라우저 데이터 수집][1]을 참조하세요.

## 불만 신호 {#frustration-signals}


RUM 불만 신호 대시보드는 사용자가 워크플로의 어느 지점에서 불만이나 짜증을 느끼거나 진행에 막히는지 파악하는 데 도움이 됩니다. 불만 신호는 세 가지 유형으로 나뉩니다.

- **분노 클릭**:
  사용자가 1초 슬라이딩 윈도우 내에서 동일한 버튼을 3번 초과하여 클릭할 때 발생합니다.
- **오류 클릭**:
  사용자가 요소를 클릭할 때 JavaScript 오류가 발생하는 경우입니다.
- **무반응 클릭**:
  사용자가 페이지에서 아무런 액션도 일으키지 않는 정적 요소를 클릭하는 경우입니다.

{{< img src="real_user_monitoring/dashboards/dashboard-usage-frustration-signals.png" alt="기본 제공 RUM 불만 신호 대시보드" style="width:100%" >}}

표시된 데이터에 대한 자세한 내용은 [RUM 브라우저 데이터 수집][1]을 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=ios
[3]: /ko/real_user_monitoring/setup/data_collected/?platform=android
[4]: /ko/real_user_monitoring/setup/data_collected/?platform=react_native
[5]: /ko/real_user_monitoring/setup/data_collected/?platform=flutter