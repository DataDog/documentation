---
description: 'Real User Monitoring 설정: 애플리케이션을 생성하고, Datadog SDK를 설치하고, RUM 모듈을 활성화하세요.'
further_reading:
- link: /real_user_monitoring/setup/enable_rum/advanced_configuration/
  tag: 설명서
  text: 고급 구성
- link: /real_user_monitoring/guide/
  tag: 설명서
  text: RUM 가이드
- link: https://www.datadoghq.com/blog/static-web-application-monitoring-best-practices/
  tag: 블로그
  text: 정적 웹 애플리케이션 모니터링 모범 사례
- link: https://www.datadoghq.com/blog/progressive-web-application-monitoring/
  tag: 블로그
  text: 점진적 웹 애플리케이션 모니터링 모범 사례
title: RUM 설정
---
{{< learning-center-callout header="Learning Center에서 'Real User Monitoring(RUM) 소개'를 학습해 보세요." btn_title="지금 등록" btn_url="https://learn.datadoghq.com/courses/intro-to-rum" hide_image="false" >}}
  애플리케이션 계측 방법 및 RUM 데이터를 사용하여 사용자 경험을 개선하는 방법을 포함하여 Real User Monitoring의 기본 사항을 알아보세요.
{{< /learning-center-callout >}}

## 개요 {#overview}

Real User Monitoring(RUM)은 실제 사용자가 웹 및 모바일 애플리케이션을 어떻게 경험하는지에 대한 데이터를 수집합니다. RUM 설정의 세 단계: 애플리케이션을 생성하고, Datadog SDK를 설치 및 초기화한 다음, RUM 모듈을 활성화하여 데이터 수집을 시작하세요.

## 설정 단계 {#setup-steps}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/real_user_monitoring/setup/create_application/" >}}
    <h3>1. Create a RUM Application</h3>
    Create a RUM application in Datadog to generate the application ID and client token your SDK uses to send data.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/install/" >}}
    <h3>2. Install and Initialize the Datadog SDK</h3>
    Add the Datadog SDK to your application and initialize it.
    {{< /nextlink >}}
    {{< nextlink href="/real_user_monitoring/setup/enable_rum/" >}}
    <h3>3. Enable the Datadog RUM Module</h3>
    Enable the RUM module to start collecting sessions, errors, and performance data.
    {{< /nextlink >}}
{{< /whatsnext >}}

## 플랫폼별 SDK 설치 {#install-the-sdk-for-your-platform}

[RUM 애플리케이션을 생성](/real_user_monitoring/setup/create_application/)한 후, 플랫폼을 선택하여 설치 지침으로 이동하세요.

{{< card-grid card_width="210" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=browser" src="integrations_logos/javascript_large.svg" alt="브라우저" title="브라우저" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=android" src="integrations_logos/android_large.svg" alt="Android" title="Android 생태계" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=ios" src="integrations_logos/ios_large.svg" alt="Apple" title="Apple 생태계" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=flutter" src="integrations_logos/flutter_large.svg" alt="Flutter" title="Flutter" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=react_native" src="integrations_logos/react-native_large.svg" alt="React Native" title="React Native" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=kotlin_multiplatform" src="integrations_logos/kotlin-multiplatform_large.svg" alt="Kotlin Multiplatform" title="Kotlin Multiplatform" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=cpp" src="integrations_logos/cpp_large.svg" alt="C++" title="C++" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=electron" src="integrations_logos/rum-electron_large.svg" alt="Electron" title="Electron" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=roku" src="integrations_logos/roku_large.svg" alt="Roku" title="Roku" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=unity" src="integrations_logos/rum-unity_large.svg" alt="Unity" title="Unity" >}}
  {{< image-card href="/real_user_monitoring/setup/install/?platform=maui" src="integrations_logos/maui_large.svg" alt=".NET MAUI" title=".NET MAUI" >}}
{{< /card-grid >}}

## 기능 및 플랫폼 지원 {#capabilities-and-platform-support}

Android SDK는 Android TV, Android Automotive OS, Amazon Fire OS를 포함한 Android 생태계를 지원합니다. iOS SDK는 iOS, iPadOS, tvOS, watchOS, visionOS를 포함한 Apple 생태계를 지원합니다.

**참고**: Datadog Flutter SDK는 macOS, Windows 또는 Linux에서는 지원되지 않습니다.

다음 표는 각 플랫폼에서 지원되는 RUM 기능을 보여줍니다.

