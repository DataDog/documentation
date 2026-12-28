<!--
This partial contains Node.js traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## 설정 {% #setup-otel-nodejs %}

애플리케이션을 계측하려면 Datadog 트레이서(`dd-trace`)를 초기화하고 OpenTelemetry API에 해당 `TracerProvider`를 명시적으로 등록합니다. 이렇게 하면 모든 OpenTelemetry 호출이 Datadog을 통해 라우팅됩니다.

1. **종속성 추가**:
   ```sh
   npm install dd-trace @opentelemetry/api
   ```

2. **트레이서 초기화 및 등록**은 다른 모듈을 가져오기 전에 애플리케이션의 진입점 파일(예: `index.js`)에서 수행합니다.

### 전체 예시 {% #complete-example-otel-nodejs %}

```javascript
// 1. Import the dd-trace library (do not initialize it yet)
const ddtrace = require('dd-trace');

// 2. Initialize the Datadog tracer. This must be the first operation.
const tracer = ddtrace.init({
  // service: 'my-nodejs-app'
  // ... other Datadog configurations
});

// 3. Create and register Datadog's TracerProvider.
const provider = new tracer.TracerProvider();
provider.register(); // This wires the @opentelemetry/api to Datadog

// 4. Import and use the OpenTelemetry API
const otel = require('@opentelemetry/api');
const otelTracer = otel.trace.getTracer(
  'my-custom-instrumentation' // A name for your specific instrumentation
);

// You can now use 'otelTracer' to create spans throughout your application.
```

Datadog은 이러한 OpenTelemetry 스팬을 다른 Datadog APM 스팬과 결합하여 애플리케이션의 단일 트레이스로 만듭니다. 또한 [통합 계측][120] 및 [OpenTelemetry 자동 계측][121]을 지원합니다.

## 스팬 태그 추가 {% #adding-span-tags-otel-nodejs %}

스팬에 사용자 지정 속성을 추가하여 추가 컨텍스트를 제공합니다.

```javascript
function processData(i, param1, param2) {
  return otelTracer.startActiveSpan(`processData:${i}`, (span) => {
    const result = someOperation(param1, param2);

    // Add an attribute to the span
    span.setAttribute('app.processedData', result.toString());
    span.end();
    return result;
    });
}
```

## 스팬 생성 {% #creating-spans-otel-nodejs %}

새 스팬을 생성하고 올바르게 닫으려면 `startActiveSpan` 메서드를 사용합니다.

```javascript
function performTask(iterations, param1, param2) {
  // Create a span. A span must be closed.
  return otelTracer.startActiveSpan('performTask', (span) => {
    const results = [];
    for (let i = 0; i < iterations; i++) {
      results.push(processData(i, param1, param2));
    }
    // Be sure to end the span!
    span.end();
    return results;
  });
}
```

## 스팬 이벤트 추가 {% #adding-span-events-otel-nodejs %}

{% alert level="info" %}
스팬 이벤트를 추가하려면 SDK 버전 5.17.0/4.41.0 이상이 필요합니다.
{% /alert %}

`addEvent` API를 사용하여 스팬 이벤트를 추가할 수 있습니다.

```javascript
span.addEvent('Event With No Attributes')
span.addEvent('Event With Some Attributes', {"int_val": 1, "string_val": "two", "int_array": [3, 4], "string_array": ["5", "6"], "bool_array": [true, false]})
```

자세한 내용은 [OpenTelemetry 이벤트 추가 사양][103]을 참조하세요.

### 예외 기록 {% #recording-exceptions-otel-nodejs %}

예외를 기록하려면 `recordException` API를 사용합니다.

```javascript
span.recordException(new TestError())
```

자세한 내용은 [OpenTelemetry 예외 기록 사양][104]을 참조하세요.

## 요청 필터링 {% #filtering-requests-otel-nodejs %}

경우에 따라 상태 확인이나 합성 트래픽과 같이 계측에서 제외하려는 요청이 있을 수 있습니다. `blocklist` 또는 `allowlist` 옵션을 `http` 플러그인에서 사용하여 이러한 요청을 무시할 수 있습니다.

```javascript
// at the top of the entry point right after tracer.init()
tracer.use('http', {
  blocklist: ['/health', '/ping']
})
```

필요한 경우 클라이언트와 서버 간의 구성을 분할할 수도 있습니다.

```javascript
tracer.use('http', {
  server: {
    blocklist: ['/ping']
  }
})
```

또한 리소스 이름을 기준으로 트레이스를 제외하여 Agent가 이를 Datadog으로 보내지 않도록 할 수 있습니다. 보안 및 Agent 구성 미세 조정에 대한 자세한 내용은 [Security][106] 또는 [원치 않는 리소스 무시][107] 설명서를 참조하세요.

[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[106]: /ko/tracing/security
[107]: /ko/tracing/guide/ignoring_apm_resources/
[120]: /ko/tracing/trace_collection/compatibility/nodejs/#supported-integrations
[121]: https://opentelemetry.io/docs/instrumentation/js/automatic/
