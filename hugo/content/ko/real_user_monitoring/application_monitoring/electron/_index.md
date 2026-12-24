---
description: Electron 애플리케이션에서 RUM 및 Error Tracking 데이터를 수집하세요.
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron
  tag: 설명서
  text: RUM Electron 고급 구성
- link: https://github.com/DataDog/electron-sdk
  tag: 소스 코드
  text: electron-sdk용 소스 코드
- link: /real_user_monitoring
  tag: 설명서
  text: Datadog RUM 탐색하기
title: Electron 모니터링
---
## 개요 {#overview}

Datadog Real User Monitoring(RUM)을 사용하면 애플리케이션을 사용하는 개개인의 실시간 성능 및 사용자 여정을 시각화하고 분석할 수 있습니다.

Electron용 RUM은 애플리케이션의 다음 두 계층을 모두 모니터링합니다.

- Electron SDK는 메인 프로세스를 모니터링합니다. Datadog Node.js 트레이서인 `dd-trace-js`를 사용하여 트레이스를 수집합니다.
- Browser SDK는 렌더러 프로세스를 모니터링합니다.

## 시작하기 {#get-started}

Electron용 RUM을 시작하려면 애플리케이션을 생성하고 Electron SDK를 구성하세요.

{{< whatsnext desc="이 섹션에는 다음 주제가 포함되어 있습니다.">}}
  {{< nextlink href="/real_user_monitoring/setup/install/?platform=electron">}}<u>설정</u>: Electron SDK를 설정하고 Datadog으로 데이터를 전송하는 방법을 알아보세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/application_monitoring/electron/error_tracking">}}<u>Error Tracking</u>: 메인 프로세스 오류 및 크래시를 추적하고 난독화가 해제된 스택 추적을 확인하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron">}}<u>고급 구성</u>: 초기화 매개변수 및 허용된 렌더러 호스트를 구성하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/setup/data_collected/?platform=electron">}}<u>수집된 데이터</u>: RUM Electron SDK에서 수집한 데이터를 검토하세요.{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/reference/troubleshooting/?platform=electron">}}<u>문제 해결</u>: 일반적인 설정 및 런타임 문제를 해결하세요.{{< /nextlink >}}
{{< /whatsnext >}}