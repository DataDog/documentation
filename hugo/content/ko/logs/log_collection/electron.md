---
description: Electron 애플리케이션의 렌더러 프로세스에서 로그를 수집합니다.
further_reading:
- link: https://github.com/DataDog/electron-sdk
  tag: 소스 코드
  text: electron-sdk용 소스 코드
- link: /real_user_monitoring/application_monitoring/electron/
  tag: 설명서
  text: Electron 모니터링
- link: logs/explorer
  tag: 설명서
  text: 로그 탐색 방법 알아보기
title: Electron Log Collection
---
## 개요 {#overview}

Electron 애플리케이션의 렌더러 프로세스에서 Datadog으로 로그를 보냅니다. 렌더러는 Browser Logs SDK를 사용하며, 메인 프로세스의 [Electron SDK][1]가 해당 로그를 업로드합니다.

<div class="alert alert-info">로그 수집은 렌더러 프로세스에서만 사용할 수 있습니다. 메인 프로세스에서는 지원되지 않습니다.</div>

## 설정 {#setup}

1. [Electron 설정 지침][2]에 따라 메인 프로세스에서 Electron SDK를 설정합니다. 로그는 [`allowedRendererHosts`][3]에 나열된 렌더러에 대해서만 메인 프로세스를 거쳐 전송됩니다.

2. 렌더러 번들에 `@datadog/browser-logs`을 설치합니다.

   {{< tabs >}}
   {{% tab "npm" %}}

   ```shell
   npm install @datadog/browser-logs
   ```

   {{% /tab %}}
   {{% tab "Yarn" %}}

   ```shell
   yarn add @datadog/browser-logs
   ```

   {{% /tab %}}
   {{< /tabs >}}

3. 로그를 수집하는 각 렌더러 페이지에서 Browser Logs SDK를 초기화합니다.

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   Browser Logs SDK는 Electron SDK를 감지하여 로그를 메인 프로세스로 보내고, 메인 프로세스가 이를 업로드합니다.

4. Browser Logs SDK 로거 API를 사용하여 로그를 보냅니다. 로거, 레벨, 컨텍스트 및 기타 옵션에 대한 자세한 내용은 [Browser Log Collection][4]을 참조하세요.

## 샘플링 {#sampling}

메인 프로세스의 `init` 호출에서 `logsSampleRate`을 사용하여 렌더러 로그 샘플링을 설정합니다. 기본값은 `100`이며 각 로그에 독립적으로 적용됩니다.

```typescript
await init({
  // ...
  logsSampleRate: 25, // forwards 25% of renderer logs
});
```

`logsSampleRate`은 RUM `sessionSampleRate`와 별개입니다. 메인 프로세스를 통해 로그를 보내는 렌더러의 경우, Browser Logs SDK는 자체 `sessionSampleRate`을 무시합니다. 메인 프로세스의 `init` 호출에 지정된 `logsSampleRate`만 적용됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /ko/real_user_monitoring/setup/install/?platform=electron
[3]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /ko/logs/log_collection/javascript/