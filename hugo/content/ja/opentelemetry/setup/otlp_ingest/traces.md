---
aliases:
- /ja/opentelemetry/otlp_endpoint
- /ja/opentelemetry/setup/intake_endpoint/otlp_traces
- /ja/opentelemetry/setup/agentless/traces
further_reading:
- link: https://opentelemetry.io/docs/concepts/sdk-configuration/general-sdk-configuration/
  tag: 外部サイト
  text: 一般的な OpenTelemetry SDK 設定
- link: https://opentelemetry.io/docs/reference/specification/sdk-environment-variables/
  tag: 外部サイト
  text: OpenTelemetry 環境変数仕様
- link: 'https://opentelemetry.io/docs/reference/specification/protocol/exporter/ '
  tag: 外部サイト
  text: OpenTelemetry プロトコルエクスポーター
title: Datadog OTLP トレース取り込みエンドポイント
---
## 概要 {#overview}

Datadog の OpenTelemetry Protocol (OTLP) トレース取り込み API エンドポイントを使用すると、アプリケーション、マネージドプラットフォーム、OpenTelemetry Collector から OTLP HTTP 経由で Datadog にトレースを送信できます。

[Datadog Agent][2] や OpenTelemetry Collector を使用せずにトレースを送信する必要がある場合は、このページの直接設定を使用します。本番環境の Collector デプロイメントには、[Set Up the OpenTelemetry Collector][1] を使用します。

サーバーレスワークロードについては、[OTLP Intake for Serverless][8] を参照します。Cloudflare、Vercel、Heroku などのマネージドプラットフォームについては、[OTLP Intake for Managed Platforms][9] を参照します。

<div class="alert alert-info">OTLP トレース取り込みエンドポイントは、以下をサポートしています <code>http/protobuf</code> および <code>http/json</code> エンコーディング。<code>grpc</code> はサポートされていません。</div>

## 設定 {#configuration}

Datadog OTLP トレース取り込みエンドポイントに OTLP データをエクスポートするには、以下を行います: 

1. [OTLP HTTP Protobuf エクスポーターを設定します](#configure-the-exporter)。
   - Datadog OTLP トレース取り込みエンドポイントを設定します。
   - 必要な HTTP ヘッダーを設定します。
1. (任意) [スパンをマッピングまたはフィルタリングするには、`dd-otlp-span-mapping` HTTP ヘッダー](#optional-map-or-filter-span-names)を設定します。

### エクスポーターの設定 {#configure-the-exporter}

Datadog OTLP トレース取り込みエンドポイントに OTLP データを送信するには、OTLP HTTP Protobuf エクスポーターを使用する必要があります。OpenTelemetry の自動インスツルメンテーションと手動インスツルメンテーションのどちらを使用しているかによって、プロセスが異なります。

[トレースメトリクス][7] は、Datadog OTLP トレース取り込みエンドポイントに直接送信されたトレースに対しては、デフォルトでは計算されません。以下の例には、トレースメトリクスを有効にするための `compute_stats=true` が含まれています。

#### 自動インスツルメンテーション{#automatic-instrumentation}

[OpenTelemetry 自動インスツルメンテーション][3] を使用している場合は、以下の環境変数を設定します。

```shell
export OTEL_EXPORTER_OTLP_TRACES_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_TRACES_ENDPOINT="{{< region-param key="otlp_trace_endpoint" >}}"
export OTEL_EXPORTER_OTLP_TRACES_HEADERS="dd-api-key=${DD_API_KEY},compute_stats=true"
```

#### 手動インスツルメンテーション{#manual-instrumentation}

OpenTelemetry SDK で手動インスツルメンテーションを使用している場合は、OTLP HTTP Protobuf エクスポーターをプログラムで設定します。

<div class="alert alert-info">お客様の <a href="/getting_started/site/">Datadog サイト</a>(場所は {{< region-param key=dd_datacenter code="true" >}}) に応じて、次を置き換えます:  <code>${YOUR_ENDPOINT}</code> に {{< region-param key="otlp_trace_endpoint" code="true" >}}.</div>

{{< tabs >}}
{{% tab "JavaScript" %}}

JavaScript エクスポーターは [`exporter-trace-otlp-proto`][100] です。エクスポーターを設定するには、次のコードスニペットを使用します: 

```javascript
const { OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-proto');  // OTLP http/protobuf exporter

const exporter = new OTLPTraceExporter({
  url: '${YOUR_ENDPOINT}', // Replace this with the correct endpoint
  headers: {
    'dd-api-key': process.env.DD_API_KEY,
    'compute_stats': 'true',
  },
});
```
[100]: https://www.npmjs.com/package/@opentelemetry/exporter-trace-otlp-proto

{{% /tab %}}

{{% tab "Java" %}}

Java エクスポーターは [`OtlpHttpSpanExporter`][200] です。エクスポーターを設定するには、次のコードスニペットを使用します: 

```java
import io.opentelemetry.exporter.otlp.http.trace.OtlpHttpSpanExporter;

OtlpHttpSpanExporter exporter = OtlpHttpSpanExporter.builder()
    .setEndpoint("${YOUR_ENDPOINT}") // Replace this with the correct endpoint
    .addHeader("dd-api-key", System.getenv("DD_API_KEY"))
    .addHeader("compute_stats", "true")
    .build();
```

[200]: https://javadoc.io/doc/io.opentelemetry/opentelemetry-exporter-otlp-http-trace/

{{% /tab %}}
{{% tab "Go" %}}

Go エクスポーターは [`otlptracehttp`][300] です。エクスポーターを設定するには、次のコードスニペットを使用します: 

```go
import "go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp"

traceExporter, err := otlptracehttp.New(
	ctx,
	otlptracehttp.WithEndpoint("${YOUR_ENDPOINT}"), // Replace this with the correct endpoint
	otlptracehttp.WithURLPath("/v1/traces"),
	otlptracehttp.WithHeaders(
		map[string]string{
			"dd-api-key": os.Getenv("DD_API_KEY"),
			"compute_stats": "true",
		}),
)
```

[300]: http://go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp

{{% /tab %}}
{{% tab "Python" %}}

Python エクスポーターは [`OTLPSpanExporter`][400] です。エクスポーターを設定するには、次のコードスニペットを使用します: 

```python
from opentelemetry.exporter.otlp.proto.http.trace_exporter import OTLPSpanExporter

exporter = OTLPSpanExporter(
    endpoint="${YOUR_ENDPOINT}", # Replace this with the correct endpoint
    headers={
        "dd-api-key": os.environ.get("DD_API_KEY"),
        "compute_stats": "true",
    },
)
```

[400]: https://pypi.org/project/opentelemetry-exporter-otlp-proto-http/

{{% /tab %}}
{{< /tabs >}}

### (任意) スパン名のマッピングまたはフィルタリング {#optional-map-or-filter-span-names}

`dd-otlp-span-mapping` ヘッダーを使用して、スパンのマッピングとフィルタリングを設定します。JSON ヘッダーには、次のフィールドが含まれています。

- `ignore_resources`: リソース名に基づいてトレースを無効にするための正規表現のリスト。
- `span_name_remappings`: Datadog スパン名から優先名へのマップ。

例: 

```json
{
  "span_name_remappings":{
    "io.opentelemetry.javaagent.spring.client":"spring.client"
  },
  "ignore_resources":[
    "io.opentelemetry.javaagent.spring.internal"
  ]
}
```
## OpenTelemetry Collector {#opentelemetry-collector}

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">自己管理型の OpenTelemetry Collector から OTLP HTTP エクスポーターを使用してトレースを送信することは、 {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

[推奨される OpenTelemetry Collector のセットアップ][10] を構成して、このエンドポイントにトレースをエクスポートし、サンプリング前に APM トレースメトリクスを生成します。

## トラブルシューティング {#troubleshooting}

### エラー: 403 Forbidden {#error-403-forbidden}

Datadog OTLP トレース取り込みエンドポイントにトレースを送信する際に `403 Forbidden` エラーが発生する場合は、エンドポイントがお客様の Datadog サイトと一致していることを確認します。お客様のサイトは {{< region-param key=dd_datacenter code="true" >}}なので、次の {{< region-param key="otlp_trace_endpoint" code="true" >}} エンドポイントを使用します。

### エラー: 413 Request Entity Too Large {#error-413-request-entity-too-large}

Datadog OTLP トレース取り込みエンドポイントにトレースを送信する際に `413 Request Entity Too Large` エラーが発生する場合、OTLP エクスポーターが送信したペイロードのサイズが、Datadog トレース取り込みエンドポイントの上限である 15 MiB (非圧縮) を超えていることを示します。

このエラーは通常、OpenTelemetry SDK が 1 つのリクエストペイロードに大量のテレメトリデータをまとめた際に発生します。

**解決策**: SDK のバッチスパンプロセッサーのエクスポートバッチサイズを減らします。OpenTelemetry Java SDK で `BatchSpanProcessorBuilder` を変更する方法の例を以下に示します。

```java
CopyBatchSpanProcessor batchSpanProcessor =
    BatchSpanProcessor
        .builder(exporter)
        .setMaxExportBatchSize(10)  // Default is 512
        .build();
```
必要に応じて `setMaxExportBatchSize` の値を調整します。値を小さくするとエクスポートの頻度が高まり、ペイロードが小さくなるため、15 MiB の制限を超える可能性が低くなります。

### 警告: Go での「traces export: failed … 202 Accepted」{#warning-traces-export-failed-202-accepted-in-go}


OpenTelemetry Go SDK を使用していて `traces export: failed … 202 Accepted` のような警告メッセージが表示される場合、それは OpenTelemetry Go OTLP HTTP エクスポーターの既知の問題によるものです。

OpenTelemetry Go OTLP HTTP エクスポーターは、エクスポートが成功した場合でも、200 以外の HTTP ステータスコードをエラーとして扱います ([Issue 3706][5])。対照的に、他の OpenTelemetry SDK では、[200, 300) の範囲内のステータスコードはすべて成功とみなされます。Datadog OTLP トレース取り込みエンドポイントは、エクスポートが成功すると `202 Accepted` ステータスコードを返します。

OpenTelemetry コミュニティでは、他の `2xx` ステータスコードを成功として扱うべきかどうかについて現在も議論が続いています ([Issue 3203][6])。

**解決策**: Datadog OTLP トレース取り込みエンドポイントを OpenTelemetry Go SDK で使用している場合、この警告メッセージは無視しても問題ありません。警告が表示されていても、トレースは正常にエクスポートされています。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/collector_exporter/
[2]: /ja/opentelemetry/otlp_ingest_in_the_agent/
[3]: https://opentelemetry.io/docs/specs/otel/glossary/#automatic-instrumentation
[5]: https://github.com/open-telemetry/opentelemetry-go/issues/3706
[6]: https://github.com/open-telemetry/opentelemetry-specification/issues/3203
[7]: /ja/tracing/metrics/
[8]: /ja/opentelemetry/setup/otlp_ingest/serverless/
[9]: /ja/opentelemetry/setup/otlp_ingest/managed_platforms/
[10]: /ja/opentelemetry/setup/collector_exporter/