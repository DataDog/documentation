---
aliases:
- /ja/opentelemetry/guide/metrics_mapping/
- /ja/opentelemetry/schema_semantics/metrics_mapping/
disable_sidebar: true
further_reading:
- link: /metrics/open_telemetry/otlp_metric_types
  tag: ドキュメント
  text: OTLP メトリクスタイプ
- link: /opentelemetry/guide/semantic_mapping
  tag: ドキュメント
  text: OpenTelemetry から Datadog へのリソース属性マッピング
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: ブログ
  text: Datadog による OpenTelemetry ネイティブのデータベースモニタリング
title: OpenTelemetry メトリクスマッピング
---
## 概要 {#overview}

Datadog の製品と可視化は、特定の命名パターンに従うメトリクスとタグに基づいて構築されています。Datadog は、受信した OpenTelemetry メトリクスを適切な Datadog メトリクス形式に自動的にマッピングします。これらのマッピングを自分で設定する必要はありません。このマッピングプロセスによって追加のメトリクスが作成される場合がありますが、これらは Datadog の課金には影響しません。

<div class="alert alert-info"><strong>クエリで OpenTelemetry と Datadog のメトリクスを統合したいですか？</strong>[Metrics Query Editor](メトリクスクエリエディター) から <a href="/metrics/open_telemetry/query_metrics">Datadog と OpenTelemetry のメトリクスを横断してクエリを実行する方法</a>を確認します。</div>

## メトリクスマッピング {#metrics-mappings}

次の表は、さまざまなインテグレーションのメトリクスマッピングを示しています。検索とフィルターのコントロールを使用して、特定のインテグレーションのマッピングを探します。

詳細については、[OpenTelemetry インテグレーション][11] を参照してください。

{{< multifilter-search resource="_data/semantic-core/unified_semantic_core.json">}}

## 関連ドキュメント {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[2]: /ja/opentelemetry/otel_collector_datadog_exporter/
[3]: /ja/universal_service_monitoring/setup/
[4]: /ja/opentelemetry/guide/semantic_mapping/
[5]: https://app.datadoghq.com/infrastructure/map?fillby=avg%3Acpuutilization&groupby=availability-zone
[6]: https://app.datadoghq.com/infrastructure
[7]: /ja/opentelemetry/collector_exporter/#out-of-the-box-dashboards
[8]: /ja/tracing/trace_explorer/trace_view/?tab=hostinfo
[9]: /ja/opentelemetry/otel_collector_datadog_exporter/?tab=onahost#containers-overview-dashboard
[10]: /ja/tracing/trace_explorer/trace_view/
[11]: /ja/opentelemetry/integrations/