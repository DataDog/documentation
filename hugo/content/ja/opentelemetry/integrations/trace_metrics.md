---
aliases:
- /ja/opentelemetry/collector_exporter/trace_metrics/
further_reading:
- link: /opentelemetry/collector_exporter/
  tag: ドキュメント
  text: Collector の使用を開始する
- link: /opentelemetry/ingestion_sampling/
  tag: ドキュメント
  text: OpenTelemetry による取り込みサンプリング
- link: /opentelemetry/guide/service_entry_spans_mapping/
  tag: ドキュメント
  text: OpenTelemetry セマンティック規約をサービスエントリスパンにマッピングする
title: トレースメトリクス
---
## 概要 {#overview}

{{< img src="/opentelemetry/collector_exporter/trace_metrics.png" alt="OpenTelemetry からの APM メトリクス" style="width:100%;" >}}

Datadog APM は、リクエスト率、エラー、処理時間（RED）を測定するトレースメトリクスを使用して、Catalog、Service Page、Resource Page、および `trace.*` メトリクスに基づいて構築されたあらゆる機能を支えます。

このページでは、[アップストリーム OpenTelemetry Collector][1] など、OTLP データを Datadog に送信するセットアップについて説明します。[DDOT Collector][4] または [Datadog Exporter and Connector][6] を使用する場合、Datadog Connector がトレースメトリクスを計算します。DDOT SDK (OpenTelemetry モードの Datadog SDK) については、[トレースメトリクスの外挿設定と最小バージョン][3]を参照してください。

## ソースを選択 {#choose-a-source}

3 つのソースからトレースメトリクスを計算できます。Datadog は `span_metrics` コネクタを推奨しています。

| ソース | サンプリング動作 | 課金 |
|---|---|---|
| [`span_metrics` コネクタ](#use-the-span_metrics-connector)（推奨） | Collector が受信したすべてのスパンからメトリクスを計算します。コネクタをすべてのサンプリングプロセッサーより前に配置してください。| APM に含まれています。|
| [SDK からの HTTP メトリクス](#use-http-metrics-from-the-sdk) | SDK がエクスポート前にすべてのリクエストを集計するため、スパンサンプリングの影響を受けません。| トレースメトリクスに使用される属性は APM に含まれています。未加工の HTTP メトリクスは、削除しない限り [Custom Metrics][7] として課金されます。|
| [Datadog インテークに送信されたスパン](#compute-trace-metrics-in-the-datadog-intake) | インテークが受信したスパンからのみメトリクスを計算します。すべてのトラフィックをカバーするには、サンプリングされていないスパンを送信してください。| APM に含まれています。|

Datadog が両方のソースからトレースメトリクスを計算することになるため、`span_metrics` コネクタと HTTP メトリクスを併用しないでください。

## span_metrics コネクタを使用する {#use-the-span-metrics-connector}

[推奨される Collector 設定][1]で該当する環境を選択し、その `span_metrics` コネクタブロック全体を使用します。そのすべてのディメンションを保持してください。Datadog はこれらを使用して、ホストタグ、ピアサービス、オペレーション名、リソース名を導出します。

Collector が受信したすべてのスパンからのメトリクスをコネクタに計算させるには、すべてのサンプリングプロセッサーより前にコネクタを配置してください。

[ゲートウェイデプロイメント][8] では、各アップストリーム Collector に独自の `span_metrics` コネクタを割り当ててください。サンプリング済みのスパンを受信するゲートウェイは、実際より少なく集計されたメトリクスを生成します。

## SDKのHTTPメトリクスを使用する {#use-http-metrics-from-the-sdk}

Datadogは、OpenTelemetry SDKが発行する [HTTPメトリクス][9] からトレースメトリクスを計算できます。このソースには次の制限があります。

- すべての言語のSDKがHTTPメトリクスを発行するわけではありません。
- HTTPメトリクスには、RPC、データベース、またはメッセージングスパンに相当するものはありません。
- OpenTelemetry仕様では `http.server.request.duration` と `http.client.request.duration` のみが安定しています。

このソースを使用するには、[`dd-otel-metric-config` ヘッダー][10] で `trace_metrics.instrumentation_metrics_calc` を `true` に設定してください。生の HTTP メトリクスを保持するか破棄するかを設定するには、`raw_instrumentation_metrics_drop` を設定してください。

次のテーブルは、各組み合わせの結果を示しています。両方のフィールドのデフォルトは `false` です。

| `trace_metrics.instrumentation_metrics_calc` | `raw_instrumentation_metrics_drop` | 結果 |
|---|---|---|
| `true` | `true` | HTTPメトリクスは、カーディナリティを抑えたトレースメトリクスの算出に使用されます。Datadogは生のHTTPメトリクスを破棄するため、Custom Metricsとして課金されることはありません。|
| `true` | `false` | HTTPメトリクスはトレースメトリクスの算出に使用されます。Datadogは生のHTTPメトリクスもフルカーディナリティでCustom Metricsとして保持するため、独自のダッシュボードやモニターで使用できます。|
| `false` | `true` | 効果はありません。`raw_instrumentation_metrics_drop`は `trace_metrics.instrumentation_metrics_calc` が `true` の場合にのみ適用されるためです。Datadogは生のHTTPメトリクスをフルカーディナリティでCustom Metricsとして保持します。トレースメトリクスの生成に使用せずにそれらを破棄するには、Collector でフィルタリングするか、SDK で無効にしてください。|
| `false` | `false` | Datadogは生のHTTPメトリクスをフルカーディナリティでCustom Metricsとして保持します。|

## Datadog インテークでトレースメトリクスを計算する {#compute-trace-metrics-in-the-datadog-intake}

Datadogでは、デフォルトでOTLPトレースインテークに送信されたトレースのトレースメトリクスは計算されません。送信するスパンからそれらを計算するには、トレースを送信するエクスポーターで `compute_stats` ヘッダーを `true` に設定してください。例については、[OTLP インテークにトレースを送信する][11] を参照してください。

## 収集されるデータ {#data-collected}

[トレースメトリクス][2]を参照してください。

## 完全な構成の例 {#full-example-configuration}

動作する完全なサンプルファイルについては、[`opentelemetry-examples` リポジトリ][5]を参照してください。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/opentelemetry/setup/collector_exporter/#span-metrics-connector
[2]: /ja/tracing/metrics/metrics_namespace/
[3]: /ja/opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks
[4]: /ja/opentelemetry/setup/ddot_collector/install/kubernetes_daemonset/#datadog-connector
[5]: https://github.com/DataDog/opentelemetry-examples/tree/be842bc1447337c32f2d6265612232932a6cdbfd/configurations/opentelemetry-collector
[6]: /ja/opentelemetry/setup/collector_exporter/datadog_exporter/
[7]: /ja/metrics/custom_metrics/
[8]: https://opentelemetry.io/docs/collector/deploy/gateway/
[9]: https://opentelemetry.io/docs/specs/semconv/http/http-metrics/
[10]: /ja/opentelemetry/setup/collector_exporter/#dd-otel-metric-config-header
[11]: /ja/opentelemetry/setup/otlp_ingest/traces/