---
aliases:
- /ja/opentelemetry/otlp_metrics
- /ja/opentelemetry/setup/intake_endpoint/otlp_metrics
- /ja/opentelemetry/setup/agentless/metrics
further_reading:
- link: https://opentelemetry.io/docs/concepts/sdk-configuration/general-sdk-configuration/
  tag: 外部サイト
  text: 一般的な OpenTelemetry SDK の設定
- link: https://opentelemetry.io/docs/reference/specification/sdk-environment-variables/
  tag: 外部サイト
  text: OpenTelemetry 環境変数仕様
- link: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
  tag: 外部サイト
  text: OpenTelemetry プロトコルエクスポーター
- link: 'https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/otlp/ '
  tag: 外部サイト
  text: OTLP メトリクスエクスポーター
- link: /opentelemetry/guide/otlp_delta_temporality/
  tag: ドキュメント
  text: OpenTelemetry でデルタテンポラリティを設定する
- link: /metrics/otlp/?tab=summary#mapping
  tag: ドキュメント
  text: Datadog における OTLP メトリクスマッピング
- link: https://www.datadoghq.com/blog/otlp-metrics-api/
  tag: ブログ
  text: 新しい OTLP Metrics API を使用した OTLP メトリクスの Datadog への直接取り込み
title: Datadog OTLP メトリクス取り込みエンドポイント
---
## 概要 {#overview}

Datadog の OpenTelemetry Protocol (OTLP) メトリクス取り込み API エンドポイントを使用すると、アプリケーション、マネージドプラットフォーム、OpenTelemetry Collector から OTLP HTTP 経由で Datadog にメトリクスを送信できます。

[Datadog Agent][2] や OpenTelemetry Collector を使用せずにメトリクスを送信する必要がある場合は、このページの直接設定を使用します。本番環境の Collector デプロイメントについては、[OpenTelemetry Collector のセットアップ][1]を参照します。

このエンドポイントは、特に以下のシナリオで役立ちます。

- **OTLP エクスポーターを使用する OpenTelemetry ディストリビューション**: [AWS Distro for OpenTelemetry (ADOT)][8] など、一部の OpenTelemetry ディストリビューションは統合された OTLP エクスポーターを使用します。OTLP メトリクスエンドポイントにより、これらのディストリビューションは Datadog にメトリクスを送信できます。

- **Agent または Collector の使用に関する技術的制約**: 直接取り込みは、サードパーティのマネージドサービス、顧客のデバイス上のアプリケーション、追加のソフトウェアを実行することが現実的ではないその他の環境をサポートします。

<div class="alert alert-info">マネージドプラットフォーム (Cloudflare、Vercel、Heroku など) からメトリクスを送信する場合は、正しいエンドポイント設定について <a href="/opentelemetry/setup/otlp_ingest/managed_platforms/">マネージドプラットフォーム</a>を参照します。</div>

## 構成 {#configuration}

OTLP メトリクスデータを Datadog OTLP メトリクス取り込みエンドポイントにエクスポートするには: 

1. [デルタメトリクスのみが送信されるようにします](#ensure-only-delta-metrics-are-sent)。
1. [OTLP HTTP エクスポーターを構成します](#configure-the-exporter)。
   - Datadog OTLP メトリクス取り込みエンドポイントを設定します。
   - 必要な HTTP ヘッダーを構成します。
1. (任意) [`dd-otel-metric-config` HTTP ヘッダー](#optional-configure-the-metric-translator)を設定して、メトリクス変換器の動作を構成します。

<div class="alert alert-info">2026-09-01 以降、OTLP メトリクス取り込みエンドポイントは明示的バケットヒストグラムと指数ヒストグラムを元のバケットを保持したままネイティブに保存します。Datadog は、それらのバケットからパーセンタイルを計算します。[Metrics Catalog](メトリクスカタログ) と [Metrics Explorer](メトリクスエクスプローラー) には、各ヒストグラムのタイプ (Explicit Histogram または Exponential Histogram) が表示されます。ヒストグラムメトリクスに対する分布クエリは、変更なしで機能します。エンドポイントは、 <code>histograms</code> および <code>summaries</code> <a href="#optional-configure-the-metric-translator">内のフィールド<code>dd-otel-metric-config</code> header</a>.</div>

### エクスポーターの構成 {#configure-the-exporter}

OTLP データを Datadog OTLP メトリクス取り込みエンドポイントに送信するには、OTLP HTTP エクスポーターを使用します。メトリクスについては、エクスポーターは HTTP Protobuf と HTTP JSON の両方をサポートします。パフォーマンス向上のため、HTTP Protobuf を推奨します。

OpenTelemetry の自動計装と手動計装のどちらを使用するかによって、手順が異なります。

<div class="alert alert-info"><a href="/getting_started/site/">Datadog サイト</a>に応じて、 {{< region-param key=dd_datacenter code="true" >}}: 以下の例では、エンドポイントを {{< region-param key="otlp_metrics_endpoint" code="true" >}} に置き換えます。</div>

#### デルタメトリクスのみの送信{#ensure-only-delta-metrics-are-sent}

Datadog OTLP メトリクス取り込みエンドポイントでは、単調増加する合計、ヒストグラム、指数ヒストグラムに **デルタ** の時間的集約性が必要です。これには Counter および Histogram インストゥルメントのメトリクスが含まれ、ほとんどの SDK はデフォルトでこれらを **累積** としてエクスポートします。累積として送信した場合、エンドポイントは成功レスポンスを返しますが、メトリクスは破棄されるため、Datadog には表示されません。エンドポイントは、UpDownCounter メトリクスなどの累積的な非単調合計をゲージとして保存します。OpenTelemetry SDK または Collector を設定して、デルタメトリクスをエクスポートします。

- [サポートされている言語][7]では、`OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE` 環境変数を `delta` に設定します。
- それ以外の場合は、コード内で時間的集約性の設定を行います。詳細については、[OpenTelemetry でデルタテンポラリティを設定する][5]を参照します。

#### 自動計装{#automatic-instrumentation}

[OpenTelemetry の自動計装][3]を使用している場合は、以下の環境変数を設定します: 

```shell
export OTEL_EXPORTER_OTLP_METRICS_PROTOCOL="http/protobuf"
export OTEL_EXPORTER_OTLP_METRICS_ENDPOINT="{{< region-param key="otlp_metrics_endpoint" >}}"
export OTEL_EXPORTER_OTLP_METRICS_HEADERS="dd-api-key=${DD_API_KEY}"
export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE="delta"
```

#### 手動計装{#manual-instrumentation}

OpenTelemetry SDK で手動計装を使用している場合は、OTLP HTTP Protobuf エクスポーターをプログラムで設定します。

{{< tabs >}}
{{% tab "JavaScript" %}}

JavaScript エクスポーターは [`@opentelemetry/exporter-metrics-otlp-proto`][100] です。エクスポーターを設定するには、以下のコードスニペットを使用します: 

```javascript
const { OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-proto');

const exporter = new OTLPMetricExporter({
  url: 'https://otlp.datadoghq.com/v1/metrics',
  temporalityPreference: AggregationTemporalityPreference.DELTA, // Ensure delta temporality
  headers: {
    'dd-api-key': process.env.DD_API_KEY,
    'dd-otel-metric-config': '{"resource_attributes_as_tags": true}',
  },
});
```

[100]: https://www.npmjs.com/package/@opentelemetry/exporter-metrics-otlp-proto

{{% /tab %}}

{{% tab "Java" %}}

Java エクスポーターは [`OtlpHttpMetricExporter`][200] です。エクスポーターを設定するには、以下のコードスニペットを使用します: 

```java
import io.opentelemetry.exporter.otlp.http.metrics.OtlpHttpMetricExporter;

OtlpHttpMetricExporter exporter = OtlpHttpMetricExporter.builder()
    .setEndpoint("https://otlp.datadoghq.com/v1/metrics")
    .setAggregationTemporalitySelector(
      AggregationTemporalitySelector.deltaPreferred()) // Ensure delta temporality
    .addHeader("dd-api-key", System.getenv("DD_API_KEY"))
    .addHeader("dd-otel-metric-config", "{\"resource_attributes_as_tags\": true}")
    .build();
```

[200]: https://javadoc.io/doc/io.opentelemetry/opentelemetry-exporter-otlp-http-metrics/

{{% /tab %}}

{{% tab "Go" %}}

Go エクスポーターは [`otlpmetrichttp`][300] です。エクスポーターを設定するには、以下のコードスニペットを使用します: 

```go
import "go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp"

metricExporter, err := otlpmetrichttp.New(
  ctx,
  otlpmetrichttp.WithEndpoint("otlp.datadoghq.com"),
  otlpmetrichttp.WithURLPath("/v1/metrics"),
      otlpmetrichttp.WithTemporalitySelector(deltaSelector), // Ensure delta temporality
  otlpmetrichttp.WithHeaders(
    map[string]string{
      "dd-api-key": os.Getenv("DD_API_KEY"),
      "dd-otel-metric-config": "{\"resource_attributes_as_tags\": true}",
    }),
)
```

[300]: https://pkg.go.dev/go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp

{{% /tab %}}

{{% tab "Python" %}}

Python エクスポーターは [`OTLPMetricExporter`][400] です。エクスポーターを設定するには、以下のコードスニペットを使用します: 

```python
from opentelemetry.exporter.otlp.proto.http.metric_exporter import OTLPMetricExporter

exporter = OTLPMetricExporter(
    endpoint="https://otlp.datadoghq.com/v1/metrics",
    preferred_temporality=deltaTemporality, # Ensure delta temporality
    headers={
        "dd-api-key": os.environ.get("DD_API_KEY"),
        "dd-otel-metric-config": '{"resource_attributes_as_tags": true}',
    },
)
```

[400]: https://pypi.org/project/opentelemetry-exporter-otlp-proto-http/

{{% /tab %}}
{{< /tabs >}}

### (任意) メトリクス変換器の設定{#optional-configure-the-metric-translator}

`dd-otel-metric-config` ヘッダーを使用して、メトリクスを変換して Datadog に送信する方法を構成します。JSON ヘッダーには、以下のフィールドが含まれます: 

`resource_attributes_as_tags`
: **型**: ブール値<br>
**デフォルト**: `false` <br>
`true`に設定すると、すべてのリソース属性がメトリクラベルに変換され、その後タグに変換されます。

`instrumentation_scope_metadata_as_tags`
: **型**: ブール値<br>
**デフォルト**: `false` <br>
`true` に設定すると、メトリクスを作成したインストルメンテーションスコープの名前とバージョンがメトリクスタグに追加されます。

`histograms.mode`
: **型**: String <br>
**非推奨**: 2026-09-01 以降は無視されます。Datadog は、この設定に関係なくヒストグラムをネイティブに保存します。<br>
ヒストグラムをエクスポートするためのモードです。有効な値は以下の通りです。
  - `distributions`: ヒストグラムを Datadog ディストリビューションとして送信します。
  - `counters`: ヒストグラムを Datadog のカウントとして送信し、バケットごとに 1 つのメトリクスを送信します。
  - `nobuckets`: バケットヒストグラムメトリクスを送信しません。

`histograms.send_aggregation_metrics`
: **型**: ブール値<br>
**非推奨**: 2026-09-01 以降は無視されます。Datadog は個別の `.sum`、`.count`、`.min`、`.max` メトリクスを書き込みません。代わりに、`count:<METRIC_NAME>{*}.as_count()` など、対応する集計を使用してヒストグラムメトリクスをクエリします。<br>
`true` に設定すると、ヒストグラム用の `.sum`、`.count`、`.min`、`.max` メトリクスが追加で書き込まれます。

`summaries.mode`
: **型**: String <br>
**非推奨**: 2026-09-01 以降は無視されます。<br>
OTLP サマリーのエクスポートモード有効な値は次のとおりです:
  - `noquantiles`: `.quantile` メトリクスを送信しません。`.sum` および `.count` メトリクスは引き続き送信されます。
  - `gauges`: `.quantile` メトリクスを分位点でタグ付けされたゲージとして送信します。

例:

```json
{
  "resource_attributes_as_tags": true,
  "instrumentation_scope_metadata_as_tags": true
}
```

## OpenTelemetry Collector {#opentelemetry-collector}

お使いの OpenTelemetry Collector ディストリビューションに、Datadog が推奨する Collector 構成で使用されるすべてのコンポーネントが含まれていない場合は、独自のディストリビューションで OTLP HTTP エクスポーターを構成します:

これらの例では、OpenTelemetry Collector Contrib v0.154.0 のコンポーネント識別子を使用しています。他のバージョンやディストリビューションでは、そのディストリビューションがサポートする識別子を使用します。

```yaml
receivers:
  otlp:
    protocols:
      http:
        endpoint: 0.0.0.0:4318

processors:
  cumulativetodelta: {}

exporters:
  otlp_http:
    metrics_endpoint: {{< region-param key="otlp_metrics_endpoint" >}}
    headers:
      dd-api-key: ${env:DD_API_KEY}
      dd-otel-metric-config: '{"resource_attributes_as_tags": true}'

service:
  pipelines:
    metrics:
      receivers: [otlp]
      processors: [cumulativetodelta]
      exporters: [otlp_http]
```

この例では、累積メトリクスをインテークエンドポイントで必要なデルタテンポラリティに変換します。お使いの Collector ディストリビューションで必要なレシーバーとプロセッサーを追加します。

OpenTelemetry Collector Contrib を使用した本番環境へのデプロイでは、[推奨される OpenTelemetry Collector セットアップ][1]を使用します。また、送信キューのバッチ処理、リソース検出、メトリクスのタグ付け、ホストメタデータのエンリッチメントも構成します。

## トラブルシューティング {#troubleshooting}

### エラー: 403 Forbidden {#error-403-forbidden}

Datadog OTLP メトリクス取り込みエンドポイントにメトリクスを送信する際に `403 Forbidden` エラーが発生する場合、次のいずれかの問題を示します:

- エンドポイント URL が組織に対して正しくありません。 
   **解決策**: 組織に適したエンドポイント URL を使用します。お客様のサイトは {{< region-param key=dd_datacenter code="true" >}}なので、 {{< region-param key="otlp_metrics_endpoint" code="true" >}} エンドポイントを使用します。

### エラー: 413 Request Entity Too Large {#error-413-request-entity-too-large}

Datadog OTLP メトリクス取り込みエンドポイントにメトリクスを送信する際に `413 Request Entity Too Large` エラーが発生する場合、OTLP エクスポーターが送信したペイロードのサイズが、Datadog メトリクス取り込みエンドポイントの上限である 5.1 MiB (非圧縮) を超えていることを示します。

このエラーは通常、OpenTelemetry SDK が 1 つのリクエストペイロードに大量のテレメトリデータをバッチ処理した際に発生します。

**解決策**: SDK のバッチプロセッサーのエクスポートバッチサイズを減らします。例えば、OpenTelemetry Java SDK では `BatchMetricExportProcessor` を調整できます。

### 問題: メトリクスが表示されず、エラーも返されない {#issue-metrics-dont-appear-and-no-error-is-returned}

エンドポイントが成功レスポンスを返しているにもかかわらず、一部のメトリクスが Datadog に表示されない場合は、そのテンポラリティを確認します。このエンドポイントは、累積テンポラリティで送信された単調増加の合計値、ヒストグラム、および指数ヒストグラムを、エラーを返すことなく破棄します。

**解決策**: SDK または Collector を設定し、デルタテンポラリティで送信するようにします。[デルタメトリクスのみが送信されるようにする](#ensure-only-delta-metrics-are-sent)を参照してください。

### 問題: データポイントの欠落、または期待値より低いメトリクス値 {#issue-missing-datapoints-or-lower-than-expected-metric-values}

データポイントの欠落や期待値より低いメトリクス値が見られる場合、同じタイムスタンプ (秒単位) とディメンションを持つメトリクスのデータポイントを複数送信していることが原因である可能性があります。そのような場合、Datadog は最後のデータポイントのみを受け入れ、それより前のデータポイントを破棄します (後勝ち)。Datadog では、メトリクスの時系列データが {timestamp + dimensions} の組み合わせごとに一意である必要があります。

**解決策**: 特定のタイムスタンプにおける特定のメトリクスのデータポイントに、一意のタグが付いていることを確認します。例えば、複数の AWS Lambda 呼び出しからメトリクスのデータポイントを同時に送信する場合は、Lambda ARN などの一意の識別子をリソース属性としてメトリクスに含めます。`resource_attributes_as_tags` オプションを使用して、これらのリソース属性をメトリクスタグとして追加します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/collector_exporter/
[2]: /ja/opentelemetry/otlp_ingest_in_the_agent/
[3]: https://opentelemetry.io/docs/reference/specification/glossary/#automatic-instrumentation
[5]: /ja/opentelemetry/guide/otlp_delta_temporality/
[6]: /ja/metrics/otlp/?tab=summary#mapping
[7]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/spec-compliance-matrix.md#environment-variables
[8]: https://aws-otel.github.io/docs/getting-started/lambda