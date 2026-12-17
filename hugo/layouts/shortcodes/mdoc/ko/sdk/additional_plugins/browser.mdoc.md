Datadog 빌드 플러그인은 JavaScript 번들러와 통합되어 빌드 프로세스 중에 일반적인 RUM 작업을 자동화합니다. webpack, Vite, esbuild, Rollup 및 Rspack에서 사용할 수 있습니다.

빌드 플러그인은 RUM Browser SDK를 보완합니다. [RUM Browser Client-Side Setup][1]에 설명된 대로 SDK를 여전히 설정해야 합니다.

## 설치 {% #installation %}

다음의 번들러용 Datadog 빌드 플러그인 패키지를 설치하세요.

{% tabs %}

{% tab label="Webpack" %}

```bash
npm install --save-dev @datadog/webpack-plugin
```

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Vite" %}

```bash
npm install --save-dev @datadog/vite-plugin
```

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```bash
npm install --save-dev @datadog/esbuild-plugin
```

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```bash
npm install --save-dev @datadog/rollup-plugin
```

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Rspack" %}

```bash
npm install --save-dev @datadog/rspack-plugin
```

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% /tabs %}

## 구성 {% #configuration %}

다음 공통 설정 옵션은 모든 플러그인에 적용됩니다.

| 파라미터 | 유형 | 필수 여부 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `auth.apiKey` | 문자열 | 예 (소스 맵만 해당) | 없음 | Datadog API key입니다. `DATADOG_API_KEY` 환경 변수로도 설정할 수 있습니다. |
| `auth.site` | 문자열 | 아니요 | `datadoghq.com` | Datadog 사이트입니다. `DATADOG_SITE` 또는 `DD_SITE` 환경 변수로도 설정할 수 있습니다. |
| `logLevel` | 문자열 | 아니요 | `warn` | 로그 상세 수준입니다. `debug`, `info`, `warn`, `error` 또는 `none` 중 하나입니다. |

다음 예시는 전체 구성 구조를 보여줍니다.

```javascript
datadogWebpackPlugin({
  auth: {
    apiKey: process.env.DATADOG_API_KEY,
    site: 'datadoghq.com',
  },
  logLevel: 'warn',
  // Source map uploads by debug ID (see Source maps below)
  sourcemaps: { /* ... */ },
  // Source map uploads by service and version (see Source maps below)
  errorTracking: {
    sourcemaps: { /* ... */ },
  },
  // RUM build-time features (see individual plugin sections below)
  rum: {
    privacy: { /* ... */ },
    sourceCodeContext: { /* ... */ },
  },
})
```

`sourcemaps`와 `errorTracking.sourcemaps`는 동시에 사용할 수 없습니다. 선택한 일치 방식에 따라 하나만 설정하세요. 자세한 내용은 [소스 맵](#source-maps)을 참조하세요.

## 사용 가능한 플러그인 {% #available-plugins %}

### 소스 맵 {% #source-maps %}

소스 맵 빌드 플러그인은 빌드 중에 JavaScript 소스 맵을 Datadog에 자동으로 업로드하여 [Error Tracking][2] 및 [RUM][3]에서 난독화가 해제된 스택 트레이스를 제공합니다. 이는 `datadog-ci sourcemaps upload`를 수동으로 실행하거나 소스 맵 업로드를 위해 CI/CD 파이프라인을 구성할 필요가 없도록 합니다.

이 플러그인은 빌드 프로세스에 연결되어 빌드 출력에서 해당 `.map` 소스 맵 파일이 있는 모든 `.js` 파일을 검색하고 git 메타데이터와 함께 Datadog에 업로드합니다. 디버그 ID 또는 서비스 및 버전을 통해 소스 맵을 이벤트와 연결할 수 있습니다.

#### 소스 맵 필수 구성 요소 {% #source-maps-prerequisites %}

- `auth.apiKey` 또는 `DATADOG_API_KEY` 환경 변수로 설정된 Datadog API 키.
- 번들러 구성에서 소스 맵이 활성화되어 있어야 합니다. 이 플러그인은 소스 맵을 업로드하지만 생성하지는 않습니다. 번들러별 소스 맵 생성 설정은 [JavaScript 소스 맵 업로드][4]를 참조하세요.
- 디버그 ID 업로드를 위해 빌드 플러그인에서 디버그 ID 삽입을 활성화하고, [RUM Browser SDK 버전 7.6.0][7] 이상 또는 [Browser Logs SDK 버전 7.10.0][8] 이상을 사용하세요. 이전 SDK 버전은 디버그 ID를 전송하지 않습니다.
- 서비스 및 버전 업로드의 경우, 플러그인 구성과 일치하는 `service` 및 `version` 파라미터로 RUM SDK를 초기화하세요.
- Datadog 빌드 플러그인이 설치되고 번들러에 등록되었습니다. [설치](#installation)를 참조하세요.

#### 소스 맵 설정 {% #source-maps-configuration %}

다음 환경 변수는 구성 값을 재정의합니다.

- `DATADOG_SITE` 또는 `DD_SITE`: 수집 URL에 대해 `auth.site`를 재정의합니다.
- `DATADOG_SOURCEMAP_INTAKE_URL`: 전체 수집 URL을 직접 재정의합니다.

디버그 ID 또는 서비스 및 버전 중 하나의 소스 맵 업로드 일치 방식을 선택하세요. 이러한 업로드 방법은 상호 배타적입니다.

##### 디버그 ID(권장) {% #debug-id-recommended %}

디버그 ID는 번들 URL, 서비스 또는 버전에 의존하지 않고 각 JavaScript 번들을 소스 맵과 연결합니다. 새 구성에는 이 방법을 사용하세요.

Debug ID 지원을 위해서는 [Datadog Build Plugins 버전 3.3.0][6] 이상이 필요합니다.

`sourcemaps`에서 다음 옵션을 구성하세요.

| 파라미터 | 유형 | 필수 여부 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `sourcemaps.debugId` | 부울 | 예 | 없음 | 각 JavaScript 번들에 디버그 ID를 삽입하려면 `true`로 설정하세요. |
| `sourcemaps.upload` | 부울 | 예, 업로드 | `false` | 빌드 중에 소스 맵을 업로드하려면 `true`로 설정하세요. 생략하면 플러그인은 디버그 ID만 주입합니다. |
| `sourcemaps.bailOnError` | 부울 | 아니요 | `false` | `true`로 설정하면 소스 맵 업로드 오류가 발생할 때 빌드가 실패합니다. |
| `sourcemaps.dryRun` | 부울 | 아니요 | `false` | `true`로 설정하면 플러그인은 Datadog에 데이터를 전송하지 않고 업로드 프로세스를 실행합니다. 구성을 확인하려면 이 옵션을 사용하세요. |
| `sourcemaps.maxConcurrency` | 숫자 | 아니요 | `20` | 동시 소스 맵 업로드의 최대 개수 |

빌드 중에 디버그 ID를 삽입하고 소스 맵을 업로드하려면 `debugId`와 `upload`의 값을 `true`로 설정하세요.

{% tabs %}

{% tab label="Webpack" %}

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% tab label="Vite" %}

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% tab label="Rspack" %}

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% /tabs %}

##### 서비스 및 버전 {% #service-and-version %}

서비스 및 버전 일치를 사용하여 소스 맵을 업로드하도록 `errorTracking.sourcemaps` 객체를 구성하세요.

| 파라미터 | 유형 | 필수 여부 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `errorTracking.sourcemaps.service` | 문자열 | 예 | 없음 | 서비스 이름 RUM SDK `service` 초기화 매개변수와 일치해야 합니다. |
| `errorTracking.sourcemaps.releaseVersion` | 문자열 | 예(`metadata.version`이 설정된 경우 제외) | 없음 | 릴리스 버전 RUM SDK `version` 초기화 매개변수와 일치해야 합니다. |
| `errorTracking.sourcemaps.minifiedPathPrefix` | 문자열 | 예 | 없음 | 최소화된 JavaScript 파일이 제공되는 URL 또는 루트 상대 경로 접두사 예를 들어 `https://example.com/static/` 또는 `/static/`입니다. |
| `errorTracking.sourcemaps.bailOnError` | 부울 | 아니요 | `false` | `true`인 경우, 소스 맵 업로드 오류가 발생하면 빌드가 실패합니다. |
| `errorTracking.sourcemaps.dryRun` | 부울 | 아니요 | `false` | `true`인 경우, 플러그인이 Datadog으로 데이터를 전송하지 않고 업로드 프로세스를 실행합니다. 구성을 확인하려면 이 옵션을 사용하세요. |
| `errorTracking.sourcemaps.maxConcurrency` | 숫자 | 아니요 | `20` | 동시 소스 맵 업로드의 최대 개수 |

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
    }),
  ],
};
```

{% alert %}
이 예시는 webpack을 사용합니다. 구성 객체는 지원되는 모든 번들러에서 동일합니다. 임포트 및 플러그인 함수 이름만 다릅니다. 번들러에 대한 설치 지침은 [설치](#installation)를 참조하세요.
{% /alert %}

Error Tracking 스택 트레이스에 인라인 소스 코드를 함께 표시하려면 서비스와 버전을 기준으로 한 소스 맵 업로드에 [소스 코드 컨텍스트](#source-code-context) 플러그인을 함께 사용하세요.

### 개인정보 보호 플러그인 {% #privacy-plugin %}

개인정보 보호 플러그인은 빌드 시점에 안전한 정적 문자열의 허용 목록을 생성합니다. `mask-unless-allowlisted` 개인정보 보호 수준이 활성화되면 RUM Browser SDK는 이 허용 목록을 사용하여 이러한 정적 문자열의 마스킹을 자동으로 해제합니다. 사용자 입력이나 API에서 가져온 고객 데이터와 같은 동적 텍스트는 기본적으로 마스킹된 상태로 유지됩니다. 허용 목록은 `mask-unless-allowlisted`에 `mask` 개인정보 보호 수준과 유사한 개인정보 보호 이점을 제공하는 동시에, 작업 이름과 Session Replay를 더 유용하게 만드는 UI 텍스트를 유지합니다.

#### 개인정보 보호 플러그인 작동 방식 {% #how-the-privacy-plugin-works %}

1. 빌드 중에 플러그인은 번들 및 소스 맵을 포함한 컴파일된 애플리케이션 아티팩트에서 정적 문자열을 추출하여 허용 목록을 생성합니다. 허용 목록에는 문자열 리터럴만 표시되며, 런타임 값은 포함되지 않습니다.
2. 런타임에 RUM Browser SDK는 후보 텍스트를 액션 이름이나 Session Replay에 사용하기 전에 허용 목록과 대조하여 확인합니다. 일치하는 텍스트는 읽을 수 있는 상태로 유지하고 알 수 없는 텍스트는 고정된 마스킹 플레이스홀더로 바꿉니다.

예를 들어 정적 `Order value` 레이블은 `Click on Order value` 같은 액션 이름에서 읽을 수 있는 상태로 유지될 수 있습니다. 런타임에 계산된 `$142.75` 같은 고객별 값은 허용 목록에 포함되지 않는 한 마스킹된 상태로 유지됩니다.

{% alert %}
요소 수준 개인정보 보호 재정의(예: `data-dd-privacy="mask"`)는 빌드 타임 허용 목록보다 우선합니다.
{% /alert %}

#### 개인정보 보호 플러그인 필수 구성 요소 {% #privacy-plugin-prerequisites %}

- RUM Browser SDK v7 이상.
- Datadog 빌드 플러그인이 설치되고 번들러에 등록되었습니다. [설치](#installation)를 참조하세요.

`enablePrivacyForActionName: false` SDK 구성 옵션이 설정된 경우 액션 추적은 개인정보 보호 수준을 고려하지 않습니다. 개인정보 보호 플러그인이 액션 이름에 영향을 미치도록 하려면 이 옵션을 제거하세요. [사용자 액션 추적][5]을 참조하세요.

#### Browser SDK 구성 {% #configure-the-browser-sdk %}

애플리케이션 전체에 빌드 시점 허용 목록을 적용하려면 `defaultPrivacyLevel`을 `mask-unless-allowlisted`로 설정하세요. `mask-unless-allowlisted` 개인정보 보호 수준을 사용하려면 RUM Browser SDK v7 이상이 필요합니다.

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  applicationId: '<DATADOG_APPLICATION_ID>',
  clientToken: '<DATADOG_CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  defaultPrivacyLevel: 'mask-unless-allowlisted',
});
```

애플리케이션의 일부에 `mask-unless-allowlisted` 항목을 적용하려면 관련 HTML 요소에 `data-dd-privacy="mask-unless-allowlisted"` 속성을 설정하세요. 요소 수준 개인정보 보호 재정의에 대한 자세한 내용은 [Session Replay 개인정보 보호 옵션][9]을 참조하세요.

#### 빌드 플러그인 구성 {% #configure-the-build-plugin %}

빌드 플러그인 옵션에 `rum.privacy` 객체를 추가하여 개인정보 보호 플러그인을 활성화하세요. `include` 및 `exclude`을 사용하여 허용 목록을 생성할 때 플러그인이 처리할 소스 파일을 제어하세요.

| 파라미터 | 유형 | 필수 여부 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `rum.privacy.include` | RegExp 또는 String 배열 | 아니요 | JS/TS 파일(.js, .ts, .jsx, .tsx, .mjs, .cjs 및 변형) | 허용 목록을 생성할 때 처리할 파일 패턴 |
| `rum.privacy.exclude` | RegExp 또는 String 배열 | 아니요 | `node_modules`, `.preval.` 파일 | 건너뛸 파일 패턴입니다. |

#### 예시 {% #examples %}

기본 설정으로 개인정보 보호 플러그인을 활성화합니다(JS/TS 파일을 처리하고 `node_modules` 및 `.preval.` 파일을 제외합니다).

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {},
      },
    }),
  ],
};
```

플러그인이 처리할 파일을 사용자 지정하려면 `include` 및 `exclude` 패턴을 설정하세요.

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {
          include: [/\.jsx?$/, /\.tsx?$/],
          exclude: [/\/node_modules\//, /\/test\//],
        },
      },
    }),
  ],
};
```

{% alert %}
이 예시들은 webpack을 사용합니다. 구성 객체는 지원되는 모든 번들러에서 동일합니다. 설치 지침은 [설치](#installation)를 참조하세요.
{% /alert %}

### 소스 코드 컨텍스트 {% #source-code-context %}

[Error Tracking][2]에서 오류를 볼 때, Datadog은 스택 트레이스의 각 프레임 주변 소스 코드 라인을 표시할 수 있습니다. 소스 코드 컨텍스트 빌드 플러그인은 스택 트레이스를 `service` 및 `version` 메타데이터와 연결하는 작은 런타임 스니펫을 번들에 삽입하여 이 기능을 활성화합니다.

빌드 시 플러그인은 `window.DD_SOURCE_CODE_CONTEXT`에 메타데이터를 기록하는 스니펫을 삽입합니다. 런타임 시 RUM SDK는 `window.DD_SOURCE_CODE_CONTEXT`을 읽어 소스 코드를 찾는 데 필요한 올바른 서비스 및 버전으로 오류에 태그를 지정합니다. 이는 [업로드된 소스 맵][4]과 함께 작동하며, 소스 맵은 파일 매핑을 제공하고 `window.DD_SOURCE_CODE_CONTEXT`은 서비스와 버전의 연결을 제공합니다.

#### 소스 코드 컨텍스트 필수 조건 {% #source-code-context-prerequisites %}

- [소스 맵](#source-maps) 빌드 플러그인을 통하거나 [수동으로][4] Datadog에 업로드된 소스 맵.
- 일치하는 `service` 및 `version` 매개변수로 초기화된 RUM SDK.
- Datadog 빌드 플러그인이 설치되고 번들러에 등록되었습니다. [설치](#installation)를 참조하세요.

#### 소스 코드 컨텍스트 구성 {% #source-code-context-configuration %}

빌드 플러그인 옵션에서 `rum.sourceCodeContext` 객체를 구성합니다.

| 파라미터 | 유형 | 필수 여부 | 기본값 | 설명 |
|-----------|------|----------|---------|-------------|
| `rum.sourceCodeContext.service` | 문자열 | 예 | 없음 | 서비스 이름. RUM SDK `service` 초기화 매개변수와 일치해야 합니다. |
| `rum.sourceCodeContext.version` | 문자열 | 아니요 | 없음 | 릴리스 버전. 생략할 경우, 소스 코드 컨텍스트가 특정 버전과 연결되지 않습니다. 설정할 경우, RUM SDK `version` 초기화 매개변수와 일치해야 합니다. |

#### 소스 코드 컨텍스트 예시 {% #source-code-context-example %}

다음 예시는 흔히 함께 사용되는 소스 코드 컨텍스트와 소스 맵의 조합을 보여줍니다.

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
      rum: {
        sourceCodeContext: {
          service: 'my-application',
          version: '1.0.0',
        },
      },
    }),
  ],
};
```

{% alert %}
이 예시는 webpack을 사용합니다. 구성 객체는 지원되는 모든 번들러에서 동일합니다. 번들러에 대한 설치 지침은 [설치](#installation)를 참조하세요.
{% /alert %}

## 프레임워크 및 플랫폼 통합 {% #framework-and-platform-integrations %}

Datadog은 프론트엔드 프레임워크 및 플랫폼을 위한 통합도 제공합니다. 각 통합 페이지에서는 RUM Browser SDK를 사용하여 설정하는 방법을 설명합니다.

- [React](/integrations/rum-react/)
- [Next.js](/integrations/rum-next-plugin/)
- [Angular](/integrations/rum-angular/)
- [Vue](/integrations/rum-vue/)
- [Nuxt](/integrations/rum-nuxt-plugin/)
- [Salesforce Lightning Web Components](/integrations/rum-salesforce-lwc/)
- [Shopify](/real_user_monitoring/guide/enable-rum-shopify-store/)

[1]: /ko/real_user_monitoring/setup/install/?platform=browser
[2]: /ko/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[3]: /ko/real_user_monitoring/
[4]: /ko/real_user_monitoring/guide/upload-javascript-source-maps
[5]: /ko/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[6]: https://github.com/DataDog/build-plugins/releases/tag/v3.3.0
[7]: https://github.com/DataDog/browser-sdk/releases/tag/v7.6.0
[8]: https://github.com/DataDog/browser-sdk/releases/tag/v7.10.0
[9]: /ko/session_replay/privacy_options/#override-an-html-element
