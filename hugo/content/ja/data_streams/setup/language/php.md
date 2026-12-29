---
aliases:
- /ja/data_streams/php
further_reading:
- link: /integrations/kafka/
  tag: ドキュメント
  text: Kafkaインテグレーション
- link: /integrations/rabbitmq/
  tag: ドキュメント
  text: RabbitMQインテグレーション
- link: /internal_developer_portal/catalog/
  tag: ドキュメント
  text: カタログ
- link: https://www.datadoghq.com/blog/confluent-connector-dsm-autodiscovery/
  tag: ブログ
  text: Confluent Cloud コネクタを自動検出し、Data Streams Monitoring でパフォーマンスを簡単に監視する
title: PHP 用の Data Streams Monitoring をセットアップする
---
### 前提条件 {#prerequisites}

-   [Datadog Agent v7.34.0 以降][1]

### サポートされているライブラリ {#supported-libraries}

| テクノロジー | ライブラリ          | 最小ライブラリバージョン | 最小トレーサーバージョン                                                 | 推奨トレーサーバージョン                                                 |
| ---------- | ---------------- | ----------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Kafka      | [php-rdkafka][2] | 6.0.0                   | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="recommended" >}} |
| RabbitMQ   | [php-amqplib][3] | 2.6.2                   | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="recommended" >}} |

### インストール {#installation}

PHP は自動インスツルメンテーションを使用して、Data Streams Monitoring がエンドツーエンドのレイテンシーとキューおよびサービス間の関係を測定するために必要なメタデータを注入および抽出します。Data Streams Monitoring を有効にするには、Kafka または RabbitMQ にメッセージを送信するか、そこからメッセージを受信するサービスで、環境変数 `DD_DATA_STREAMS_ENABLED` を `true` に設定します。Datadog では、`DD_TRACE_STATS_COMPUTATION_ENABLED` を `true` に設定することも推奨しています。

{{< tabs >}}
{{% tab "環境変数" %}}

```yaml
environment:
  - DD_DATA_STREAMS_ENABLED: "true"
  - DD_TRACE_STATS_COMPUTATION_ENABLED: "true"
```

{{% /tab %}}
{{% tab "INI ファイル" %}}

```ini
datadog.data_streams_enabled = On
datadog.trace.stats_computation_enabled = On
```

{{% /tab %}}
{{< /tabs >}}

他の PHP SDK 設定と同様に、コードが実行される前に有効になるよう、これらをサーバーレベルで設定します。Web サーバーまたは CLI で設定するには、[Configuring the PHP SDK][4] を参照してください。

Data Streams Monitoring は、`DD_SERVICE` によってサービスを識別します。`DD_SERVICE` が設定されていない場合、SDK はデフォルトのサービス名として、Web リクエストには `web.request`、CLI スクリプトにはスクリプトのファイル名を使用します。Data Streams Monitoring で各サービスが独自の名前で表示されるように、各サービスに `DD_SERVICE` を設定します。

{{% data_streams/monitoring-kafka-pipelines %}}

{{% data_streams/monitoring-rabbitmq-pipelines %}}

### コネクタの監視 {#monitoring-connectors}

#### Confluent Cloud コネクタ {#confluent-cloud-connectors}

{{% data_streams/dsm-confluent-connectors %}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent
[2]: https://github.com/arnaud-lb/php-rdkafka
[3]: https://github.com/php-amqplib/php-amqplib
[4]: /ja/tracing/trace_collection/library_config/php/