---
aliases:
- /ja/tracing/connect_logs_and_traces/opentelemetry
code_lang: opentelemetry
code_lang_weight: 80
description: アプリケーションログと OpenTelemetry トレースを Datadog で関連付ける
further_reading:
- link: /opentelemetry/setup/
  tag: ドキュメント
  text: OpenTelemetry データを Datadog に送信する
- link: https://opentelemetry.io/docs/collector/
  tag: 外部サイト
  text: コレクターのドキュメント
- link: https://www.datadoghq.com/blog/opentelemetry-instrumentation/
  tag: ブログ
  text: Datadog と OpenTelemetry のパートナーシップ
- link: /logs/guide/ease-troubleshooting-with-cross-product-correlation/
  tag: ガイド
  text: 製品間の関連付けにより、トラブルシューティングを容易にします。
title: OpenTelemetry トレースとログの関連付け
type: multi-code-lang
---
## 概要 {#overview}

トレースとログを関連付けることで、トレース内の特定のスパンから、その操作中に生成されたログへ直接移動し、問題を調査できます。これにより、エラーやパフォーマンスの問題を理解するために必要な正確なコンテキストが提供され、デバッグがより迅速かつ直感的になります。

## 要件 {#requirements}

開始する前に、[統合サービスタグ付け][1] が設定されていることを確認してください。これは、Datadog でのすべてのデータ関連付けに必要です。

## セットアップ {#setup}

Datadog で OpenTelemetry トレースとログを関連付けるには、次の操作が必要です。

- **トレースコンテキストの注入**: アプリケーションのロガーを設定し、アクティブなトレースから `trace_id` と `span_id` をログに追加する必要があります。推奨されるアプローチは、OpenTelemetry対応のロギングライブラリまたはアペンダーを使用することです。これらのツールは、アクティブなトレースコンテキストを自動的に取得し、`trace_id` と `span_id` をログレコードのトップレベルフィールドとして埋め込みます。

- **ログを Datadog に送信する**: トレースコンテキストを追加したログを収集し、Datadog に送信する必要があります。

### 1. ログにトレースコンテキストを注入する {#1-inject-trace-context-into-your-logs}

以下の例では、ロギングブリッジまたは自動インストルメンテーションを使用しています。これらのツールは、一般的なロギングライブラリ (`zap`、`Logback`、`Winston` など) のログをインターセプトし、OpenTelemetry ログデータモデルに変換して、OpenTelemetry SDK に転送します。このプロセスにより、ログはアクティブなトレースコンテキストで自動的に強化されます。

完全に動作するアプリケーションについては、[Datadog OpenTelemetry Examples リポジトリ][2]を参照してください。

{{< tabs >}}
{{% tab "Go" %}}

まず、OpenTelemetry `LoggerProvider` が初期化されていることを確認してください。次に、それを使用して `zap` ロガーインスタンスを作成します: 

```go
import "go.opentelemetry.io/contrib/bridges/otelzap"

// Replace your standard zap logger with the otelzap-backed one
logger := zap.New(otelzap.NewCore(
    "my-service-name",
    otelzap.WithLoggerProvider(loggerProvider),
))

// Now, logs written with this logger are automatically correlated
logger.Info("Processing user request")
```

完全なアプリケーションで `LoggerProvider` がどのように構成されているかを確認するには、[examples リポジトリの完全な Go の例][100]を参照してください。

[100]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/golang/calendar/main.go

{{% /tab %}}

{{% tab "Java" %}}

Java でトレースコンテキストを注入するには、OpenTelemetry Logback Appender を使用できます。`io.opentelemetry.instrumentation:opentelemetry-logback-appender-1.0` の依存関係をプロジェクトに追加し、`logback.xml` で構成します: 

```xml
<configuration>
  <appender name="OpenTelemetry"
      class="io.opentelemetry.instrumentation.logback.appender.v1_0.OpenTelemetryAppender">
    <immediateFlush>true</immediateFlush>
  </appender>

  <root level="INFO">
    <appender-ref ref="OpenTelemetry"/>
  </root>
</configuration>
```

完全に動作する構成例については、[examples リポジトリの完全な Java の例][200]を参照してください。

