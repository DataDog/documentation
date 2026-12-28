---
description: .NET MAUI 프로젝트에서 RUM 및 Error Tracking 데이터를 수집하세요.
further_reading:
- link: /real_user_monitoring/application_monitoring/maui/advanced_configuration
  tag: 설명서
  text: RUM .NET MAUI 고급 구성
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
- link: https://www.datadoghq.com/blog/monitor-dotnet-maui-apps-datadog-rum/
  tag: 블로그
  text: Datadog RUM을 통한 .NET MAUI 앱 모니터링
- link: https://github.com/DataDog/dd-sdk-maui
  tag: 소스 코드
  text: dd-sdk-maui 소스 코드
title: .NET MAUI 모니터링
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)을 사용하면 애플리케이션의 개별 사용자가 경험하는 실시간 성능과 사용자 활동을 시각화하고 분석할 수 있습니다.

Datadog .NET MAUI SDK는 .NET 9.0 및 .NET 10.0을 지원하며, iOS 15.0 이상 및 Android API 레벨 23 이상을 지원합니다.

## .NET MAUI 애플리케이션 모니터링 시작 {#start-monitoring-net-maui-applications}

.NET MAUI용 RUM을 시작하려면 애플리케이션을 생성하고 .NET MAUI SDK를 구성하세요.

{{< whatsnext desc="이 섹션에는 다음 주제가 포함되어 있습니다.">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=maui">}}<u>설정</u>: .NET MAUI SDK를 설정하고 장치가 오프라인일 때 데이터를 전송하는 방법을 알아보세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/maui/error_tracking">}}<u>크래시 리포팅</u>: 크래시 리포팅을 추가하고, 난독화가 해제된 스택 추적을 가져온 다음, 구현을 테스트하세요.{{< /nextlink>}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=maui">}}<u>고급 구성</u>: 사용자 세션을 보강하고, 이벤트와 데이터를 관리하고, 사용자 지정 전역 속성을 추적하고, RUM 이벤트를 수정하거나 삭제하는 등의 작업을 수행하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=maui">}}<u>수집된 데이터</u>: RUM .NET MAUI SDK가 수집하는 데이터를 검토하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=maui">}}<u>UI 지연 시간 추적</u>: 모바일 애플리케이션에 대한 인사이트를 계산하는 데 도움이 되는 모바일 성능 지표를 확인하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_frustration_signals/?platform=maui">}}<u>사용자 불만 신호</u>: .NET MAUI 애플리케이션에서 사용자 불편이 가장 큰 지점을 파악하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=maui">}}<u>문제 해결</u>: .NET MAUI SDK에서 흔히 발생하는 문제의 해결 방법입니다.{{< /nextlink >}}
{{< /whatsnext >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}