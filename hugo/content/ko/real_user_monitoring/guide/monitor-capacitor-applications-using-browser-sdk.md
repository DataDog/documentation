---
description: 브라우저 RUM SDK를 통해 Capacitor로 빌드된 크로스 플랫폼 애플리케이션을 모니터링하는 방법을 알아보세요.
further_reading:
- link: /real_user_monitoring/
  tag: 설명서
  text: Real User Monitoring에 대해 알아보기
title: 브라우저 SDK를 사용하여 Capacitor 애플리케이션 모니터링
---
## 개요 {#overview}

[Capacitor][1]는 JavaScript, HTML 및 CSS를 사용하여 iOS와 Android에서 네이티브로 실행되고 프로그레시브 웹 애플리케이션으로도 실행되는 Web Native 애플리케이션을 빌드하기 위한 오픈 소스 네이티브 런타임입니다.

Datadog 브라우저 SDK를 설치 및 구성하여 Capacitor로 빌드한 애플리케이션 모니터링을 시작할 수 있습니다. 이 구성은 애플리케이션의 JavaScript 부분에 대한 가시성을 제공합니다(네이티브 애플리케이션 가시성은 제외됨).

**참고**: **iOS** 대상을 실행하기 위해 Capacitor로 래핑된 애플리케이션은 로컬 자산을 제공하기 위한 기본 스킴으로 `capacitor://`을 사용합니다.

## 설치 {#installation}

Capacitor 앱 지원을 위한 Datadog 브라우저 SDK 설치:

1. CDN 동기화, CDN 비동기 또는 npm 단계를 따라 [RUM Browser Monitoring][3]을 설정하고 설치합니다.
2. RUM 초기화 구성에서 `sessionPersistence` 매개변수를 `"local-storage"`로 설정합니다.

   **참고**: 이 설정을 사용하면 Datadog이 브라우저 쿠키에 의존하지 않고 RUM 데이터를 수집할 수 있습니다.

   ```javascript
   datadogRum.init({
     applicationId: '<DATADOG_APPLICATION_ID>',
     clientToken: '<DATADOG_CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     ...
     sessionPersistence: "local-storage"
   });
   ```

3. SDK를 올바르게 구성하면 [RUM Explorer][3]에 데이터가 채워집니다.

## 문제 해결 {#troubleshooting}

### 애플리케이션의 JavaScript 부분에만 있고 네이티브 부분에는 없는 가시성 {#i-only-have-visibility-on-the-javascript-portion-of-my-application-but-not-the-native-part}

이는 예상된 동작입니다. 플러그인을 사용하든 사용자 지정 코드를 사용하든 Capacitor 애플리케이션의 네이티브 부분은 모니터링되지 않습니다. 일반적으로 플러그인은 애플리케이션의 JavaScript 측에서 추적할 수 있는 응답 상태를 전달합니다. 그러나 플러그인이 충돌하거나 네이티브 코드 문제로 인해 전체 애플리케이션이 충돌하는 경우 Datadog에 보고되지 않습니다.

### 로컬 및 원격 자산을 모두 대상으로 하는 하이브리드 Capacitor 애플리케이션을 추적할 수 없는 이유 {#why-cant-i-track-hybrid-capacitor-applications-that-target-both-local-and-remote-assets}

동일 출처 정책은 로컬(`capacitor://`)과 원격(`http(s)://`)에서 페이지를 모두 로드하는 애플리케이션을 (동일한 세션을 사용하여) 추적하는 것을 방지합니다.

즉, Capacitor를 사용해 랜딩 페이지를 삽입한 다음 나중에 사용자를 인터넷에 호스팅된 웹사이트로 리디렉션하는 애플리케이션에서는 해당 사용자에 대해 **두 개의** 세션이 생성될 수 있습니다.

- 애플리케이션의 (삽입된) 랜딩 페이지 부분에 대한 세션 하나
- 애플리케이션의 원격 부분에 대한 세션 하나

## 추가 자료 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://capacitorjs.com/
[2]: /ko/real_user_monitoring/setup/install/?platform=browser
[3]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/