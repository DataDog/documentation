브라우저 SDK는 오류 메시지와 스택 트레이스(사용 가능한 경우) 등의 프런트엔드 오류를 수집합니다. Error Tracking 제품에서 이러한 오류를 분류하고 관리하는 방법은 [브라우저 오류 추적][1]을 참조하세요.

브라우저 SDK가 오류를 수집할 때 다음과 같은 작업이 실행됩니다.

* 오류는 RUM의 [오류 이벤트][2]로 캡처됩니다.
* [보존 필터][3]가 오류 이벤트가 포함된 세션을 대상으로 지정하면 현재 세션이 유지됩니다.
* [RUM 메트릭][4] `rum.measure.error`, `rum.measure.session.error`, `rum.measure.view.error_free`은 세션 유지 여부와 관계없이 업데이트됩니다.
* 오류는 [Error Tracking][5]에 캡처됩니다.

[Error Tracking 규칙][6]은 _오류 이벤트_에 적용되지 않으며, RUM은 Error Tracking의 [무시 및 제외된 문제][7]와 일치하는 오류 이벤트를 계속 기록합니다. 오류가 오류 이벤트로 기록되는 것을 방지하려면 [`beforeSend` 콜백을 사용][8]하여 Datadog으로 전송되기 전에 해당 오류를 삭제하세요.

## 자동 오류 보고 {% #automated-error-reporting %}

RUM을 활성화하면 Browser SDK가 처리되지 않은 JavaScript 오류, 처리되지 않은 프로미스 거부 및 보고된 오류(CSP 위반 및 지원 중단 등)를 자동으로 캡처합니다.

### 오류 소스 {% #error-sources %}

프런트엔드 오류는 다음과 같은 여러 원인으로 인해 발생합니다.

- **에이전트**: SDK 실행 시
- **콘솔**: `console.error()` API 호출 시
- **custom**: [`addError` API](#manual-error-reporting)를 통해 전송됨
- **보고**: `ReportingObserver` API에서 발생
- **소스**: 소스 코드에서 처리되지 않은 예외 또는 처리되지 않은 약속 거부 발생 시

오류에 대해 수집된 속성은 [수집된 데이터][9]를 참조하세요.

### WebAssembly 오류 추적 구성 {% #configure-webassembly-error-tracking %}

WebAssembly(WASM) 오류를 추적하려면 Browser SDK WASM 플러그인을 설치합니다. 플러그인과 RUM Browser SDK의 버전이 동일해야 합니다.

```shell
npm install --save-exact \
  @datadog/browser-rum@<VERSION> \
  @datadog/browser-plugin-wasm@<VERSION>
```

RUM을 초기화할 때 플러그인을 등록합니다.

```javascript
import { makeWasmPlugin } from '@datadog/browser-plugin-wasm';
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  // ...
  plugins: [makeWasmPlugin()],
});
```

WASM 모듈을 로드하기 전에 RUM을 초기화합니다. 플러그인은 브라우저의 `WebAssembly` API로 생성된 모듈을 관찰하고, WASM 스택 프레임이 포함된 오류에 해당 URL 및 빌드 ID를 추가합니다. 이렇게 하면 애플리케이션이 여러 모듈을 로드할 때 Datadog에서 올바른 빌드 ID를 선택할 수 있습니다.

처리되지 않은 오류는 자동으로 수집됩니다. 처리된 WASM 오류를 보고하려면 `Error` 객체를 [`addError()`](#manual-error-reporting)에 전달합니다.

그런 다음 [WebAssembly 심볼을 업로드][10]하여 오류를 심볼화하세요.

## 수동 오류 보고 {% #manual-error-reporting %}

처리된 예외, 처리된 프라미스 거부 및 Browser SDK에서 자동으로 추적되지 않는 기타 오류를 `addError()` API로 모니터링합니다.

```javascript
addError(
    error: unknown,
    context?: Context
);
```

**참고**: [Error Tracking][5]은 소스가 `custom`, `source`, `report` 또는 `console`로 설정되어 전송되고 스택 트레이스가 포함된 오류를 처리합니다. 다른 소스(예: `network`)로 전송되거나 브라우저 확장 프로그램에서 전송된 오류는 Error Tracking을 통해 처리되지 않습니다.

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Send a custom error with context
const error = new Error('Something wrong occurred.');

datadogRum.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    datadogRum.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    datadogRum.addError(error);
}
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM.onReady(function() {
    window.DD_RUM.addError(error, {
        pageStatus: 'beta',
    });
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    });
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    })
}
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM && window.DD_RUM.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM && window.DD_RUM.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM && window.DD_RUM.addError(error);
}
```

{% /tab %}
{% /tabs %}

### React 오류 경계 계측 {% #react-error-boundaries-instrumentation %}

RUM Browser SDK `addError()` API를 사용하여 React [오류 경계][11]를 계측함으로써 React 렌더링 오류를 모니터링할 수 있습니다.

수집된 렌더링 오류에는 컴포넌트 스택이 포함되며, [소스 맵을 업로드](#upload-debug-symbols-to-get-deobfuscated-stack-traces)하면 이 스택도 다른 오류 스택 트레이스와 마찬가지로 축소되지 않은 형태로 표시됩니다.

모니터링을 위해 React 오류 경계를 계측하려면 다음을 사용하세요:

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    datadogRum.addError(renderingError);
  }

  ...
}
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    DD_RUM.onReady(function() {
       DD_RUM.addError(renderingError);
    });
  }

  ...
}
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

     window.DD_RUM &&
       window.DD_RUM.addError(renderingError);

  }

  ...
}
```

