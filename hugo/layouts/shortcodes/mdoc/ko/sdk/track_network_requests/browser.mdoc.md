## 자동화된 리소스 수집 {% #automated-resource-collection %}

RUM을 활성화하면 Browser SDK는 모든 RUM 뷰(페이지 로드)에 대해 [XMLHttpRequest][1](XHR) 및 Fetch 요청뿐 아니라 이미지, CSS 파일, JavaScript 에셋, 글꼴 파일 등의 리소스와 에셋을 자동으로 수집합니다. 각 리소스에 대해 상세 타이밍 및 메타데이터가 포함된 RUM 리소스 이벤트가 생성됩니다.

RUM 리소스는 수집 시점에 활성 RUM 뷰와 관련된 모든 컨텍스트를 상속합니다.

### 초기 데이터 수집 {% #early-data-collection %}

Browser SDK v7부터 SDK는 초기화 전에 발생하는 XHR 및 Fetch 요청과 리소스를 자동으로 수집합니다. 일부 초기 리소스에는 상태 코드와 같은 속성이 누락될 수 있습니다.

Browser SDK v6.21.0부터 v6.x까지는 `trackEarlyRequests` 초기화 매개변수를 `true` 값으로 설정하여 초기 데이터 수집을 활성화합니다. 해당 매개변수는 v7에서 제거되었습니다. [Browser SDK 업그레이드 가이드][16]를 참조하세요.

{% alert level="danger" %}
`beforeSend` 사용 시 초기 요청과 관련된 속성이 정의되지 않을 수 있습니다.
{% /alert %}

예를 들면 다음과 같습니다.

```javascript
window.DD_RUM.init({
    ...
    beforeSend(event, eventContext) {
      if (event.type === 'resource' && event.resource.type === 'xhr') {
        eventContext.xhr.response // This might now break because `eventContext.xhr` is not necessarily defined
      }
    }
})
```

### 타사 리소스 식별 {% #identify-third-party-resources %}

RUM은 리소스 URL 호스트 부분에서 리소스 공급자의 이름과 카테고리를 추론합니다. 리소스 URL 호스트가 현재 페이지 URL 호스트와 일치하면 카테고리가 `first party` 값으로 설정됩니다. 그렇지 않은 경우 카테고리는 예를 들어 `cdn`, `analytics` 또는 `social`입니다.

## GraphQL 요청 추적 {% #track-graphql-requests %}

Browser SDK는 GraphQL 요청에 작업별 메타데이터를 자동으로 추가하여 RUM에서 개별 작업을 더 쉽게 식별하고 디버깅할 수 있도록 합니다.

SDK 초기화 중에 `allowedGraphQlUrls` 설정을 구성하여 GraphQL로 처리할 엔드포인트를 지정합니다.

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    allowedGraphQlUrls: [
        "https://api.example.com/graphql",
    ]
})
```

추가 데이터를 수집하려면 확장 구성을 사용합니다.

```javascript
datadogRum.init({
    allowedGraphQlUrls: [
        {
            match: "https://api.example.com/graphql",
            trackPayload: true,          // Include GraphQL query (limited to 32 KB)
            trackResponseErrors: true    // Capture GraphQL errors from responses
        }
    ]
})
```

일치하는 요청의 경우, SDK는 작업 유형, 작업 이름, 변수 및 선택적으로 GraphQL 쿼리 페이로드와 응답 오류를 자동으로 추출합니다. 수집된 전체 속성 목록은 [GraphQL 속성][2]을 참조하세요.

**참고**: 필요한 경우 [`beforeSend` 콜백][3]에서 GraphQL 변수를 수정할 수 있습니다(예: 민감한 데이터 가리기).

## WebSocket 연결 추적 {% #track-websocket-connections %}

{% callout url="" header="미리 보기" btn_hidden=true %}
WebSocket 모니터링은 미리 보기로 제공되고 있습니다. `betaTrackWebSockets` 옵션 및 수집된 속성은 정식 출시 전에 변경될 수 있습니다. 액세스를 요청할 필요는 없습니다. 활성화하려면 `betaTrackWebSockets`에 `true` 값을 설정합니다.
{% /callout %}

Browser SDK는 [WebSocket][13] 연결을 수집할 수 있습니다. 각 연결은 `resource.type:websocket` 정보가 포함된 RUM 리소스 이벤트로 보고됩니다. 이 이벤트는 연결을 여는 데 걸린 시간, 열린 상태로 유지된 시간, 닫힌 방식, 각 방향으로 교환된 메시지 수를 포함한 연결의 추적 기간을 요약합니다. RUM 탐색기에서 이러한 이벤트를 사용하여 실패했거나, 느리거나, 예기치 않게 닫힌 연결을 조사합니다.

이 기능은 Browser SDK v7.16.0 이상이 필요합니다.

### WebSocket 추적 설정 {% #set-up-websocket-tracking %}

SDK 초기화 중에 [`betaTrackWebSockets`][14] 값을 `true`로 설정합니다. WebSocket 수집은 리소스 수집이 활성화된 경우에만 실행됩니다(`trackResources: true`).

```javascript
import { datadogRum } from '@datadog/browser-rum'

