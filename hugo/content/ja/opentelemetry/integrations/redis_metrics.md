---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: ドキュメント
  text: OpenTelemetry Collectorのセットアップ
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: ブログ
  text: OTelユーザーがDatadogでデータベースをネイティブに監視する方法
title: Redisメトリクス
---
## 概要 {#overview}

{{< img src="/opentelemetry/collector_exporter/redis_metrics.png" alt="[Redis - Overview](Redis - 概要) ダッシュボードには、ヒット率、ブロックされたクライアント、キースペースサイズ、未保存の変更、プライマリリンクのダウンタイムのタイルが表示されます。" style="width:100%;" >}}

[Redis レシーバー][1]は、[Redis - Overview][3] ダッシュボードおよび Redis の高メモリ使用量モニターに反映される Redis メトリクスを収集します。`redisreceiver`の最新バージョンの仕様に従ってレシーバーを設定します。

詳細については、[Redis レシーバー][1]に関する OpenTelemetry プロジェクトのドキュメントを参照してください。

## セットアップ {#setup}

Datadog で使用するために OpenTelemetry で Redis メトリクスを収集するには、次の手順を実行します。

1. OpenTelemetry Collector の設定で [Redis レシーバー][1]を設定します。
2. レシーバーの累積合計を Datadog が想定するメトリクスタイプに変換するプロセッサを設定します。
3. Collector の設定にサービスパイプラインを追加します。
4. OTLP HTTP エクスポーター (`otlp_http`) を使用して Datadog にエクスポートする [推奨設定][4]で OpenTelemetry Collector をセットアップします。

### Redis レシーバー {#redis-receiver}

```yaml
receivers:
  redis/redis-host-1:
    endpoint: "<HOST>:<PORT>"
    password: "<PASSWORD>"
    collection_interval: 10s
    metrics:
      redis.maxmemory:
        enabled: true

processors:
  resource/redis-host-1:
    attributes:
      - action: insert
        key: datadog.host.name
        value: <HOSTNAME>
  transform/redis-host-1:
    metric_statements:
      - context: metric
        statements:
          - convert_sum_to_gauge() where metric.name == "redis.keys.evicted"
          - convert_sum_to_gauge() where metric.name == "redis.keys.expired"
          - convert_sum_to_gauge() where metric.name == "redis.connections.rejected"
  cumulativetodelta/redis-host-1:
    include:
      match_type: strict
      metrics:
        - redis.commands.processed
        - redis.cpu.time
        - redis.keyspace.hits
        - redis.keyspace.misses
  deltatorate/redis-host-1:
    metrics:
      - redis.commands.processed
      - redis.cpu.time
      - redis.keyspace.hits
      - redis.keyspace.misses
```

`<HOST>` と `<PORT>` を Redis サーバーのアドレスに置き換え、`<HOSTNAME>` を Datadog に表示するホスト名に置き換えます。Redis サーバーでパスワードが不要な場合は、`password` の行を削除します。

`redis.mem.maxmemory`Redis サーバーで `maxmemory` が設定されている場合にのみ値を報告します。

詳細な設定オプションと要件については、[Redis レシーバーのドキュメント][1]を参照してください。

### サービスパイプライン {#service-pipelines}

このパイプラインを Collector の設定内の `service.pipelines` の下に追加します。`otlp_http` エクスポーターは [推奨設定][4]に含まれています。

```yaml
service:
  pipelines:
    metrics/redis-host-1:
      receivers: [redis/redis-host-1]
      processors: [resource/redis-host-1, transform/redis-host-1, cumulativetodelta/redis-host-1, deltatorate/redis-host-1]
      exporters: [otlp_http]
```

## 収集されたデータ {#data-collected}

{{< mapping-table resource="redis.csv">}}

`redis.db.keys` および `redis.db.expires` の `db` 属性は、Datadog の `redis_db` タグにマッピングされます。

OpenTelemetry と Datadog のメトリクス名の完全なマッピングについては、[OpenTelemetry メトリクスのマッピング][2]を参照してください。

### 既知の制限事項 {#known-limitations}

- レシーバーは `db` を `0` のようなデータベースインデックスのみの値に設定しますが、Agent は `redis_db:db0` をタグ付けします。OpenTelemetry の系列は `redis_db:0` として表示されるため、`redis_db:db0` のようなフィルターはそれらと一致しません。[Redis - Overview] ダッシュボードは、`redis_db` によるフィルタリングやグループ化を行いません。
- 以下の Datadog メトリクスに相当するメトリクスは、Redis レシーバーにはありません: 
  - `redis.info.latency_ms`
  - `redis.key.length`
  - `redis.replication.delay`
  - `redis.replication.master_link_down_since_seconds`
  - `redis.slowlog.micros.95percentile`
  - `redis.slowlog.micros.count`

## 参考文献{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/redisreceiver
[2]: /ja/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/15/redis---overview
[4]: /ja/opentelemetry/setup/collector_exporter/