{% /tab %}
{% /tabs %}

## dd_context를 사용하여 로컬 오류 컨텍스트 연결 {% #attach-local-error-context-with-dd-context %}

오류를 캡처할 때 오류가 생성되는 시점에 추가적인 컨텍스트를 제공할 수 있습니다. `addError()` API를 통해 추가 정보를 전달하는 대신, 오류 인스턴스에 직접 `dd_context` 속성을 연결하세요. RUM Browser SDK가 이 속성을 자동으로 감지하여 최종 오류 이벤트 컨텍스트에 병합합니다.

```javascript
const error = new Error('Something went wrong')
error.dd_context = { component: 'Menu', param: 123, }
throw error
```

## 디버그 심볼을 업로드하여 난독화가 해제된 스택 트레이스 가져오기 {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

JavaScript 소스 코드가 축소된 경우, 소스 맵을 Datadog에 업로드하여 스택 트레이스의 난독화를 해제하세요. 어떤 오류에 대해서든, 관련 스택 트레이스의 각 프레임에 대한 파일 경로, 라인 번호 및 코드 스니펫에 액세스할 수 있습니다.

1. JavaScript 번들러를 구성하여 `sourcesContent` 속성에 관련 소스 코드가 포함된 소스 맵을 생성하세요. 각 소스 맵과 관련 축소 파일의 크기 합계는 **800 MB**를 초과할 수 없습니다.
2. 다음 방법 중 하나를 사용하여 소스 맵을 업로드하세요.

   {% tabs %}
   {% tab label="빌드 플러그인(권장)" %}

   [Datadog 빌드 플러그인][12](webpack, Vite, Rollup, esbuild 또는 Rspack)을 사용하여 빌드 중에 디버그 ID를 삽입하고 소스 맵을 업로드하세요. 예를 들어, webpack의 경우:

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

   {% /tab %}
   {% tab label="Datadog CLI" %}

   1. `package.json` 파일에 `@datadog/datadog-ci`를 추가하세요.
   2. [전용 Datadog API 키를 생성][13]한 다음 이를 `DD_API_KEY`라는 이름의 환경 변수로 내보내세요. US1 이외의 사이트인 경우, [Datadog 사이트][14]와 함께 `DD_SITE`도 내보내야 합니다.
   3. 빌드 후, 디버그 ID를 삽입하고 JavaScript 번들과 함께 소스 맵을 업로드하세요.

      ```bash
      datadog-ci sourcemaps inject /path/to/dist
      datadog-ci sourcemaps upload /path/to/dist --debug-id
      ```

   {% /tab %}
   {% /tabs %}

