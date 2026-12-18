---
aliases:
- /ko/real_user_monitoring/mobile_and_tv_monitoring/android
description: RUM으로 Android 및 Android TV 애플리케이션을 모니터링하여 사용자 활동을 시각화하고, 성능을 추적하며, 실시간
  사용자 경험을 분석하세요.
further_reading:
- link: /real_user_monitoring/application_monitoring/android/advanced_configuration
  tag: 설명서
  text: RUM Android 고급 구성
- link: https://github.com/DataDog/dd-sdk-android
  tag: 소스 코드
  text: dd-sdk-android의 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
title: Android 및 Android TV 모니터링
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)을 사용하면 개별 사용자가 경험하는 애플리케이션의 실시간 성능과 사용자 활동을 시각화하고 분석할 수 있습니다.

Datadog Android SDK는 Android 6.0+(API 레벨 23) 및 Android TV를 지원합니다. Java 또는 Kotlin으로 작성된 Android 앱에서 작동합니다.

## Android 애플리케이션 모니터링 시작 {#start-monitoring-android-applications}

Android용 RUM을 시작하려면 애플리케이션을 생성하고 Android SDK를 구성하세요.

{{< whatsnext desc="이 섹션에는 다음 주제가 포함되어 있습니다.">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=android">}}<u>설정</u>: Android SDK를 설정하고 백그라운드 이벤트를 추적하며 장치가 오프라인일 때 데이터를 전송하는 방법을 알아보세요.{{< /nextlink >}}
  {{< nextlink href="/error_tracking/frontend/mobile/android">}}<u>크래시 리포팅</u>: ANR 감지 및 크래시 리포팅을 추가하고, 난독화가 해제된 스택 추적을 가져온 다음, 구현 내용을 테스트하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=android">}}<u>애플리케이션 시작 모니터링</u>: 초기 화면 표시 시간 및 전체 화면 표시 시간을 포함하여 Android 모바일 애플리케이션 시작 성능을 측정하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=android">}}<u>UI 지연 시간 추적</u>: 뷰 타이밍과 모바일 성능 지표를 모니터링하여 사용자 관점에서 앱 성능을 파악하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android">}}<u>고급 구성</u>: 사용자 세션을 보강하고, 이벤트와 데이터를 관리하고, 사용자 지정 전역 속성과 위젯을 추적하고, 초기화 매개변수를 검토하고, RUM 이벤트를 수정하거나 삭제하는 등의 작업을 수행하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=android">}}<u>사용자 불만 신호</u>: Android 애플리케이션에서 사용자 불편이 가장 많이 발생하는 지점을 파악하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=android">}}<u>웹 뷰 추적</u>: 웹 뷰를 모니터링하고 모바일 애플리케이션의 사각지대를 제거하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/integrated_libraries/?platform=android">}}
  <u>통합 라이브러리</u>: Android 및 Android TV 애플리케이션을 위한 통합 라이브러리를 가져오세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=android">}}
  <u>문제 해결</u>: Android SDK에서 흔히 발생하는 문제의 해결 방법입니다.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/android/jetpack_compose_instrumentation">}}<u>Jetpack Compose 계측</u>: Datadog Gradle Plugin을 사용하여 Jetpack Compose를 수동 또는 자동으로 계측하세요. {{< /nextlink >}}
{{< nextlink href="/real_user_monitoring/reference/sdk_performance_impact/?platform=android">}}<u>SDK 성능 영향</u>: SDK가 애플리케이션 성능에 미치는 영향에 대해 알아보세요. {{< /nextlink >}}
{{< /whatsnext >}}