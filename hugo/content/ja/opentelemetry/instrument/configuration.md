---
aliases:
- /ja/opentelemetry/interoperability/environment_variable_support
- /ja/opentelemetry/config/environment_variable_support/
description: DDOT SDK と、Datadog SDK が読み取る OpenTelemetry 環境変数を、対応する Datadog の設定および言語ごとのサポート状況とともに設定します。
further_reading:
- link: /tracing/trace_collection/library_config/dotnet-core
  tag: ドキュメント
  text: .NET Core SDK の設定
- link: /tracing/trace_collection/library_config/dotnet-framework
  tag: ドキュメント
  text: .NET Framework SDK の設定
- link: /tracing/trace_collection/library_config/go
  tag: ドキュメント
  text: Go SDK の設定
- link: /tracing/trace_collection/library_config/java
  tag: ドキュメント
  text: Java SDK の設定
- link: /tracing/trace_collection/library_config/nodejs
  tag: ドキュメント
  text: Node.js SDK Configuration
- link: /tracing/trace_collection/library_config/php
  tag: ドキュメント
  text: PHP SDK の設定
- link: /tracing/trace_collection/library_config/python
  tag: ドキュメント
  text: Python SDK の設定
- link: /tracing/trace_collection/library_config/ruby
  tag: ドキュメント
  text: Ruby SDK の設定
title: OpenTelemetry SDK の設定
---
DDOT SDK は、トレース、メトリクス、ログ向けの OpenTelemetry API を実装し、標準の OpenTelemetry SDK 環境変数 (`OTEL_*`) を読み取ります。DDOT SDK を採用する際は、既存の OpenTelemetry 設定を維持し、Datadog 固有の機能にのみ、いくつかの Datadog (`DD_*`) 設定を使用できます。

このページでは、言語ごとのサポートの違いを含め、DDOT SDK を設定するための環境変数について説明します。また、OpenTelemetry Metrics API と OpenTelemetry Logs API のためにこれらの OpenTelemetry 環境変数を読み取るものの、DDOT SDK ではない Ruby と PHP 向けの Datadog SDK についても説明します。

このページの優先順位ルールでは、*DDOT SDK* が設定を OpenTelemetry リソース属性 (例: `service.name`、`deployment.environment.name`、`service.version`) にどのように反映するかを説明します。

<div class="alert alert-danger">
  Datadog で同じタグキーに対して重複した値が表示されるのを避けるため、Datadog (<code>DD_*</code>) と OpenTelemetry (<code>OTEL_*</code>) の両方の環境変数を同じ概念に対して設定しないでください。どちらか一方の規約を選択します。
  <br>
  デフォルト値や詳細については、関連する <a href="/tracing/trace_collection/library_config/">SDK 設定ページ</a>を参照します。
</div>

## DDOT SDK 設定{#ddot-sdk-configuration}

環境変数を使用して DDOT SDK を設定します。すべての言語で、以下の変数によって DDOT SDK が有効になります。

```shell
OTEL_TRACES_EXPORTER=otlp
DD_TRACE_OTEL_ENABLED=true
DD_TRACE_OTEL_SEMANTICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
```

ログ設定は言語によって異なります。

| 言語| `DD_LOGS_OTEL_ENABLED` | `DD_LOGS_INJECTION` | 理由|
|---|---|---|---|
| Java | `true` | `true` | |
| .NET| `false` | `true` | `true`を使用すると、DDOT SDK は `ILogger` のログも OTLP 経由でエクスポートするため、標準出力から収集したログと重複します|
| Node.js| `false` | `true` | `true`を使用すると、ログインジェクションが無効になります|
| Python| `false` | `true` | `true`を使用すると、DDOT SDK は `logging` のログも OTLP 経由でエクスポートするため、標準出力から収集したログと重複します|
| Go | `true` | 利用不可 | logrus フックなどを使用して、コード内でログとトレースを関連付けます |

各[言語ページ][22]に、コア設定および DDOT SDK アドオン用の Datadog Agent を含む完全な設定が記載されています。

### サンプリングとトレースメトリクス {#sampling-and-trace-metrics}

DDOT SDK は OTLP エクスポートの前にサンプリングを適用し、スパンの `tracestate` にサンプリング確率を記録します。以下のバージョンと[互換性のあるレシーバー][24]を使用して、その確率からトレースメトリクスを推定します。

| DDOT SDK | OTLP スパンにサンプリング確率を記録するための最小バージョン |
| --- | --- |
| Java | [1.67.0][25] |
| Python | [4.15.0][26] |
| Node.js | [6.20.0][27] または [5.131.0][28] |
| Go | [2.11.0][29] |
| .NET | [3.55.0][30] |

## ネットワーク要件 {#network-requirements}

{{% otel-network-requirements %}}

## シグナルの設定 {#configure-signals}

以下の環境変数を使用して、DDOT SDK でトレース、メトリクス、およびログを設定します。収集するシグナルの値を明示的に設定します。セットアップ手順については、[OpenTelemetry API を使用したコードベースのインストルメンテーション][14]を参照します。

言語固有のデフォルト設定および追加設定については、以下を参照してください。

| SDK言語 | 設定リファレンス |
|---|---|
| .NET | [.NET Core][1] or [.NET Framework][2] |
| Go | [Go SDK の設定][3] |
| Java | [Java SDK の設定][4] |
| Node.js | [Node.js SDK の設定][5] |
| PHP | [PHP SDK configuration][6] |
| Python | [Python SDK の設定][7] |
| Ruby | [Ruby SDK の設定][8] |

`DD_TRACE_OTEL_ENABLED`
: **説明**: OpenTelemetry Traces API のサポートを有効にします。<br>
**設定**: API サポートを有効にするには、`DD_TRACE_OTEL_ENABLED=true` を設定します。OTLP 経由でトレースをエクスポートするには、`OTEL_TRACES_EXPORTER=otlp` も設定します。API サポートを有効にするだけでは、トレースエクスポーターは変更されません。セットアップ手順については、[DDOT SDK OTLP トレースエクスポート][17]を参照します。

`DD_TRACE_OTEL_SEMANTICS_ENABLED`
: **説明**: トレースの OpenTelemetry セマンティック規約を有効にします。<br>
**デフォルト**: `false`<br>
**注記**: HTTP インスツルメンテーションと SDK バージョンのガイダンスについては、[OpenTelemetry トレースセマンティクス][21]を参照します。

`DD_METRICS_OTEL_ENABLED`
: **説明**: OpenTelemetry Metrics API によって生成されたメトリクスの収集と OTLP エクスポートを有効にします。<br>
**設定**: メトリクスのサポートを有効にするには `DD_METRICS_OTEL_ENABLED=true` を、OTLP エクスポートを選択するには `OTEL_METRICS_EXPORTER=otlp` を設定します。

`DD_LOGS_OTEL_ENABLED`
: **説明**: サポートされているログ API およびライブラリからログを収集し、OTLP 形式でエクスポートできるように SDK を設定します。<br>
**設定**: ログ収集を有効にするには `DD_LOGS_OTEL_ENABLED=true` を設定します。自動ログ収集を無効にするには `DD_LOGS_OTEL_ENABLED=false` を設定します。推奨値は言語によって異なります。[DDOT SDK 設定](#ddot-sdk-configuration)を参照します。

### OTLP経由でランタイムメトリクスをエクスポート {#export-runtime-metrics-over-otlp}

ランタイムメトリクスを収集し、OTLP 経由でエクスポートするには、[ランタイムメトリクスの前提条件][20]を満たす SDK を使用し、以下を設定します。

```text
DD_RUNTIME_METRICS_ENABLED=true
DD_METRICS_OTEL_ENABLED=true
OTEL_METRICS_EXPORTER=otlp
```

SDK は、設定された OTLP メトリクスエンドポイントにランタイムメトリクスを送信します。エンドポイント設定については、[メトリクス固有の OTLP 設定][18]を参照します。

## 一般的な SDK 設定 {#general-sdk-configuration}
Datadog SDK は、以下の一般的な OpenTelemetry SDK オプションをサポートしています。詳細については、関連する[OpenTelemetry ドキュメント][9]を参照します。

`OTEL_SERVICE_NAME`
: **Datadog の規約**: `DD_SERVICE`<br>
`service.name`リソース属性<br>を設定します
**注記**: SDK はこの変数を、最終的な `service.name` リソース属性への入力の 1 つとして使用します。完全な優先順位については、`OTEL_RESOURCE_ATTRIBUTES` にある `service.name` の注記を参照します。<br>

`OTEL_LOG_LEVEL`
: **Datadog の規約**: `DD_LOG_LEVEL`<br>
SDK ロガーが使用するログレベル<br>
**注記**: debug のログレベルは `DD_TRACE_DEBUG=true`<br> にもマッピングされます
Node.js および PHP SDK では、これは `DD_TRACE_LOG_LEVEL` <br> にマッピングされます
Go SDK では、`OTEL_LOG_LEVEL` と `DD_TRACE_DEBUG` の間のマッピングされた値のみがサポートされています: <br>
  - `info`|`false`
  - `debug`|`true`<br>
**サポート対象外**: Python、.NET、Ruby、および Go SDK<br>

`OTEL_PROPAGATORS`
: **Datadog の規約**: `DD_TRACE_PROPAGATION_STYLE`<br>
カンマ区切りのリストとして使用されるプロパゲーター<br>
**注記**: ほとんどの Datadog SDK でサポートされている値は、`tracecontext`、`b3`、`b3multi`、`none`、`datadog` のみです。`xray` は Java SDK でもサポートされています<br>
`Propagator` を一度だけ登録するには、値の重複を排除する必要があります<br>

`OTEL_TRACES_SAMPLER & OTEL_TRACES_SAMPLER_ARG`
: **Datadog の規約**: `DD_TRACE_SAMPLE_RATE`<br>
`OTEL_TRACES_SAMPLER`: トレースに使用するサンプラー、および `OTEL_TRACES_SAMPLER_ARG`: サンプラーの引数として使用する文字列値<br>
**注記**: 指定された値は、`OTEL_TRACES_SAMPLER` が設定されている場合にのみ使用されます。各サンプラータイプは、入力が必要な場合、求められる入力をそれぞれ定義します。無効な入力や認識できない入力はログに記録しなければならず、それ以外の処理では無視しなければなりません。そのような場合、実装は `OTEL_TRACES_SAMPLER_ARG` が設定されていないかのように動作しなければなりません<br>
`OTEL_TRACES_SAMPLER` と `DD_TRACE_SAMPLE_RATE` の間でマッピングされた値: <br>
  - `parentbased_always_on`|`1.0`
  - `parentbased_always_off`|`0.0`
  - `parentbased_traceidratio`|`${OTEL_TRACES_SAMPLER_ARG}`
  - `always_on`|`1.0`
  - `always_off`|`0.0`
  - `traceidratio`|`${OTEL_TRACES_SAMPLER_ARG}`

`OTEL_TRACES_EXPORTER`
: **説明**: トレースエクスポーターを選択します。<br>
**設定**: `otlp` を設定して、OTLP 経由でトレースをエクスポートします。Datadog トレースを無効にするには、`DD_TRACE_ENABLED=false` を設定します。OTLP トレースエクスポートを設定するには、[DDOT SDK OTLP trace export][17] に従います。

`OTEL_METRICS_EXPORTER`
: **説明**: 使用するメトリクスエクスポーターを指定します。<br>
**注記**: 受け入れられる値は `otlp` と `none` のみです。`none` の値は、OTel メトリクスの送信と APM ランタイムメトリクス(`DD_RUNTIME_METRICS_ENABLED=false` と同等)の送信を無効にします<br>
**デフォルト**: `otlp`

`OTEL_RESOURCE_ATTRIBUTES`
: **Datadog の規約**: `DD_TAGS` <br>
**説明**: OpenTelemetry リソース属性として使用されるキーと値のペア。<br>
**注記**: SDK は、Datadog (`DD_*`) の設定を優先して重複する設定を解決します。
    - `service.name` (`DD_SERVICE` にマッピング): SDK は以下の優先順位で値を解決します: <br>
        1. `DD_SERVICE` の値 <br>
        2. `OTEL_SERVICE_NAME` の値 <br>
        3. `DD_TAGS` 内の `service` キーの値 <br>
        4. `OTEL_RESOURCE_ATTRIBUTES` 内の `service.name` キーの値
    - `deployment.environment.name` (`DD_ENV` にマッピング): SDK は以下の優先順位で値を解決します: <br>
        1. `DD_ENV` の値 <br>
        2. `DD_TAGS` 内の `env` キーの値 <br>
        3. `OTEL_RESOURCE_ATTRIBUTES` 内の `deployment.environment.name` キーの値 <br>
        4. `OTEL_RESOURCE_ATTRIBUTES` 内の `deployment.environment` の値
    - `service.version` (`DD_VERSION` にマッピング): SDK は以下の優先順位で値を解決します: <br>
        1. `DD_VERSION` の値 <br>
        2. `DD_TAGS` 内の `version` キーの値 <br>
        3. `OTEL_RESOURCE_ATTRIBUTES` 内の `service.version` キーの値
    - **追加属性**: `DD_TAGS` 設定、または `DD_TAGS` が設定されていない場合は `OTEL_RESOURCE_ATTRIBUTES` を通じて追加できます。

  <div class="alert alert-danger">
    SDK は送信されるテレメトリーに対してこれらの設定を内部的に解決しますが、Datadog Agent はオーバーライドすることなく、設定されたすべてのソースからタグを収集します。サービス/環境/バージョンを複数の入力(たとえば、 <code>DD_ENV</code> および <code>OTEL_RESOURCE_ATTRIBUTES</code>)を使用して設定すると、Datadog に複数の値が表示される可能性があります(たとえば、<code>env:prod</code> および <code>env:dev</code>).
    重複を避けるため、サービス、環境、バージョンの各項目は、いずれか 1 つの方式で設定します。
  </div>

`OTEL_SDK_DISABLED`
: **説明**: トレース、メトリクス、ログの OpenTelemetry サポートを無効にします。<br>
**注記**: `true` に設定すると、実質的に `DD_TRACE_OTEL_ENABLED=false`、`DD_LOGS_OTEL_ENABLED=false`、`DD_METRICS_OTEL_ENABLED=false` が設定されます。<br>
**Ruby および Go SDK**: OpenTelemetry SDK はインポートと設定時に自動的にアクティブ化されるため、この設定は適用されません。

## OTLP エクスポーター設定 {#otlp-exporter-configuration}
DDOT SDK は、以下の [OpenTelemetry OTLP エクスポーター][13] オプションをサポートしています。

シグナル固有の変数(`OTEL_EXPORTER_OTLP_METRICS_PROTOCOL` など)は、常に一般的な変数(`OTEL_EXPORTER_OTLP_PROTOCOL` など)よりも優先されます。

### 一般的な OTLP 設定 {#general-otlp-configuration}

`OTEL_EXPORTER_OTLP_PROTOCOL`
: **説明**: オーバーライドされない限り、すべてのシグナルに使用するトランスポートプロトコルを指定します。<br>
**許容値**: `grpc`、`http/protobuf`、`http/json`。<br>
**デフォルト**: SDKに依存します。Datadog SDK は、その言語に対応するアップストリームの OpenTelemetry SDK のデフォルトプロトコルに合わせることを目指しています。

`OTEL_EXPORTER_OTLP_ENDPOINT`
: **説明**: オーバーライドされない限り、すべてのシグナルの OTLP データを送信するためのベース URL を指定します。<br>
**デフォルト (gRPC)**: `http://localhost:4317`。<br>
**デフォルト (HTTP)**: `http://localhost:4318`。

`OTEL_EXPORTER_OTLP_HEADERS`
: **説明**: 送信されるすべての OTLP リクエストのヘッダーとして使用されるキーと値のペアのカンマ区切りリストを指定します(例: `api-key=key,other-config=value`)。

`OTEL_EXPORTER_OTLP_TIMEOUT`
: **説明**: オーバーライドされない限り、すべての送信 OTLP リクエストのタイムアウト(ミリ秒単位)を指定します。<br>
**デフォルト**: `10000` (10s)。

### メトリクス固有の OTLP 設定 {#metrics-specific-otlp-configuration}

これらの変数の仕様については、[OpenTelemetry OTLP Metrics Exporter ドキュメント][15] を参照します。

`OTEL_EXPORTER_OTLP_METRICS_PROTOCOL`
: **説明**: メトリクスデータに使用する OTLP トランスポートプロトコルを指定します。一般的な `OTEL_EXPORTER_OTLP_PROTOCOL` よりも優先されます。<br>
**許容値**: `grpc`、`http/protobuf`、`http/json`。<br>
**デフォルト**: SDKに依存します。Datadog SDK は、その言語に対応するアップストリームの OpenTelemetry SDK のデフォルトプロトコルに合わせることを目指しています。

`OTEL_EXPORTER_OTLP_METRICS_ENDPOINT`
: **説明**: OTLP メトリクスデータを送信するための URL を指定します。一般的な `OTEL_EXPORTER_OTLP_ENDPOINT` よりも優先されます。<br>
**デフォルト (gRPC)**: `http://localhost:4317`。<br>
**デフォルト (HTTP)**: `http://localhost:4318/v1/metrics`<br>
**注記**: HTTP プロトコルの場合、SDK は一般的な `OTEL_EXPORTER_OTLP_ENDPOINT` にフォールバックする際、自動的に `/v1/metrics` を付加します。

`OTEL_EXPORTER_OTLP_METRICS_HEADERS`
: **説明**: 送信される OTLP メトリクスリクエストのヘッダーとして使用する、キーと値のペアのカンマ区切りリストを指定します(例: `api-key=key,other-config=value`)。一般的な `OTEL_EXPORTER_OTLP_HEADERS` よりも優先されます。

`OTEL_EXPORTER_OTLP_METRICS_TIMEOUT`
: **説明**: 送信する 1 件の OTLP メトリクスリクエストのタイムアウト(ミリ秒単位)を指定します。一般的な `OTEL_EXPORTER_OTLP_TIMEOUT` よりも優先されます。<br>
**デフォルト**: `10000` (10 秒)。

### ログ固有の OTLP 設定 {#logs-specific-otlp-configuration}

`OTEL_EXPORTER_OTLP_LOGS_PROTOCOL`
: **説明**: ログの OTLP トランスポートプロトコルを指定します。`OTEL_EXPORTER_OTLP_PROTOCOL` よりも優先されます。
: **許容値**: `grpc`、`http/protobuf`、`http/json` <br>
: **デフォルト**: SDK に依存します。Datadog SDK は、その言語に対応するアップストリームの OpenTelemetry SDK のデフォルトプロトコルに合わせることを目指しています。

`OTEL_EXPORTER_OTLP_LOGS_ENDPOINT`
: **説明**: OTLP ログの送信先 URL を指定します。`OTEL_EXPORTER_OTLP_ENDPOINT` よりも優先されます。
: **デフォルト (gRPC)**: `http://localhost:4317`
: **デフォルト (HTTP)**: `http://localhost:4318/v1/logs`

`OTEL_EXPORTER_OTLP_LOGS_HEADERS`
: **説明**: 送信される OTLP ログリクエストのヘッダーとして使用される、カンマ区切りのキーと値のペアのリストを指定します。一般的な `OTEL_EXPORTER_OTLP_HEADERS` よりも優先されます。

`OTEL_EXPORTER_OTLP_LOGS_TIMEOUT`
: **説明**: 単一の送信 OTLP ログリクエストのタイムアウト（ミリ秒単位）を指定します。一般的な `OTEL_EXPORTER_OTLP_TIMEOUT` よりも優先されます。<br>
**デフォルト**: `10000`（10 秒）。

## OpenTelemetry メトリクス SDK 設定 {#opentelemetry-metrics-sdk-configuration}

Datadog SDK は、以下の OpenTelemetry メトリクス SDK オプションをサポートしています。

`OTEL_EXPORTER_OTLP_METRICS_TEMPORALITY_PREFERENCE`
: **説明**: 各インストゥルメントの種類に使用する集計 `temporality` を指定します。<br>
**許容値**: `Cumulative`、`Delta`、`LowMemory`。詳細については、[OpenTelemetry 仕様][15]を参照してください。<br>
**デフォルト**: `delta` <br>
**注記**: このデフォルト値 `delta` は [Datadog が推奨する構成][16] であり、OpenTelemetry 仕様のデフォルトとは異なります。

`OTEL_METRIC_EXPORT_INTERVAL`
: **説明**: メトリクスのエクスポート試行間の時間間隔（ミリ秒単位）を指定します。<br>
**デフォルト**: `10000` (10 秒) <br>
**注記**: このデフォルト値は Datadog が推奨する構成であり、OpenTelemetry 仕様のデフォルトである 60000 ms とは異なります。

`OTEL_METRIC_EXPORT_TIMEOUT`
: **説明**: メトリクスの収集とエクスポートに許可される最大時間(ミリ秒単位)を指定します。<br>
**デフォルト**: `7500` (7.5 秒) <br>
**注記**: このデフォルト値は Datadog が推奨する構成であり、OpenTelemetry 仕様のデフォルトである 30000 ms とは異なります。

## OpenTelemetry Logs SDK の設定 {#opentelemetry-logs-sdk-configuration}

Datadog SDK は、以下の OpenTelemetry Logs SDK オプションをサポートしています。

`OTEL_LOGS_EXPORTER`
: **説明**: OpenTelemetry ログエクスポーターを構成します。<br>
**構成**: [OpenTelemetry Logs API][23] に従ってログのエクスポートを構成します。自動ログ収集を無効にするには、`DD_LOGS_OTEL_ENABLED=false` を設定します。

`OTEL_BLRP_MAX_QUEUE_SIZE`
: **説明**: メモリ内に保持するログレコードの最大数です。制限に達すると、新しいレコードは破棄されます。<br>
**デフォルト**: `2048`

`OTEL_BLRP_SCHEDULE_DELAY`
: **説明**: 連続する 2 回のエクスポート操作の間隔(ミリ秒単位)です。<br>
**デフォルト**: `1000` (1 秒)

`OTEL_BLRP_EXPORT_TIMEOUT`
: **説明**: 1 回のエクスポートがキャンセルされるまでに許容される最大時間(ミリ秒単位)です。<br>
**デフォルト**: `30000` (30 秒)

`OTEL_BLRP_MAX_EXPORT_BATCH_SIZE`
: **説明**: 単一の OTLP ペイロード内のログレコードの最大数です。<br>
**デフォルト**: `512`

## Java 固有の設定 {#java-specific-configuration}
Datadog SDK は、以下の Java 固有の OpenTelemetry 設定オプションをサポートしています。詳細については、[Java エージェント設定に関する OpenTelemetry ドキュメント][10] を参照してください。

`OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED`
: **Datadog の規則**: `!DD_INTEGRATIONS_ENABLED` <br>
`false` に設定すると、Agent 内のすべてのインストルメンテーションが無効になります<br>
**注記**: `OTEL_INSTRUMENTATION_COMMON_DEFAULT_ENABLED` と `DD_INTEGRATIONS_ENABLED` の値の対応関係: <br>
  - `true`|`false`
  - `false`|`true`

`OTEL_INSTRUMENTATION_[NAME]_ENABLED`
: **説明**: 指定された OTel ドロップインインストルメンテーションを有効/無効にします<br>

`OTEL_JAVAAGENT_CONFIGURATION_FILE`
: **Datadog の規則**: `DD_TRACE_CONFIG` <br>
エージェント設定を含む有効な Java プロパティファイルへのパス<br>
**注記**: `OTEL_JAVAAGENT_CONFIGURATION_FILE` と `DD_TRACE_CONFIG` の両方が設定されている場合、SDK は両方のファイルの設定を適用します。これは、Datadog の設定が OTel の設定を上書きするという通常のルールの例外です<br>

`OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_REQUEST_HEADERS`
: **Datadog の規則**: `DD_TRACE_REQUEST_HEADER_TAGS` <br>
カンマ区切りの HTTP ヘッダー名のリスト。HTTP クライアントのインストルメンテーションは、設定されたすべてのヘッダー名について HTTP リクエストヘッダーの値をキャプチャします<br>
**注記**: OTel 環境変数を使用して設定されたヘッダーのタグ付けは、Datadog の規則である `http.request.headers.<header-name>`<br> ではなく、OTel のタグ名の規則である `http.request.header.<header-name>` に従います

`OTEL_INSTRUMENTATION_HTTP_CLIENT_CAPTURE_RESPONSE_HEADERS`
: **Datadog の規則**: `DD_TRACE_RESPONSE_HEADER_TAGS` <br>
カンマ区切りの HTTP ヘッダー名のリスト。HTTP クライアントのインストルメンテーションは、設定されたすべてのヘッダー名について HTTP レスポンスヘッダーの値をキャプチャします<br>
**注記**: OTel 環境変数を使用して設定されたヘッダーのタグ付けは、Datadog の規則である `http.response.headers.<header-name>`<br> ではなく、OTel のタグ名の規則である `http.response.header.<header-name>` に従います

`OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_REQUEST_HEADERS`
: **Datadog の規則**: `DD_TRACE_REQUEST_HEADER_TAGS` <br>
カンマ区切りの HTTP ヘッダー名のリスト。HTTP サーバーのインストルメンテーションは、設定されたすべてのヘッダー名について HTTP リクエストヘッダーの値をキャプチャします<br>
**注記**: OTel 環境変数を使用して設定されたヘッダーのタグ付けは、Datadog の規則である `http.request.headers.<header-name>`<br> ではなく、OTel のタグ名の規則である `http.request.header.<header-name>` に従います

`OTEL_INSTRUMENTATION_HTTP_SERVER_CAPTURE_RESPONSE_HEADERS`
: **Datadog の規則**: `DD_TRACE_RESPONSE_HEADER_TAGS` <br>
カンマ区切りの HTTP ヘッダー名のリスト。HTTP サーバーのインストルメンテーションは、設定されたすべてのヘッダー名について HTTP レスポンスヘッダーの値をキャプチャします<br>
**注記**: OTel 環境変数を使用して設定されたヘッダーのタグ付けは、Datadog の規約である `http.response.headers.<header-name>`<br> ではなく、OTel のタグ名規約である `http.response.header.<header-name>` に従います

`OTEL_JAVAAGENT_EXTENSIONS`
: **Datadog の規約**: `DD_TRACE_EXTENSIONS_PATH` <br>
拡張機能の jar ファイル、または jar ファイルを含むフォルダーへのパスをカンマ区切りで指定したリストです。フォルダーを指定した場合、そのフォルダー内のすべての jar ファイルは、それぞれ独立した拡張機能として扱われます。<br>

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/tracing/trace_collection/library_config/dotnet-core
[2]: /ja/tracing/trace_collection/library_config/dotnet-framework
[3]: /ja/tracing/trace_collection/library_config/go
[4]: /ja/tracing/trace_collection/library_config/java
[5]: /ja/tracing/trace_collection/library_config/nodejs
[6]: /ja/tracing/trace_collection/library_config/php
[7]: /ja/tracing/trace_collection/library_config/python
[8]: /ja/tracing/trace_collection/library_config/ruby
[9]: https://opentelemetry.io/docs/specs/otel/configuration/SDK-environment-variables/#general-SDK-configuration
[10]: https://opentelemetry.io/docs/zero-code/java/agent/configuration/#configuring-the-agent
[11]: https://opentelemetry.io/docs/specs/semconv/resource/#semantic-attributes-with-dedicated-environment-variable
[12]: /ja/tracing/trace_collection/library_config/_index
[13]: https://opentelemetry.io/docs/specs/otel/protocol/exporter/
[14]: /ja/opentelemetry/instrument/code_based_instrumentation/
[15]: https://opentelemetry.io/docs/specs/otel/metrics/sdk_exporters/otlp/#additional-environment-variable-configuration
[16]: /ja/opentelemetry/guide/otlp_delta_temporality/
[17]: #ddot-sdk-configuration
[18]: #metrics-specific-otlp-configuration
[20]: /ja/tracing/metrics/runtime_metrics/#export-runtime-metrics-over-otlp
[21]: #ddot-sdk-configuration
[22]: /ja/opentelemetry/instrument/manually_managed_sdks/
[23]: /ja/opentelemetry/instrument/code_based_instrumentation/logs/
[24]: /ja/opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[25]: https://github.com/DataDog/dd-trace-java/releases/tag/v1.67.0
[26]: https://github.com/DataDog/dd-trace-py/releases/tag/v4.15.0
[27]: https://github.com/DataDog/dd-trace-js/releases/tag/v6.20.0
[28]: https://github.com/DataDog/dd-trace-js/releases/tag/v5.131.0
[29]: https://github.com/DataDog/dd-trace-go/releases/tag/v2.11.0
[30]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v3.55.0