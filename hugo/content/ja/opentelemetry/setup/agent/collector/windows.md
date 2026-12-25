---
aliases:
- /ja/opentelemetry/setup/ddot_collector/install/windows/
code_lang: windows
code_lang_weight: 5
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: ドキュメント
  text: Agent's Collector へのコンポーネントの追加
title: Windows での Agent's Collector のセットアップ
type: multi-code-lang
---
## 概要 {#overview}

Windows ベースのベアメタルホストおよび仮想マシンで Agent's Collector をセットアップします。Agent's Collector は、Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector です。

## 要件 {#requirements}

このガイドを完了するには、以下が必要です。

**Datadog アカウント**:
1. Datadog アカウントをお持ちでない場合は、[Datadog アカウントを作成][1]します。
1. [Datadog API キー][2]を探すか、作成します。

**ソフトウェア**:
- サポートされている Windows バージョン (Windows Server 2016 以降または Windows 10 以降)。詳細は[サポートされているプラットフォーム][14]を参照します。

**ネットワーク**:

{{% otel-network-requirements %}}

## OpenTelemetry Collector を含む Datadog Agent のインストール {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">このインストールは、Datadog SDK + Agent's Collector およびアップストリームの OpenTelemetry SDK + Agent's Collector の両方の構成で必要です。このルートでは、Agent's Collector が OTLP メトリクスとログを受信して転送します。</div>

### インストール {#installation}

Windows ホストに Agent's Collector をインストールするには、次の MSI コマンドを使用します:

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<DATADOG_API_KEY>" SITE="{{< region-param key="dd_site" >}}" DD_OTELCOLLECTOR_ENABLED=true'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```

このコマンドは、コア Datadog Agent パッケージと、それと並行して実行される Agent's Collector の両方をインストールします。

**注**: Agent v7.78 以降の場合、Datadog Agent がホストに既にインストールされていれば、Agent's Collector を個別にインストールできます。**管理者権限の PowerShell セッション**から実行します:

```powershell
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" otel install
```

### 検証 {#validation}

インストールを検証するには、Agent の[ステータスコマンド][3]を実行します。

```powershell
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent.exe" status
```

インストールが成功すると、以下のような Agent 情報で始まる Agent Status レポートが返されます:

```text
====================
Agent (v7.x.x)
====================
  Status date: 2025-08-22 18:35:17.449 UTC (1755887717449)
  Agent start: 2025-08-22 18:16:27.004 UTC (1755886587004)
  Pid: 2828211
  Go Version: go1.24.6
  Python Version: 3.12.11
  Build arch: amd64
  Agent flavor: agent
  FIPS Mode: not available
  Log Level: info
```

OpenTelemetry 情報を含む {{< ui >}}OTel Agent{{< /ui >}} ステータスセクションも表示されます:

```text
==========
OTel Agent
==========

  Status: Running
  Agent Version: 7.x.x
  Collector Version: v0.129.0

  Receiver
  ==========================
    Spans Accepted: 0
    Metric Points Accepted: 1055
    Log Records Accepted: 0

  Exporter
  ==========================
    Spans Sent: 0
    Metric Points Sent: 1055
    Log Records Sent: 0
```

## Datadog Agent の設定 {#configure-the-datadog-agent}

### Agent's Collector の有効化 {#enable-the-ddot-collector}
Datadog Agent の設定ファイルは、`C:\ProgramData\Datadog\datadog.yaml` に自動的にインストールされます。インストーラーは、Agent's Collector を有効にするために、以下の設定を `C:\ProgramData\Datadog\datadog.yaml` に追加します:

{{< code-block lang="yaml" filename="datadog.yaml" collapsible="true" >}}
otelcollector:
  enabled: true
agent_ipc:
  port: 5009
  config_refresh_interval: 60
{{< /code-block >}}

Agent's Collector は、デフォルトでポート 4317 (grpc) および 4318 (http) にバインドされます。

### (オプション) Datadog の追加機能の有効化 {#optional-enable-additional-datadog-features}

<div class="alert alert-warning">これらの機能を有効にすると、追加料金が発生する場合があります。先に進む前に、<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を確認し、カスタマーサクセスマネージャーに相談してください。</div>

利用可能なオプションの完全なリストについては、`C:\ProgramData\Datadog\datadog.yaml.example` にあるすべての項目にコメントが付いたリファレンスファイルを参照します。または、GitHub の[Windows 用 Agent 設定ファイルの例][12]を参照します。

Datadog の追加機能を有効にする際は、Datadog の環境変数に依存せず、必ず Datadog または OpenTelemetry Collector の設定ファイルを使用します。

## OpenTelemetry Collector の設定 {#configure-the-opentelemetry-collector}

インストーラーは、設定の出発点として使用できる OpenTelemetry Collector のサンプル設定を `C:\ProgramData\Datadog\otel-config.yaml` に用意しています。

`datadog.yaml` または `otel-config.yaml` を編集した後、変更を適用するには[Agent を再起動][15]します。

{{% collapse-content title="インストール時のサンプル otel-config.yaml ファイル" level="p" %}}
インストール時のサンプル `otel-config.yaml` は、以下のようになります:
{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
receivers:
  prometheus:
    config:
      scrape_configs:
        - job_name: "otelcol"
          scrape_interval: 60s
          static_configs:
            - targets: ["0.0.0.0:8888"]
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
exporters:
  debug:
    verbosity: detailed
  datadog:
    api:
      key: <DATADOG_API_KEY>
      site: <DATADOG_SITE>
    sending_queue:
      batch:
        flush_timeout: 10s
processors:
  infraattributes:
    cardinality: 2
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
      compute_top_level_by_span_kind: true
      peer_tags_aggregation: true
      compute_stats_by_span_kind: true
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes]
      exporters: [datadog, datadog/connector]
    metrics:
      receivers: [otlp, datadog/connector, prometheus]
      processors: [infraattributes, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes]
      exporters: [datadog]
{{< /code-block >}}
{{% /collapse-content %}}

#### 主要コンポーネント{#key-components}

テレメトリデータを Datadog に送信するために、設定で以下のコンポーネントが定義されています:

{{< img src="/opentelemetry/embedded_collector/components-3.jpg" alt="Datadog Agent のデプロイパターンを示す図" style="width:100%;" >}}

##### Datadog コネクタ {#datadog-connector}

[Datadog コネクタ][4]は、Datadog APM トレースメトリクスを計算します。

{{< code-block lang="yaml" filename="otel-config.yaml" disable_copy="false" collapsible="true" >}}
connectors:
  datadog/connector:
    traces:
{{< /code-block >}}

##### Datadog エクスポーター {#datadog-exporter}

[Datadog エクスポーター][5]は、トレース、メトリクス、およびログを Datadog にエクスポートします。

{{< code-block lang="yaml" filename="otel-config.yaml" disable_copy="false" collapsible="true" >}}
exporters:
  datadog:
    api:
      key: <DATADOG_API_KEY>
      site: <DATADOG_SITE>
    sending_queue:
      batch:
        flush_timeout: 10s
{{< /code-block >}}

**注**: `key` が指定されていないかシークレットに設定されている場合、または `site` が指定されていない場合、システムはコア Agent の設定値を使用します。デフォルトでは、コア Agent はサイトを `datadoghq.com` (US1) に設定します。

##### Prometheus レシーバー {#prometheus-receiver}

[Prometheus レシーバー][6]は、メトリクスパイプライン用に OpenTelemetry Collector からヘルスメトリクスを収集します。

{{< code-block lang="yaml" filename="otel-config.yaml" disable_copy="false" collapsible="true" >}}
receivers:
  prometheus:
    config:
      scrape_configs:
        - job_name: "otelcol"
          scrape_interval: 60s
          static_configs:
            - targets: ["0.0.0.0:8888"]
{{< /code-block >}}

詳細については、[Collector ヘルスメトリクス][11]のドキュメントを参照します。

## Datadog へのテレメトリの送信 {#send-your-telemetry-to-datadog}

テレメトリデータを Datadog に送信するには: 

1. [アプリケーションのインスツルメンテーション](#instrument-the-application)
2. [アプリケーションの設定](#configure-the-application)
3. [オブザーバビリティデータの関連付け](#correlate-observability-data)
4. [アプリケーションの実行](#run-the-application)

### アプリケーションのインスツルメンテーション {#instrument-the-application}

[OpenTelemetry API を使用して][7]アプリケーションをインスツルメントします。

{{% collapse-content title="OpenTelemetry API でインスツルメントされたサンプルアプリケーション" level="p" %}}
例として、すでにインスツルメント済みの[カレンダーサンプルアプリケーション][8]を使用できます。次のコードは、OpenTelemetry アノテーションと API を使用して[CalendarService.getDate()][9]メソッドをインスツルメントします:
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### アプリケーションの設定 {#configure-the-application}

アプリケーションは、同じホスト上の Agent's Collector にデータを送信する必要があります。`OTEL_EXPORTER_OTLP_ENDPOINT`環境変数がアプリケーションに設定されていることを確認してください。

サンプルアプリケーションを使用している場合、[`run-otel-local.sh`][13]によって必要な環境変数が設定され、アプリケーションが実行されます:
{{< code-block lang="bash" filename="run-otel-local.sh" disable_copy="true" collapsible="true" >}}
export OTEL_METRICS_EXPORTER="otlp"
export OTEL_LOGS_EXPORTER="otlp"
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4317"
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
{{< /code-block >}}

**注**: このスクリプトは、Git for Windows に含まれている Git Bash で実行できます。
### オブザーバビリティデータの関連付け {#correlate-observability-data}

[統合サービスタグ付け][10]を使用すると、Datadog 内でオブザーバビリティデータが関連付けられるため、一貫したタグを使用してメトリクス、トレース、ログ間を移動できます。

ベアメタル環境では、`env`、`service`、および `version` は、OpenTelemetry リソース属性の環境変数を介して設定されます。Agent's Collector はこのタグ付け設定を検出し、アプリケーションから収集するデータに適用します。

サンプルアプリケーションでは、これは `run-otel-local.sh` で行われます:
{{< code-block lang="bash" filename="run-otel-local.sh" disable_copy="true" collapsible="true" >}}
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-calendar-service,service.version=1.0,deployment.environment.name=otel-test,host.name=calendar-host"
{{< /code-block >}}

### アプリケーションの実行 {#run-the-application}

環境変数に加えた変更を適用するには、アプリケーションを再デプロイします。更新された設定が有効になると、メトリクス、トレース、およびログに対して統合サービスタグ付けが完全に有効になります。

## Datadog でのオブザーバビリティデータの調査 {#explore-observability-data-in-datadog}

Datadog を使用して、アプリケーションのオブザーバビリティデータを調査します。

### Fleet Automation {#fleet-automation}

Datadog Agent、Agent's Collector、およびアップストリームの OpenTelemetry Collector の設定を調査します。

{{< img src="/opentelemetry/embedded_collector/fleet_automation.png" alt="[Fleet Automation](フリートオートメーション) ページから、Agent と Collector の設定を確認します。" style="width:100%;" >}}

### インフラストラクチャ監視 {#infrastructure-monitoring}

ランタイムおよびインフラストラクチャメトリクスを表示して、ホストのパフォーマンスを可視化、監視、測定します。

{{< img src="/opentelemetry/embedded_collector/infrastructure.png" alt="[Host List](ホストリスト) からランタイムおよびインフラストラクチャメトリクスを表示します。" style="width:100%;" >}}

### ログ {#logs}

ログを表示して、アプリケーションやシステムの動作を監視し、問題を調査します。

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="[Log Explorer](ログエクスプローラー) からログを表示します。" style="width:100%;" >}}

### トレース {#traces}

トレースとスパンを表示し、同じトレース内で関連付けられたインフラストラクチャメトリクスとともに、アプリケーションが処理するリクエストの状態とパフォーマンスを確認します。

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="[Trace Explorer] からトレースを表示します。" style="width:100%;" >}}

### ランタイムメトリクス {#runtime-metrics}

アプリケーションのランタイム (JVM(Java 仮想マシン)) メトリクスを監視します。

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="[JVM Metrics](JVM メトリクス) ダッシュボードから JVM メトリクスを表示" style="width:100%;" >}}

### Collector のヘルスメトリクス {#collector-health-metrics}

Agent の Collector からメトリクスを表示して、Collector の健全性を監視します。

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="OTel(OpenTelemetry) ダッシュボードから Collector のヘルスメトリクスを表示します。" style="width:100%;" >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: /ja/agent/configuration/agent-commands/#agent-status-and-information
[4]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/connector/datadogconnector
[5]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/datadogexporter
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/prometheusreceiver
[7]: /ja/opentelemetry/instrument/code_based_instrumentation/
[8]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[9]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[10]: /ja/opentelemetry/correlate/
[11]: /ja/opentelemetry/integrations/collector_health_metrics/
[12]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_windows.yaml.example
[13]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/run-otel-local.sh
[14]: /ja/agent/supported_platforms/windows/
[15]: /ja/agent/configuration/agent-commands/#restart-the-agent