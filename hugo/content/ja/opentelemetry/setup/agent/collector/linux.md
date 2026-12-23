---
aliases:
- /ja/opentelemetry/setup/ddot_collector/install/linux/
code_lang: linux
code_lang_weight: 4
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: ドキュメント
  text: Agent's Collector へのコンポーネントの追加
title: Linux での Agent's Collector のセットアップ
type: multi-code-lang
---
## 概要 {#overview}

Linux ベースのベアメタルホストおよび仮想マシンで Agent's Collector をセットアップします。Agent's Collector は、Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector です。

## 要件 {#requirements}

このガイドを完了するには、以下が必要です。

**Datadog アカウント**:
1. Datadog アカウントをお持ちでない場合は、[Datadog アカウントを作成][1]します。
1. [Datadog API キー][2]を確認するか、作成します。

**ソフトウェア**:
- サポートされている Linux ディストリビューション(例: Debian、Ubuntu、CentOS、RHEL、Fedora、SUSE)。
- `curl`ワンライナーインストールスクリプトを使用するには、インストールされている必要があります。

**ネットワーク**:

{{% otel-network-requirements %}}

## Datadog Agent と OpenTelemetry Collector のインストール {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">このインストールは、Datadog SDK + Agent's Collector 構成と、アップストリームの OpenTelemetry SDK + Agent's Collector 構成の両方に必要です。このルートでは、Agent's Collector が OTLP メトリクスとログを受信して転送します。</div>

### インストール {#installation}

Linux ホストに Agent's Collector をインストールするには、次のワンライナーインストールコマンドを使用します。

```shell
DD_API_KEY=<DATADOG_API_KEY> DD_SITE="{{< region-param key="dd_site" >}}" DD_OTELCOLLECTOR_ENABLED=true DD_AGENT_MAJOR_VERSION=7 bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

このコマンドは、Datadog Agent のコアパッケージと、それと並行して実行される Agent's Collector の両方をインストールします。

**注**: Agent v7.78 以降で、Datadog Agent がホストに既にインストールされている場合は、次のコマンドを使用して Agent's Collector を個別にインストールできます。

```shell
sudo datadog-agent otel install
```

### 検証{#validation}


Agent の[ステータスコマンド][3]を実行して、インストールを確認します。

```shell
sudo datadog-agent status
```
インストールが成功すると、次のような Agent 情報で始まる Agent Status レポートが返されます。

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

OpenTelemetry 情報を含む {{< ui >}}OTel Agent{{< /ui >}} ステータスセクションも表示されます。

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
Datadog Agent の設定ファイルは、`/etc/datadog-agent/datadog.yaml` に自動的にインストールされます。インストールスクリプトは、Agent's Collector を有効にするために、以下の設定を `/etc/datadog-agent/datadog.yaml` に追加します。

{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="true" >}}
otelcollector:
  enabled: true
agent_ipc:
  port: 5009
  config_refresh_interval: 60
{{< /code-block >}}

Agent's Collector は、デフォルトでポート 4317 (grpc) と 4318 (http) にバインドされます。

### (任意) Datadog の追加機能の有効化 {#optional-enable-additional-datadog-features}

<div class="alert alert-warning">これらの機能を有効にすると、追加料金が発生する場合があります。<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を確認し、続行する前にカスタマーサクセスマネージャーに相談します。</div>

利用可能なオプションの完全な一覧については、`/etc/datadog-agent/datadog.yaml.example` にある、すべての項目にコメントが付いたリファレンスファイルを参照します。または、GitHub にある[Linux 用 Agent 設定ファイルの例][12]を参照します。

Datadog の追加機能を有効にする際は、Datadog の環境変数に依存せず、常に Datadog または OpenTelemetry Collector の設定ファイルを使用します。

## OpenTelemetry Collector の設定 {#configure-the-opentelemetry-collector}

インストールスクリプトは、設定の出発点として使用できる OpenTelemetry Collector のサンプル設定を `/etc/datadog-agent/otel-config.yaml` に提供します。

`datadog.yaml` または `otel-config.yaml` を編集した後、[Agent を再起動][14]して変更を適用します。

{{% collapse-content title="インストール時のサンプル otel-config.yaml ファイル" level="p" %}}
インストール時のサンプル `otel-config.yaml` は、以下のようになります。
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

テレメトリデータを Datadog に送信するために、設定で以下のコンポーネントが定義されています。

{{< img src="/opentelemetry/embedded_collector/components-3.jpg" alt="Agent デプロイメントパターンを示す図" style="width:100%;" >}}

##### Datadog コネクタ {#datadog-connector}

[Datadog コネクタ][4]は、Datadog APM のトレースメトリクスを計算します。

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
例として、すでにインスツルメント済みの[カレンダーサンプルアプリケーション][8]を使用できます。次のコードは、OpenTelemetry アノテーションと API を使用して [CalendarService.getDate()][9] メソッドをインスツルメントします：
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

アプリケーションは、同じホスト上の Agent's Collector にデータを送信する必要があります。`OTEL_EXPORTER_OTLP_ENDPOINT` 環境変数がアプリケーションに設定されていることを確認します。

サンプルアプリケーションを使用している場合、[`run-otel-local.sh`][13]が必要な環境変数を設定し、アプリケーションを実行します:
{{< code-block lang="bash" filename="run-otel-local.sh" disable_copy="true" collapsible="true" >}}
export OTEL_METRICS_EXPORTER="otlp"
export OTEL_LOGS_EXPORTER="otlp"
export OTEL_EXPORTER_OTLP_ENDPOINT="http://localhost:4317"
export OTEL_EXPORTER_OTLP_PROTOCOL="grpc"
{{< /code-block >}}

### オブザーバビリティデータの関連付け {#correlate-observability-data}

[統合サービスタグ付け][10]により、Datadog 内でオブザーバビリティデータが関連付けられるため、一貫したタグを使用してメトリクス、トレース、ログ間を移動できます。


ベアメタル環境では、`env`、`service`、および`version`は、OpenTelemetry リソース属性の環境変数を通じて設定されます。Agent's Collector はこのタグ付け設定を検出し、アプリケーションから収集するデータに適用します。

サンプルアプリケーションでは、これは `run-otel-local.sh` で行われます:
{{< code-block lang="bash" filename="run-otel-local.sh" disable_copy="true" collapsible="true" >}}
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-calendar-service,service.version=1.0,deployment.environment.name=otel-test,host.name=calendar-host"
{{< /code-block >}}

### アプリケーションの実行 {#run-the-application}

環境変数に加えた変更を適用するために、アプリケーションを再デプロイします。更新された設定が有効になると、メトリクス、トレース、およびログに対して統合サービスタグ付けが完全に有効になります。

## Datadog でのオブザーバビリティデータの探索 {#explore-observability-data-in-datadog}

Datadog を使用して、アプリケーションのオブザーバビリティデータを探索します。

### フリート自動化 {#fleet-automation}

Datadog Agent、Agent's Collector、およびアップストリームの OpenTelemetry Collector の設定を確認します。

{{< img src="/opentelemetry/embedded_collector/fleet_automation.png" alt="[Fleet Automation](フリート自動化) ページから Agent と Collector の設定を確認します。" style="width:100%;" >}}

### インフラストラクチャ監視 {#infrastructure-monitoring}

ランタイムメトリクスとインフラストラクチャメトリクスを表示して、ホストのパフォーマンスを可視化、監視、測定します。

{{< img src="/opentelemetry/embedded_collector/infrastructure.png" alt="[Host List](ホスト一覧) からランタイムメトリクスとインフラストラクチャメトリクスを表示します。" style="width:100%;" >}}

### ログ {#logs}

ログを表示して、アプリケーションとシステムの動作を監視し、問題を調査します。

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="[Log Explorer](ログエクスプローラー) からログを表示します。" style="width:100%;" >}}

### トレース {#traces}

トレースとスパンを表示し、同じトレース内で関連付けられたインフラストラクチャメトリクスとともに、アプリケーションが処理したリクエストの状態とパフォーマンスを確認します。

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="[Trace Explorer](トレースエクスプローラー) からトレースを表示します。" style="width:100%;" >}}

### ランタイムメトリクス {#runtime-metrics}

アプリケーションのランタイム (JVM) メトリクスを監視します。

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="[JVM Metrics](JVM メトリクス) ダッシュボードでの JVM メトリクスの表示" style="width:100%;" >}}

### Collector の健全性メトリクス {#collector-health-metrics}

Agent の Collector からメトリクスを表示して、Collector の健全性を監視します。

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="OTel ダッシュボードから Collector の健全性メトリクスを表示します。" style="width:100%;" >}}

## 関連資料 {#further-reading}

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
[12]: https://github.com/DataDog/datadog-agent/blob/main/pkg/config/example/datadog-agent_linux.yaml.example
[13]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/run-otel-local.sh
[14]: /ja/agent/configuration/agent-commands/#restart-the-agent