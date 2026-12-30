---
description: JavaScript 소스 맵을 업로드하여 읽을 수 있는 스택 트레이스를 사용해 오류 추적을 강화하고 축소된 코드의 디버깅을
  개선합니다.
further_reading:
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/
  tag: 설명서
  text: Error Tracking 시작하기
- link: /real_user_monitoring/investigate_problems/triage_errors_and_crashes/explorer/
  tag: 설명서
  text: 탐색기에서 Error Tracking 데이터 시각화
- link: https://learn.datadoghq.com/courses/tracking-errors-rum-javascript
  tag: 학습 센터
  text: JavaScript 웹 애플리케이션용 RUM으로 오류 추적
- link: https://www.datadoghq.com/blog/a-practical-guide-to-react-error-monitoring/
  tag: 블로그
  text: React 에러 모니터링에 대한 실용 가이드
- link: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps
  tag: Source Code
  text: Sourcemaps 명령 참조
title: JavaScript 소스 맵 업로드
---
## 개요 {#overview}

프런트엔드 JavaScript 소스 코드가 축소된 경우, Datadog에 소스 맵을 업로드하여 다양한 스택 트레이스의 난독화를 해제하세요. 어떤 오류에 대해서든, 관련 스택 트레이스의 각 프레임에 대한 파일 경로, 라인 번호 및 코드 스니펫에 액세스할 수 있습니다. Datadog은 스택 프레임을 리포지토리의 소스 코드로 연결할 수도 있습니다.

<div class="alert alert-info"><ul><li><a href="/error_tracking/">Error Tracking</a>, <a href="/real_user_monitoring/">Real User Monitoring (RUM)</a>에서 수집한 오류와 <a href="/logs/log_collection/javascript/">Browser Logs Collection</a>에서 가져온 로그만 축소를 해제할 수 있습니다.</li><li>소스 맵 업로드를 빌드 프로세스의 일부분으로 자동화하려면 <a href="/real_user_monitoring/setup/additional_plugins/#source-maps">추가 플러그인: 소스 맵</a>을 참조하세요.</li></ul></div>

## 코드 계측 {#instrument-your-code}

소스 코드를 축소할 때 JavaScript 번들러가 `sourcesContent` 속성의 관련된 소스 코드를 직접 포함하는 소스 맵을 생성하도록 구성하세요.

<div class="alert alert-danger">
각 소스 맵과 관련 축소 파일의 크기 합계가 <b>800MB</b>를 초과하지 않는지 확인하세요. 소스 맵과 축소된 파일은 함께 업로드되므로 제한 용량에 합산됩니다.
</div>

일반적인 JavaScript 번들러에 대한 다음 구성을 참조하세요.

{{< tabs >}}
{{% tab "Webpack" %}}

이름이 [SourceMapDevToolPlugin][1]인 기본 제공 webpack 플러그인을 사용하여 소스 맵을 생성할 수 있습니다.

`webpack.config.js` 파일의 구성 예시 참조:

```javascript
// ...
const webpack = require('webpack');

module.exports = {
  mode: 'production',
  devtool: false,
  plugins: [
    new webpack.SourceMapDevToolPlugin({
      noSources: false,
      filename: '[file].map'
    }),
    // ...
  ],
  optimization: {
    minimize: true,
    // ...
  },
  // ...
};
```

**참고**: TypeScript를 사용하는 경우, `tsconfig.json` 파일에서 `compilerOptions.sourceMap`을 `true`로 설정하세요.

[1]: https://webpack.js.org/plugins/source-map-dev-tool-plugin/
{{% /tab %}}
{{% tab "Vite" %}}

`vite.config.js` 파일에서 `build.sourcemap` 옵션을 구성하여 소스 맵을 생성할 수 있습니다.

구성 예시 참조:

```javascript
// vite.config.js
import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    sourcemap: true, // generates .js.map files
    minify: 'terser', // or 'esbuild'
  }
})
```

**참고**: TypeScript를 사용하는 경우, `tsconfig.json` 파일에서 `compilerOptions.sourceMap`을 `true`로 설정하세요.

{{% /tab %}}
{{% tab "esbuild" %}}

esbuild 구성에서 [`sourcemap`][1] 옵션에 `true` 값을 설정하면 소스 맵을 생성할 수 있습니다. 소스 맵에 관련 소스 코드가 포함되도록 `sourcesContent`에 `true` 값을 설정합니다.

구성 예시 참조:

```javascript
// esbuild.config.js
require('esbuild').build({
  entryPoints: ['src/index.js'],
  bundle: true,
  minify: true,
  sourcemap: true, // generates .js.map files
  sourcesContent: true,
  outdir: 'dist',
});
```

**참고**: TypeScript를 사용하는 경우, `tsconfig.json` 파일에서 `compilerOptions.sourceMap`을 `true`로 설정하세요.

