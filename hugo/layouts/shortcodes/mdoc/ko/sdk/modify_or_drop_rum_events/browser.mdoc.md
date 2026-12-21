<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
-->


## RUM 이벤트 수정 {% #modify-rum-events %}

`beforeSend` 콜백 함수를 사용하면 RUM Browser SDK가 수집한 모든 이벤트를 Datadog에 보내기 전에 그러한 이벤트에 액세스할 수 있습니다. [버전 2.13.0][2]부터 `beforeSend`는 RUM Browser SDK가 생성한 `event`와 RUM 이벤트 생성을 트리거한 `context`라는 두 인수를 받습니다.

```javascript
function beforeSend(event, context)
```

가능한 `context` 값은 다음과 같습니다.

| RUM 이벤트 유형   | 컨텍스트                   |
|------------------|---------------------------|
| 뷰             | [Location][3]                  |
| 액션           | [Event][4] 및 처리 스택                     |
| 리소스(XHR)   | [XMLHttpRequest][5], [PerformanceResourceTiming][6] 및 처리 스택            |
| 리소스(Fetch) | [Request][7], [Response][8], [PerformanceResourceTiming][6] 및 처리 스택      |
| 리소스(기타) | [PerformanceResourceTiming][6] |
| 오류            | [Error][9]                     |
| Long Task        | [PerformanceLongTaskTiming][10] |

예를 들어 웹 애플리케이션 URL에서 이메일 주소를 삭제하려면 다음과 같이 설정합니다.
<!-- NPM -->
   {% if equals($lib_src, "npm") %}
   ```javascript
   import { datadogRum } from '@datadog/browser-rum';

   datadogRum.init({
      ...,
      beforeSend: (event) => {
         // remove email from view url
         event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
      },
      ...
   });
   ```
   {% /if %}

   <!-- CDN async -->
   {% if equals($lib_src, "cdn_async") %}
   ```javascript
   window.DD_RUM.onReady(function() {
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      })
   })
   ```
   {% /if %}

   <!-- CDN sync -->
   {% if equals($lib_src, "cdn_sync") %}
   ```javascript
   window.DD_RUM &&
      window.DD_RUM.init({
         ...,
         beforeSend: (event) => {
               // remove email from view url
               event.view.url = event.view.url.replace(/email=[^&]*/, "email=REDACTED")
         },
         ...
      });
   ```
   {% /if %}

**참고**: 다른 이벤트와는 달리 조회 이벤트는 이벤트 수명 주기 동안 발생한 업데이트를 반영하여 Datadog에 여러 번 전송됩니다. 새 조회가 활성인 동안에도 이전 조회 이벤트에 대한 업데이트가 전송될 수 있습니다. Datadog에서는 조회 이벤트의 내용을 수정할 때 이 동작을 유의할 것을 권장합니다.

```javascript
beforeSend: (event) => {
    // discouraged, as the current view name could be applied to both the active view and the previous views
    event.view.name = getCurrentViewName()

    // recommended
    event.view.name = getViewNameForUrl(event.view.url)
}
```

더 많은 예제는 [RUM 데이터 강화 및 제어 가이드][11]를 참조하세요.

## RUM 이벤트 제외 {% #drop-rum-events %}

`beforeSend` API를 사용해 `false`를 반환하면 RUM 이벤트를 제외할 수 있습니다.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
   ...,
   beforeSend: (event) => {
      if (shouldDiscard(event)) {
         return false
      }
      ...
   },
   ...
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            },
            ...
        },
        ...
    })
})
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
window.DD_RUM &&
    window.DD_RUM.init({
        ...,
        beforeSend: (event) => {
            if (shouldDiscard(event)) {
                return false
            }
            ...
        },
        ...
    });
