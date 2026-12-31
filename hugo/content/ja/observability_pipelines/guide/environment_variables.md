---
aliases:
- /ja/observability_pipelines/environment_variables/
description: Observability Pipelines のソース、プロセッサ、およびデスティネーションで使用可能な環境変数を確認します。
disable_toc: false
title: 環境変数
---
## 概要 {#overview}

Observability Pipelines の一部のコンポーネントでは、環境変数の設定が必要です。本書では、さまざまなソース、プロセッサ、およびデスティネーションの環境変数を一覧にしています。

**注**: パイプラインをセットアップして Worker をインストールする際、シークレット識別子を入力してから環境変数を使用することを選択すると、その環境変数は、入力された識別子の先頭に `DD_OP` を付加したものになります。例えば、パスワード識別子に `PASSWORD_1` を入力した場合、そのパスワードの環境変数は `DD_OP_PASSWORD_1` になります。

## コンポーネントの環境変数 {#component-environment-variables}

{{< tabs >}}
{{% tab "ソース" %}}

### Amazon Data Firehose {#amazon-data-firehose}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_data_firehose %}}

### Amazon S3 {#amazon-s3}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/amazon_s3 %}}

### CrowdStrike FDR {#crowdstrike-fdr}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/crowdstrike_fdr %}}

### Datadog Agent {#datadog-agent}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/datadog_agent %}}

### Fluent {#fluent}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/fluent %}}

### Google Pub/Sub {#google-pubsub}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/google_pubsub %}}

### HTTP Client {#http-client}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_client %}}

### HTTP Server {#http-server}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/http_server %}}

### Kafka {#kafka}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/kafka %}}

### Logstash {#logstash}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/logstash %}}

### MySQL {#mysql}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/mysql %}}

### OpenTelemetry {#opentelemetry}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/opentelemetry %}}

### Prometheus {#prometheus}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/prometheus %}}

### ソケット {#socket}

{{% observability_pipelines/configure_existing_pipelines/source_env_vars/socket %}}

### Splunk HEC {#splunk-hec}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_hec %}}

### Splunk TCP {#splunk-tcp}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/splunk_tcp %}}
- 接続制限 (オプション):
    - ソースへの最大接続数。設定されていないか `0` に設定されている場合、制限はありません。
    - 環境変数は `DD_OP_SPLUNK_TCP_CONNECTION_LIMIT` です。
- 最大フレーム長 (オプション):
    - イベントの最大フレーム長（バイト単位）。デフォルトでは制限はありません。
    - 環境変数は `DD_OP_SPLUNK_TCP_MAX_FRAME_LENGTH` です。
- TCP キープアライブアイドル時間 (オプション):
    - Worker が TCP キープアライブプローブを送信するまでに接続をアイドル状態にできる秒数。デフォルトは `60` です。
    - 環境変数は `DD_OP_SPLUNK_TCP_KEEPALIVE_TIME_SECS` です。

### SQL Server {#sql-server}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sql_server %}}

### Sumo Logic {#sumo-logic}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/sumo_logic %}}

### Syslog {#syslog}
{{% observability_pipelines/configure_existing_pipelines/source_env_vars/syslog %}}

{{% /tab %}}

{{% tab "プロセッサ" %}}

### 環境変数の追加 {#add-environment-variables}

- 許可リスト
  - 許可リストは、値を取得してこのプロセッサで使用する環境変数をカンマ区切りで指定したリストです。
  - 環境変数 `DD_OP_PROCESSOR_ADD_ENV_VARS_ALLOWLIST` に保存されます。

### Reduce {#reduce}

- 集計ウィンドウ (オプション)
  - Reduce プロセッサがイベントを集約し、集約されたログを送信するまでの時間。詳細については、[集計ウィンドウの設定](/observability_pipelines/processors/reduce/#set-the-aggregation-window)を参照してください。
  - 環境変数 `DD_OP_REDUCE_WINDOW_SECS` に保存されます。
  - Worker バージョン 2.25.0 以降が必要です。

{{% /tab %}}
{{% tab "デスティネーション" %}}

### Amazon OpenSearch {#amazon-opensearch}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_opensearch %}}

### Amazon Security Lake {#amazon-security-lake}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/amazon_security_lake %}}

### Azure Data Explorer {#azure-data-explorer}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/azure_data_explorer %}}

### CrowdStrike NG-SIEM {#crowdstrike-ng-siem}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/crowdstrike_ng_siem %}}

### Databricks (Zerobus) {#databricks-zerobus}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/databricks_zerobus %}}

### Datadog APM {#datadog-apm}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Logs {#datadog-logs}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Metrics {#datadog-metrics}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog %}}

### Datadog Archives {#datadog-archives}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_amazon_s3 %}}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_google_cloud_storage %}}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/datadog_archives_azure_storage %}}

### Elasticsearch {#elasticsearch}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/elasticsearch %}}

### Google Pub/Sub {#google-pubsub-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/google_pubsub %}}

### Google SecOps {#google-secops}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/chronicle %}}

### HTTP Client {#http-client-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/http_client %}}

### Kafka {#kafka-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/kafka %}}

### Microsoft Sentinel {#microsoft-sentinel}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/microsoft_sentinel %}}

### New Relic {#new-relic}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/new_relic %}}

### OpenSearch {#opensearch}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opensearch %}}

### OpenTelemetry {#opentelemetry-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/opentelemetry_metrics %}}

### Prometheus {#prometheus-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/prometheus %}}

### SentinelOne {#sentinelone}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sentinelone %}}

### ソケット {#socket-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/socket %}}

### Splunk HEC {#splunk-hec-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/splunk_hec %}}

### Sumo Logic {#sumo-logic-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/sumo_logic %}}

### Syslog {#syslog-1}
{{% observability_pipelines/configure_existing_pipelines/destination_env_vars/syslog %}}

{{% /tab %}}
{{< /tabs >}}