[1]: https://esbuild.github.io/api/#sourcemap
{{% /tab %}}
{{% tab "롤업" %}}

`rollup.config.js` 파일에서 [`output.sourcemap`][1] 옵션에 `true` 값을 설정하면 소스 맵을 생성할 수 있습니다.

구성 예시 참조:

```javascript
// rollup.config.js
export default {
  input: 'src/index.js',
  output: {
    dir: 'dist',
    format: 'es',
    sourcemap: true, // generates .js.map files
    sourcemapExcludeSources: false,
  },
};
```

**참고**: TypeScript를 사용하는 경우, `tsconfig.json` 파일에서 `compilerOptions.sourceMap`을 `true`로 설정하세요.

[1]: https://rollupjs.org/configuration-options/#output-sourcemap
{{% /tab %}}
{{% tab "Rspack" %}}

`rspack.config.js` 파일에서 [`devtool`][1] 옵션에 `source-map` 값을 설정하면 소스 맵을 생성할 수 있습니다.

구성 예시 참조:

```javascript
// rspack.config.js
module.exports = {
  mode: 'production',
  devtool: 'source-map', // generates .js.map files
  optimization: {
    minimize: true,
  },
};
```

**참고**: TypeScript를 사용하는 경우, `tsconfig.json` 파일에서 `compilerOptions.sourceMap`을 `true`로 설정하세요.

[1]: https://rspack.rs/config/devtool
{{% /tab %}}
{{% tab "Parcel" %}}

Parcel은 사용자가 빌드 명령 `parcel build <entry file>`을 실행할 때 기본적으로 소스 맵을 생성합니다.

{{% /tab %}}
{{< /tabs >}}

애플리케이션을 빌드하고 난 다음, 번들러가 디렉터리를 생성하며(일반적으로 이름이 `dist`임), 여기에 상응하는 소스 맵과 같은 위치에 있는 축소된 JavaScript 파일이 포함됩니다.

다음 예시 참조:

```bash
./dist
    javascript.364758.min.js
    javascript.364758.js.map
    ./subdirectory
        javascript.464388.min.js
        javascript.464388.js.map
```

<div class="alert alert-danger">
만일 <code>javascript.364758.min.js</code> and <code>javascript.364758.js.map</code> 파일 크기의 합이 <b>800MB</b> 한도를 초과하면 번들러가 소스 코드를 여러 개의 작은 청크로 분할하도록 구성해 크기를 줄입니다. 자세한 내용은 <a href="https://webpack.js.org/guides/code-splitting/">WebpackJS를 사용한 코드 분할</a>을 참조하세요.
</div>

## 소스 맵 업로드 {#upload-your-source-maps}

소스 맵을 업로드하려면 Debug ID(권장) 또는 서비스 및 버전 중 하나의 일치 방법을 선택하세요. Debug ID를 사용하면 마이크로 프론트엔드 간 소스 맵 해결이 가능합니다.

### Debug ID (권장) {#debug-id-recommended}

Debug ID는 번들 URL, 서비스 또는 릴리스 버전에 의존하지 않고 JavaScript 번들을 해당 소스 맵에 연결합니다.

Debug ID 매칭을 위해서는 [RUM Browser SDK 버전 7.6.0][11] 이상 또는 [Browser Logs SDK 버전 7.10.0][12] 이상이 필요합니다. 이전 SDK 버전은 디버그 ID를 전송하지 않으므로 스택 추적의 축소가 해제되지 않습니다.

빌드 중에 Datadog 빌드 플러그인을 사용하거나 빌드 후에 `datadog-ci` CLI를 사용하여 디버그 ID를 주입하고 소스 맵을 업로드합니다. 빌드 플러그인을 사용하면 `datadog-ci`의 별도 설치나 실행이 필요하지 않습니다. 다음 방법 중 하나를 선택합니다.

{{< tabs >}}
{{% tab "Webpack" %}}

[Datadog Build Plugins 버전 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 이상이 필요합니다.

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{{% /tab %}}
{{% tab "Vite" %}}

[Datadog Build Plugins 버전 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 이상이 필요합니다.

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{{% /tab %}}
{{% tab "esbuild" %}}

[Datadog Build Plugins 버전 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 이상이 필요합니다.

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{{% /tab %}}
{{% tab "롤업" %}}

[Datadog Build Plugins 버전 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 이상이 필요합니다.

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{{% /tab %}}
{{% tab "Rspack" %}}

[Datadog Build Plugins 버전 3.3.0](https://github.com/DataDog/build-plugins/releases/tag/v3.3.0) 이상이 필요합니다.

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com',
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{{% /tab %}}
{{% tab "Datadog CLI" %}}

Datadog 빌드 플러그인이 번들러를 지원하지 않거나 빌드 외부에서 디버그 ID를 주입하는 경우 `datadog-ci` CLI를 사용합니다. 이 작업에는 [`@datadog/datadog-ci` 버전 5.24.0][1] 이상이 필요합니다.

1. `package.json`를 `@datadog/datadog-ci` 파일에 추가합니다(최신 버전을 사용 중이어야 함).
2. [전용 Datadog API 키 생성][2] 후 이를 `DD_API_KEY`이라는 이름의 환경 변수로 내보냅니다.
3. US1이 아닌 다른 사이트의 경우, [Datadog 사이트][3]를 값으로 지정해 `DD_SITE`를 내보내 CLI를 구성합니다.
4. 빌드 후 Debug ID를 주입합니다.

   ```bash
   datadog-ci sourcemaps inject /path/to/dist
   ```

5. 소스 맵 및 해당 JavaScript 번들을 업로드합니다.

   ```bash
   datadog-ci sourcemaps upload /path/to/dist --debug-id
   ```

`--service`, `--release-version` 또는 `--minified-path-prefix`을 `--debug-id`와 함께 전달하지 마세요.

`inject` 명령은 JavaScript 번들과 소스 맵을 제자리에서 수정합니다. 빌드 후, 그리고 SRI 해시, 압축된 자산, 서명 또는 체크섬 매니페스트와 같은 바이트 의존적 아티팩트를 생성하기 전에 실행하세요. 업로드한 것과 동일한 수정된 아티팩트를 배포하세요.

[1]: https://github.com/DataDog/datadog-ci/releases/tag/v5.24.0
[2]: https://app.datadoghq.com/organization-settings/api-keys
[3]: /ko/getting_started/site/
{{% /tab %}}
{{< /tabs >}}

각 소스 맵은 해당 JavaScript 번들에 주입된 디버그 ID와 함께 업로드됩니다. 빌드 플러그인 옵션의 전체 목록은 [빌드 플러그인: 소스 맵][8]을 참조하세요.

### 서비스 및 버전 {#service-and-version}

서비스 및 버전을 사용하여 소스 맵을 업로드하려면 CI 파이프라인에 `datadog-ci sourcemaps upload` 명령을 실행하는 단계를 추가하세요. 이렇게 하면 `dist` 디렉터리 및 하위 디렉터리를 스캔하여 소스 맵과 관련 축소된 파일을 자동으로 업로드합니다.

{{< site-region region="us" >}}
1. `package.json`를 `@datadog/datadog-ci` 파일에 추가합니다(최신 버전을 사용 중이어야 함).
2. [전용 Datadog API 키][6]를 만든 다음 이를 이름이 `DD_API_KEY`인 환경 변수 형식으로 내보냅니다.
3. 애플리케이션의 서비스마다 한 번씩 다음 명령을 실행합니다.

   ```bash
   datadog-ci sourcemaps upload /path/to/dist \
     --service my-service \
     --release-version v35.2395005 \
     --minified-path-prefix https://hostname.com/static/js
   ```

{{< /site-region >}}

{{< site-region region="eu,us3,us5,gov,gov2,ap1,ap2,uk1" >}}
1. `package.json`를 `@datadog/datadog-ci` 파일에 추가합니다(최신 버전을 사용 중이어야 함).
2. [전용 Datadog API 키][6]를 만든 다음 이를 이름이 `DD_API_KEY`인 환경 변수 형식으로 내보냅니다.
3. CLI가 파일을 {{<region-param key="dd_site_name">}} 사이트로 업로드할 때 다음 두 가지 환경 변수를 내보내도록 구성: `export DATADOG_SITE=`{{<region-param key="dd_site" code="true">}} 및 `export DATADOG_API_HOST=api.`{{<region-param key="dd_site" code="true">}}.
4. 애플리케이션의 서비스마다 한 번씩 다음 명령을 실행합니다.

   ```bash
   datadog-ci sourcemaps upload /path/to/dist \
     --service my-service \
     --release-version v35.2395005 \
     --minified-path-prefix https://hostname.com/static/js
   ```

{{< /site-region >}}

CLI는 CI의 성능 오버헤드를 최소화하기 위해 단기간에(일반적으로 몇 초) 필요한 최대 개수의 소스 맵을 업로드하도록 최적화되어 있습니다.

**참고**: 소스 맵을 다시 업로드하더라도 버전이 변경되지 않은 경우 기존의 것을 재정의하지 않습니다.

`--service` 및 `--release-version` 파라미터가 Error Tracking 이벤트, RUM 이벤트 및 브라우저 로그의 `service` 및 `version` 태그와 일치해야 합니다. 이러한 태그를 설정하는 방법에 대한 자세한 내용은 [브라우저 SDK 초기화 설명서][9] 또는 [브라우저 로그 수집 설명서][10]를 참조하세요.

<div class="alert alert-info">애플리케이션에 서비스를 여러 개 정의한 경우, 서비스 수만큼 CI 명령을 실행해야 합니다. 이는 애플리케이션 전체에 소스 맵이 한 세트라도 마찬가지입니다.</div>

예시 `dist` 디렉터리에 대하여 명령을 실행하면 Datadog은 사용자의 서버 또는 CDN이 `https://hostname.com/static/js/javascript.364758.min.js` 및 `https://hostname.com/static/js/subdirectory/javascript.464388.min.js`에서 JavaScript 파일을 전송할 것으로 예상합니다.

확장자가 `.js.map`인 소스 맵만 스택 트레이스의 축소를 해제하는 데 올바로 작동합니다. `.mjs.map`과 같이 다른 확장자가 붙은 소스 맵은 수락은 되지만 스택 트레이스의 축소를 해제하지 않습니다.

<div class="alert alert-info">서로 다른 하위 도메인에서 동일한 JavaScript 소스 파일을 제공하는 경우, 관련 소스 맵을 한 번만 업로드하고 전체 URL 대신 절대 접두사 경로를 사용하여 해당 소스 맵이 여러 하위 도메인에 적용되도록 하세요. 예를 들어, <code>/static/js</code> 구문을 사용하고 <code>https://hostname.com/static/js</code>대신 사용합니다.</div>

### 업로드된 소스 맵 확인 {#verify-uploaded-source-maps}

일치 방법과 관계없이 [{{< ui >}}Explore RUM Debug Symbols{{< /ui >}}][5] 페이지에서 업로드된 모든 심볼을 확인하고 소스 맵을 관리하세요.

### 스택 프레임을 소스 코드에 연결 {#link-stack-frames-to-your-source-code}

`datadog-ci sourcemaps upload`를 Git의 작업 중인 디렉터리 안에서 실행하면 Datadog이 리포지토리 메타데이터를 수집합니다. `datadog-ci` 명령이 리포지토리 URL, 현재 커밋 해시, 그리고 소스 맵과 관련되는 리포지토리의 파일 경로 목록을 수집합니다. Git 메타데이터 수집에 관한 자세한 내용은 [datadog-ci 설명서][4]를 참조하세요.

Datadog은 축소가 해제된 스택 프레임에 소스 코드에 대한 링크를 표시합니다.

## Debug ID 업로드 문제 해결{#troubleshooting-debug-id-uploads}

### 로컬 소스 맵 검사{#inspect-local-source-maps}

특정 Debug ID에 대한 로컬 소스 맵을 찾으려면 다음을 실행하세요.

```bash
datadog-ci sourcemaps find /path/to/dist --debug-id 12345678-1234-1234-1234-123456789abc
```

Debug ID가 포함되지 않은 소스 맵을 찾으려면 다음을 실행하세요.

```bash
datadog-ci sourcemaps find /path/to/dist --missing-debug-id
```

`find` 명령은 로컬 `*.js.map` 파일만 검사합니다. Datadog이 아티팩트를 수신했는지 여부는 확인하지 않습니다.

## 간편한 문제 해결 {#troubleshoot-errors-with-ease}

파일 경로 및 라인 번호에 대한 액세스 권한이 없으면 축소된 스택 트레이스는 코드 베이스를 문제 해결하는 데 도움이 되지 않습니다. 또한 코드 스니펫이 축소되어(길이가 긴 변환된 코드가 한 줄 있다는 뜻), 문제 해결 프로세스가 더 어려워집니다.

다음 예시는 축소된 스택 트레이스를 보여줍니다.

{{< img src="real_user_monitoring/error_tracking/minified_stacktrace.png" alt="축소된 스택 트레이스 Error Tracking" >}}

반면, 축소되지 않은 스택 트레이스를 사용하면 빠르고 원활한 문제 해결을 위해 필요한 모든 컨텍스트가 제공됩니다. Datadog은 소스 코드와 관련되는 스택 프레임에 대해 리포지토리로 직접 연결되는 링크도 생성합니다.

{{< img src="real_user_monitoring/error_tracking/unminified_stacktrace.png" alt="축소되지 않은 스택 트레이스 Error Tracking" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps
[4]: https://github.com/DataDog/datadog-ci/tree/master/packages/base/src/commands/sourcemaps#link-errors-with-your-source-code
[5]: https://app.datadoghq.com/source-code/setup/rum
[6]: https://app.datadoghq.com/organization-settings/api-keys
[8]: /ko/real_user_monitoring/setup/additional_plugins/#source-maps
[9]: /ko/real_user_monitoring/setup/install/?platform=browser
[10]: /ko/logs/log_collection/javascript/#initialization-parameters
[11]: https://github.com/DataDog/browser-sdk/releases/tag/v7.6.0
[12]: https://github.com/DataDog/browser-sdk/releases/tag/v7.10.0