```
{% /if %}

**참고**: 뷰 이벤트와 WebSocket 이벤트(`vital.type:websocket`)는 제외할 수 없습니다. WebSocket 이벤트의 경우, SDK는 여전히 이벤트를 전송하고 브라우저 콘솔에 경고를 기록합니다.

## 수정 가능한 속성 {% #modifiable-attributes %}

다음 이벤트 속성을 업데이트할 수 있습니다.

| 속성                      | 유형   | 설명                                                                                                                                                                               |
| ------------------------------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `view.url`                     | String | 활성 웹 페이지의 URL입니다.                                                                                                                                                           |
| `view.referrer`                | String | 현재 요청된 페이지로 연결된 링크가 포함되어 있던 이전 웹 페이지의 URL입니다.                                                                                          |
| `view.name`                    | 문자열 | 현재 조회의 이름입니다.                                                                                                                                                             |
| `view.performance.lcp.resource_url` | 문자열 |   Largest Contentful Paint의 리소스 URL입니다.                                                                                                                                 |
| `service`                      | 문자열 | 애플리케이션의 서비스 이름입니다.                                                                                                                                                    |
| `version`                      | 문자열 | 애플리케이션의 버전입니다. 예: 1.2.3, 6c44da20 또는 2020.02.13.                                                                                                                  |
| `action.target.name`           | 문자열 | 사용자가 상호작용한 요소입니다. 자동으로 수집된 액션에만 해당합니다.                                                                                                      |
| `error.message`                | 문자열 | 오류를 설명하는 간결하고 사람이 읽을 수 있는 한 줄 메시지입니다.                                                                                                                         |
| `error.stack`                 | String | 오류에 대한 스택 트레이스 또는 보완 정보입니다.                                                                                                                             |
| `error.resource.url`           | 문자열 | 오류를 트리거한 리소스 URL입니다.                                                                                                                                                |
| `resource.url`                 | 문자열 | 리소스 URL입니다.                                                                                                                                                                         |
| `vital.websocket.url`          | 문자열 | WebSocket 연결의 URL입니다. `vital.type:websocket`이 있는 이벤트에만 해당합니다. [WebSocket URL에서 민감한 데이터 가리기][12]를 참조하세요.                                                        |
| `vital.websocket.requested_protocols` | 배열  | WebSocket 연결을 열 때 요청된 하위 프로토콜입니다. `vital.type:websocket`이 있는 이벤트에만 해당합니다.                                                                              |
| `vital.websocket.selected_protocol` | 문자열 | WebSocket 연결을 위해 서버가 선택한 하위 프로토콜입니다. `vital.type:websocket`이 있는 이벤트에만 해당합니다.                                                                           |
| `vital.websocket.close_reason` | 문자열 | WebSocket 연결이 닫힌 이유입니다. `vital.type:websocket`이 있는 이벤트에만 해당합니다.                                                                                                |
| `long_task.scripts.source_url` | 문자열 | 스크립트 리소스 url                                                                                                                                                                   |
| `long_task.scripts.invoker`    | 문자열 | 스크립트가 어떻게 호출되었는지 나타내는 의미 있는 이름                                                                                                                                    |
| `context`                      | 개체 | [Global Context API](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-global-attributes) 또는 [View Context API](/real_user_monitoring/enrich_rum_data/add_custom_context/?platform=browser#add-view-attributes)를 사용하거나 이벤트를 수동으로 생성할 때(예: `addError` 및 **`addAction`**) 추가된 속성입니다. |

`vital.websocket.*` 속성을 사용하려면 Browser SDK v7.16.0 이상이 필요합니다.

RUM Browser SDK는 위의 목록에 나열되지 않은 이벤트 속성에 적용된 수정 사항을 무시합니다. 이벤트 속성에 관한 자세한 내용은 [RUM Browser SDK GitHub 리포지토리][1]를 참조하세요.

[1]: https://github.com/DataDog/browser-sdk/blob/main/packages/rum-core/src/rumEvent.types.ts
[2]: https://github.com/DataDog/browser-sdk/blob/main/CHANGELOG.md#v2130
[3]: https://developer.mozilla.org/en-US/docs/Web/API/Location
[4]: https://developer.mozilla.org/en-US/docs/Web/API/Event
[5]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[6]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[7]: https://developer.mozilla.org/en-US/docs/Web/API/Request
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Response
[9]: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Error
[10]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceLongTaskTiming
[11]: /ko/real_user_monitoring/guide/enrich-and-control-rum-data
[12]: /ko/real_user_monitoring/setup/enable_rum/track_network_requests/?platform=browser#redact-sensitive-data-in-websocket-urls
