---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: ドキュメント
  text: OpenTelemetry Collector のセットアップ
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: ブログ
  text: OTel ユーザーが Datadog でデータベースをネイティブに監視する方法
title: MongoDB メトリクス
---
## 概要 {#overview}

{{< img src="/opentelemetry/collector_exporter/mongodb_metrics.png" alt="MongoDB - Overview ダッシュボードには、平均稼働時間、正常なレプリカセットメンバーの数、シャード、プライマリ、セカンダリ、構成サーバーの数を示すタイルが表示されます。" style="width:100%;" >}}

[MongoDB receiver][1] は、[MongoDB - Overview][3] ダッシュボードと MongoDB モニターに表示される MongoDB メトリクスを収集します。`mongodbreceiver`の最新バージョンの仕様に従ってレシーバーを設定します。

詳細については、[MongoDB receiver][1] の OpenTelemetry プロジェクトのドキュメントを参照します。

## セットアップ {#setup}

Datadog で使用する MongoDB メトリクスを OpenTelemetry で収集するには、次の手順に従います。

1. [`clusterMonitor` ロール][5]を持つ MongoDB ユーザーを作成します。
2. OpenTelemetry Collector の設定で、各 `mongod` および `mongos` インスタンスに対して [MongoDB receiver][1] を 1 つ設定します。
3. レシーバーのネットワークカウンターとページフォールトカウンターを秒あたりのレートに変換するプロセッサーを設定します。
4. Collector の設定にサービスパイプラインを追加します。
5. OTLP HTTP エクスポーター(`otlp_http`)を使用して Datadog にエクスポートする[推奨設定][4]で、OpenTelemetry Collector をセットアップします。

### MongoDB ユーザー {#mongodb-user}

`mongosh`でこのコマンドを実行します。

```javascript
db.getSiblingDB("admin").createUser({
  user: "<USERNAME>",
  pwd: "<PASSWORD>",
  roles: [{ role: "clusterMonitor", db: "admin" }]
})
```

### MongoDB レシーバー {#mongodb-receiver}

```yaml
receivers:
  mongodb/mongodb-node-1:
    hosts:
      - endpoint: "<HOST>:<PORT>"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    direct_connection: true
    tls:
      insecure: true
    collection_interval: 10s
    metrics:
      mongodb.operation.latency.time:
        enabled: true
      mongodb.commands.rate:
        enabled: true
      mongodb.deletes.rate:
        enabled: true
      mongodb.getmores.rate:
        enabled: true
      mongodb.inserts.rate:
        enabled: true
      mongodb.queries.rate:
        enabled: true
      mongodb.updates.rate:
        enabled: true
      mongodb.page_faults:
        enabled: true

processors:
  transform/mongodb-node-1:
    metric_statements:
      - context: metric
        statements:
          - set(metric.is_monotonic, true) where metric.name == "mongodb.network.io.receive"
          - set(metric.is_monotonic, true) where metric.name == "mongodb.network.io.transmit"
  cumulativetodelta/mongodb-node-1:
    initial_value: drop
    include:
      match_type: strict
      metrics:
        - mongodb.network.io.receive
        - mongodb.network.io.transmit
        - mongodb.page_faults
  deltatorate/mongodb-node-1:
    metrics:
      - mongodb.network.io.receive
      - mongodb.network.io.transmit
      - mongodb.page_faults
```

MongoDB サーバーで TLS を使用している場合は、`tls.insecure` を削除し、レシーバーの TLS 設定を構成します。

詳細な設定オプションと要件については、[MongoDB receiver documentation][1] を参照します。

### サービスパイプライン {#service-pipelines}

このパイプラインを Collector の設定の `service.pipelines` の下に追加します。`otlp_http`エクスポーターは[推奨設定][4]に含まれています。

```yaml
service:
  pipelines:
    metrics/mongodb-node-1:
      receivers: [mongodb/mongodb-node-1]
      processors: [transform/mongodb-node-1, cumulativetodelta/mongodb-node-1, deltatorate/mongodb-node-1]
      exporters: [otlp_http]
```

## 収集されたデータ {#data-collected}

{{< mapping-table resource="mongodb.csv">}}

レシーバーの `db.namespace` 属性は、Datadog の `db` タグにマッピングされます。

OpenTelemetry と Datadog のメトリクス名の完全なマッピングについては、[OpenTelemetry Metrics Mapping][2] を参照します。

### 既知の制限事項 {#known-limitations}

- OpenTelemetry シリーズには `replset_name` タグも `clustername` タグもありません。これらのタグでグループ化されたダッシュボードウィジェットとモニターでは、OpenTelemetry データがタグのない単一のグループとして表示されます。
- `mongodb.uptime`はマッピングされません。レシーバーはこの値を ms 単位で報告しますが、Agent は同じメトリクス名で s 単位で報告します。
- `mongodb.stats.datasize`はマッピングされません。レシーバーはすべてのノードで `dbStats` を実行しますが、Agent はスタンドアロンノード、`mongos` ノード、またはシャーディングされていないプライマリノードでのみ実行します。
- 以下の Datadog メトリクスには、MongoDB レシーバーに相当するものがありません。
  - `mongodb.chunks.jumbo`
  - `mongodb.chunks.total`
  - `mongodb.globallock.currentqueue.readers`
  - `mongodb.globallock.currentqueue.writers`
  - `mongodb.oplog.logsizemb`
  - `mongodb.oplog.timediff`
  - `mongodb.oplog.usedsizemb`
  - `mongodb.replset.health`
  - `mongodb.replset.optime_lag`
  - `mongodb.sessions.count`
  - `mongodb.stats.fstotalsize`
  - `mongodb.stats.fsusedsize`

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/mongodbreceiver
[2]: /ja/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/13/mongodb---overview
[4]: /ja/opentelemetry/setup/collector_exporter/
[5]: https://www.mongodb.com/docs/manual/reference/built-in-roles/#mongodb-authrole-clusterMonitor