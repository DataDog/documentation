---
further_reading:
- link: /opentelemetry/setup/
  tag: ドキュメント
  text: OpenTelemetry データを Datadog に送信する
title: OpenTelemetry のトレースとメトリクスを相関付ける
---
## 概要 {#overview}

トレースとホストメトリクスを相関付けることで、応答の遅いリクエストから、そのリクエストが実行されたホストまたはコンテナの CPU とメモリのメトリクスへ直接移動できます。これにより、リソースの競合がパフォーマンス問題の根本原因であるかどうかを判断するのに役立ちます。

トレースとメトリクスの相関付けは、以下のリソース属性に依存します。

- `host.name`: ホストメトリクス (CPU、メモリ、ディスク) との相関付け用。
- `container.id`: コンテナメトリクスとの相関付け用。

## 要件 {#requirements}

開始する前に、[統合サービスタグ付け][1] が設定されていることを確認してください。これは、Datadog でのすべてのデータ相関付けに必要です。

## セットアップ {#setup}

トレースとメトリクスを相関付けるには、次の操作を行う必要があります。

1. **ホストメトリクスの収集**: OpenTelemetry Collector がホストメトリクスを収集し、Datadog に送信するように設定されている必要があります。

2. **一貫したタグ付けの確保**: Datadog がトレースとメトリクスをリンクするには、両方で一貫した `host.name` (ホストの場合) または `container.id` (コンテナの場合) 属性を共有している必要があります。


### 1. ホストメトリクスの収集 {#1-collect-host-metrics}

インフラストラクチャからシステムレベルのメトリクスを収集するには、OpenTelemetry Collector の設定で `hostmetrics` レシーバーを有効にします。このレシーバーは、CPU、メモリ、ディスク、ネットワーク使用率などのメトリクスを収集します。

`hostmetrics` レシーバーを Collector 設定の `receivers` セクションに追加し、`metrics` パイプラインで有効にします。


```yaml
receivers:
  hostmetrics:
    collection_interval: 10s
    scrapers:
      cpu:
      memory:
      disk:
      ...

service:
  pipelines:
    metrics:
      receivers: [hostmetrics, ...]
      processors: [...]
      exporters: [...]
```

Kubernetes 固有のセットアップを含む、完全な動作構成については、[Host Metrics][2] のドキュメントを参照してください。

### 2. ホストとコンテナのタグ付けの一貫性を確保する {#2-ensure-consistent-host-and-container-tagging}

相関付けを機能させるには、トレースの `host.name` (または `container.id`) 属性が、`hostmetrics` レシーバーによって収集されたメトリクスの対応する属性と一致している必要があります。

## Datadog で相関データを確認する {#view-correlated-data-in-datadog}

アプリケーションがトレースを送信し、Collector がホストメトリクスを送信した後、[APM Trace View](APM トレースビュー) で相関関係を確認できます。

1. [{{< ui >}}APM{{< /ui >}} > {{< ui >}}Traces{{< /ui >}}][3] に移動します。
2. インスツルメントされたサービスからトレースを見つけてクリックします。
3. トレースのフレームグラフで、インスツルメントされたホスト上で実行されたスパンを選択します。
4. 詳細パネルで、[{{< ui >}}Infrastructure{{< /ui >}}] タブをクリックします。リクエストのその部分を実行したホストの CPU やメモリ使用率などのホストメトリクスが表示されます。

これにより、ホストメトリクスの急上昇が特定のリクエストのパフォーマンスと一致しているかどうかを即座に判断できます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/opentelemetry/correlate/#prerequisite-unified-service-tagging
[2]: /ja/opentelemetry/integrations/host_metrics
[3]: https://app.datadoghq.com/apm/traces