| 기능 | 브라우저 | Android 생태계 | Apple 생태계 | Flutter | React Native | Kotlin Multiplatform | C++ | Electron | Roku | Unity | .NET MAUI | 참고 |
|---------|---------|-------------------|-----------------|---------|--------------|----------------------|-----|----------|------|-------|-----------|-------|
| Datadog으로 로그 전송 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| 네트워크 요청 분산 추적 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - **Roku**는 일부 유형의 HTTP 요청만 추적할 수 있습니다.<br> - **Unity**는 `UnityWebRequest`를 래핑하여 요청을 추적합니다. |
| 뷰 및 액션 추적 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | - **Flutter Web**에서 추적된 모든 액션은 `custom`으로 기록됩니다.<br> - **C++**, **Roku** 및 **Unity**는 수동 액션 추적만 지원합니다.<br> - **C++** 및 **Roku**는 수동 뷰 추적만 지원합니다. |
| 기능 플래그 추적 및 릴리스 추적 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  | {{< X >}} |  |  |
| 오류 추적 및 소스 매핑 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| 충돌 추적, 기호화, 난독화 해제 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |
| 세션 중지(키오스크 모니터링) | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| 웹뷰에서 이벤트 추적 |  | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  |  |  |  |  | - **Apple 생태계**: tvOS 또는 watchOS에서는 사용할 수 없습니다.<br> - **Browser**: 모바일 앱이 웹뷰에 표시하는 웹 페이지에 Browser SDK를 설치하세요. |
| 플랫폼별 바이탈 모니터링 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} |  |
| 로그의 글로벌 컨텍스트 및 속성 추적 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  | {{< X >}} | {{< X >}} | **Electron**은 렌더러 로그에 사용자 및 계정 속성을 첨부합니다. 메인 프로세스에 설정된 글로벌 컨텍스트는 RUM 이벤트에만 적용됩니다. 로그에 글로벌 컨텍스트를 추가하려면 각 렌더러의 Browser Logs SDK를 사용하여 설정하세요. |
| 클라이언트 측 추적 |  | {{< X >}} | {{< X >}} |  |  |  |  |  |  |  |  |  |
| Session Replay | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | - **Apple 생태계**: iOS 전용.<br> - **Flutter** Session Replay는 미리 보기 상태입니다. |
| 불만 신호 | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} | {{< X >}} |  | {{< X >}} |  |  | {{< X >}} | **모바일** 애플리케이션에서는 부분적으로만 지원됩니다. |
| WebSocket 모니터링 | {{< X >}} |  |  |  |  |  |  |  |  |  |  | **Browser** WebSocket 모니터링은 미리 보기 상태입니다. [WebSocket 연결 추적][5]을 참조하세요. |

## SDK 도메인에서 지원되는 엔드포인트 {#supported-endpoints-for-sdk-domains}

모든 Datadog SDK 트래픽은 SSL(기본값 443)을 통해 다음 도메인으로 전송됩니다.

| 사이트 | 사이트 URL                                      |
|------|-----------------------------------------------|
| US1  | `https://browser-intake-datadoghq.com`        |
| US3  | `https://browser-intake-us3-datadoghq.com`    |
| US5  | `https://browser-intake-us5-datadoghq.com`    |
| EU1  | `https://browser-intake-datadoghq.eu`         |
| US1-FED  | `https://browser-intake-ddog-gov.com`     |
| US2-FED  | `https://browser-intake-us2-ddog-gov.com` |
| AP1  | `https://browser-intake-ap1-datadoghq.com`    |
| AP2  | `https://browser-intake-ap2-datadoghq.com`    |
| UK1  | `https://browser-intake-uk1-datadoghq.com`    |

### Remote Configuration을 위한 추가 엔드포인트 {#additional-endpoints-for-remote-configuration}

[Remote Configuration][4]을 활성화하면 브라우저 및 모바일 SDK는 표준 수집 오리진의 `sdk-configuration.` 하위 도메인에서 구성을 가져옵니다.

| 사이트 | Remote Configuration URL |
|------|--------------------------|
| US1  | `https://sdk-configuration.browser-intake-datadoghq.com` |
| US3  | `https://sdk-configuration.browser-intake-us3-datadoghq.com` |
| US5  | `https://sdk-configuration.browser-intake-us5-datadoghq.com` |
| EU1  | `https://sdk-configuration.browser-intake-datadoghq.eu` |
| US1-FED | `https://sdk-configuration.browser-intake-ddog-gov.com` |
| US2-FED | `https://sdk-configuration.browser-intake-us2-ddog-gov.com` |
| AP1  | `https://sdk-configuration.browser-intake-ap1-datadoghq.com` |
| AP2  | `https://sdk-configuration.browser-intake-ap2-datadoghq.com` |
| UK1  | `https://sdk-configuration.browser-intake-uk1-datadoghq.com` |

[프록시][2]를 사용하거나 [콘텐츠 보안 정책(CSP)][3]가 있는 경우, 이러한 `sdk-configuration.` 도메인도 허용하세요. iOS 및 Android에서 SDK 프록시 구성은 Remote Configuration 요청에도 적용됩니다. 브라우저에서 `proxy` 초기화 매개변수는 Remote Configuration 요청에 적용되지 않으므로, 브라우저가 `sdk-configuration.` 도메인에 직접 연결할 수 있어야 합니다.

### Browser Profiling용 추가 엔드포인트 {#additional-endpoints-for-browser-profiling}

[Browser Profiling][1]을 활성화하면 SDK는 현재 세션에서 프로파일링이 허용되는지 확인하기 위해 할당량 API에도 연결합니다. 이는 표준 수집 출처의 `quota.` 하위 도메인을 사용합니다.

| 사이트 | 쿼터 API URL                                             |
|------|-----------------------------------------------------------|
| US1  | `https://quota.browser-intake-datadoghq.com`             |
| US3  | `https://quota.browser-intake-us3-datadoghq.com`         |
| US5  | `https://quota.browser-intake-us5-datadoghq.com`         |
| EU1  | `https://quota.browser-intake-datadoghq.eu`              |
| US1-FED  | `https://quota.browser-intake-ddog-gov.com`          |
| US2-FED  | `https://quota.browser-intake-us2-ddog-gov.com`      |
| AP1  | `https://quota.browser-intake-ap1-datadoghq.com`         |
| AP2  | `https://quota.browser-intake-ap2-datadoghq.com`         |
| UK1  | `https://quota.browser-intake-uk1-datadoghq.com`         |

[프록시][2]를 사용하거나 [콘텐츠 보안 정책(CSP)][3]가 있는 경우, 이러한 `quota.` 도메인도 허용하세요. 자세한 내용은 [Browser Profiling 설정][1] 페이지를 참조하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser
[2]: /ko/real_user_monitoring/guide/proxy-rum-data
[3]: /ko/integrations/content_security_policy_logs
[4]: /ko/real_user_monitoring/remote_configuration/
[5]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#track-websocket-connections