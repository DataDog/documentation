---
description: Node.js用DDOT SDKまたはNode.js用アップストリームOpenTelemetry SDKをインストールし、--requireで読み込み、環境変数で設定を行い、OTLP経由でトレース、メトリクス、ログを送信します。
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: ドキュメント
  text: OpenTelemetry API を使用したカスタムスパンの作成
- link: /opentelemetry/instrument/configuration/
  tag: ドキュメント
  text: OpenTelemetry 環境変数のサポート
- link: https://opentelemetry.io/docs/zero-code/js/
  tag: 外部サイト
  text: OpenTelemetry JavaScript zero-code instrumentation
title: OpenTelemetry を使用した Node.js アプリケーションのインストルメンテーション
---
## 概要 {#overview}

Node.js 用 OpenTelemetry SDK をインストールし、`--require` を使用してアプリケーションコードより前に読み込むことで、Node.js アプリケーションをインストルメントします。OpenTelemetry SDKは、コードを変更することなく、サポートされているフレームワークやライブラリをインストルメントします。トレース、メトリクス、ログをOTLP経由でOpenTelemetry Collectorに送信します。

- **Node.js 用 DDOT SDK** (プレビュー): OTLP エクスポートと OpenTelemetry セマンティック規約を有効にする環境変数を備えた `dd-trace` パッケージ。[Datadog固有の機能](#enable-datadog-specific-capabilities)が追加されます。
- **Node.js 用アップストリーム OpenTelemetry SDK**: OpenTelemetry プロジェクトの `@opentelemetry/auto-instrumentations-node` パッケージ。

## インストールと実行{#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**前提条件**

- [サポートされている Node.js ランタイム][30]: Node.js 用 DDOT SDK v6 には Node.js 22 以降、v5 リリースラインには Node.js 18 以降が必要です。古いランタイムでは、Node.js 用 DDOT SDK v6 は読み込まれず、エラーもログに記録されません。Node.js 18 および 20 では、v5 リリースラインを使用します。
- Node.js 用 DDOT SDK: 
  - **最小バージョン**: v6.0.0、または v5 リリースラインの v5.110.0。`npm install dd-trace`は最新のv6バージョンを取得します。Node.js 18または20では、`npm install dd-trace@5`を使用してください。
  - **サポートされているプロトコル**: `http/json`
- アプリケーションが到達可能なOTLPレシーバー。Datadog は、プレビュー版の [DDOT Collector][31] を推奨しています。[アップストリーム OpenTelemetry Collector][32] も使用できます。OpenTelemetry SDKとOpenTelemetry Collectorは個別に選択します。
- 推奨: [Live Debugger や Continuous Profiler などの DDOT SDK アドオン向けの Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)。


[30]: /ja/tracing/trace_collection/compatibility/nodejs/
[31]: /ja/opentelemetry/setup/ddot_collector/
[32]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` と `<DATADOG_AGENT_HOST>` のプレースホルダー、および `app.js` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would turn off the log injection.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Node.js 用 DDOT SDK をインストールします: 

   ```shell
   npm install dd-trace
   ```

3. DDOT SDK を使用してアプリケーションを起動します: 

   ```shell
   node --require dd-trace/init app.js
   ```

DDOT SDK を有効にする 4 つの変数を維持します。

`DD_LOGS_INJECTION=true` を使用すると、DDOT SDK はアプリケーションが書き込むログにトレース ID とスパン ID を追加します。ファイルまたは標準出力から収集されたログは、トレースと関連付けられます。`datadog.log.source` リソース属性は、これらのログを解析する Datadog の [ログ統合パイプライン][2] を有効にします。Kubernetesでは、代わりに`resource.opentelemetry.io/datadog.log.source`ポッドアノテーションを使用して設定できます。

**`DD_LOGS_OTEL_ENABLED=false`** を指定する理由: `DD_LOGS_OTEL_ENABLED=true` を使用すると、`DD_LOGS_INJECTION=true` を指定していても、Node.js 用 DDOT SDK はログインジェクションを無効にします。標準出力から収集されたログは、トレースIDとスパンIDを失います。OTLP ログのエクスポートを無効にすると、これらのログとトレースの相関が維持されます。

[2]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Datadog Agentは、Datadog固有の機能のみを提供します。Datadog Agentをデプロイするかどうかにかかわらず、トレース、メトリクス、およびログはOpenTelemetry Collectorに送信されます。[アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) を参照してください。

**OpenTelemetry API で作成されたスパン**: アプリケーションが OpenTelemetry API でスパンを作成する場合は、スパンを作成するコードより前に、アプリケーションの起動時に DDOT SDK の `TracerProvider` を登録します。DDOT SDKは、OpenTelemetryのメトリクスAPIとログAPIを自動的に登録します。完全な例については、[Use the OpenTelemetry API with DDOT SDKs][1]を参照してください。

```javascript
const tracer = require('dd-trace')
new tracer.TracerProvider().register()
```

[1]: /ja/opentelemetry/instrument/code_based_instrumentation/traces/?prog_lang=node_js

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**前提条件**

- [アップストリーム OpenTelemetry SDK for JavaScript がサポートする][33] Node.js ランタイム。
- アプリケーションから到達可能なOTLPレシーバー。Datadogは、プレビュー版である[DDOT Collector][34]を推奨しています。[アップストリーム OpenTelemetry Collector][35] も使用できます。OpenTelemetry SDKとOpenTelemetry Collectorは個別に選択します。


[33]: https://github.com/open-telemetry/opentelemetry-js#supported-runtimes
[34]: /ja/opentelemetry/setup/ddot_collector/
[35]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` のプレースホルダー、および `app.js` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=nodejs
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. Node.js 用アップストリーム OpenTelemetry SDK をインストールします: 

   ```shell
   npm install @opentelemetry/api @opentelemetry/auto-instrumentations-node
   ```

3. アップストリーム OpenTelemetry SDK を使用してアプリケーションを起動します: 

   ```shell
   node --require @opentelemetry/auto-instrumentations-node/register app.js
   ```

{{% /tab %}}
{{< /tabs >}}

DDOT SDK とアップストリーム OpenTelemetry SDK を切り替えるには、インストールするパッケージ、`--require` モジュール、および DDOT SDK の変数を変更します。コア設定とOpenTelemetry APIのインスツルメンテーションはそのまま維持されます。

### コンテナ{#containers}

Dockerfile またはコンテナ仕様で、`ENV` を使用して同じ環境変数を設定します。ビルド時にパッケージをインストールし、`--require` を起動コマンドまたは `NODE_OPTIONS` に追加します(例: `NODE_OPTIONS="--require dd-trace/init"`)。

## 設定{#configure}

DDOT SDKとNode.js用のアップストリームOpenTelemetry SDKはどちらも、`OTEL_PROPAGATORS`や`OTEL_TRACES_SAMPLER`などの標準的なOpenTelemetry環境変数を読み取ります。DDOT SDKは環境変数で構成します。[環境変数リファレンス][5]を参照してください。

### ランタイムメトリクス{#runtime-metrics}

OpenTelemetry セマンティック規約に準拠した名前で Node.js ランタイムメトリクスを OTLP 経由でエクスポートするには、`DD_RUNTIME_METRICS_ENABLED=true` を設定します。[OpenTelemetryランタイムメトリクス][41]を参照してください。

## Datadog 固有の機能の有効化{#enable-datadog-specific-capabilities}

Node.js用DDOT SDKでは、以下のようなDatadog固有の機能を使用できます。

- [Continuous Profiler][6]: CPU およびメモリのプロファイル。Datadog Agentが必要です。
- [SQL query-level Database Monitoring][7]: データベースクエリと、そのクエリを実行するトレースを関連付けます。
- [Data Streams Monitoring][8]: キューとストリームのエンドツーエンドのレイテンシとスループット。Datadog Agentが必要です。
- [Live Debugger][9] および [Dynamic Instrumentation][10]: 再デプロイせずに、Datadog UI から実行中のコードを検査し、インストルメントします。これらには、リモート構成用のDatadog Agentが必要です。

これらを有効にするには、上記の DDOT SDK 環境変数に次のような変数を追加します: 

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

機能、最小バージョン、および要件については、[機能の互換性][11]を参照してください。

## 確認{#verify}

1. OpenTelemetry SDK で実際に適用されている設定を確認します。DDOT SDK を使用する場合は、[起動ログ][12] を確認します。
2. トラフィックを生成し、[Trace Explorer][13] でサービスのトレースを、[Metrics Explorer][14] でメトリクスを、[Log Explorer][15] でログを探します。

テレメトリが欠落している場合やその他の問題については、[アプリケーションの計装に関するトラブルシューティング][16]を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[5]: /ja/opentelemetry/instrument/configuration/
[6]: /ja/profiler/enabling/?prog_lang=node
[7]: /ja/database_monitoring/connect_dbm_and_apm/
[8]: /ja/data_streams/
[9]: /ja/tracing/live_debugger/
[10]: /ja/tracing/trace_collection/dynamic_instrumentation/
[11]: /ja/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[12]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[13]: /ja/tracing/trace_explorer/
[14]: /ja/metrics/explorer/
[15]: /ja/logs/explorer/
[16]: /ja/opentelemetry/instrument/troubleshooting/
[41]: /ja/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp