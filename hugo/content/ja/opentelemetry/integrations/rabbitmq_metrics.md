---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: ドキュメント
  text: OpenTelemetry Collector のセットアップ
title: RabbitMQ Metrics
---
## 概要 {#overview}

{{< img src="/opentelemetry/collector_exporter/rabbitmq_metrics.png" alt="連携と RabbitMQ のステータスを示すタイル、およびサービス別のディスクとメモリのアラームを示す表が表示された RabbitMQ Overview (Management Version) ダッシュボード。" style="width:100%;" >}}

[RabbitMQ レシーバー][1]は、[RabbitMQ Overview (Management Version)][3] および [RabbitMQ Overview (OpenMetrics Version)][4] ダッシュボードと RabbitMQ モニターに表示される RabbitMQ メトリクスを収集します。`rabbitmqreceiver`の最新バージョンの仕様に従ってレシーバーを設定します。

詳細については、[RabbitMQ レシーバー][1]の OpenTelemetry プロジェクトのドキュメントを参照してください。

## セットアップ {#setup}

OpenTelemetry を使用して Datadog 向けに RabbitMQ メトリクスを収集するには:

1. RabbitMQ ブローカーで[管理プラグイン][6]を有効にし、レシーバー用のユーザーを作成します。レシーバーは管理 HTTP API を読み取ります。
2. OpenTelemetry Collector の設定で[RabbitMQ レシーバー][1]を設定します。
3. レシーバーの接続、キュー、およびメッセージのカウンターを収集間隔ごとの件数に変換するプロセッサを設定します。
4. Collector の設定にサービスパイプラインを追加します。
5. OTLP HTTP エクスポーター(`otlp_http`)を使用して Datadog にエクスポートする[推奨設定][5]で OpenTelemetry Collector をセットアップします。

### RabbitMQ user {#rabbitmq-user}

各 RabbitMQ ノードで管理プラグインを有効にし、`monitoring` タグを持つユーザーを作成します:

```shell
rabbitmq-plugins enable rabbitmq_management
rabbitmqctl add_user <USERNAME> <PASSWORD>
rabbitmqctl set_user_tags <USERNAME> monitoring
rabbitmqctl set_permissions -p / <USERNAME> "" "" ""
```

監視する各仮想ホストに対して`set_permissions`を実行し、`/`をその名前に置き換えます。

### RabbitMQ receiver {#rabbitmq-receiver}

```yaml
receivers:
  rabbitmq/rabbitmq-cluster-1:
    endpoint: "http://<HOST>:15672"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    collection_interval: 10s
    metrics:
      rabbitmq.node.connection_closed:
        enabled: true
      rabbitmq.node.connection_created:
        enabled: true
      rabbitmq.node.disk_free:
        enabled: true
      rabbitmq.node.disk_free_alarm:
        enabled: true
      rabbitmq.node.fd_total:
        enabled: true
      rabbitmq.node.fd_used:
        enabled: true
      rabbitmq.node.mem_alarm:
        enabled: true
      rabbitmq.node.mem_limit:
        enabled: true
      rabbitmq.node.mem_used:
        enabled: true
      rabbitmq.node.proc_total:
        enabled: true
      rabbitmq.node.proc_used:
        enabled: true
      rabbitmq.node.queue_created:
        enabled: true
      rabbitmq.node.queue_declared:
        enabled: true
      rabbitmq.node.queue_deleted:
        enabled: true
      rabbitmq.node.run_queue:
        enabled: true
      rabbitmq.node.sockets_total:
        enabled: true
      rabbitmq.node.sockets_used:
        enabled: true

processors:
  transform/rabbitmq-cluster-1:
    metric_statements:
      - context: metric
        statements:
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.connection_closed"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.connection_created"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.queue_created"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.queue_declared"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.queue_deleted"
  cumulativetodelta/rabbitmq-cluster-1:
    initial_value: drop
    include:
      match_type: strict
      metrics:
        - rabbitmq.node.connection_closed
        - rabbitmq.node.connection_created
        - rabbitmq.node.queue_created
        - rabbitmq.node.queue_declared
        - rabbitmq.node.queue_deleted
        - rabbitmq.message.acknowledged
```

ノードごとではなく、クラスターごとに 1 つのレシーバーを設定します。管理 API はクラスター全体のデータを返すため、各ノードにレシーバーを配置すると、すべての時系列が重複します。

詳細な設定オプションと要件については、[RabbitMQ レシーバーのドキュメント][1]を参照してください。

### サービスパイプライン {#service-pipelines}

このパイプラインを Collector の設定の `service.pipelines` の下に追加します。`otlp_http` エクスポーターは[推奨設定][5]で定義されています。

```yaml
service:
  pipelines:
    metrics/rabbitmq-cluster-1:
      receivers: [rabbitmq/rabbitmq-cluster-1]
      processors: [transform/rabbitmq-cluster-1, cumulativetodelta/rabbitmq-cluster-1]
      exporters: [otlp_http]
```

## 収集されたデータ {#data-collected}

{{< mapping-table resource="rabbitmq.csv">}}

レシーバーの `rabbitmq.queue.name`、`rabbitmq.vhost.name`、および `rabbitmq.node.name` 属性は、Datadog の `queue`、`vhost`、および `rabbitmq_node` タグにマッピングされます。

OpenTelemetry と Datadog のメトリクス名の完全なマッピングについては、[OpenTelemetry メトリクスのマッピング][2]を参照してください。

### 既知の制限事項 {#known-limitations}

- RabbitMQ 4.0 以降、ブローカーは `sockets_used` および `sockets_total` を `0` として報告し、`process_open_tcp_sockets` や `process_max_tcp_sockets` は公開されなくなりました。
- チャネルレベルのメトリクス、キューの合計、および管理 API の `.rate` メトリクスは、対応する OpenTelemetry メトリクスとスコープや型が異なるため、マッピングされません。これらには以下が含まれます:
  - `rabbitmq.channels`
  - `rabbitmq.channel.messages.*`
  - `rabbitmq.global.consumers`
  - `rabbitmq.queue.messages`
  - `rabbitmq.queue.messages_ready`
  - `rabbitmq.queue.messages_unacknowledged`
  - `rabbitmq.queue.messages.published.count`
  - `rabbitmq.queue.messages.delivered.count`
  - `rabbitmq.queue.messages.*.rate`
- エクスチェンジメトリクスはマッピングされません。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/rabbitmqreceiver
[2]: /ja/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/237/rabbitmq-overview-management-version
[4]: https://app.datadoghq.com/dash/integration/37/rabbitmq-overview-openmetrics-version
[5]: /ja/opentelemetry/setup/collector_exporter/
[6]: https://www.rabbitmq.com/docs/management