datadogRum.init({
    applicationId: '<DATADOG_APPLICATION_ID>',
    clientToken: '<DATADOG_CLIENT_TOKEN>',
    site: 'datadoghq.com',
    trackResources: true,
    betaTrackWebSockets: true
})
```

SDK는 사용자가 페이지를 떠나거나 세션이 종료될 때 여전히 열려 있는 연결을 보고합니다. `resource.websocket.tracking_end_reason` 속성은 추적이 중지된 이유를 나타냅니다. [WebSocket 속성][15]을 참조하세요.

### WebSocket URL의 민감한 데이터 가리기 {% #redact-sensitive-data-in-websocket-urls %}

SDK는 WebSocket URL에서 쿼리 문자열을 자동으로 제거합니다. 경로 및 자격 증명을 포함한 나머지 URL은 있는 그대로 수집됩니다. 경로의 식별자와 같이 민감한 데이터가 포함된 경우 [`beforeSend` 콜백][3]을 사용하여 해당 데이터를 가리십시오.

Datadog은 SDK가 전송하는 이벤트로부터 WebSocket 리소스를 빌드하므로 리소스 이벤트 자체는 수정할 수 없습니다. 대신 `vital.type` 값이 `websocket`인 `vital` 유형의 SDK 이벤트를 수정합니다.

이러한 이벤트의 다음 속성을 수정할 수 있습니다.

| 속성                             | 유형   | 설명                                                        |
| ------------------------------------- | ------ | ------------------------------------------------------------------ |
| `vital.websocket.url`                 | 문자열 | WebSocket 연결의 URL입니다.                                 |
| `vital.websocket.requested_protocols` | 배열  | WebSocket 연결을 열 때 요청된 하위 프로토콜입니다.    |
| `vital.websocket.selected_protocol`   | 문자열 | WebSocket 연결을 위해 서버에서 선택한 하위 프로토콜입니다. |
| `vital.websocket.close_reason`        | 문자열 | WebSocket 연결이 닫힌 이유입니다.                      |

예를 들어, WebSocket URL에서 방 식별자를 가리려면 다음과 같이 합니다.

```javascript
datadogRum.init({
    ...,
    betaTrackWebSockets: true,
    beforeSend: (event) => {
        if (event.type === 'vital' && event.vital.type === 'websocket') {
            // The URL is not present on every WebSocket event, so check that it exists
            if (event.vital.websocket.url) {
                event.vital.websocket.url = event.vital.websocket.url.replace(/\/rooms\/[^/]+/, '/rooms/REDACTED')
            }
        }
        return true
    }
})
```

단일 이벤트 이름뿐만 아니라 모든 `websocket` 이벤트에 가리기를 적용합니다. SDK는 연결당 여러 개의 `websocket` 이벤트를 전송하며, 그중 둘 이상의 이벤트에 URL이 포함됩니다.

**참고**: WebSocket 이벤트는 `beforeSend`를 사용하여 삭제할 수 없습니다. `beforeSend`이 WebSocket 이벤트에 대해 `false` 값을 반환하더라도 SDK는 여전히 이벤트를 전송하고 브라우저 콘솔에 경고를 기록합니다. WebSocket 연결 수집을 중지하려면 구성에서 `betaTrackWebSockets` 항목을 제거합니다.

## 네트워크 헤더 수집{% #collect-network-headers %}

리소스의 요청 및 응답 헤더를 수집하려면 `trackResourceHeaders` 설정을 구성합니다. 구성 세부 정보는 [`RumInitConfiguration.trackResourceHeaders`][4]를 참조하고, 수집된 속성은 [리소스 네트워크 헤더][5]를 참조하세요.

## RUM 리소스를 APM 추적에 연결{% #link-rum-resources-to-apm-traces %}

요청이 스택의 계층을 이동할 때 종단 간 가시성을 확보하려면 RUM 데이터를 해당 백엔드 추적과 연결합니다. 이를 통해 다음을 수행할 수 있습니다.

* 사용자에게 표시되는 오류를 유발한 백엔드 문제를 찾습니다.
* 스택 내의 문제로 인해 사용자가 어느 정도 영향을 받는지 파악합니다.
* 플레임 그래프에서 전체 종단 간 요청을 확인하여 정확한 컨텍스트를 가지고 RUM과 APM 사이를 자유롭게 이동할 수 있습니다.

이 기능 설정에 대한 자세한 내용은 [프런트엔드-백엔드 추적][6]을 참조하세요.

{% img src="real_user_monitoring/browser/resource_performance_graph.png" alt="RUM 리소스에 대한 APM 추적 정보" /%}

## 교차 출처 리소스 {% #cross-origin-resources %}

특정 리소스 타이밍 및 속성은 [리소스 타이밍 API][7]를 사용하여 수집됩니다. 그러나 리소스가 현재 페이지와 다른 URL에서 시작되는 경우(예: `www.example.com`에서 호스팅되는 웹 애플리케이션이 `static.example.com`에서 리소스를 로드하는 경우), 브라우저의 보안 정책에 의해 이 정보 중 일부에 대한 액세스가 제한됩니다.

### 리소스 타이밍 {% #resource-timings %}

상세한 리소스 타이밍을 수집하려면 교차 출처 리소스에 `Timing-Allow-Origin` HTTP 응답 헤더를 추가합니다. 예를 들어, 모든 출처에 리소스 타이밍에 대한 액세스 권한을 부여하려면 `Timing-Allow-Origin: *` 값을 사용합니다. CORS에 대한 자세한 내용은 MDN Web Docs의 [교차 출처 타이밍 정보][8]를 참조하세요.

### 리소스 상태 코드 {% #resource-status-code %}

리소스 상태 코드를 수집하려면 `Access-Control-Allow-Origin` HTTP 응답 헤더와 `crossorigin` 속성을 관련 HTML 태그에 추가하여 교차 출처 리소스에 대한 액세스를 허용합니다. 예를 들어, 모든 출처에서 리소스 상태 코드에 액세스할 수 있도록 하려면 `Access-Control-Allow-Origin: *`를 사용하고 HTML 태그에 `crossorigin="anonymous"`을 추가합니다. 자세한 내용은 MDN Web Docs의 [`Access-Control-Allow-Origin` 헤더][9] 및 [`crossorigin` 속성][10]을 참조하세요.

**참고**: 일부 필드는 모든 브라우저에서 사용하지 못할 수 있습니다. 예를 들어, `resource.status_code`은 Safari에서 사용할 수 없습니다. [브라우저 호환성][11]을 참조하세요.

리소스에 대해 수집된 타이밍 및 속성에 대한 내용은 [Data Collected][12]를 참조하세요.

[1]: https://developer.mozilla.org/en-US/docs/Web/API/XMLHttpRequest
[2]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#graphql-attributes
[3]: /ko/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser#modify-rum-events
[4]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#trackresourceheaders
[5]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#resource-network-headers
[6]: /ko/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser
[7]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming
[8]: https://developer.mozilla.org/en-US/docs/Web/API/Performance_API/Resource_timing#cross-origin_timing_information
[9]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Access-Control-Allow-Origin
[10]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[11]: https://developer.mozilla.org/en-US/docs/Web/API/PerformanceResourceTiming/responseStatus#browser_compatibility
[12]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#resource-timing-attributes
[13]: https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API
[14]: https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html#betatrackwebsockets
[15]: /ko/real_user_monitoring/setup/data_collected/?platform=browser#websocket-attributes
[16]: /ko/real_user_monitoring/guide/browser-sdk-upgrade/#early-requests-always-collected