3. [Explore RUM Debug Symbols][15] 페이지에서 업로드된 파일을 확인하세요.

서비스와 버전을 기준으로 소스 맵을 매칭하고, WebAssembly 디버그 심볼을 업로드하며, 스택 프레임을 소스 코드에 연결할 수도 있습니다. 자세한 내용은 [Upload JavaScript Source Maps][16]를 참조하세요.

## 문제 해결 {% #troubleshooting %}

### 스크립트 오류 {% #script-error %}

보안상의 이유로 브라우저는 크로스 오리진 스크립트로 인해 트리거된 오류의 세부 정보를 숨깁니다. 이 경우 {% ui %}Error Details{% /ui %} 탭에는 'Script error.'라는 간략한 메시지와 함께 오류가 표시됩니다.

{% img src="real_user_monitoring/browser/script-error.png" alt="Real User Monitoring 스크립트 오류 예시" style="width:75%;" /%}

크로스 오리진 스크립트에 대한 자세한 내용과 세부 정보가 숨겨지는 이유는 [CORS][17] 및 [글로벌 이벤트 핸들러에 대한 참고 사항][18]을 참조하세요. 이 오류 발생의 가능한 원인은 다음과 같습니다.
- JavaScript 파일이 다른 호스트 이름에서 호스팅됩니다(예: `example.com`은 `static.example.com`의 에셋 포함).
- 귀하의 웹사이트에는 CDN에서 호스팅되는 JavaScript 라이브러리가 포함되어 있습니다.
- 귀하의 웹사이트에는 공급자의 서버에서 호스팅되는 타사 JavaScript 라이브러리가 포함되어 있습니다.

다음 두 단계를 수행하여 크로스 오리진 스크립트에 대한 가시성을 확보하세요.
1. [`crossorigin="anonymous"`][19]를 통해 JavaScript 라이브러리를 호출합니다.

    `crossorigin="anonymous"`를 사용하면 스크립트를 가져오기 위한 요청이 안전하게 수행됩니다. 쿠키나 HTTP 인증을 통해 민감한 데이터가 전송되지 않습니다.

2. [`Access-Control-Allow-Origin`][20] HTTP 응답 헤더를 구성하세요.

    - `Access-Control-Allow-Origin: *` 모든 출처에서 리소스를 가져올 수 있도록 허용합니다.
    - `Access-Control-Allow-Origin: example.com` 하나의 허용된 출처를 지정합니다. 서버가 여러 출처의 클라이언트를 지원하는 경우 요청을 수행하는 특정 클라이언트의 출처를 반환해야 합니다.

[1]: /ko/error_tracking/frontend/browser/
[2]: /ko/real_user_monitoring/investigate_problems/explore_retained_data/search/#event-types
[3]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[4]: /ko/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[5]: /ko/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /ko/error_tracking/manage_data_collection
[7]: /ko/error_tracking/issue_states#excluding-an-issue
[8]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[9]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#error-attributes
[10]: /ko/real_user_monitoring/guide/upload-webassembly-symbols/
[11]: https://legacy.reactjs.org/docs/error-boundaries.html
[12]: /ko/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
[13]: https://app.datadoghq.com/organization-settings/api-keys
[14]: /ko/getting_started/site/
[15]: https://app.datadoghq.com/source-code/setup/rum
[16]: /ko/real_user_monitoring/guide/upload-javascript-source-maps/
[17]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[18]: https://developer.mozilla.org/en-US/docs/Web/API/GlobalEventHandlers/onerror#notes
[19]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[20]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin
