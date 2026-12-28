---
algolia:
  tags:
  - otel custom instrumentation
aliases:
- /ja/opentelemetry/instrument/dd_sdks/
- /ja/opentelemetry/instrument/dd_otel_sdks/
- /ja/opentelemetry/instrument/ddot_sdks/otlp_trace_export/
- /ja/opentelemetry/instrument/dd_sdks/otlp_trace_export/
- /ja/opentelemetry/instrument/dd_otel_sdks/otlp_trace_export/
description: OpenTelemetry API、OTLP、および Datadog 固有の追加機能をサポートする、Datadog 版の OpenTelemetry
  SDK である DDOT SDK を使用します。
further_reading:
- link: /opentelemetry/compatibility/
  tag: ドキュメント
  text: OpenTelemetry 機能の互換性
- link: /opentelemetry/setup/ddot_collector/
  tag: ドキュメント
  text: DDOT Collector
- link: https://www.datadoghq.com/blog/datadog-opentelemetry/
  tag: ブログ
  text: Datadog OpenTelemetry (DDOT) を使用して自分のペースで OpenTelemetry に移行
- link: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
  tag: 外部サイト
  text: OpenTelemetry Operator の自動インストルメンテーション
title: DDOT SDK の使用方法
---
{{< callout header="false" btn_hidden="true" >}}
DDOT SDK はプレビュー版です。
{{< /callout >}}

DDOT SDK は、Datadog 版の OpenTelemetry SDK です。これらは、OpenTelemetry セマンティック規約に従ったトレース、メトリクス、ログを OTLP 経由で出力します。これらは標準の OpenTelemetry 構成およびデプロイツールを使用し、Datadog 固有の機能を追加します。DDOT SDK は、Java、.NET、Node.js、Python、および Go で利用可能です。

DDOT SDK は、Live Debugger、Dynamic Instrumentation、SQL クエリレベルの Database Monitoring、Data Streams Monitoring、Continuous Profiler などの機能を追加します。一部の機能には Datadog Agent が必要です。その他の機能と要件については、[機能の互換性][8] を参照します。

## 前提条件 {#prerequisites}

DDOT SDK をサービスにインストールしてアタッチし、テレメトリを Datadog に転送する、到達可能な OTLP 互換レシーバーを用意します。Datadog では、[DDOT Collector][export-2] の使用を推奨しています。DDOT SDK は、[アップストリームの OpenTelemetry Collector][export-3] とも連携します。

## デプロイメント方法 {#deployment-methods}

DDOT SDK は、アップストリームの OpenTelemetry SDK と同じ方法でインストールします。アップストリームの OpenTelemetry SDK で利用可能なインストール方法は、OpenTelemetry Operator による注入や、アプリケーションのビルド時またはデプロイ時のインストールを含め、すべて DDOT SDK でも使用できます。

| 環境 | 方法 | 動作 |
|---|---|---|
| Kubernetes | [OpenTelemetry Operator][9] | `Instrumentation` リソースで構成された自動インストルメンテーションイメージを注入します。|
| Kubernetes、その他のコンテナ、ホスト、またはサーバーレス | [SDK パッケージのインストール][5] | アプリケーションのビルド時またはデプロイ時に SDK をインストールします。|

### Kubernetes デプロイメント {#kubernetes-deployment}

OpenTelemetry Operator の `Instrumentation` リソースは、ワークロードに注入される SDK イメージを選択します。DDOT SDK イメージは、Java、Python、Node.js、および .NET のデフォルトのアップストリームイメージを置き換えます。

[DDOT Kubernetes インストールガイド][14] には、OpenTelemetry SDK インストルメンテーションイメージ、`Instrumentation` リソース、およびワークロードアノテーションが含まれています。既存の Operator または Collector のデプロイメントについては、[既存の構成を DDOT 用に適応させる][15] を参照します。OpenTelemetry Operator の概念と構成オプションについては、[OpenTelemetry Operator の自動インストルメンテーション][9] を参照します。

Go アプリケーションは、ビルド時に (通常は Dockerfile 内で) SDK とインストルメンテーションを組み込みます。DDOT Go の場合は、[Orchestrion][16] を使用します。アップストリームの OpenTelemetry Go SDK は、代わりに OpenTelemetry Go のコンパイル時インストルメンテーション (`otelc`) を使用します。OpenTelemetry Operator の `instrumentation.opentelemetry.io/inject-sdk` アノテーションはアプリケーションに構成を提供しますが、SDK はインストールしません。

### アプリケーションのインストール {#application-installation}

OpenTelemetry Operator を使用せずにインストールする場合は、[各言語のインストール手順][5] に従い、[以下の OpenTelemetry 構成](#configure-opentelemetry-mode-and-export)を適用して、OTLP テレメトリを Collector に送信します。一部の機能には Datadog Agent が必要なため、[機能の互換性][8] を参照します。

## Configure OTLP export {#configure-opentelemetry-mode-and-export}

DDOT SDK は、トレース、メトリクス、ログを OTLP 経由で OpenTelemetry Collector に送信します。Collector は、テレメトリを Datadog やその他の OTLP 互換バックエンドにエクスポートする前に、バッチ処理、エンリッチメント、ルーティングを行うことができます。これらのシグナルは Datadog Agent を経由しません。Datadog では、Live Debugger、Dynamic Instrumentation、Data Streams Monitoring、Continuous Profiler など、DDOT SDK の Datadog 固有の機能を利用するために、Collector と並行して Datadog Agent を実行することを推奨しています。Datadog Agent は、Remote Configuration をプロキシし、Live Debugger のスナップショット、Data Streams Monitoring のパスウェイ統計、プロファイルなど、これらの機能のデータを転送します。Datadog Agent は中核となる OpenTelemetry テレメトリを収集せず、トレース、メトリクス、ログは引き続き OTLP 経由で Collector に送信されます。言語サポートと機能要件については、[機能の互換性][8] を参照します。

### 言語サポート {#language-support}

言語を選択して、OTLP トレースエクスポートの最小 SDK バージョンとサポートされているプロトコルを確認します。

{{< programming-lang-wrapper langs="java,python,nodejs,go,.net" >}}

{{< programming-lang lang="java" >}}
- **最小バージョン**: v1.62.0
- **サポートされているプロトコル**: `http/protobuf` (デフォルト)、`grpc`、`http/json` (v1.65.0 以降)
{{< /programming-lang >}}

{{< programming-lang lang="python" >}}
- **最小バージョン**: v4.8.0
- **サポートされているプロトコル**: `http/protobuf` (v4.14.0 以降、デフォルト)、`http/json` (v4.14.0 より前はデフォルト)、`grpc` (v4.17.0 以降)
{{< /programming-lang >}}

{{< programming-lang lang="nodejs" >}}
- **最小バージョン**: v5.98.0
- **サポートされているプロトコル**: `http/json`
{{< /programming-lang >}}

{{< programming-lang lang="go" >}}
- **最小バージョン**: v2.8.0
- **サポートされているプロトコル**: `http/protobuf`
{{< /programming-lang >}}

{{< programming-lang lang=".net" >}}
- **最小バージョン**: v3.41.0
- **サポートされているプロトコル**: `http/protobuf` (v3.45.0 以降、v3.58.0 からデフォルト)、`http/json` (v3.58.0 より前はデフォルト)
{{< /programming-lang >}}

{{< /programming-lang-wrapper >}}

### OTLP エクスポートと OpenTelemetry セマンティクスの有効化 {#enable-otlp-trace-export}

Datadog SDK を DDOT SDK に切り替え、トレース、メトリクス、ログの OTLP エクスポート、OpenTelemetry API、および OpenTelemetry のトレースセマンティック規約を有効にするには、以下の環境変数を設定します。

```text
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
DD_LOGS_OTEL_ENABLED=true
```

別のアドレスにあるレシーバーにトレースを送信するには、`OTEL_EXPORTER_OTLP_ENDPOINT` またはトレース固有の `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` を設定します。DDOT Go バージョン 2.8.0 から 2.11.2 は `OTEL_EXPORTER_OTLP_ENDPOINT` を無視するため、これらのバージョンでは `OTEL_EXPORTER_OTLP_TRACES_ENDPOINT` (例: `http://<collector>:4318/v1/traces`) を設定するか、2.12.0 以降にアップグレードします。詳細は、[OTLP エクスポーターの設定][export-4] のドキュメントを参照します。シグナル固有の設定については、[OpenTelemetry API サポート][1] および [環境変数リファレンス][7] を参照します。

Datadog ログ統合パイプラインでログを解析させるには、`datadog.log.source` リソース属性を設定します。Kubernetes では、`resource.opentelemetry.io/datadog.log.source` ポッドアノテーションを使用します。[ログ統合パイプラインの有効化][22] を参照します。

### OpenTelemetryトレースセマンティクス {#opentelemetry-trace-semantics}

OpenTelemetry トレース規約を有効にするには、`DD_TRACE_OTEL_SEMANTICS_ENABLED=true` を設定します。HTTP クライアントおよびサーバーのインストルメンテーションには、以下のバージョン以降を使用します: 

| SDK | バージョン |
|---|---|
| Java | [1.68.0][export-15] |
| Python | [4.17.0][export-16] |
| Node.js | [5.110.0][export-17] |
| Go | [2.12.0][export-18] |
| .NET | [3.55.0][export-14] |

これらのバージョンは、HTTP インスツルメンテーションのベースラインを提供します。OTLP エクスポートのバージョンとプロトコルは、[言語サポート](#language-support)に記載されています。セマンティック規約の適用範囲はインスツルメンテーションによって異なるため、詳細はリンク先の SDK リリースノートを参照します。

### サンプリングとトレースメトリクス {#sampling-and-trace-metrics}

DDOT SDK は、OTLP エクスポートの前にサンプリングを適用し、スパンの `tracestate` にサンプリング確率を記録します。以下のバージョンと [互換性のあるレシーバー][export-8] を使用して、その確率からトレースメトリクスを推定します。

| DDOT SDK | OTLP スパンにサンプリング確率を記録するための最小バージョン |
| --- | --- |
| Java | [1.67.0][export-9] |
| Python | [4.15.0][export-10] |
| Node.js | [6.20.0][export-11] または [5.131.0][export-12] |
| Go | [2.11.0][export-13] |
| .NET | [3.55.0][export-14] |

## インスツルメンテーションの切り替え {#switch-instrumentation}

- **Datadog のセマンティクスとプロトコルを使用する Datadog SDK から:** インストール済みの SDK に [上記の OpenTelemetry 設定](#configure-opentelemetry-mode-and-export)を適用します。既存のインストール方法と意図的なインスツルメンテーション設定を維持します。Single Step Instrumentation (SSI) がインストールを管理している場合は、インジェクションやエクスポートの設定を変更する前に、[既存の設定を DDOT に適応させる][15] を参照します。
- **アップストリームの OpenTelemetry SDK から:** SDK パッケージ、自動インスツルメンテーションイメージ、またはビルド時のインスツルメンテーションを置き換えます。OpenTelemetry API のインスツルメンテーションと標準設定を維持し、SDK 固有のプロバイダー、プロセッサー、およびエクスポーターの設定を確認します。
- **アップストリームの OpenTelemetry SDK へ:** SDK パッケージまたは自動インスツルメンテーションイメージを変更するか、Go の場合はビルド時のインスツルメンテーションを変更します。OpenTelemetry API のインスツルメンテーションと標準設定は引き続き利用可能です。Datadog 固有の機能は利用できなくなり、Datadog 固有の API を使用するコードは変更が必要になる場合があります。

[既存の設定ガイド][15] では、これらの移行パスについて説明しています。

<span id="current-limitations"></span>

**注記**: `DD_TRACE_OTEL_SEMANTICS_ENABLED=true` は [DDOT SDK 構成](#enable-otlp-trace-export)の一部であるため、保持してください。この設定がない場合、SDK は DDOT SDK ではなくなり、トレースは `http.response.status_code` ではなく `http.status_code` のような Datadog セマンティクスを使用します。

## 機能の構成 {#configure-capabilities}

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/api_support/" >}}
    <h3>Use the OpenTelemetry API</h3>
    Create custom traces, metrics, and logs with OpenTelemetry APIs. Review support for your language and signal.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/instrument/ddot_sdks/instrumentation_libraries/" >}}
    <h3>Use OpenTelemetry instrumentation libraries</h3>
    Review which OpenTelemetry instrumentation libraries work with DDOT SDKs and how to avoid duplicate spans.
    {{< /nextlink >}}
    {{< nextlink href="/opentelemetry/config/environment_variable_support/" >}}
    <h3>Configure environment variables</h3>
    Review the OpenTelemetry SDK and OTLP exporter environment variables supported by DDOT SDKs.
    {{< /nextlink >}}
{{< /whatsnext >}}

### Continuous Profiler の有効化 {#enable-continuous-profiler}

DDOT SDK は、プロセス内の CPU、メモリ、およびロックのプロファイリングのために [Continuous Profiler][18] をサポートしており、Datadog SDK と同じ機能と構成を備えています。プロファイリングには、アプリケーションから到達可能な Datadog Agent が必要です。サポートは、言語、ランタイム、および SDK のバージョンによって異なります。[お使いの言語のプロファイラー設定手順][19] に従います。

[OTLP エクスポートを構成する](#configure-opentelemetry-mode-and-export)で説明されている設定を維持し、プロファイリングを有効にして、SDK の接続先を Datadog Agent の APM レシーバー (デフォルトではポート `8126`) に設定します: 

```text
DD_PROFILING_ENABLED=true
DD_AGENT_HOST=<DATADOG_AGENT_HOST>
```

`DD_AGENT_HOST`の代わりに`DD_TRACE_AGENT_URL`を使用できます。Datadog Agent には、プロファイリング固有の構成は必要ありません。

[OpenTelemetry プロファイル形式][20] が安定するまで、DDOT SDK は Datadog Agent を通じて Datadog プロファイル形式で Continuous Profiler プロファイルを送信します。トレース、メトリクス、およびログは、引き続き OTLP 経由で Collector に送信されます。Datadog Agent がない場合、プロファイラーはオフになり、トレース、メトリクス、およびログは変更されません。

トレースからプロファイル、およびプロファイルからトレースへのナビゲーションは、DDOT SDK が OTLP 経由でエクスポートするスパンで機能します。

コードを変更せずに、インスツルメント化できないプロセスを含む Kubernetes ノード上のすべてのプロセスを対象とするホスト全体の CPU プロファイリングについては、[Full-Host Profiler][21] (限定提供) を参照してください。これは OTLP 経由でプロファイルをエクスポートしますが、メモリやロックのプロファイルは収集しません。

## テレメトリの表示 {#view-your-telemetry}

<span id="verify"></span>

テレメトリの欠落や予期しない動作のトラブルシューティングを行う際は、[SDK 起動ログ][17] を使用して有効な OpenTelemetry 構成を確認します。報告される設定は、SDK の言語とバージョンによって異なります。

アプリケーションのトレースは [[Trace Explorer][10]](トレースエクスプローラー) で、メトリクスは [[Metrics Explorer][11]](メトリクスエクスプローラー) で、ログは [[Log Explorer][12]](ログエクスプローラー) で確認できます。テレメトリが欠落している場合は、[OpenTelemetry のトラブルシューティング][13] を参照してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/instrument/ddot_sdks/api_support/
[5]: /ja/tracing/trace_collection/dd_libraries/#instrument-your-application
[7]: /ja/opentelemetry/config/environment_variable_support/
[8]: /ja/opentelemetry/compatibility/?otel_sdk=ddot_sdk#ddot-sdk-setups
[9]: https://opentelemetry.io/docs/platforms/kubernetes/operator/automatic/
[10]: /ja/tracing/trace_explorer/
[11]: /ja/metrics/explorer/
[12]: /ja/logs/explorer/
[13]: /ja/opentelemetry/troubleshooting/
[14]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot#instrument-kubernetes-workloads-with-ddot-sdks
[15]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/ddot/ADAPT-EXISTING-CONFIG.md
[16]: /ja/tracing/guide/orchestrion_dockerfile/
[17]: /ja/tracing/troubleshooting/tracer_startup_logs/#opentelemetry-configuration
[18]: /ja/profiler/
[19]: /ja/profiler/enabling/
[20]: https://opentelemetry.io/docs/concepts/signals/profiles/
[21]: /ja/profiler/enabling/full_host/
[22]: /ja/opentelemetry/config/log_collection/#activate-log-integration-pipelines

[export-2]: /opentelemetry/setup/ddot_collector/
[export-3]: /opentelemetry/setup/collector_exporter/
[export-4]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[export-8]: /opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[export-9]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[export-10]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[export-11]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[export-12]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[export-13]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[export-14]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0
[export-15]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.68.0
[export-16]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.17.0
[export-17]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.110.0
[export-18]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.12.0