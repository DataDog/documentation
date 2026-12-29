---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: ドキュメント
  text: OpenTelemetry Collector のセットアップ
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: ブログ
  text: OTel ユーザーが Datadog でデータベースをネイティブに監視する方法
title: PostgreSQL Metrics
---
## 概要 {#overview}

{{< img src="/opentelemetry/collector_exporter/postgres_metrics.png" alt="使用中の最大接続数、取得および返却された行数を示すタイルと、デッド行のグラフを表示する [Postgres - Overview](Postgres の概要) ダッシュボード。" style="width:100%;" >}}

[PostgreSQL receiver][1] を使用すると、PostgreSQL メトリクスを収集し、[[PostgreSQL Overview][2]](PostgreSQL の概要) および [[PostgreSQL Metrics][3]](PostgreSQL のメトリクス) ダッシュボードにアクセスできます。`postgresqlreceiver` の最新バージョンの仕様に従ってレシーバーを設定します。

詳細については、[PostgreSQL receiver][1] に関する OpenTelemetry プロジェクトのドキュメントを参照します。

{{< callout url="https://www.datadoghq.com/product-preview/opentelemetry-powered-apm-database-monitoring/" >}}
OpenTelemetry によるデータベースモニタリングはプレビュー版です。OpenTelemetry Collector のデータを使用して、クエリのパフォーマンスを分析し、ライブセッションを調査し、データベースのアクティビティをアプリケーショントレースに関連付けます。この機能にご興味がある場合は、フォームに記入してアクセスをリクエストしてください。
{{< /callout >}}

## セットアップ {#setup}

Datadog で使用する PostgreSQL メトリクスを OpenTelemetry で収集するには: 

1. OpenTelemetry Collector の設定で [PostgreSQL receiver][1] を設定します。
2. OpenTelemetry Collector が PostgreSQL データベースと同じサーバー上で稼働している場合は、必要に応じて [host metrics receiver][6] を設定します。
3. OpenTelemetry Collector が PostgreSQL データベースと同じサーバー上で稼働している場合は、必要に応じて [file log receiver][7] を設定します。
4. サービスパイプラインを設定します。
5. OpenTelemetry Collector が [Datadog にエクスポートするように設定されている][4]ことを確認します。

### PostgreSQL receiver {#postgresql-receiver}

```yaml
receivers:
  postgresql/pg-host-1:
    endpoint: "<HOST>:<PORT>"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    collection_interval: 15s
    metrics:
      postgresql.blks_hit:
        enabled: true
      postgresql.blks_read:
        enabled: true
      postgresql.database.locks:
        enabled: true
      postgresql.deadlocks:
        enabled: true
      postgresql.function.calls:
        enabled: true
      postgresql.sequential_scans:
        enabled: true
      postgresql.temp_files:
        enabled: true
      postgresql.temp.io:
        enabled: true
      postgresql.tup_deleted:
        enabled: true
      postgresql.tup_fetched:
        enabled: true
      postgresql.tup_inserted:
        enabled: true
      postgresql.tup_returned:
        enabled: true
      postgresql.tup_updated:
        enabled: true
      postgresql.wal.delay:
        enabled: true

processors:
  resource/pg-host-1:
    attributes:
      - action: insert
        key: datadog.host.name
        value: <HOST>
  cumulativetodelta: {}
  deltatorate:
    metrics:
      - postgresql.tup_returned
      - postgresql.tup_fetched
      - postgresql.tup_inserted
      - postgresql.tup_updated
      - postgresql.tup_deleted
      - postgresql.operations
      - postgresql.commits
      - postgresql.rollbacks
      - postgresql.blks_hit
      - postgresql.blks_read
      - postgresql.temp_files
      - postgresql.temp.io
      - postgresql.function.calls
      - postgresql.index.scans
      - postgresql.sequential_scans
      - postgresql.blocks_read
```

詳細な設定オプションと要件については、[PostgreSQL receiver documentation][1] を参照します。

### ホストメトリクスレシーバー {#host-metrics-receiver}

```yaml
receivers:
  hostmetrics:
    scrapers:
      load:
      cpu:
        metrics:
         system.cpu.utilization:
           enabled: true
      memory:
      network:
```

### ファイルログレシーバー {#file-log-receiver}

この例では、`log_destination = 'jsonlog'` が設定された PostgreSQL 15 以降を想定しています。デフォルトの `stderr` ログ形式を使用する場合は、`log_line_prefix` に合わせてオペレーターを調整します。

```yaml
receivers:
  filelog:
    include:
      - <PATH_TO_YOUR_POSTGRESQL_LOG>
    operators:
      - type: json_parser
        parse_from: body
        timestamp:
          parse_from: attributes.timestamp
          layout: "%Y-%m-%d %H:%M:%S.%L %Z"

processors:
  transform/logs:
    log_statements:
      - context: resource
        statements:
          - set(attributes["datadog.host.name"], "<HOST>")
          - set(attributes["datadog.log.source"], "postgresql")

  batch: {}
```

### サービスパイプライン {#service-pipelines}

```yaml
service:
  pipelines:
    metrics/pg-host-1:
      receivers: [postgresql/pg-host-1]
      processors: [resource/pg-host-1, cumulativetodelta, deltatorate]
      exporters: [datadog/exporter]
```

ホストメトリクスレシーバーを設定した場合は、別のメトリクスパイプラインに追加します。

```yaml
    metrics/host:
      receivers: [hostmetrics]
      processors: [cumulativetodelta]
      exporters: [datadog/exporter]
```

ファイルログレシーバーを設定した場合は、ログパイプラインを追加します。

```yaml
    logs:
      receivers: [filelog]
      processors: [transform/logs, batch]
      exporters: [datadog/exporter]
```

## 収集されたデータ {#data-collected}

{{< mapping-table resource="postgresql.csv">}}

OpenTelemetry と Datadog のメトリクス名の完全なマッピングについては、[OpenTelemetry Metrics Mapping][5] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/postgresqlreceiver
[2]: https://app.datadoghq.com/dash/integration/235/postgres---overview
[3]: https://app.datadoghq.com/dash/integration/17/postgres---metrics
[4]: /ja/opentelemetry/setup/collector_exporter/
[5]: /ja/opentelemetry/guide/metrics_mapping/
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver