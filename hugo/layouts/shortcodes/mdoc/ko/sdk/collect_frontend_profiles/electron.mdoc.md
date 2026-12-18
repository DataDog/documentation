Electron 프로파일링은 [JS Self-Profiling API][1]를 사용하여 렌더러 페이지에서 코드 수준의 성능 데이터를 수집하고, 이를 RUM 데이터와 연관시킵니다.

{% alert level="info" %}
프로파일링은 렌더러 프로세스에서만 사용할 수 있습니다. 메인 프로세스에서는 지원되지 않습니다.
{% /alert %}

### 설정 {% #setup %}

#### 1단계 - RUM 설정 {% #step-1-set-up-rum %}

데이터 수집을 시작하려면 렌더러 프로세스에 Browser SDK를 포함하여 [RUM for Electron][2]을 설정합니다.

#### 2단계 - 프로파일링 샘플링 비율 구성 {% #step-2-configure-the-profiling-sampling-rate %}

메인 프로세스의 `init` 호출에서 샘플링된 세션 중 프로파일링할 세션의 비율을 결정하는 `profilingSampleRate`을 설정합니다. 기본값은 `0`이며, 이 경우 프로파일링이 비활성화됩니다.

```typescript
await init({
  // ...
  profilingSampleRate: 100, // percentage of sampled sessions that are profiled
});
```

메인 프로세스가 어떤 세션을 프로파일링할지 결정합니다. 렌더러의 `datadogRum.init` 호출에서 설정한 `profilingSampleRate`은 아무런 효과가 없습니다.

#### 3단계 - Document-Policy 헤더로 렌더러 페이지 제공 {% #step-3-serve-renderer-pages-with-the-document-policy-header %}

JS Self-Profiling API는 HTTP 응답 헤더 `Document-Policy: js-profiling`와 함께 제공되는 페이지에서만 사용할 수 있습니다.

`file://`에서 로드된 페이지는 기본적으로 이 헤더와 함께 제공되지 않으므로 프로파일링을 사용할 수 없습니다.

1. 응답 헤더를 제어할 수 있는 프로토콜([`protocol.handle`][3]에 등록된 사용자 지정 프로토콜 또는 로컬 HTTP 서버)을 통해 렌더러를 제공합니다.
2. 사용자 지정 프로토콜을 사용하는 경우, 앱이 준비되기 전에 `standard` 및 `secure`을 설정하여 권한 있는 프로토콜로 등록합니다.

    ```typescript
    import { protocol } from 'electron';

    protocol.registerSchemesAsPrivileged([
      { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
    ]);
    ```

    If you skip this step, the JS Self-Profiling API stays unavailable even with the header, because Chromium does not treat the scheme as a secure context.

3. 렌더러 페이지를 제공하는 응답에 `Document-Policy: js-profiling` 응답 헤더를 추가합니다.

#### 4단계 - 소스 맵 업로드 {% #step-4-upload-your-source-maps %}

렌더러 프로필에는 축소된 함수 이름과 위치가 포함되어 있습니다. Datadog은 JavaScript 소스 맵을 사용하여 플레임 그래프, 호출 계층 구조 및 함수 목록에서 이러한 이름과 위치를 원본 소스 코드에 매핑합니다. [소스 맵 업로드][5]에 설명된 대로 [`datadog-ci`][6]을 사용하여 렌더러 코드의 소스 맵을 업로드합니다. Electron은 Debug ID 일치를 지원하지 않으므로 서비스 및 버전별로 소스 맵을 업로드합니다. `--service` 및 `--release-version` 값은 Browser SDK 구성과 일치해야 합니다.

### 프로파일링 탐색 {% #explore-profiling %}

렌더러 프로파일링 데이터는 브라우저 프로파일링 데이터와 동일한 위치에 나타납니다. Browser SDK에 대해서는 [프로파일링 탐색][4]을 참조하세요.

[1]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[2]: /ko/real_user_monitoring/setup/install/?platform=electron
[3]: https://www.electronjs.org/docs/latest/api/protocol#protocolhandlescheme-handler
[4]: /ko/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser#explore-profiling
[5]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps
[6]: /ko/real_user_monitoring/guide/upload-javascript-source-maps/
