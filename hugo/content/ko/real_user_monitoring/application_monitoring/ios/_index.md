---
aliases:
- /ko/real_user_monitoring/ios/mobile_and_tv_monitoring
- /ko/real_user_monitoring/mobile_and_tv_monitoring/ios
description: Apple 플랫폼 애플리케이션에서 RUM 및 Error Tracking 데이터를 수집하세요.
further_reading:
- link: /real_user_monitoring/application_monitoring/ios/advanced_configuration
  tag: 설명서
  text: RUM iOS 고급 구성
- link: https://github.com/DataDog/dd-sdk-ios
  tag: 소스 코드
  text: dd-sdk-ios 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
title: Apple 플랫폼 모니터링
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)을 사용하면 개별 사용자가 경험하는 애플리케이션의 실시간 성능과 사용자 활동을 시각화하고 분석할 수 있습니다.

## Apple 플랫폼 애플리케이션 모니터링 시작 {#start-monitoring-apple-platform-applications}

Apple 플랫폼용 RUM을 시작하려면 애플리케이션을 생성하고 iOS SDK를 구성하세요. Datadog iOS SDK는 [지원되는 버전][1]에 나열된 모든 플랫폼을 지원합니다.

{{< whatsnext desc="이 섹션에는 다음 주제가 포함되어 있습니다.">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=ios">}}<u>설정</u>: 애플리케이션에 iOS SDK를 추가하고, 초기화하고, 추적 동의를 구성하고, RUM을 활성화하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/ios/error_tracking">}}<u>크래시 리포팅</u>: 크래시 리포팅을 추가하고, 난독화가 해제된 스택 추적을 가져온 다음, 구현을 테스트하세요.{{< /nextlink >}}
   {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_application_startups/?platform=ios">}}<u>애플리케이션 실행 모니터링</u>: 초기 화면 표시 시간 및 전체 화면 표시 시간을 포함하여 Apple 플랫폼에서의 애플리케이션 실행 성능을 측정하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=ios">}}<u>UI 지연 시간 추적</u>: 뷰 타이밍과 모바일 핵심 지표를 모니터링하여 사용자 관점에서 앱 성능을 파악하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios">}}<u>고급 구성</u>: iOS SDK 초기화 매개변수를 검토하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=ios">}}<u>사용자 불만 신호</u>: Apple 플랫폼 애플리케이션에서 사용자 불편이 가장 큰 지점을 파악하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/enrich_rum_data/track_navigation_across_web_views/?platform=ios">}}<u>웹 뷰 추적</u>: 웹 뷰를 모니터링하고 모바일 애플리케이션의 사각지대를 제거하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/additional_plugins/?platform=ios">}}
  <u>통합 라이브러리</u>: Apple 플랫폼 애플리케이션에 사용할 수 있는 통합 라이브러리를 가져오세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=ios">}}
  <u>문제 해결</u>: 일반적인 iOS SDK 문제 해결{{< /nextlink >}}
{{< /whatsnext >}}

[1]: /ko/real_user_monitoring/setup/install/?platform=ios#supported-versions