[200]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/resources/logback.xml

{{% /tab %}}

{{% tab "Node.js" %}}

Node.js の場合は、`@opentelemetry/instrumentation-winston` パッケージと [Winston][300] を使用して、ログにトレースコンテキストを自動的に注入します。必要なパッケージをインストールします: 

```shell
npm install winston @opentelemetry/instrumentation-winston
```

次に、OpenTelemetry SDK のセットアップの一部として Winston インストルメンテーションを登録します: 

```javascript
const { WinstonInstrumentation } = require('@opentelemetry/instrumentation-winston');
const { NodeSDK } = require('@opentelemetry/sdk-node');

const sdk = new NodeSDK({
  instrumentations: [
    new WinstonInstrumentation(),
    // ... other instrumentations
  ],
});
sdk.start();
```

インストルメンテーションが登録されると、アクティブなトレース内でログが出力される際、どの Winston ロガーでも `trace_id`、`span_id`、`trace_flags` フィールドが自動的に含まれます: 

```javascript
const winston = require('winston');

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.json(),
  transports: [new winston.transports.Console()],
});

// Logs emitted within a traced context automatically include trace_id and span_id
logger.info('Processing user request');
```

[Pino][301] でも、`@opentelemetry/instrumentation-pino` パッケージを使用して同じ方法を適用できます。

[300]: https://github.com/winstonjs/winston
[301]: https://github.com/pinojs/pino

{{% /tab %}}
{{< /tabs >}}

### 2. ログパイプラインを選択する {#2-choose-your-log-pipeline}

ログにトレースコンテキストが組み込まれたら、それらを Datadog に送信する必要があります。最も簡単な方法は、OTLP を使用してアプリケーションから OpenTelemetry Collector に直接送信することです。ただし、ファイルからログを収集したり、Datadog Agent を使用してログを収集したりすることもできます。

#### OTLP を使用してログを送信する {#send-logs-using-otlp}

これが最も単純で直接的な方法です。アプリケーションはログを OTLP エンドポイントに直接送信するため、ローカルファイルへの書き込みや解析の複雑さを回避できます。

OpenTelemetry Collector と Datadog Agent はどちらも OTLP ログを受信できます。

1. **OTLP を使用してログをエクスポートするようにアプリケーションを設定する**: OpenTelemetry SDK のセットアップで、`LogRecordProcessor` が `OTLPLogExporter` を使用するように設定します。Python でこれを行う方法を次の例に示します: 
   ```python
   # In your OTel SDK setup for Python
   import logging
   from opentelemetry.sdk._logs import LoggerProvider, LoggingHandler
   from opentelemetry.sdk._logs.export import BatchLogRecordProcessor
   from opentelemetry.exporter.otlp.proto.grpc._log_exporter import OTLPLogExporter
   
   # Configure the OTLP Log Exporter to send to your Collector
   # Note: The endpoint should point to your OpenTelemetry Collector.
   # The default port is 4317 for gRPC and 4318 for HTTP.
   exporter = OTLPLogExporter(endpoint="localhost:4317", insecure=True)
   
   log_provider = LoggerProvider()
   log_provider.add_log_record_processor(BatchLogRecordProcessor(exporter))
   
   # Attach to the root logger
   handler = LoggingHandler(logger_provider=log_provider)
   logging.getLogger().addHandler(handler)
   ```
2. **OTLP ログを受信してエクスポートするように Collector を設定する**: Collector の `config.yaml` で、`otlp` レシーバーを有効にし、`logs` パイプラインに追加します。[OpenTelemetry Collector のセットアップ][7]の OTLP HTTP エクスポーター設定を使用します: 
   ```yaml
   receivers:
     otlp:
       protocols:
         grpc:
         http:

   processors:
     resource_detection:
       detectors: [env, system]

   exporters:
     otlp_http:
       endpoint: https://otlp.${env:DD_SITE}
       headers:
         dd-api-key: ${env:DD_API_KEY}

   service:
     pipelines:
       logs:
         receivers: [otlp]
         processors: [resource_detection]
         exporters: [otlp_http]
   ```
   
#### ファイルからログをスクレイピングする{#scrape-logs-from-files}

このアプローチは、コンプライアンスやその他のツールのためにローカルログファイルを保持する必要がある場合に役立ちます。

Datadogがログとトレースを関連付けるには、ログファイルに正しくフォーマットされた特定のフィールドが含まれている必要があります。
- `trace_id`: トレースの ID。32 文字の小文字の 16 進文字列である必要があります。
- `span_id`: スパンの ID。16 文字の小文字の 16 進文字列である必要があります。

OpenTelemetry SDK は通常、これらを整数やバイト配列などの生の形式で提供するため、16 進文字列に変換する必要があり、その際、 <code>0x</code> プレフィックスは付けないでください。

##### JSONログ{#json-logs}

1. **アプリケーションが JSON ログを出力するように設定する**: 標準のロギングライブラリを使用して、ログを JSON 形式でファイルまたは `stdout` に書き込みます。以下の Python の例では、標準の `logging` ライブラリを使用しています。
2. **トレースコンテキストを手動で注入する**: アプリケーションコード内で現在のスパンコンテキストを取得し、`trace_id` と `span_id` をログレコードに追加します。以下の Python の例は、これを自動的に行うためのカスタム `logging.Filter` を作成する方法を示しています: 

   ```python
   import logging
   import sys
   from opentelemetry import trace
   from pythonjsonlogger import jsonlogger

   # 1. Create a filter to inject trace context
   class TraceContextFilter(logging.Filter):
       def filter(self, record):
           span = trace.get_current_span()
           if span.is_recording():
               span_context = span.get_span_context()
               record.trace_id = f'{span_context.trace_id:032x}'
               record.span_id = f'{span_context.span_id:016x}'
           return True

   # 2. Configure a JSON logger
   logger = logging.getLogger("my-json-logger")
   logger.setLevel(logging.DEBUG)

   # 3. Add the filter to the logger
   logger.addFilter(TraceContextFilter())

   handler = logging.StreamHandler(sys.stdout)
   formatter = jsonlogger.JsonFormatter(
       '%(asctime)s %(name)s %(levelname)s %(message)s %(trace_id)s %(span_id)s'
   )
   handler.setFormatter(formatter)
   logger.addHandler(handler)

   # Logs will now contain the trace_id and span_id
   logger.info("Processing user request with trace context.")
   ```

3. **ログファイルを収集するように Collector を設定する**: Collector の `config.yaml` で、`filelog` レシーバーを有効にします。ログファイルを見つけて JSON として解析するように設定します。
   ```yaml
   receivers:
     filelog:
       include: [ /var/log/my-app/*.log ] # Path to your log files
       operators:
         - type: json_parser
           # The timestamp and severity fields should match your JSON output
           timestamp:
             parse_from: attributes.asctime
             layout: '%Y-%m-%d %H:%M:%S,%f'
           severity:
             parse_from: attributes.levelname
   # ... your logs pipeline ...
   ```

##### 非 JSON ログ {#non-json-logs}

アプリケーションが JSON ではなくプレーンテキストやキーと値の形式でログを出力する場合でも、それらをトレースと関連付けることができます。ログ文字列にトレースコンテキストを手動で挿入し、`regex_parser`を使用してそれを抽出するようにコレクターを設定する必要があります。

以下の Node.js の例では、Winston とカスタムフォーマッターを使用して、プレーンテキストのログ行に `trace_id` と `span_id` を挿入しています: 

```javascript
const { trace, context } = require('@opentelemetry/api');
const winston = require('winston');

// Custom format that injects trace context into plain text logs
const traceFormat = winston.format((info) => {
  const span = trace.getSpan(context.active());
  if (span) {
    const spanContext = span.spanContext();
    info.trace_id = spanContext.traceId;
    info.span_id = spanContext.spanId;
  }
  return info;
});

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    traceFormat(),
    winston.format.timestamp(),
    winston.format.printf(({ timestamp, level, message, trace_id, span_id }) => {
      return `${timestamp} ${level} trace_id=${trace_id || '0'} span_id=${span_id || '0'} ${message}`;
    })
  ),
  transports: [
    new winston.transports.File({ filename: '/var/log/my-app/app.log' })
  ],
});

// Output: 2025-01-15T12:00:00.000Z info trace_id=4bf92f3577b34da6a3ce929d0e0e4736 span_id=00f067aa0ba902b7 Processing request
logger.info('Processing request');
```

次に、Collector の `filelog` レシーバーに `regex_parser` を設定し、プレーンテキストのログ行からトレースコンテキストを抽出します: 

```yaml
receivers:
  filelog:
    include: [ /var/log/my-app/*.log ]
    operators:
      - type: regex_parser
        regex: '^(?P<timestamp>\S+) (?P<severity>\S+) trace_id=(?P<trace_id>[a-f0-9]+) span_id=(?P<span_id>[a-f0-9]+) (?P<body>.*)$'
        timestamp:
          parse_from: attributes.timestamp
          layout: '%Y-%m-%dT%H:%M:%S.%fZ'
        severity:
          parse_from: attributes.severity
        trace:
          trace_id:
            parse_from: attributes.trace_id
          span_id:
            parse_from: attributes.span_id
# ... your logs pipeline ...
```

このアプローチは、どのログライブラリや言語でも機能します。主な要件は以下の通りです。
- `trace_id` と `span_id` を、ログ出力に解析可能なフィールドとして含めます。
- Collector の `regex_parser` をログ形式に合わせて設定し、トレースコンテキストフィールドを抽出します。

#### Datadog Agent を使用してログを収集する {#collect-logs-using-the-datadog-agent}

Datadog Agent を使用して直接ログを収集する場合 (OpenTelemetry Collector を経由させない場合)、ログにトレース ID が含まれていることを確認する必要があります。

- **トレース ID 形式**: Datadog は、Datadog SDK で使用される `dd.trace_id` および `dd.span_id` の規則と、OpenTelemetry 標準の `trace_id` および `span_id` を自動的に検出します。標準の詳細については、[OpenTelemetry互換性ドキュメント][6]を参照してください。

<div class="alert alert-info">ログのインスツルメンテーションでトレース ID/スパン ID に異なる属性名を使用している場合は、その属性を [<a href="/logs/log_configuration/pipelines/?tab=traceid#preprocessing">Preprocessing for JSON logs</a>](JSON ログの前処理) 設定に追加し、有効な Trace ID として認識されるようにする必要があります。</div>

- **属性マッピング**: Datadog Agent は、OTel(OpenTelemetry) のリソース属性(例: `service.name`)を Datadog の標準タグに自動的に変換しません。統合サービスタグ付けを維持するために、ログ処理パイプラインでこれらの属性を手動で再マッピングする必要がある場合があります。

## Datadog で相関データを確認{#view-correlated-data-in-datadog}

アプリケーションがトレースを送信し始めたら、Datadog でトレース間を行き来できます。

### トレースからログへ{#from-a-trace-to-logs}

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3] に移動します。
2. 計装したサービスのトレースを見つけてクリックします。
3. フレームチャートで任意のスパンを選択し、詳細を表示します。
4. [{{< ui >}}Logs{{< /ui >}}] タブをクリックします。

ここでは、その特定のスパンの実行中に生成されたすべてのログを確認できます。

### ログからトレースへ{#from-a-log-to-a-trace}

1. [{{< ui >}}Logs{{< /ui >}} > {{< ui >}}Explorer{{< /ui >}}][4] に移動します。
2. 計装したサービスのログエントリを見つけてクリックします。
3. [{{< ui >}}Trace{{< /ui >}}] タブをクリックします。

ここでは、ログを生成したスパンを含む、関連するトレースのフレームチャートを確認できます。

[{{< ui >}}View Trace in APM{{< /ui >}}] をクリックすると、そのログイベントに関連付けられた完全な APM(アプリケーションパフォーマンスモニタリング) トレースに直接移動し、リクエスト全体のコンテキストを確認できます。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: https://github.com/DataDog/opentelemetry-examples
[3]: https://app.datadoghq.com/apm/traces
[4]: https://app.datadoghq.com/logs
[5]: /ja/logs/log_configuration/processors
[6]: https://opentelemetry.io/docs/specs/otel/compatibility/logging_trace_context/
[7]: /ja/opentelemetry/setup/collector_exporter/