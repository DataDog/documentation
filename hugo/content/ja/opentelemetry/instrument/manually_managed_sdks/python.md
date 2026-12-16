---
description: Python 用 DDOT SDK またはアップストリームの OpenTelemetry SDK for Python をインストールし、ランチャーでアプリケーションを起動して環境変数で設定を行い、OTLP
  経由でトレース、メトリクス、ログを送信します。
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: ドキュメント
  text: OpenTelemetry API を使用してカスタムスパンを作成する
- link: /opentelemetry/instrument/configuration/
  tag: ドキュメント
  text: OpenTelemetry 環境変数のサポート
- link: https://opentelemetry.io/docs/zero-code/python/
  tag: 外部サイト
  text: OpenTelemetry Python のゼロコード・インストルメンテーション
title: OpenTelemetry を使用した Python アプリケーションのインストルメンテーション
---
## 概要 {#overview}

Python 用 OpenTelemetry SDK をインストールし、OpenTelemetry SDK のランチャーでアプリケーションを起動して、Python アプリケーションをインストルメントします。OpenTelemetry SDK は、コードを変更することなく、サポートされているフレームワークやライブラリをインストルメントします。トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。

- **Python 用 DDOT SDK** (プレビュー): `ddtrace` パッケージで、`ddtrace-run` を使用して起動し、OTLP エクスポートと OpenTelemetry セマンティック規約を有効にする環境変数を設定します。[Datadog 固有の機能](#enable-datadog-specific-capabilities)が追加されます。
- **アップストリームの OpenTelemetry SDK for Python**: OpenTelemetry プロジェクトの `opentelemetry-distro` パッケージで、`opentelemetry-instrument` を使用して起動します。

## インストールと実行{#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**前提条件**

- A [supported Python runtime][30].
- Python 用 DDOT SDK:
  - **最小バージョン**: v4.17.0。`pip install` で最新バージョンを取得します。
  - **サポートされているプロトコル**: `http/protobuf`、`http/json`、`grpc`。例のように、`OTEL_EXPORTER_OTLP_PROTOCOL` を明示的に設定します。`ddtrace` のデフォルトは、トレースの場合は `http/protobuf` ですが、メトリクスとログの場合は `grpc` です。`grpc` 経由でポート 4318 などの HTTP エンドポイントにメトリクスとログをエクスポートすると、エラーが表示されずに失敗します。
  <!-- Update when ddtrace 4.18.0 is generally available (the fix is in v4.18.0rc1, as of 2026-12-08): http/protobuf becomes the default for every signal. Then drop the explanation above and the comment on OTEL_EXPORTER_OTLP_PROTOCOL in the example, and consider 4.18.0 as the minimum version. -->
- アプリケーションから到達可能な OTLP レシーバー。Datadog は、プレビュー版である [DDOT Collector][31] を推奨しています。[アップストリームの OpenTelemetry Collector][32] も使用可能です。OpenTelemetry SDK と OpenTelemetry Collector は、それぞれ独立して選択します。
- 推奨: Live Debugger や Continuous Profiler などの [DDOT SDK アドオン用 Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)。


[30]: /ja/tracing/trace_collection/compatibility/python/
[31]: /ja/opentelemetry/setup/ddot_collector/
[32]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` および `<DATADOG_AGENT_HOST>` のプレースホルダー、そして `app.py` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   # Required: ddtrace exports metrics and logs over grpc by default
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Logs: collect them from the standard output, with the trace and span IDs added for trace-log correlation.
   # OTLP logs export stays off: it would also export the `logging` module's logs, which would duplicate the standard output.
   export DD_LOGS_INJECTION=true
   export DD_LOGS_OTEL_ENABLED=false

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. OTLP メトリクス用の OpenTelemetry パッケージと Python 用 DDOT SDK をインストールします:

   ```shell
   pip install "ddtrace[opentelemetry]"
   ```

3. DDOT SDK を使用してアプリケーションを起動します:

   ```shell
   ddtrace-run python app.py
   ```

DDOT SDK を有効にする 4 つの変数を保持してください。`opentelemetry` extra は、Python 用 DDOT SDK がメトリクスに使用する OpenTelemetry SDK および OTLP エクスポーターパッケージをインストールします。

`DD_LOGS_INJECTION=true` を使用すると、DDOT SDK はアプリケーションが書き込むログにトレース ID とスパン ID を追加します。ファイルまたは標準出力から収集されたログは、トレースと関連付けられます。`datadog.log.source` リソース属性は、これらのログを解析する Datadog [ログ統合パイプライン][1] を有効にします。Kubernetes では、代わりに `resource.opentelemetry.io/datadog.log.source` ポッドアノテーションを使用して設定できます。

この例を実行する前に、[ファイルまたは標準出力からの収集を構成][90] します。OTLP のみのログ収集を行う場合は、代わりに `DD_LOGS_OTEL_ENABLED=true` を設定します。

[90]: /ja/opentelemetry/config/log_collection/

[1]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Datadog Agent は、Datadog 固有の機能のみを提供します。Datadog Agent をデプロイするかどうかにかかわらず、トレース、メトリクス、およびログは OpenTelemetry Collector に送信されます。[アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) を参照してください。

**OTLP メトリクス**: アプリケーションが最初に OpenTelemetry API をインポートする際に、Python 用 DDOT SDK がこれらをセットアップします。アプリケーションで OpenTelemetry API を使用していない場合は、起動時にインポートします:

```python
import opentelemetry.metrics  # noqa: F401
```


{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**前提条件**

- [アップストリームの OpenTelemetry SDK for Python がサポートする][33] Python ランタイム。
- アプリケーションから到達可能な OTLP レシーバー。Datadog は、プレビュー版である [DDOT Collector][34] を推奨しています。[アップストリームの OpenTelemetry Collector][35] も使用可能です。OpenTelemetry SDK と OpenTelemetry Collector は、それぞれ独立して選択します。


[33]: https://github.com/open-telemetry/opentelemetry-python#python-version-support
[34]: /ja/opentelemetry/setup/ddot_collector/
[35]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` プレースホルダー、および `app.py` を実際の値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=python
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Export the logs of the Python logging module over OTLP
   export OTEL_PYTHON_LOGGING_AUTO_INSTRUMENTATION_ENABLED=true
   ```

2. アップストリームの OpenTelemetry SDK for Python と依存パッケージ用のインストルメンテーションライブラリをインストールします:

   ```shell
   pip install opentelemetry-distro opentelemetry-exporter-otlp
   opentelemetry-bootstrap -a install
   ```

3. アップストリームの OpenTelemetry SDK を使用してアプリケーションを起動します:

   ```shell
   opentelemetry-instrument python app.py
   ```

アップストリームの OpenTelemetry SDK for Python は、デフォルトで `grpc` を使用します。この例では、OTLP HTTP ポートである 4318 に合わせて `OTEL_EXPORTER_OTLP_PROTOCOL=http/protobuf` を設定しています。

{{% /tab %}}
{{< /tabs >}}

DDOT SDK とアップストリームの OpenTelemetry SDK を切り替えるには、インストールされているパッケージ、ランチャー、および DDOT SDK の変数を変更します。コア設定と OpenTelemetry API のインストルメンテーションはそのまま維持されます。

### コンテナ {#containers}

Dockerfile またはコンテナ仕様で、`ENV` を使用して同じ環境変数を設定します。ビルド時にパッケージをインストールし、起動コマンドの先頭にランチャーを指定します(例: `CMD ["ddtrace-run", "python", "app.py"]`)。

## 設定 {#configure}

DDOT SDK とアップストリームの OpenTelemetry SDK for Python はどちらも、`OTEL_PROPAGATORS` や `OTEL_TRACES_SAMPLER` などの標準的な OpenTelemetry 環境変数を読み取ります。DDOT SDK は環境変数で構成します。[環境変数リファレンス][4]を参照してください。

### ランタイムメトリクス {#runtime-metrics}

DDOT SDK for Python は、そのランタイムメトリクス (`DD_RUNTIME_METRICS_ENABLED=true`) を OTLP 経由ではなく、UDP ポート 8125 で DogStatsD を通じて Datadog Agent に送信します。[OpenTelemetry ランタイムメトリクス][92] を参照してください。

<!-- Update when ddtrace 4.18.0 is generally available (OTLP runtime metrics are in v4.18.0rc1, as of 2026-12-08): with DD_RUNTIME_METRICS_ENABLED=true and DD_METRICS_OTEL_ENABLED=true, runtime metrics go over OTLP with OpenTelemetry names (cpython.gc.*, process.*). Replace this paragraph like the other language pages. -->

## Datadog 固有の機能の有効化 {#enable-datadog-specific-capabilities}

DDOT SDK for Python では、以下のような Datadog 固有の機能を使用できます。

- [Continuous Profiler][5]: CPU、メモリ、およびロックのプロファイル。Datadog Agent が必要です。
- [SQL query-level Database Monitoring][6]: データベースクエリと、そのクエリを実行したトレースを関連付けます。
- [Data Streams Monitoring][7]: キューとストリームのエンドツーエンドのレイテンシーとスループット。Datadog Agent が必要です。
- [Live Debugger][8] および [Dynamic Instrumentation][9]: 再デプロイせずに、Datadog UI から実行中のコードを調査し、インストルメントできます。これらには、Remote Configuration 用の Datadog Agent が必要です。

これらを有効にするには、上記の DDOT SDK 環境変数に以下のような変数を追加します:

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

機能、最小バージョン、および要件については、[Feature Compatibility][10] を参照してください。

## 検証 {#verify}

1. OpenTelemetry SDK で実際に適用されている設定を確認します。DDOT SDK を使用して `ddtrace-run --info` を実行し、[起動ログ][11] を確認します。
2. トラフィックを生成し、[Trace Explorer][12] でそのサービスのトレースを、[Metrics Explorer][13] でメトリクスを、[Log Explorer][14] でログを見つけます。

テレメトリの欠落やその他の問題については、[Troubleshoot application instrumentation][15] を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /ja/opentelemetry/instrument/configuration/
[5]: /ja/profiler/enabling/?prog_lang=python
[6]: /ja/database_monitoring/connect_dbm_and_apm/
[7]: /ja/data_streams/
[8]: /ja/tracing/live_debugger/
[9]: /ja/tracing/trace_collection/dynamic_instrumentation/
[10]: /ja/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[11]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[12]: /ja/tracing/trace_explorer/
[13]: /ja/metrics/explorer/
[14]: /ja/logs/explorer/
[15]: /ja/opentelemetry/instrument/troubleshooting/
[92]: /ja/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp