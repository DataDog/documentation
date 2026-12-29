---
further_reading:
- link: /opentelemetry/compatibility/
  tag: ドキュメント
  text: Datadog と OpenTelemetry の互換性
- link: /opentelemetry/setup/agent/custom_components
  tag: ドキュメント
  text: Agent の Collector にコンポーネントを追加する
- link: /opentelemetry/instrument/
  tag: ドキュメント
  text: OpenTelemetry を使用してアプリケーションをインスツルメントする
title: OpenTelemetry を使用してサポートされていないランタイムをインスツルメントする
---
## 概要 {#overview}

アプリケーションのランタイムが [Datadog SDK][1] でネイティブにサポートされていない場合は、OpenTelemetry SDK を使用して Datadog にテレメトリーを送信できます。このアプローチにより、ネイティブランタイムのサポートを待たずに、トレースとメトリクスを取得できます。

このガイドでは、例として[Bun][2]アプリケーションのインスツルメンテーションについて説明します。BunはほとんどのNode.js APIと互換性があるため、[OpenTelemetry Node.js SDK][3]を使用してBunアプリケーションをインスツルメントできます。OpenTelemetry SDKと互換性のある他のサポートされていないランタイムにも、同じパターンを適用できます。

## サポートレベル {#support-level}

<div class="alert alert-info">
このガイドは <strong>カスタム</strong> <a href="/opentelemetry/compatibility/#support-levels">サポートレベル</a>に該当します。Datadog は、このドキュメントを出発点として提供していますが、ランタイムの機能や、そのランタイム内での OpenTelemetry SDK の動作を直接サポートするものではありません。ランタイム固有の問題については、<a href="https://opentelemetry.io/community/">OpenTelemetry コミュニティ</a>またはランタイムのメンテナーにお問い合わせください。
</div>

## 前提条件 {#prerequisites}

- Datadog にデータを送信するように構成された、OpenTelemetry 互換のバックエンド。DDOT Collector、OpenTelemetry Collector、直接 OTLP で取り込む方法などのセットアップオプションについては、[OpenTelemetry データを Datadog に送信する][4]を参照してください。
- [Bun][2] がインストールされていること (v1.0 以降)。
- インスツルメントする Bun アプリケーション。

## Bun アプリケーションをインスツルメントする {#instrument-a-bun-application}

### OpenTelemetry パッケージをインストールする {#install-opentelemetry-packages}

プロジェクトのルートディレクトリから、必要な OpenTelemetry パッケージをインストールします。

```shell
bun add @opentelemetry/api \
  @opentelemetry/sdk-node \
  @opentelemetry/sdk-metrics \
  @opentelemetry/auto-instrumentations-node \
  @opentelemetry/exporter-trace-otlp-http \
  @opentelemetry/exporter-metrics-otlp-http \
  @opentelemetry/resources \
  @opentelemetry/semantic-conventions
```

### テレメトリー初期化モジュールを作成する {#create-a-telemetry-initialization-module}

Node.js では、通常、OpenTelemetry は `--require` フラグによって読み込まれ、アプリケーションコードの実行前にインスツルメンテーションをプリロードします。Bun のモジュール解決システムは動作が異なるため、代わりに OpenTelemetry をプログラムで初期化する必要があります。

OpenTelemetry Node.js SDK を設定する `tracing.ts` ファイルを作成します: 

{{< code-block lang="typescript" filename="tracing.ts" >}}
import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { resourceFromAttributes } from '@opentelemetry/resources';
import { ATTR_SERVICE_NAME, ATTR_SERVICE_VERSION } from '@opentelemetry/semantic-conventions';

const resource = resourceFromAttributes({
  [ATTR_SERVICE_NAME]: process.env.OTEL_SERVICE_NAME || '<YOUR_SERVICE_NAME>',
  [ATTR_SERVICE_VERSION]: process.env.OTEL_SERVICE_VERSION || '1.0.0',
  'telemetry.sdk.runtime': 'bun',
});

const sdk = new NodeSDK({
  resource,
  traceExporter: new OTLPTraceExporter(),
  metricReaders: [new PeriodicExportingMetricReader({
    exporter: new OTLPMetricExporter(),
  })],
  instrumentations: [getNodeAutoInstrumentations({
    // Disable fs instrumentation to avoid compatibility issues with Bun
    '@opentelemetry/instrumentation-fs': { enabled: false },
  })],
});

sdk.start();

process.on('SIGTERM', () => {
  sdk.shutdown()
    .then(() => console.log('OpenTelemetry SDK shut down'))
    .catch((err) => console.error('Error shutting down OpenTelemetry SDK', err))
    .finally(() => process.exit(0));
});
{{< /code-block >}}

`<YOUR_SERVICE_NAME>` をアプリケーションのサービス名に置き換えます。

### アプリケーションのエントリポイントでテレメトリーを初期化する {#initialize-telemetry-at-your-application-entry-point}

`tracing.ts` モジュールを、アプリケーション内の他のすべてのインポートよりも **前**にインポートします。自動インスツルメンテーションのためにライブラリにパッチを当てるには、OpenTelemetry SDK を最初に初期化する必要があります。

{{< code-block lang="typescript" filename="index.ts" >}}
import './tracing';

// Import your application code after tracing is initialized
import { startApp } from './app';

startApp();
{{< /code-block >}}

### 環境変数を設定する {#configure-environment-variables}

OTLP エクスポーターのエンドポイントとサービスの識別情報を設定するために、以下の環境変数を設定します。

```shell
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4318"
export OTEL_SERVICE_NAME="<YOUR_SERVICE_NAME>"
```

`OTEL_EXPORTER_OTLP_ENDPOINT`の値は、お使いのセットアップによって異なります。
- **ローカルコレクター** (DDOT または OpenTelemetry Collector): `http://localhost:4318` (デフォルトの HTTP) または `http://localhost:4317` (gRPC)
- **リモートコレクター**: コレクターのアドレスとポートを使用します

その他の設定オプションについては、[OpenTelemetry 環境変数仕様][5]を参照してください。

### アプリケーションを実行する {#run-your-application}

Bun アプリケーションを起動します: 

```shell
bun run index.ts
```

### Bun ネイティブ API の手動インスツルメンテーションを追加する {#add-manual-instrumentation-for-bun-native-apis}

`Bun.serve()`、`bun:sqlite`、ネイティブファイル I/O API などの組み込み Bun API は、自動的にインスツルメントされません。これらの API からテレメトリーを収集するには、`@opentelemetry/api` パッケージを使用して手動でスパンを作成します。

次の例では、`Bun.serve()` ルートハンドラーをカスタムスパンでラップしています。

{{< code-block lang="typescript" filename="server.ts" >}}
import { trace, SpanKind } from '@opentelemetry/api';

const tracer = trace.getTracer('bun-app');

export function startServer() {
  Bun.serve({
    port: 3000,
    fetch(req) {
      return tracer.startActiveSpan('handleRequest', { kind: SpanKind.SERVER }, (span) => {
        try {
          span.setAttribute('http.method', req.method);
          span.setAttribute('http.url', req.url);
          return new Response('Hello from Bun!');
        } finally {
          span.end();
        }
      });
    },
  });
}
{{< /code-block >}}

その他の手動インスツルメンテーションのパターンについては、[OpenTelemetry JS インスツルメンテーションドキュメント][7]を参照してください。

### Datadog でトレースを確認する {#verify-traces-in-datadog}

アプリケーションがいくつかのリクエストを処理した後: 

1. Datadog で [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][6] に移動します。
2. サービス名を検索します。
3. 期待されるスパンとメタデータを含むトレースが表示されていることを確認します。

## 制限事項 {#limitations}

- **自動インスツルメンテーションの対象範囲**: OpenTelemetry Node.js の自動インスツルメンテーションライブラリは、Bun の Node.js 互換レイヤーに依存しています。一般的なライブラリ (HTTP クライアント、Express、データベースドライバー) の多くは動作しますが、一部のインスツルメンテーションパッケージは期待どおりに機能しない場合があります。
- **Bun ネイティブ API**: `Bun.serve()`、`bun:sqlite`、ネイティブファイル I/O API などの組み込み Bun API は、自動的にインスツルメントされません。例については、[Bun ネイティブ API の手動インスツルメンテーションを追加する](#add-manual-instrumentation-for-bun-native-apis)を参照してください。
- **ライブラリの互換性**: すべての Node.js インスツルメンテーションライブラリが Bun で動作するとは限りません。使用する依存関係をテストし、エラーの原因となるインスツルメンテーションは、`getNodeAutoInstrumentations()` に設定オプションを渡して無効にします。`@opentelemetry/instrumentation-fs` パッケージは問題の原因となることが多く、上記の設定例では無効になっています。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/
[2]: https://bun.com/docs/installation
[3]: https://opentelemetry.io/docs/languages/js/getting-started/nodejs/
[4]: /ja/opentelemetry/setup/
[5]: https://opentelemetry.io/docs/specs/otel/configuration/sdk-environment-variables/
[6]: https://app.datadoghq.com/apm/traces
[7]: https://opentelemetry.io/docs/languages/js/instrumentation/