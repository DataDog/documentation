---
description: Go アプリケーションを DDOT SDK for Go (Orchestrion) またはアップストリームの OpenTelemetry
  Go コンパイル時インストルメンテーション (otelc) でビルドし、環境変数で設定して、OTLP 経由でトレース、メトリクス、ログを送信します。
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: ドキュメント
  text: OpenTelemetry API によるカスタムスパンの作成
- link: /opentelemetry/instrument/configuration/
  tag: ドキュメント
  text: OpenTelemetry 環境変数のサポート
- link: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation
  tag: ソースコード
  text: OpenTelemetry Go コンパイル時インストルメンテーション
title: OpenTelemetry による Go アプリケーションのインストルメント
---
## 概要 {#overview}

Go アプリケーションには、ビルド時に OpenTelemetry SDK とそのインストルメンテーションが含まれます。コンパイル時インストルメンテーションツールを使用すると、ソースコードを変更せずに、それらをバイナリに追加できます。バイナリは、環境変数から設定を読み取ります。トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。

- **DDOT SDK for Go** (Preview): `dd-trace-go`。OTLP エクスポートと OpenTelemetry セマンティック規約を有効にする環境変数を使用します。[Datadog 固有の機能](#enable-datadog-specific-capabilities)を追加します。Datadog では、コンパイル時インストルメンテーションツールである [Orchestrion][1] を使用して、ビルド時に追加することを推奨しています。コード内で手動インストルメンテーションを使用して、`dd-trace-go`とその統合パッケージをセットアップすることもできます。
- **アップストリームの OpenTelemetry SDK for Go**: OpenTelemetry Go SDK。ビルド時に `otelc` (OpenTelemetry Go コンパイル時インストルメンテーションツール) を使用して追加するか、コード内で手動インストルメンテーションを使用してセットアップします。

## ビルドと実行{#build-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**前提条件**

- [サポートされている Go のバージョン][30]。
- DDOT SDK for Go: 
  - **最小バージョン**: v2.12.0。`orchestrion pin`は、最新バージョンを `go.mod` に追加します。
  - **サポートされているプロトコル**: `http/protobuf`
- アプリケーションから到達可能な OTLP レシーバー。Datadog は、プレビュー版の [DDOT Collector][31] を推奨しています。[アップストリームの OpenTelemetry Collector][32] も機能します。OpenTelemetry SDK と OpenTelemetry Collector は、それぞれ独立して選択できます。
- 推奨: Live Debugger や Continuous Profiler などの [DDOT SDK アドオン用 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)。

Go モジュールのディレクトリでコマンドを実行します。


[30]: /ja/tracing/trace_collection/compatibility/go/
[31]: /ja/opentelemetry/setup/ddot_collector/
[32]: /ja/opentelemetry/setup/collector_exporter/

Datadog は、[Orchestrion][38] を使用したコンパイル時インストルメンテーションを推奨しています。Orchestrion は、ソースコードを変更せずに、Go 標準ライブラリを含むコードとそのすべての依存関係をインストルメントします。

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` と `<DATADOG_AGENT_HOST>` のプレースホルダー、および `my-app` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. Orchestrion をインストールし、Orchestrion と DDOT SDK for Go を go.mod に登録します: 

   ```shell
   go install github.com/DataDog/orchestrion@latest
   orchestrion pin
   ```

3. DDOT SDK を使用してアプリケーションをビルドし、起動します: 

   ```shell
   orchestrion go build -o my-app .
   ./my-app
   ```

DDOT SDK と `DD_LOGS_OTEL_ENABLED=true` を有効にする 4 つの変数を保持します。`orchestrion pin`が行う`go.mod`、`go.sum`、`orchestrion.tool.go`の変更をコミットし、すべてのビルドで同じバージョンが使用されるようにします。

ファイルや標準出力から収集されたログをトレースと関連付けるには、[Go ログ統合][5] (logrus フックなど) を使用して、ログにトレース ID とスパン ID を追加します。`datadog.log.source` リソース属性は、これらのログを解析する Datadog [ログ統合パイプライン][4] をアクティブにします。Kubernetes では、代わりに `resource.opentelemetry.io/datadog.log.source` ポッドアノテーションで設定できます。

[4]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines
[5]: /ja/tracing/other_telemetry/connect_logs_and_traces/go/

Datadog Agent は、Datadog 固有の機能のみを提供します。Datadog Agent をデプロイするかどうかにかかわらず、トレース、メトリクス、ログは OpenTelemetry Collector に送信されます。[アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) を参照してください。

**Orchestrion を使用しない手動インストルメンテーション**: 使用するライブラリの統合パッケージを使用して、コード内で DDOT SDK for Go をセットアップすることもできます（例: `net/http`）。上記の環境変数を保持します。DDOT SDK と統合パッケージをモジュールに追加し、`main` の先頭でトレーサーを開始します。次に、通常どおりアプリケーションをビルドして実行します: 

```shell
go get github.com/DataDog/dd-trace-go/v2 \
  github.com/DataDog/dd-trace-go/contrib/net/http/v2
go build -o my-app .
./my-app
```

トレーサーを開始するコードについては、[ライブラリ設定][2] を参照してください。各ライブラリの統合パッケージについては、[Go の互換性要件][3] を参照してください。

[38]: https://github.com/DataDog/orchestrion
[2]: /ja/tracing/trace_collection/library_config/go/
[3]: /ja/tracing/trace_collection/compatibility/go/

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**前提条件**

- [アップストリーム OpenTelemetry SDK for Go がサポートする][33] Go バージョン。`otelc` が必要とする Go バージョンについては、その [README][36] を参照してください。
-  アプリケーションが到達可能な OTLP レシーバー。Datadog は、プレビュー版である [DDOT Collector][34] を推奨しています。[アップストリーム OpenTelemetry Collector][35] も機能します。OpenTelemetry SDK と OpenTelemetry Collector は、それぞれ独立して選択できます。

Go モジュールのディレクトリでコマンドを実行します。


[33]: https://github.com/open-telemetry/opentelemetry-go#compatibility
[34]: /ja/opentelemetry/setup/ddot_collector/
[35]: /ja/opentelemetry/setup/collector_exporter/
[36]: https://github.com/open-telemetry/opentelemetry-go-compile-instrumentation

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` プレースホルダー、および `my-app` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=go
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export traces, metrics, and logs over OTLP
   export OTEL_TRACES_EXPORTER=otlp
   export OTEL_METRICS_EXPORTER=otlp
   export OTEL_LOGS_EXPORTER=otlp
   ```

2. OpenTelemetry Go コンパイル時インストルメンテーションツールである otelc を、モジュールのツール依存関係として追加します: 

   ```shell
   go get -tool go.opentelemetry.io/otelc/tool/cmd/otelc
   ```

3. アップストリームの OpenTelemetry SDK でアプリケーションをビルドし、起動します: 

   ```shell
   go tool otelc go build -o my-app .
   ./my-app
   ```

`go.mod` 内のインストルメンテーションパッケージを固定するには、`go tool otelc pin` を実行し、生成されたファイルをコミットします。

**`otelc`** を使用しない手動インストルメンテーション: 使用するパッケージのインストルメンテーションライブラリを使用して、コード内でアップストリームの OpenTelemetry SDK for Go をセットアップすることもできます。OpenTelemetry SDK の OTLP エクスポーターは同じ環境変数を読み取るため、上記のコア設定を維持します。アップストリームの OpenTelemetry SDK と OTLP HTTP エクスポーターをモジュールに追加し、`main` の開始時にトレーサー、メーター、およびロガープロバイダーを初期化します。次に、通常どおりアプリケーションをビルドして実行します: 

```shell
go get go.opentelemetry.io/otel \
  go.opentelemetry.io/otel/sdk \
  go.opentelemetry.io/otel/sdk/metric \
  go.opentelemetry.io/otel/sdk/log \
  go.opentelemetry.io/otel/exporters/otlp/otlptrace/otlptracehttp \
  go.opentelemetry.io/otel/exporters/otlp/otlpmetric/otlpmetrichttp \
  go.opentelemetry.io/otel/exporters/otlp/otlplog/otlploghttp
go build -o my-app .
./my-app
```

初期化コードについては、OpenTelemetry ドキュメントの [OpenTelemetry Go instrumentation][37] を参照してください。

[37]: https://opentelemetry.io/docs/languages/go/instrumentation/

{{% /tab %}}
{{< /tabs >}}

DDOT SDK とアップストリームの OpenTelemetry SDK を切り替えるには、ビルドツールと DDOT SDK の変数を変更して、再ビルドします。コア設定と OpenTelemetry API のインストルメンテーションは変更されません。

### コンテナ{#containers}

Dockerfile またはコンテナ仕様で、`ENV` を使用して同じ環境変数を設定します。Dockerfile 内で、`RUN orchestrion go build -o my-app .` などのビルドツールを使用してバイナリをビルドします。ビルドキャッシュを含む完全な例については、[Orchestrion in a Dockerfile][6] を参照してください。

Kubernetes では、Go アプリケーションはビルド時に OpenTelemetry SDK を組み込むため、OpenTelemetry Operator は Go アプリケーションに OpenTelemetry SDK をインストールしません。

## 設定{#configure}

DDOT SDK とアップストリームの OpenTelemetry SDK for Go はどちらも、`OTEL_PROPAGATORS` や `OTEL_TRACES_SAMPLER` などの標準的な OpenTelemetry 環境変数を読み取ります。DDOT SDK は環境変数で設定します。[環境変数のリファレンス][7] を参照してください。

### ランタイムメトリクス{#runtime-metrics}

OpenTelemetry セマンティック規約の名前を使用して Go ランタイムメトリクスを OTLP 経由でエクスポートするには、`DD_RUNTIME_METRICS_ENABLED=true` を設定します。[OpenTelemetry ランタイムメトリクス][41]を参照します。

## Datadog 固有の機能を有効にする{#enable-datadog-specific-capabilities}

DDOT SDK for Go を使用すると、次のような Datadog 固有の機能を利用できます。

- [Continuous Profiler][8]: CPU、メモリ、ロックのプロファイル。Datadog Agent が必要です。
- [SQL query-level Database Monitoring][9]: データベースクエリを、そのクエリを実行するトレースに関連付けます。
- [Data Streams Monitoring][10]: キューとストリームのエンドツーエンドのレイテンシーとスループット。Datadog Agent が必要です。
- [Live Debugger][11]および [Dynamic Instrumentation][12]: 再デプロイせずに、Datadog UI から実行中のコードを検査し、インスツルメントします。これらには、Remote Configuration 用の Datadog Agent が必要です。

これらを有効にするには、上記の DDOT SDK の環境変数に次のような変数を追加します。

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

機能、最小バージョン、および要件については、[機能の互換性][13]を参照します。

## 確認{#verify}

1. OpenTelemetry SDK の有効な構成を確認します。DDOT SDK では、[スタートアップログ][14]を使用します。
2. トラフィックを生成してから、サービスのトレースを [[Trace Explorer][15]](トレースエクスプローラー)で、メトリクスを [[Metrics Explorer][16]](メトリクスエクスプローラー)で、ログを [[Log Explorer][17]](ログエクスプローラー)で確認します。

テレメトリの欠落やその他の問題については、[アプリケーションインスツルメンテーションのトラブルシューティング][18]を参照します。

## 関連記事 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/orchestrion
[6]: /ja/tracing/guide/orchestrion_dockerfile/
[7]: /ja/opentelemetry/instrument/configuration/
[8]: /ja/profiler/enabling/?prog_lang=go
[9]: /ja/database_monitoring/connect_dbm_and_apm/
[10]: /ja/data_streams/
[11]: /ja/tracing/live_debugger/
[12]: /ja/tracing/trace_collection/dynamic_instrumentation/
[13]: /ja/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[14]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[15]: /ja/tracing/trace_explorer/
[16]: /ja/metrics/explorer/
[17]: /ja/logs/explorer/
[18]: /ja/opentelemetry/instrument/troubleshooting/
[41]: /ja/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp