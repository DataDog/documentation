<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
  - trait_id: rum_browser_sdk_version
    option_group_id: rum_browser_sdk_version_for_advanced_config_options
-->

## 초기화 파라미터 {% #initialization-parameters %}

전체 Browser SDK 초기화 파라미터 목록은 [Browser SDK API 참조](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html)를 확인하세요.

## 마이크로 프론트엔드 {% #micro-frontend %}

RUM Browser SDK는 `service` 및 `version` 속성을 사용하여 이벤트를 특정 마이크로 프론트엔드에 귀속함으로써 마이크로 프론트엔드 아키텍처를 지원합니다. RUM SDK 인스턴스 한 개가 셸 수준에서 실행됩니다. 이벤트가 `service` 및 `version` 기준으로 세분화되므로 여러 팀이 대시보드를 필터링하고 경보를 설정하고 마이크로 프론트엔드당 성능을 추적할 수 있습니다.

Datadog은 RUM 이벤트를 마이크로 프론트엔드에 귀속하는 두 가지 방법을 제공합니다.

1. **자동 어트리뷰션**: 소스 코드 컨텍스트를 주입하는 빌드 플러그인 사용, 수동 스택 트레이스 구문 분석 제거
2. **수동 어트리뷰션**: `beforeSend` 콜백을 사용하여 스택 트레이스를 구문 분석하고 서비스 정보 추출

### 자동 서비스 및 버전 어트리뷰션 {% #automatic-service-and-version-attribution %}

이 방식은 빌드 플러그인을 사용하여 번들에 소스 코드 컨텍스트를 주입하며, RUM SDK가 이것을 자동으로 읽어 이벤트를 올바른 `service` 및 `version`으로 강화합니다.

#### 전제 조건 및 지원되는 설정 {% #prerequisites-and-supported-setups %}

-   **분리된 번들**: 각 마이크로 프론트엔드에 고유한 파일 경로가 있는 자체 번들이 있습니다. 예를 들어 [모듈 페더레이션][21]을 사용합니다.
-   **지원되는 bundler**: [Datadog 빌드 플러그인이 지원하는][22] bundler를 사용합니다.
-   **Browser SDK**: Browser SDK 버전 v6.30.1 이상이어야 합니다.

#### 설정 가이드 {% #setup-guide %}

**1단계 - 각 마이크로 프론트엔드에 대하여 [빌드 플러그인][23] 구성**

각 마이크로 프론트엔드의 빌드 구성에서 소스 코드 컨텍스트 주입 활성화:

{% tabs %}
{% tab label="Webpack" %}

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
    plugins: [
        new datadogWebpackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Vite" %}

```javascript
import { datadogVitePlugin } from '@datadog/vite-plugin';

export default {
    plugins: [
        datadogVitePlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="esbuild" %}

```javascript
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
    plugins: [
        datadogEsbuildPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
});
```
{% /tab %}

{% tab label="Rollup" %}

```javascript
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
    plugins: [
        datadogRollupPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Rspack" %}

```javascript
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
    plugins: [
        new datadogRspackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}
{% /tabs %}

**2단계 - 셸 수준에서 Browser SDK 설정**

셸 애플리케이션(메인 진입점)에서 [브라우저 모니터링을 설정][4]합니다. Browser SDK가 컨텍스트 맵의 `service` 및 `version`을 사용하여 자동으로 RUM 이벤트를 강화합니다(오류, 사용자 지정 액션, XHR/Fetch 리소스, 긴 작업, 바이탈).

{% alert level="warning" %}
일치하는 마이크로 프론트엔드가 없는 이벤트는 셸 수준 서비스 및 버전으로 폴백합니다.
{% /alert %}

**3단계 - [Datadog에서 마이크로 프론트엔드 데이터 탐색](#explore-micro-frontend-data-in-datadog)**

<!-- Version must meet 5.22 -->
{% if semverIsAtLeast($rum_browser_sdk_version, "5.22") %}

### 수동 서비스 및 버전 어트리뷰션 {% #manual-service-and-version-attribution %}

`beforeSend` 속성에서 서비스 및 버전 속성을 재정의할 수 있습니다. 이벤트 출처를 알아보기 쉽도록 `context.handlingStack` 속성을 사용하세요.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

datadogRum.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event, context) => {
            const stack = context?.handlingStack || event?.error?.stack;
            const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

            if (service && version) {
                event.service = service;
                event.version = version;
            }

            return true;
        },
    });
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM && window.DD_RUM.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

정규식이 애플리케이션의 파일 경로 구조와 일치해야 합니다. 패턴을 조정하여 번들 URL에서 서비스 및 버전을 추출하세요. RUM Explorer의 모든 쿼리는 서비스 속성을 사용하여 이벤트를 필터링할 수 있습니다.
<!-- ends  5.22 -->

{% /if %}

### 제한 사항 {% #limitations %}

#### 출처가 귀속되지 않은 이벤트 {% #events-without-an-attributed-origin %}

일부 이벤트는 연결된 처리 스택이 없으므로 출처에 귀속될 수 없음:

-   자동으로 수집된 액션 이벤트
-   XHR 및 Fetch 외의 리소스 이벤트
-   자동으로 수집된 조회 이벤트
-   CORS 및 CSP 위반

#### 마이크로 프론트엔드 간 소스 맵 리졸브 {% #source-map-resolution-across-micro-frontends %}

스택 트레이스가 마이크로 프론트엔드 여러 개의 프레임을 포함하는 경우, 이벤트는 최상위 프레임(오류가 발생한 곳)에서 `service` 및 `version`을 한 개 수신합니다. 소스 맵은 해당 서비스 아래의 이벤트에 대하여 리졸브되므로 다른 마이크로 프론트엔드의 프레임은 축소된 상태로 유지되며, 이는 해당 소스 맵이 자체 `service` 아래에 올바로 업로드되었더라도 마찬가지입니다.

어느 마이크로 프론트엔드의 소스 맵을 사용할지 제어하려면 [수동 어트리뷰션](#manual-service-and-version-attribution) 방식을 `beforeSend`로 사용하여 `event.service` 및 `event.version`을 설정하세요. 선택한 마이크로 프론트엔드에 속하는 프레임만 축소 해제됩니다.

### Datadog에서 마이크로 프론트엔드 데이터 탐색 {% #explore-micro-frontend-data-in-datadog %}

설정한 이후, RUM 이벤트의 `service` 및 `version`을 보면 각 이벤트를 어느 마이크로 프론트엔드가 생성했는지 알 수 있습니다. 이러한 속성을 Datadog의 여러 장소에서 사용합니다.

-   {% ui %}사이드 패널{% /ui %}: `service` 및 `version` 속성이 RUM Explorer의 세션, 보기, 오류, 리소스, 액션 및 긴 작업 사이드 패널에 표시됩니다.
-   {% ui %}RUM Summary 대시보드{% /ui %}: `service` 및 `version`을 사용하여 RUM Summary 대시보드를 필터링해 성능 메트릭의 범위를 특정 마이크로 프론트엔드로 지정합니다.
-   {% ui %}사용자 지정 대시보드{% /ui %}: `service` 및 `version`을 사용하여 대시보드를 생성해 각 마이크로 프론트엔드를 독립적으로 모니터링합니다.

각 마이크로 프론트엔드를 나타내는 `service` 및 `version` 태그는 다음 [RUM without Limits][24] 메트릭에서도 찾을 수 있습니다.

- `rum.measure.error`
- `rum.measure.operation`
- `rum.measure.operation.duration`

## RUM 데이터 보강 {% #enrich-rum-data %}

컨텍스트 추가, 사용자 및 계정 추적, RUM 이벤트 수정 또는 삭제에 대한 자세한 내용은 [RUM 데이터 보강](/real_user_monitoring/enrich_rum_data/)을 참조하세요.

[4]: /ko/real_user_monitoring/setup/install/?platform=browser
[21]: https://module-federation.io/
[22]: https://github.com/DataDog/build-plugins?tab=readme-ov-file#usage
[23]: https://github.com/DataDog/build-plugins
[24]: /ko/real_user_monitoring/retain_and_recover_valuable_sessions/
