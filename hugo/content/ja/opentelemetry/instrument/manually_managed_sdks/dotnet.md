---
description: .NET 用 DDOT SDK またはアップストリームの .NET 用 OpenTelemetry SDK をインストールし、.NET ランタイムに読み込み、環境変数で設定し、OTLP
  経由でトレース、メトリクス、ログを送信します。
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: ドキュメント
  text: OpenTelemetry API を使用したカスタムスパンの作成
- link: /opentelemetry/instrument/configuration/
  tag: ドキュメント
  text: OpenTelemetry 環境変数のサポート
- link: https://opentelemetry.io/docs/zero-code/dotnet/
  tag: 外部サイト
  text: OpenTelemetry .NET ゼロコードインストルメンテーション
title: OpenTelemetry を使用した .NET アプリケーションのインストルメンテーション
---
## 概要 {#overview}

.NET 用 OpenTelemetry SDK をインストールし、環境変数を使用して CLR プロファイラーとして .NET ランタイムに読み込むことで、.NET アプリケーションをインストルメントします。OpenTelemetry SDK は、コードを変更せずに、サポートされているフレームワークやライブラリをインストルメントします。トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。

- **.NET 用 DDOT SDK** (プレビュー): OTLP エクスポートと OpenTelemetry セマンティック規約を有効にする環境変数とともに使用する `datadog-dotnet-apm` パッケージ。[Datadog 固有の機能](#enable-datadog-specific-capabilities)が追加されます。
- **アップストリームの .NET 用 OpenTelemetry SDK**: OpenTelemetry プロジェクトによる .NET 自動インストルメンテーションです。

このページでは、Linux 上の .NET (Core) および .NET 5 以降のアプリケーションについて説明します。Windows については、[Windows](#windows)を参照してください。

## インストールと実行{#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**前提条件**

- A [supported .NET runtime][30].
- .NET 用 DDOT SDK: 
  - **最小バージョン**: v3.55.0。この例では v3.59.0 を使用しています。
  - **サポートされているプロトコル**: `http/protobuf` (v3.58.0 以降のデフォルト)、`http/json` (v3.55.0 から v3.57.x までのデフォルト)
- アプリケーションから到達可能な OTLP レシーバー。Datadog は、プレビュー版の [DDOT Collector][31] を推奨します。[アップストリームの OpenTelemetry Collector][32] も使用できます。OpenTelemetry SDK と OpenTelemetry Collector は、それぞれ個別に選択します。
- 推奨: Live Debugger や Continuous Profiler などの [DDOT SDK アドオン用 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)。

この例では、Linux x64 パッケージをインストールします。


[30]: /ja/tracing/trace_collection/compatibility/dotnet-core/
[31]: /ja/opentelemetry/setup/ddot_collector/
[32]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` と `<DATADOG_AGENT_HOST>` のプレースホルダー、および `MyApp.dll` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics (the DDOT SDK computes them too by default)
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `ILogger` logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. .NET 用 DDOT SDK をダウンロードしてインストールします: 

   ```shell
   DDOT_SDK_VERSION=3.59.0
   curl -Lo datadog-dotnet-apm.tar.gz "https://github.com/DataDog/dd-trace-dotnet/releases/download/v${DDOT_SDK_VERSION}/datadog-dotnet-apm-${DDOT_SDK_VERSION}.tar.gz"
   sudo mkdir -p /opt/datadog
   sudo tar -C /opt/datadog -xzf datadog-dotnet-apm.tar.gz
   sudo /opt/datadog/createLogPath.sh
   ```

3. DDOT SDK を .NET ランタイムに読み込みます: 

   ```shell
   export CORECLR_ENABLE_PROFILING=1
   export CORECLR_PROFILER={846F5F1C-F9AE-4B07-969E-05C26BC060D8}
   export CORECLR_PROFILER_PATH=/opt/datadog/Datadog.Trace.ClrProfiler.Native.so
   export DD_DOTNET_TRACER_HOME=/opt/datadog
   ```

4. アプリケーションを起動します: 

   ```shell
   dotnet MyApp.dll
   ```

DDOT SDK を有効にする 4 つの変数を保持します。その他のアーキテクチャやディストリビューション (`.deb`、`.rpm`、musl、arm64) では、[リリースページ](https://github.com/DataDog/dd-trace-dotnet/releases)から DDOT SDK パッケージを取得します。Alpine などの musl ベースのディストリビューションでは、`CORECLR_PROFILER_PATH` は `linux-musl-x64` ディレクトリを指します。

`DD_LOGS_INJECTION=true` を使用すると、DDOT SDK はアプリケーションが書き込むログにトレース ID とスパン ID を追加します。ファイルまたは標準出力から収集されたログは、トレースと関連付けられます。`datadog.log.source` リソース属性は、これらのログを解析する Datadog の [ログ統合パイプライン][1] を有効にします。Kubernetes では、代わりに `resource.opentelemetry.io/datadog.log.source` ポッドアノテーションで設定できます。

**なぜ `DD_LOGS_OTEL_ENABLED=false`** を使用するのか: `DD_LOGS_OTEL_ENABLED=true`DDOT SDK for .NET は、通常の出力に加えて、`ILogger` ログも OTLP 経由でエクスポートします。標準出力も収集している場合、同じログが 2 回 Datadog に到達します。OTLP ログのエクスポートをオフにすると、各ログ行は標準出力を通じて 1 回だけ Datadog に到達します。これには、`DD_LOGS_INJECTION=true` が追加するトレース ID とスパン ID が含まれます。

[1]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Datadog Agent は、Datadog 固有の機能のみを提供します。Datadog Agent をデプロイするかどうかにかかわらず、トレース、メトリクス、ログは OpenTelemetry Collector に送信されます。[アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)を参照してください。

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**前提条件**

- [アップストリームの OpenTelemetry .NET 自動インストルメンテーションがサポートする][33] .NET ランタイム。
- アプリケーションから到達可能な OTLP レシーバー。Datadog は、プレビュー版の [DDOT Collector][34] を推奨します。[アップストリームの OpenTelemetry Collector][35] も使用できます。OpenTelemetry SDK と OpenTelemetry Collector は、それぞれ個別に選択します。


[33]: https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/blob/main/docs/README.md#compatibility
[34]: /ja/opentelemetry/setup/ddot_collector/
[35]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` プレースホルダー、および `MyApp.dll` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=csharp
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

2. アップストリームの .NET 用 OpenTelemetry SDK (自動インストルメンテーション) をダウンロードしてインストールします: 

   ```shell
   OTEL_DOTNET_AUTO_VERSION=v1.20.0
   curl -sSfL "https://github.com/open-telemetry/opentelemetry-dotnet-instrumentation/releases/download/${OTEL_DOTNET_AUTO_VERSION}/otel-dotnet-auto-install.sh" -o otel-dotnet-auto-install.sh
   VERSION="${OTEL_DOTNET_AUTO_VERSION}" sh ./otel-dotnet-auto-install.sh
   ```

3. アップストリームの OpenTelemetry SDK を .NET ランタイムに読み込みます: 

   ```shell
   chmod +x "$HOME/.otel-dotnet-auto/instrument.sh"
   . "$HOME/.otel-dotnet-auto/instrument.sh"
   ```

4. アプリケーションを起動します: 

   ```shell
   dotnet MyApp.dll
   ```

インストーラーを実行する前に検証するには、[OpenTelemetry のドキュメント](https://opentelemetry.io/docs/zero-code/dotnet/)を参照してください。

{{% /tab %}}
{{< /tabs >}}

DDOT SDK とアップストリームの OpenTelemetry SDK を切り替えるには、インストールする OpenTelemetry SDK、それを .NET ランタイムに読み込む変数、および DDOT SDK の変数を変更します。コア設定と OpenTelemetry API インストルメンテーションは変わりません。

### コンテナ {#containers}

Dockerfile またはコンテナ仕様で、`ENV` を使用して同じ環境変数を設定します。ビルド時に OpenTelemetry SDK をインストールします。OpenTelemetry SDK を .NET ランタイムに読み込む変数を、コンテナの環境内に保持します。アップストリームの OpenTelemetry SDK では、[OpenTelemetry .NET ドキュメント][6] に記載されている、`instrument.sh` が設定する変数を設定します。

### Windows {#windows}

Windows では、[Datadog SDK for .NET][7] のインストール手順に従い、MSI パッケージを使用して .NET 用 DDOT SDK をインストールします。次に、コア設定と、上記の DDOT SDK を有効にする変数を設定します。アップストリームの OpenTelemetry SDK for .NET では、その PowerShell モジュール `OpenTelemetry.DotNet.Auto.psm1` を使用します。[OpenTelemetry .NET ドキュメント][6] を参照します。

## 設定 {#configure}

DDOT SDK とアップストリームの OpenTelemetry SDK for .NET はどちらも、`OTEL_EXPORTER_OTLP_PROTOCOL`、`OTEL_PROPAGATORS`、`OTEL_TRACES_SAMPLER` などの標準的な OpenTelemetry 環境変数を読み取ります。DDOT SDK は環境変数で設定します。[環境変数のリファレンス][8] を参照してください。

### ランタイムメトリクス {#runtime-metrics}

OpenTelemetry セマンティック規約に準拠した名前で .NET ランタイムメトリクスを OTLP 経由でエクスポートするには、`DD_RUNTIME_METRICS_ENABLED=true` を設定します。これは .NET 6 以降で動作します。[OpenTelemetry ランタイムメトリクス][41] を参照してください。

## Datadog 固有の機能の有効化 {#enable-datadog-specific-capabilities}

DDOT SDK for .NET を使用すると、以下のような Datadog 固有の機能を利用できます。

- [Continuous Profiler][9]: CPU、メモリ、ロックのプロファイル。Datadog Agent が必要です。
- [SQL query-level Database Monitoring][10]: データベースクエリと、それを実行するトレースを関連付けます。
- [Data Streams Monitoring][11]: キューとストリームのエンドツーエンドのレイテンシーとスループット。Datadog Agent が必要です。
- [Live Debugger][12] および [Dynamic Instrumentation][13]: 再デプロイなしで、Datadog UI から実行中のコードを検査およびインスツルメントします。これらには、Remote Configuration のために Datadog Agent が必要です。

これらを有効にするには、上記の DDOT SDK 環境変数に次のような変数を追加します。

```shell
# Continuous Profiler (Linux x64)
export LD_PRELOAD="/opt/datadog/continuousprofiler/Datadog.Linux.ApiWrapper.x64.so${LD_PRELOAD:+:$LD_PRELOAD}"
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

機能、最小バージョン、および要件については、[Feature Compatibility][14] を参照してください。

## 確認 {#verify}

1. OpenTelemetry SDK の有効な構成を確認します。DDOT SDK では、[起動ログ][15] を使用します。
2. トラフィックを生成し、[Trace Explorer][16] でサービスのトレースを、[Metrics Explorer][17] でメトリクスを、[Log Explorer][18] でログを見つけます。

テレメトリが欠落している場合やその他の問題については、[Troubleshoot application instrumentation][19] を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[6]: https://opentelemetry.io/docs/zero-code/dotnet/
[7]: /ja/tracing/trace_collection/dd_libraries/dotnet-core/#install-the-sdk
[8]: /ja/opentelemetry/instrument/configuration/
[9]: /ja/profiler/enabling/?prog_lang=dot_net
[10]: /ja/database_monitoring/connect_dbm_and_apm/
[11]: /ja/data_streams/
[12]: /ja/tracing/live_debugger/
[13]: /ja/tracing/trace_collection/dynamic_instrumentation/
[14]: /ja/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[15]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[16]: /ja/tracing/trace_explorer/
[17]: /ja/metrics/explorer/
[18]: /ja/logs/explorer/
[19]: /ja/opentelemetry/instrument/troubleshooting/
[41]: /ja/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp