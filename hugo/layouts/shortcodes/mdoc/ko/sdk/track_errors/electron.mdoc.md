Electron SDK는 메인 프로세스에서 오류와 충돌을 수집합니다. Browser SDK는 렌더러 프로세스에서 오류를 수집합니다. [Browser SDK용 오류 추적][1]을 참조하세요.

## 자동 오류 보고 {% #automated-error-reporting %}

메인 프로세스에서 SDK가 초기화된 후 다음을 수집합니다.

- 메인 프로세스의 처리되지 않은 오류.
- 네이티브 충돌. SDK는 충돌 보고서를 로컬에 저장하고 다음에 애플리케이션이 실행될 때 전송합니다.

Electron 심볼은 자동으로 확인됩니다. 네이티브 충돌에 대한 디버그 심볼을 업로드할 필요는 없습니다.

## 수동 오류 보고 {% #manual-error-reporting %}

코드에서 처리하는 오류를 보고하려면 `addError`를 사용하세요.

```typescript
import { addError } from '@datadog/electron-sdk';

try {
  riskyOperation();
} catch (error) {
  addError(error, { context: { component: 'sync' } });
}
```

## 소스 맵 업로드 {% #upload-source-maps %}

빌드 시점에 소스 맵을 업로드하면 Error Tracking에서 스택 추적에 원본 소스 코드를 표시할 수 있습니다.

Electron 앱에서 수집된 스택 추적에는 각 컴퓨터마다 다른 앱의 설치 경로가 포함되어 있습니다. SDK는 이벤트를 전송하기 전에 `app.getAppPath()`에서 반환된 앱 경로를 `/`로 변환합니다. 예를 들어 `/Users/alice/Applications/MyApp.app/Contents/Resources/app.asar/dist/main/index.js`는 `/dist/main/index.js`로 변환됩니다. 다른 로컬 경로는 변경되지 않은 상태로 전송됩니다. 사용자 지정 프로토콜 또는 `http(s)://`에서 로드된 렌더러의 URL에는 설치 경로가 포함되어 있지 않으며 수정되지 않습니다.

### 소스 맵 준비 {% #prepare-your-source-maps %}

1. 원본 코드를 포함하는 소스 맵을 생성하도록 번들러를 구성하세요(`sourcesContent`). [JavaScript 소스 맵 업로드][2]를 참조하세요. 번들러 없이 `tsc`로 메인 프로세스를 컴파일하는 경우 `sourceMap: true` 및 `inlineSources: true`를 모두 설정하세요. 그렇지 않으면 스택 추적은 확인되지만 코드 스니펫이 표시되지 않습니다.
2. 메인 프로세스와 렌더러에 서로 다른 `service`를 사용하세요. Datadog은 서비스, 버전 및 경로별로 소스 맵을 조회하며, 메인 프로세스와 렌더러는 동일한 경로를 보고할 수 있습니다(예: `/dist/index.js`). 메인 프로세스는 Electron SDK `init()`에 전달된 `service`을 보고합니다. 렌더러는 Browser SDK `init()`에 전달된 `service`을 보고합니다.
3. 두 SDK의 `init()`에 `version`을 설정하세요. 기본적으로 설정되어 있지 않으며, 업로드의 `--release-version`와 일치해야 합니다. [초기화 파라미터][3]를 참조하세요.

### `datadog-ci`로 업로드 {% #upload-with-datadog-ci %}

[`datadog-ci`][4]를 사용하여 소스 맵을 업로드하세요. `--service` 및 `--release-version` 값은 SDK 구성과 일치해야 합니다. `--minified-path-prefix` 값은 업로드된 파일이 스택 추적에 나타나는 경로여야 합니다. Git 작업 트리에서 `datadog-ci`을 실행하세요. 이 명령은 리포지토리 URL과 업로드된 소스의 커밋을 전송하여 Error Tracking이 스택 프레임을 코드에 연결할 수 있도록 합니다.

예제는 `dist/` 폴더와 함께 패키징된 앱을 가정합니다.

{% tabs %}
{% tab label="메인 프로세스" %}

`dist/main/`로 빌드된 메인 프로세스:

```sh
datadog-ci sourcemaps upload ./dist/main \
  --service my-electron-app-main \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/main/
```

{% /tab %}
{% tab label="렌더러(file://)" %}

`file://`에서 로드되고 `dist/renderer/`로 빌드된 렌더러:

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/renderer/
```

{% /tab %}
{% tab label="렌더러(사용자 지정 프로토콜)" %}

사용자 지정 프로토콜에서 로드된 렌더러(예: `dist/renderer/`의 파일을 제공하는 `app://app/`). 이 기능을 사용하려면 Browser SDK 7.9.0 이상이 필요합니다.

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix app://app/
```

{% /tab %}
{% tab label="렌더러(http 또는 https)" %}

`http(s)://`에서 로드된 렌더러(예: 루트에서 `dist/renderer/`의 파일을 제공하는 로컬 서버):

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /
```

{% /tab %}
{% /tabs %}

## 제한 사항 {% #limitations %}

네이티브 확장(네이티브 Node.js 모듈 및 애드온)의 심볼은 지원되지 않으므로, 이러한 모듈의 프레임은 네이티브 충돌 보고서에서 심볼화되지 않습니다.

[1]: /ko/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[2]: /ko/real_user_monitoring/guide/upload-javascript-source-maps/
[3]: /ko/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[4]: https://github.com/DataDog/datadog-ci
