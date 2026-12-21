### 설정 {% #setup %}

**참고**: RUM 및 트레이스를 구성하면 RUM에서 APM 유료 데이터를 사용하며, 이 때문에 APM 청구액에 영향이 발생할 수 있습니다.

1. [RUM 브라우저 모니터링][1]을 설정합니다.

2. RUM SDK를 초기화합니다. 브라우저 애플리케이션이 호출한 내부, 퍼스트 파티 출처 목록을 사용해 `allowedTracingUrls` 초기화 파라미터를 구성합니다.

   **npm 설치**의 경우:
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      allowedTracingUrls: [
        "https://api.example.com",
        // Matches any subdomain of my-api-domain.com, such as https://foo.my-api-domain.com
        /^https:\/\/[^\/]+\.my-api-domain\.com/,
        // You can also use a function for advanced matching:
        (url) => url.startsWith("https://api.example.com")
      ],
      sessionSampleRate: 100,
      sessionReplaySampleRate: 100, // if not specified, defaults to 100
      trackResources: true,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
    ```

   **CDN 설치**의 경우:

   ```javascript
   window.DD_RUM.init({
      clientToken: '<CLIENT_TOKEN>',
      applicationId: '<APPLICATION_ID>',
      site: 'datadoghq.com',
      //  service: 'my-web-application',
      //  env: 'production',
      //  version: '1.0.0',
      allowedTracingUrls: [
        "https://api.example.com",
        // Matches any subdomain of my-api-domain.com, such as https://foo.my-api-domain.com
        /^https:\/\/[^\/]+\.my-api-domain\.com/,
        // You can also use a function for advanced matching:
        (url) => url.startsWith("https://api.example.com")
      ],
      sessionSampleRate: 100,
      sessionReplaySampleRate: 100, // if not included, the default is 100
      trackResources: true,
      trackLongTasks: true,
      trackUserInteractions: true,
    })
   ```

    To connect RUM to Traces, specify your browser application in the `service` field.

    `allowedTracingUrls` matches the full URL (`<scheme>://<host>[:<port>]/<path>[?<query>][#<fragment>]`). It accepts the following types:
      - `string`: matches any URL that starts with the value, so `https://api.example.com` matches `https://api.example.com/v1/resource`.
      - `RegExp`: matches if any substring of the URL matches the provided RegExp. For example, `/^https:\/\/[^\/]+\.my-api-domain\.com/` matches URLs like `https://foo.my-api-domain.com/path`, but not `https://notintended.com/?from=guess.my-api-domain.com`. **Note**: The RegExp is not anchored to the start of the URL unless you use `^`. Be careful, as overly broad patterns can unintentionally match unwanted URLs and cause CORS errors.
      - `function`: evaluates with the URL as parameter. Returning a `boolean` set to `true` indicates a match.

{% alert level="danger" %}
RegExp를 사용하는 경우 패턴은 접두사만이 아니라 URL 전체에서 부분 문자열로 일치하는지 테스트됩니다. 의도치 않은 일치를 피하려면 RegExp를 `^`로 고정하고 최대한 구체적으로 설정하세요.
{% /alert %}

3. _(선택 사항)_ `traceSampleRate` 초기화 파라미터를 구성하여 백엔드 트레이스의 정의된 비율을 유지하세요. 이것이 설정되어 있지 않으면 브라우저 요청에서 유입되는 트레이스의 100%가 Datadog으로 전송됩니다. 예를 들어, 백엔드 트레이스의 20%를 유지하려면:

    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
        ...otherConfig,
        traceSampleRate: 20
    })
    ```

**참고**: `traceSampleRate` RUM 세션 샘플링에 **영향을 미치지 않습니다**. 백엔드 트레이스만 샘플링 아웃됩니다.

4. _(선택 사항)_ `traceSampleRate`를 설정하고 백엔드 서비스의 샘플링 결정이 여전히 적용되기를 원하는 경우, `traceContextInjection` 초기화 파라미터를 `sampled`로 구성하세요(기본적으로 `sampled`로 설정됨).

    예를 들어, `traceSampleRate`를 브라우저 SDK의 20%로 설정하는 경우:
    - `traceContextInjection`이 `all`로 설정되면, 백엔드 트레이스의 **20%**는 유지되고 백엔드 트레이스의 **80%**는 삭제됩니다.

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_all-2.png" alt="traceContextInjection의 all 설정" style="width:90%;" /%}

    - `traceContextInjection`가 `sampled`로 설정되면 백엔드 트레이스의 **20%**가 유지됩니다. 나머지 **80%**의 경우, 브라우저 SDK는 샘플링 결정을 **주입하지 않습니다**. 결정은 서버 측에서 이루어지며 SDK 헤드 기반 샘플링 [구성][2]을 기반으로 합니다. 아래 예시에서는 백엔드 샘플링 비율이 40%로 설정되어 있으므로, 남은 백엔드 트레이스 중 32%가 유지됩니다.

    {% img src="real_user_monitoring/connect_rum_and_traces/traceContextInjection_sampled-3.png" alt="traceContextInjection의 sampled 설정" style="width:90%;" /%}

{% alert level="info" %}
브라우저 SDK가 초기화된 이후 발생한 요청에는 엔드투엔드 트레이싱을 사용할 수 있습니다. 초기 HTML 문서 및 브라우저에서 초기에 발생한 요청의 엔드투엔드 트레이싱은 지원되지 않습니다.
{% /alert %}

### 설정 확인 {% #verifying-setup %}

1. 애플리케이션 내 페이지로 이동합니다.
2. 브라우저의 개발자 도구에서 {% ui %}Network{% /ui %} 탭으로 이동합니다.
3. 상호 연계될 것으로 예상하는 리소스 요청의 요청 헤더가 [Datadog의 상호 연계 헤더](#how-rum-resources-are-linked-to-traces)를 포함하는지 확인합니다.

### OpenTelemetry 지원 {% #opentelemetry-support %}

**참고**: Next.js/Vercel과 같이 OpenTelemetry를 사용하는 백엔드 프레임워크를 사용 중인 경우, 다음 단계를 따르세요.

1. 위에 설명된 것과 같이 RUM을 APM과 연결하도록 설정합니다.

2. 다음과 같이 `allowedTracingUrls`를 수정합니다.
    ```javascript
    import { datadogRum } from '@datadog/browser-rum'

    datadogRum.init({
        ...otherConfig,
        allowedTracingUrls: [
          { match: "https://api.example.com", propagatorTypes: ["tracecontext"]}
        ]
    })
    ```
    `match` accepts the same parameter types (`string`, `RegExp` or `function`) as when used in its basic form, described above.

    `propagatorTypes` accepts a list of strings for desired propagators:
      - `datadog`: Datadog's propagator (`x-datadog-*`)
      - `tracecontext`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`, `tracestate`)
      - `b3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `b3multi`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

### 교차 출처 요청에서 트레이싱 헤더 허용 {% #allow-tracing-headers-on-cross-origin-requests %}

트레이싱 HTTP 헤더는 CORS 안전 목록에 없으므로, SDK가 모니터링하도록 설정된 요청을 처리하는 서버에서 [Access-Control-Allow-Headers를 구성][3]해야 합니다. 또한 서버는 교차 사이트 URL에서 트레이싱이 허용될 때 브라우저가 모든 요청 전에 전송하는 [preflight 요청][4] (OPTIONS 요청)을 수락해야 합니다.

[1]: /ko/real_user_monitoring/setup/install/?platform=browser
[2]: /ko/tracing/trace_pipeline/ingestion_mechanisms/#head-based-sampling
[3]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Headers
[4]: https://developer.mozilla.org/en-US/docs/Glossary/Preflight_request
