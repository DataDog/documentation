<!--
This partial contains setup instructions for the Electron SDK.
-->

Electron SDK를 사용하여 [Real User Monitoring (RUM)][setup-overview-1]용 Electron 애플리케이션을 계측합니다.

- Electron SDK는 메인 프로세스를 모니터링합니다. `dd-trace-js`로 추적을 수집하고 메인 프로세스에서 Datadog으로 데이터를 보냅니다.
- Browser SDK는 렌더러 프로세스를 모니터링합니다. 이벤트는 메인 프로세스로 전달되며, 메인 프로세스는 이를 Datadog에 업로드합니다.

[setup-overview-1]: /real_user_monitoring/

## 전제 조건 {% #prerequisites %}

시작하기 전에 다음이 필요합니다.

- RUM이 활성화된 Datadog 계정
- Linux, macOS 또는 Windows에서 Electron 39 이상

## SDK 설치 {% #install-the-sdk %}

애플리케이션에 `@datadog/electron-sdk`을 추가합니다.

{% tabs %}
{% tab label="npm" %}

```shell
npm install @datadog/electron-sdk
```

{% /tab %}
{% tab label="Yarn" %}

```shell
yarn add @datadog/electron-sdk
```

{% /tab %}
{% /tabs %}

## 메인 프로세스에서 SDK 초기화 {% #initialize-the-sdk-in-the-main-process %}

1. `electron`보다 `@datadog/electron-sdk/instrument`을 먼저 가져옵니다. 이 가져오기는 SDK에 필요한 Electron API를 계측합니다.
2. 실행할 때마다 구성과 함께 `init`을 한 번 호출하고, 브라우저 창을 만들기 전에 완료될 때까지 기다립니다.

이 예제는 최상위 `await`을 지원하는 ES 모듈 메인 프로세스를 가정합니다. 그렇지 않으면 코드를 비동기 함수로 래핑합니다.

```typescript
// src/main.ts
import '@datadog/electron-sdk/instrument';
import { app, BrowserWindow } from 'electron';
import { init } from '@datadog/electron-sdk';

await init({
  clientToken: '<CLIENT_TOKEN>',
  applicationId: '<APPLICATION_ID>',
  site: '{% region-param key="dd_site" /%}',
  service: '<SERVICE_NAME>',
  env: '<ENV_NAME>', // optional
  version: '1.0.0', // optional
  allowedRendererHosts: ['*'], // restrict to specific hostnames in production
});

await app.whenReady();

const mainWindow = new BrowserWindow({ width: 1200, height: 800 });
```

플레이스홀더를 애플리케이션의 값으로 바꾸고, `allowedRendererHosts` 값을 메인 프로세스를 통해 보고할 수 있는 렌더러 페이지의 호스트 이름으로 설정합니다. 지원되는 값은 [허용된 렌더러 호스트][setup-init-1]를 참조하세요.

{% alert level="info" %}
`init` 완료 전에 열린 창은 다시 로드할 때까지 추적되지 않습니다. 이 창들은 세션을 유지하는 상호작용을 포함하여 어떠한 데이터도 전송하지 않습니다. 최종 사용자가 이러한 창과만 상호작용하는 경우, 세션은 15분간 활동이 없는 것으로 간주되어 만료되고 새 세션은 시작되지 않습니다.
{% /alert %}

최종 사용자의 동의를 기다리려면 `init` 호출을 미루지 마세요. 대신 시작 시 `trackingConsent: 'pending'`을 사용해 호출합니다. [추적 동의 설정][setup-init-2]을 참조하세요.

[setup-init-1]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts
[setup-init-2]: #set-tracking-consent

## 렌더러 프로세스 설정 {% #set-up-renderer-processes %}

렌더러 프로세스는 Browser SDK에 의해 모니터링됩니다.

1. 렌더러 프로세스가 로드한 페이지에서 [Browser SDK 설정][setup-renderer-1]을 따릅니다.
2. 메인 프로세스의 `init` 호출에서 메인 프로세스를 통해 보고하는 렌더러 호스트를 `allowedRendererHosts`에 나열합니다. 호스트가 나열되지 않은 렌더러는 메인 프로세스를 통해 보고하지 않습니다.

{% alert level="info" %}
샘플링, Session Replay 및 프로파일링 옵션은 메인 프로세스 `init` 호출에서 설정되며, 메인 프로세스가 세션을 관리합니다. `sessionPersistence`을 포함하여 이러한 옵션에 대해 렌더러에서 설정된 값은 무시됩니다.
{% /alert %}

`allowedRendererHosts`에 대한 자세한 내용은 [허용된 렌더러 호스트][setup-renderer-2]를 참조하세요.

[setup-renderer-1]: /real_user_monitoring/setup/install/?platform=browser
[setup-renderer-2]: /real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#allowed-renderer-hosts

## 번들러 구성 {% #configure-your-bundler %}

