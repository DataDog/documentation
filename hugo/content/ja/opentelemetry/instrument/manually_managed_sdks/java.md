---
description: DDOT SDK Java エージェントまたはアップストリームの OpenTelemetry SDK Java エージェントを JVM にアタッチし、環境変数で設定して、OTLP
  経由でトレース、メトリクス、ログを送信します。
further_reading:
- link: /opentelemetry/instrument/code_based_instrumentation/
  tag: ドキュメント
  text: OpenTelemetry API を使用してカスタムスパンを作成する
- link: /opentelemetry/instrument/configuration/
  tag: ドキュメント
  text: OpenTelemetry 環境変数のサポート
- link: https://opentelemetry.io/docs/zero-code/java/agent/
  tag: 外部サイト
  text: OpenTelemetry Java エージェント
title: OpenTelemetry を使用して Java アプリケーションをインストルメント化する
---
## 概要 {#overview}

`-javaagent` を使用して、OpenTelemetry SDK の Java エージェントを JVM にアタッチし、Java アプリケーションをインストルメント化します。Java エージェントは、コードを変更せずに、サポートされているフレームワークやライブラリをインストルメント化します。トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。

- **DDOT SDK for Java** (プレビュー): OTLP エクスポートと OpenTelemetry セマンティック規約を有効にする環境変数を備えた `dd-java-agent` JAR。[Datadog 固有の機能](#enable-datadog-specific-capabilities) が追加されます。
- **アップストリームの OpenTelemetry SDK for Java**: OpenTelemetry プロジェクトの `opentelemetry-javaagent` JAR。

## インストールと実行 {#install-and-run}

<span id="prerequisites"></span>

{{< tabs >}}
{{% tab "DDOT SDK" %}}

**前提条件**

- A [supported Java runtime][30].
- DDOT SDK for Java:
  - **最小バージョン**: v1.68.0。例のダウンロードコマンドは最新バージョンを取得します。
  - **サポートされているプロトコル**: `http/protobuf` (デフォルト)、`grpc`、`http/json`
- アプリケーションが到達可能な OTLP レシーバー。Datadog は、プレビュー版の [DDOT Collector][31] を推奨しています。[アップストリームの OpenTelemetry Collector][32] も使用できます。OpenTelemetry SDK と OpenTelemetry Collector は個別に選択します。
- 推奨: Live Debugger や Continuous Profiler などの [DDOT SDK のアドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons)。


[30]: /ja/tracing/trace_collection/compatibility/java/
[31]: /ja/opentelemetry/setup/ddot_collector/
[32]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` と `<DATADOG_AGENT_HOST>` のプレースホルダー、および `my-app.jar` を、それぞれの値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta

   # Activate DDOT SDKs: OTLP export, OpenTelemetry APIs, and OpenTelemetry semantics
   export OTEL_TRACES_EXPORTER=otlp
   export DD_TRACE_OTEL_ENABLED=true
   export DD_TRACE_OTEL_SEMANTICS_ENABLED=true
   export DD_METRICS_OTEL_ENABLED=true
   export DD_LOGS_OTEL_ENABLED=true

   # Let the OpenTelemetry Collector compute the RED metrics
   export OTEL_TRACES_SPAN_METRICS_ENABLED=false

   # Recommended: add the trace and span IDs to application logs, for trace-log correlation
   export DD_LOGS_INJECTION=true

   # Recommended: the Datadog Agent deployed alongside the OpenTelemetry setup, for the Datadog-specific capabilities
   export DD_AGENT_HOST=<DATADOG_AGENT_HOST>
   ```

2. DDOT SDK Java エージェントをダウンロードします:

   ```shell
   curl -Lo dd-java-agent.jar 'https://dtdg.co/latest-java-tracer'
   ```

3. DDOT SDK Java エージェントを使用してアプリケーションを起動します:

   ```shell
   java -javaagent:./dd-java-agent.jar -jar my-app.jar
   ```

DDOT SDK と `DD_LOGS_OTEL_ENABLED=true` を有効にする 4 つの変数を保持します。

`DD_LOGS_INJECTION=true` を使用すると、DDOT SDK はアプリケーションが書き込むログにトレース ID とスパン ID を追加します。ファイルまたは標準出力から収集されたログは、トレースと関連付けられます。`datadog.log.source` リソース属性は、これらのログを解析する Datadog の [ログ統合パイプライン][1] を有効にします。Kubernetes では、代わりに `resource.opentelemetry.io/datadog.log.source` ポッドアノテーションで設定できます。

`DD_LOGS_OTEL_ENABLED=true` を使用すると、DDOT SDK for Java は、アプリケーションが OpenTelemetry Logs API で出力するログを OTLP 経由でエクスポートします。Log4j 2、Logback、または `java.util.logging` イベントはエクスポートされません。それらは、ログインジェクションを使用して、標準出力またはファイルから収集します。

[1]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines

Datadog Agent は、Datadog 固有の機能のみを提供します。Datadog Agent をデプロイするかどうかにかかわらず、トレース、メトリクス、ログは OpenTelemetry Collector に送信されます。[アドオン用の Datadog Agent](/opentelemetry/instrument/ddot_sdks/#the-datadog-agent-for-the-add-ons) を参照します。

{{% /tab %}}
{{% tab "Upstream OpenTelemetry SDK" %}}

**前提条件**

- [アップストリームの OpenTelemetry SDK Java エージェントがサポートする][33] Java ランタイム。
- アプリケーションから到達可能な OTLP レシーバー。Datadog は、プレビュー版の [DDOT Collector][34] を推奨しています。[アップストリームの OpenTelemetry Collector][35] も使用できます。OpenTelemetry SDK と OpenTelemetry Collector は個別に選択します。


[33]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/blob/main/docs/supported-libraries.md#jvms-and-operating-systems
[34]: /ja/opentelemetry/setup/ddot_collector/
[35]: /ja/opentelemetry/setup/collector_exporter/

1. 環境変数を設定します。`my-service`、リソース属性、`<OTEL_COLLECTOR_HOST>` のプレースホルダー、および `my-app.jar` を、それぞれの値に置き換えます。

   ```shell
   # Core configuration: service identity, log source, and OTLP export to the OpenTelemetry Collector
   export OTEL_SERVICE_NAME=my-service
   export OTEL_RESOURCE_ATTRIBUTES=deployment.environment.name=production,service.version=1.0.0,datadog.log.source=java
   export OTEL_EXPORTER_OTLP_ENDPOINT=http://<OTEL_COLLECTOR_HOST>:4318
   export OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE=delta
   ```

2. アップストリームの OpenTelemetry SDK Java エージェントをダウンロードします:

   ```shell
   curl -Lo opentelemetry-javaagent.jar 'https://github.com/open-telemetry/opentelemetry-java-instrumentation/releases/latest/download/opentelemetry-javaagent.jar'
   ```

3. アップストリームの OpenTelemetry SDK Java エージェントを使用してアプリケーションを起動します:

   ```shell
   java -javaagent:./opentelemetry-javaagent.jar -jar my-app.jar
   ```

{{% /tab %}}
{{< /tabs >}}

DDOT SDK とアップストリームの OpenTelemetry SDK を切り替えるには、JAR と DDOT SDK の変数を変更します。コア設定と OpenTelemetry API のインストルメンテーションはそのまま維持されます。

### コンテナおよびアプリケーションサーバー {#containers-and-application-servers}

- **コンテナ**: Dockerfile またはコンテナ仕様で、`ENV` を使用して同じ環境変数を設定します。ビルド時に JAR をダウンロードし、起動コマンドまたは `JAVA_TOOL_OPTIONS` に `-javaagent` を追加します。
- **アプリケーションサーバー**: サーバーが指定する方法で `-javaagent` を渡します。たとえば、Tomcat には `CATALINA_OPTS`、Spring Boot には `JAVA_OPTS` を使用します。サーバー固有の手順については、[Java SDK を JVM に追加する][4]を参照します。これらは両方の Java エージェントに適用されます。

## 設定 {#configure}

DDOT SDK とアップストリームの OpenTelemetry SDK for Java はどちらも、`OTEL_EXPORTER_OTLP_PROTOCOL` (デフォルトは `http/protobuf`)、`OTEL_PROPAGATORS`、`OTEL_TRACES_SAMPLER` などの標準的な OpenTelemetry 環境変数を読み取ります。DDOT SDK は、環境変数またはシステムプロパティで設定します。[環境変数リファレンス][5]を参照してください。

### ランタイムメトリクス {#runtime-metrics}

DDOT SDK for Java は、JVM ランタイムメトリクスをアプリケーションメトリクスと同じエクスポートで OTLP 経由で送信します。これらは、`jvm.memory.used` や `jvm.gc.duration` など、OpenTelemetry セマンティック規約の名前を使用します。これらはデフォルトで有効です (`DD_RUNTIME_METRICS_ENABLED`)。[OpenTelemetry ランタイムメトリクス][41]を参照します。

Tomcat や Kafka の JMX メトリクスなどの JMXFetch 統合メトリクスは、DogStatsD 経由で Datadog Agent に送信されます。Datadog Agent の UDP ポート 8125 にワークロードからアクセスできる状態を維持してください。

## Datadog固有の機能を有効にする {#enable-datadog-specific-capabilities}

DDOT SDK for Java では、次のような Datadog 固有の機能を使用できます。

- [Continuous Profiler][6]: CPU、メモリ、ロックのプロファイル。Datadog Agent が必要です。
- [SQL query-level Database Monitoring][7]: データベースクエリと、そのクエリを実行するトレースを関連付けます。
- [Data Streams Monitoring][8]: キューとストリームのエンドツーエンドのレイテンシーとスループット。Datadog Agent が必要です。
- [Live Debugger][9] と [Dynamic Instrumentation][10]: 再デプロイせずに、Datadog UI から実行中のコードを検査し、インストルメント化します。これらには Remote Configuration 用の Datadog Agent が必要です。

これらを有効にするには、上記の DDOT SDK 環境変数に次のような変数を追加します。

```shell
# Continuous Profiler
export DD_PROFILING_ENABLED=true

# SQL query-level Database Monitoring: service passes the service name to the database,
# full also passes the trace context, disabled turns propagation off
export DD_DBM_PROPAGATION_MODE=service

# Data Streams Monitoring
export DD_DATA_STREAMS_ENABLED=true
```

各機能、最小バージョン、要件については、[Feature Compatibility][11]を参照します。

## 検証 {#verify}

1. OpenTelemetry SDK に実際に適用されている設定を確認します。DDOT SDK を使用する場合は、[起動ログ][12]を確認します。
2. トラフィックを生成し、[Trace Explorer](トレースエクスプローラー) の[Trace Explorer][13]でサービスのトレースを、[Metrics Explorer](メトリクスエクスプローラー) の[Metrics Explorer][14]でメトリクスを、[Log Explorer](ログエクスプローラー) の[Log Explorer][15]でログを見つけます。

テレメトリの欠落やその他の問題については、[アプリケーションのインストルメンテーションのトラブルシューティング][16]を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[4]: /ja/tracing/trace_collection/dd_libraries/java/#add-the-java-sdk-to-the-jvm
[5]: /ja/opentelemetry/instrument/configuration/
[6]: /ja/profiler/enabling/?prog_lang=java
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