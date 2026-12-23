---
description: Electron 애플리케이션의 메인 및 렌더러 프로세스에서 로그를 수집합니다.
further_reading:
- link: https://github.com/DataDog/electron-sdk
  tag: Source Code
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

Electron 애플리케이션의 메인 및 렌더러 프로세스에서 Datadog으로 로그를 보냅니다. 메인 프로세스는 [Electron SDK][1] 로거를 사용하고, 렌더러 프로세스는 Browser Logs SDK를 사용합니다. Electron SDK는 메인 프로세스 로그를 업로드하고 허용된 렌더러의 로그를 중계합니다.

## 설정 {#setup}

[Electron 설정 지침][2]에 따라 메인 프로세스에서 Electron SDK를 설정합니다.

### 메인 프로세스에서 로그 전송 {#send-logs-from-the-main-process}

`init()`에서 `true`이 반환된 후 Electron SDK 로거를 사용합니다. SDK는 초기화가 성공하기 전의 로그 호출을 삭제하며, `init()`에서 `false`을 반환하거나 프로미스가 거부되는 경우도 포함됩니다. 메인 프로세스 콘솔에 경고가 한 번 출력됩니다.

```typescript
import { logger } from '@datadog/electron-sdk';

logger.info('Workspace opened', { workspace_id: 'workspace-123' });
logger.error('Sync failed', { operation: 'sync' }, new Error('Connection lost'));
```

로거에서 제공하는 항목은 `ok`, `debug`, `info`, `notice`, `warn`, `error`, `critical`, `alert` 및 `emerg`입니다. 스택 트레이스를 포함하려면 세 번째 인수로 오류를 전달합니다. 레벨을 동적으로 설정하려면 `logger.log(message, context, status, error)`을 사용합니다.

메인 프로세스 로그는 추적된 RUM 세션 외부에서 수집된 로그를 포함하여 `source:electron`과 함께 Log Explorer에 나타납니다.

### 렌더러 프로세스에서 로그 전송 {#send-logs-from-renderer-processes}

호스트가 [`allowedRendererHosts`][3]에 일치하는 경우에만 렌더러 로그가 메인 프로세스를 거칩니다. 목록 외부의 렌더러는 독립 실행형 사용을 위해 Browser Logs SDK를 구성한 경우 Datadog으로 직접 로그를 보냅니다. 해당 로그에는 샘플링과 `beforeSend` 등 Browser Logs SDK의 설정이 적용됩니다.

1. 렌더러 번들에 `@datadog/browser-logs`을 설치합니다.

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

2. 로그를 수집하는 각 렌더러 페이지에서 Browser Logs SDK를 초기화합니다.

   ```typescript
   import { datadogLogs } from '@datadog/browser-logs';

   datadogLogs.init({
     clientToken: '<CLIENT_TOKEN>',
     site: '<DATADOG_SITE>',
     service: '<SERVICE_NAME>',
     forwardErrorsToLogs: true,
   });
   ```

   허용된 렌더러에서 Browser Logs SDK는 Electron SDK를 감지하고 업로드를 위해 로그를 메인 프로세스로 전송합니다. 이 로그들은 `source:browser`과 함께 Log Explorer에 표시됩니다.

3. Browser Logs SDK 로거 API로 로그를 전송합니다. 로거, 레벨, 컨텍스트 및 기타 옵션에 대한 자세한 내용은 [Browser Log Collection][4]을 참조하세요.

## 샘플링 {#sampling}

메인 프로세스 로그와 메인 프로세스를 거치는 렌더러 로그를 샘플링하려면 메인 프로세스 `init` 호출에서 `logsSampleRate`을 설정합니다. 기본값은 `100`이며 각 로그에 독립적으로 적용됩니다.

```typescript
await init({
  // ...
  logsSampleRate: 25, // Samples 25% of logs.
});
```

`logsSampleRate`은 RUM `sessionSampleRate`와 별개입니다. 메인 프로세스를 통해 로그를 전송하는 렌더러의 경우, Browser Logs SDK는 자체 `sessionSampleRate`을 무시합니다. 메인 프로세스 `init` 호출의 `logsSampleRate`만 적용됩니다.

## 로그 필터링 및 스크러빙 {#filter-and-scrub-logs}

SDK가 Datadog으로 로그를 전송하기 전에 로그를 수정하거나 삭제하려면 메인 프로세스 `init()` 호출에서 `beforeSendLog`을 사용합니다. SDK는 샘플링 및 동의 확인을 통과한 각 로그를 보강한 후 메인 프로세스에서 콜백을 동기적으로 실행합니다. 이 콜백은 로그와 해당 로그의 `source`(`'main'` 또는 `'renderer'`)이 포함된 객체를 수신합니다. 로그를 삭제하려면 `false`을 반환합니다. 그렇지 않으면 SDK는 로그를 유지합니다.

다음 예제는 내부 렌더러 로그를 삭제하고 토큰을 가립니다.

```typescript
await init({
  // ...
  beforeSendLog: (log, { source }) => {
    if (source === 'renderer' && log.internal === true) return false;
    delete log.access_token;
    if (typeof log.message === 'string') {
      log.message = log.message.replace(/token=[^&\s]+/g, 'token=[REDACTED]');
    }
    return true;
  },
});
```

- `message`, `error.message`, `error.stack`, `error.causes[].message`, `error.causes[].stack`, `http.url`, `view.name`, `view.url`, `view.referrer` 및 `execution_context.name`을 편집할 수 있습니다. 지원되는 문자열 필드를 지우려면 빈 문자열을 사용합니다.
- 최상위 사용자 지정 속성을 추가, 편집 또는 제거할 수 있습니다. `delete`을 사용하여 `account`, `error`, `execution_context`, `http`, `logger`, `session`, `user_action`, `usr` 및 `view`에 중첩된 사용자 지정 속성을 제거합니다.
- SDK 필드의 배열에서 SDK는 배열의 요소와 순서를 유지합니다. 기존 항목에서 사용자 지정 속성을 삭제할 수 있습니다. `error.causes`에서는 메시지와 스택만 편집할 수 있습니다. `error.wasm_modules`의 모든 항목 속성은 보호됩니다.
- SDK는 타임스탬프, 심각도, 서비스, 버전, 소스, 태그, 사용자 및 계정 식별 정보, 그리고 애플리케이션, 세션, 뷰, 실행 컨텍스트 및 추적 ID와 같은 상관 관계 ID에 대한 편집 내용을 무시합니다.

콜백에서 예외가 발생하면 SDK는 메인 프로세스 콘솔에 오류를 출력합니다. 오류가 발생하기 전에 수행된 지원되는 편집 내용을 포함하여 로그를 유지합니다.

메인 프로세스를 거치는 렌더러 로그에서는 [Browser Logs `beforeSend` 콜백][5]이 구성되어 있으면 `beforeSendLog`보다 먼저 실행됩니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/electron-sdk
[2]: /ko/real_user_monitoring/setup/install/?platform=electron
[3]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[4]: /ko/logs/log_collection/javascript/
[5]: /ko/logs/log_collection/javascript/#scrub-sensitive-data-from-your-browser-logs