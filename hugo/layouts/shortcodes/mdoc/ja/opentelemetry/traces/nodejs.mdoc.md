<!--
This partial contains Node.js traces content for the OTel API.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

## セットアップ {% #setup-otel-nodejs %}

アプリケーションをインストルメント化するには、Datadog トレーサー (`dd-trace`) を初期化し、その `TracerProvider` を OpenTelemetry API に明示的に登録します。これにより、すべての OpenTelemetry 呼び出しが Datadog 経由でルーティングされるようになります。

1. **依存関係を追加します**:
   ```sh
   npm install dd-trace @opentelemetry/api
   ```

アプリケーションのエントリファイル (例: `index.js`) で、他のインポートよりも前に2. **トレーサーを初期化して登録します**:

### 完全な例 {% #complete-example-otel-nodejs %}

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

Datadog は、これらの OpenTelemetry スパンを他の Datadog APM スパンと組み合わせて、アプリケーションの単一のトレースにします。また、[インテグレーションのインストルメンテーション][120] および [OpenTelemetry の自動インストルメンテーション][121] もサポートしています。

## スパンタグの追加 {% #adding-span-tags-otel-nodejs %}

スパンにカスタム属性を追加して、コンテキストを補足します:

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

## スパンの作成 {% #creating-spans-otel-nodejs %}

新しいスパンを作成して適切に終了するには、`startActiveSpan` メソッドを使用します:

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

## スパンイベントの追加 {% #adding-span-events-otel-nodejs %}

{% alert level="info" %}
スパンイベントを追加するには、SDK バージョン 5.17.0/4.41.0 以降が必要です。
{% /alert %}

`addEvent` API を使用してスパンイベントを追加できます:

```javascript
span.addEvent('Event With No Attributes')
span.addEvent('Event With Some Attributes', {"int_val": 1, "string_val": "two", "int_array": [3, 4], "string_array": ["5", "6"], "bool_array": [true, false]})
```

詳細については、[イベントの追加に関する OpenTelemetry の仕様][103] をお読みください。

### 例外の記録 {% #recording-exceptions-otel-nodejs %}

例外を記録するには、`recordException` API を使用します:

```javascript
span.recordException(new TestError())
```

詳細については、[例外の記録に関する OpenTelemetry の仕様][104] をお読みください。

## リクエストのフィルタリング {% #filtering-requests-otel-nodejs %}

ヘルスチェックやシンセティックトラフィックなど、特定のリクエストをインストルメンテーションの対象から除外したい場合があります。`http`プラグインの `blocklist` または `allowlist` オプションを使用して、これらのリクエストを無視できます。

```javascript
// at the top of the entry point right after tracer.init()
tracer.use('http', {
  blocklist: ['/health', '/ping']
})
```

必要に応じて、クライアントとサーバー間で構成を分割することもできます:

```javascript
tracer.use('http', {
  server: {
    blocklist: ['/ping']
  }
})
```

さらに、リソース名に基づいてトレースを除外することで、Agent がそれらを Datadog に送信しないようにすることもできます。セキュリティおよび Agent 構成の微調整に関する詳細については、[セキュリティ][106] または [不要なリソースの無視][107] のドキュメントをお読みください。

[103]: https://opentelemetry.io/docs/specs/otel/trace/api/#add-events
[104]: https://opentelemetry.io/docs/specs/otel/trace/api/#record-exception
[106]: /ja/tracing/security
[107]: /ja/tracing/guide/ignoring_apm_resources/
[120]: /ja/tracing/trace_collection/compatibility/nodejs/#supported-integrations
[121]: https://opentelemetry.io/docs/instrumentation/js/automatic/