SDK는 Electron보다 먼저 로드되어야 합니다. 이 순서가 유지되도록 번들러용 Datadog 플러그인을 메인 프로세스 번들러 구성에 추가합니다.

기본적으로 플러그인은 SDK 또는 `dd-trace-js`을 빌드 출력에 복사하지 않습니다. 애플리케이션 패키저에 `@datadog/electron-sdk`와 해당 런타임 종속성이 포함되어야 하므로, 애플리케이션의 프로덕션 `dependencies`에 `@datadog/electron-sdk`을 유지합니다.

### Electron Forge {% #electron-forge %}

Forge Vite 및 Webpack 플러그인은 `.vite` 또는 `.webpack` 디렉터리만 패키징합니다. Forge가 프로덕션 종속성을 패키징하도록 `forge.config.ts`의 `packagerConfig`에 루트 `node_modules` 디렉터리도 유지하는 `ignore` 함수를 추가합니다.

{% tabs %}
{% tab label="Vite를 사용하는 Forge" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.vite|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

그런 다음 Datadog Vite 플러그인을 메인 프로세스 Vite 구성에 추가합니다.

```typescript
// vite.main.config.ts
import { defineConfig } from 'vite';
import { datadogVitePlugin } from '@datadog/electron-sdk/vite-plugin';

export default defineConfig({
  plugins: [datadogVitePlugin()],
});
```

{% /tab %}
{% tab label="Webpack을 사용하는 Forge" %}

```typescript
// forge.config.ts
packagerConfig: {
  ignore: (file) => {
    if (!file) return false;
    return !/^[/\\](?:\.webpack|node_modules)(?:[/\\]|$)/.test(file);
  },
},
```

그런 다음 Datadog Webpack 플러그인을 메인 프로세스 Webpack 구성에 추가합니다.

```typescript
// webpack.main.config.ts
import { DatadogWebpackPlugin } from '@datadog/electron-sdk/webpack-plugin';

export const mainConfig = {
  plugins: [new DatadogWebpackPlugin()],
};
```

{% /tab %}
{% /tabs %}

Forge가 지원하는 패키지 관리자 레이아웃을 사용합니다. 예를 들어, 호이스트된 `node_modules` 디렉터리와 함께 pnpm을 사용하거나, `node-modules` 링커와 함께 Yarn 2 이상을 사용합니다. [Electron Forge 문서][setup-bundler-1]를 참조하세요.

### 기타 번들러 및 패키저 {% #other-bundlers-and-packagers %}

기본적으로 electron-builder와 일반 Electron Forge는 프로덕션 종속성을 패키징합니다. 번들러용 플러그인을 메인 프로세스 번들러 구성에 추가합니다.

{% tabs %}
{% tab label="Vite" %}

electron-vite 및 독립형 Vite를 포함하여 Vite 플러그인을 사용합니다.

```typescript
// vite.config.ts
import { defineConfig } from 'vite';
import { datadogVitePlugin } from '@datadog/electron-sdk/vite-plugin';

export default defineConfig({
  plugins: [datadogVitePlugin()],
});
```

{% /tab %}
{% tab label="Webpack" %}

```javascript
// webpack.config.js
const { DatadogWebpackPlugin } = require('@datadog/electron-sdk/webpack-plugin');

module.exports = {
  plugins: [new DatadogWebpackPlugin()],
};
```

{% /tab %}
{% tab label="esbuild" %}

```typescript
// esbuild.config.ts
import { datadogEsbuildPlugin } from '@datadog/electron-sdk/esbuild-plugin';

await esbuild.build({
  plugins: [datadogEsbuildPlugin()],
});
```

{% /tab %}
{% /tabs %}

패키저가 외부 종속성을 포함할 수 없는 경우, 대체 수단으로 `{ copyRuntimeDependencies: true }`을 플러그인에 전달합니다. 그러면 플러그인이 가능한 범위에서 SDK, `dd-trace-js` 및 해당 런타임 종속성을 빌드 출력으로 복사합니다.

[setup-bundler-1]: https://www.electronforge.io/cli#usage

## 추적 동의 설정 {% #set-tracking-consent %}

예를 들어 GDPR 또는 CCPA를 준수하기 위해 최종 사용자가 동의한 후에만 데이터를 수집하려면, 시작 시 알려진 동의 상태로 SDK를 초기화한 다음 최종 사용자가 응답할 때 이를 업데이트합니다.

```typescript
import { init, setTrackingConsent } from '@datadog/electron-sdk';

await init({
  // ...
  trackingConsent: 'pending',
});

// After the end user answers the consent prompt:
setTrackingConsent(accepted ? 'granted' : 'not-granted');
```

SDK는 다음 실행 시 동의 상태를 복원하지 않으므로, 실행할 때마다 전달합니다. 메인 프로세스에서 동의를 설정합니다. 가능한 값과 그 효과에 대해서는 [추적 동의][setup-consent-1]를 참조하세요.

[setup-consent-1]: /real_user_monitoring/setup/enable_rum/manage_data_collection/?platform=electron#tracking-consent
