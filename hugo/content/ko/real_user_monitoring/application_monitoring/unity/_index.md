---
aliases:
- /ko/real_user_monitoring/mobile_and_tv_monitoring/setup/unity/
- /ko/real_user_monitoring/mobile_and_tv_monitoring/unity
description: Unity 프로젝트에서 RUM 및 Error Tracking 데이터를 수집합니다.
further_reading:
- link: /real_user_monitoring/reference/troubleshooting/?platform=unity
  tag: 설명서
  text: RUM Unity 문제 해결
- link: https://github.com/DataDog/unity-package
  tag: 소스 코드
  text: Datadog SDK Unity 패키지용 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
- link: https://www.datadoghq.com/blog/datadog-rum-unity-sdk/
  tag: 블로그
  text: Datadog RUM의 Unity 지원으로 게임 앱 성능 개선
title: Unity 모니터링
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)을 사용하면 애플리케이션의 개별 사용자가 경험하는 실시간 성능과 사용자 활동을 시각화하고 분석할 수 있습니다.

## Unity 애플리케이션 모니터링 시작 {#start-monitoring-unity-applications}

Unity용 RUM을 시작하려면 애플리케이션을 생성하고 Unity SDK를 구성하세요.

{{< whatsnext desc="이 섹션에는 다음 주제가 포함되어 있습니다.">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=unity">}}<u>Setup</u>: Unity SDK 설정 방법, 백그라운드 이벤트 추적 방법, 장치가 오프라인일 때 데이터 전송 방법을 알아보세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/unity/error_tracking">}}<u>Crash Reporting</u>: 네이티브 크래시 리포팅을 추가하고, 난독화가 해제된 스택 추적을 가져온 다음 구현을 테스트하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=unity">}}<u>Advanced Configuration</u>: 사용자 세션 보강, 이벤트 및 데이터 관리, 커스텀 글로벌 속성 및 위젯 추적, 초기화 매개변수 검토, RUM 이벤트 수정 또는 삭제 등을 수행하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=unity">}}<u>Data Collected</u>: Unity SDK가 수집하는 데이터를 검토하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/track_ui_latency/?platform=unity">}}<u>Track UI Latency</u>: 모바일 애플리케이션에 대한 인사이트를 도출하는 데 도움이 되는 모바일 성능 지표를 확인하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=unity">}}<u>Troubleshooting</u>: Unity SDK에서 흔히 발생하는 문제의 해결 방법입니다.{{< /nextlink >}}
{{< /whatsnext >}}