---
aliases:
- /ko/real_user_monitoring/flutter/mobile_and_tv_monitoring
- /ko/real_user_monitoring/mobile_and_tv_monitoring/flutter
description: RUM으로 Flutter 애플리케이션을 모니터링하여 iOS 및 Android 플랫폼 전반의 성능, 사용자 활동 및 오류를 추적하세요.
further_reading:
- link: /real_user_monitoring/application_monitoring/flutter/advanced_configuration
  tag: 설명서
  text: RUM Flutter 고급 구성
- link: https://github.com/DataDog/dd-sdk-flutter
  tag: 소스 코드
  text: dd-sdk-flutter의 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
title: 플러터 모니터링
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)을 사용하면 애플리케이션의 개별 사용자에게 나타나는 실시간 성능과 사용자 활동을 시각화하고 분석할 수 있습니다.

## Flutter 애플리케이션 모니터링 시작 {#start-monitoring-flutter-applications}

Flutter용 RUM을 시작하려면 애플리케이션을 생성하고 Flutter SDK를 구성하세요.

{{< whatsnext desc="이 섹션에는 다음 주제가 포함되어 있습니다.">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=flutter">}}<u>설정</u>: Flutter SDK 설정 방법, 백그라운드 이벤트 추적 방법, 장치가 오프라인일 때 데이터 전송 방법을 알아보세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/flutter/error_tracking">}}<u>크래시 리포팅</u>: ANR 감지 및 크래시 리포팅을 추가하고, 난독화가 해제된 스택 추적을 가져온 다음 구현을 테스트하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=flutter">}}<u>고급 구성</u>: 사용자 세션 보강, 이벤트 및 데이터 관리, 사용자 지정 전역 속성 및 위젯 추적, 초기화 매개변수 검토, RUM 이벤트 수정 또는 삭제 등을 수행하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=flutter">}}<u>UI 지연 시간 추적</u>: 뷰 타이밍과 모바일 핵심 지표를 모니터링하여 사용자 관점에서 앱 성능을 파악하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=flutter">}}<u>좌절 신호</u>: Flutter 애플리케이션에서 사용자 불편이 가장 많이 발생하는 지점을 파악하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=flutter">}}
  <u>웹 뷰 추적</u>: 웹 뷰를 모니터링하고 모바일 애플리케이션의 사각지대를 제거하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=flutter">}}
  <u>통합 라이브러리</u>: Flutter 애플리케이션을 위한 통합 라이브러리를 가져오세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=flutter">}}
  <u>문제 해결</u>: Flutter SDK에서 흔히 발생하는 문제 해결{{< /nextlink >}}
{{< /whatsnext >}}