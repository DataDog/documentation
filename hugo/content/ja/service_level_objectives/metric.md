---
aliases:
- /ja/monitors/service_level_objectives/event/
- /ja/monitors/service_level_objectives/metric/
- /ja/service_management/service_level_objectives/metric/
description: メトリクスを使用したサービスレベル目標の定義
further_reading:
- link: /metrics/
  tag: ドキュメント
  text: メトリクスに関する詳細情報
- link: /service_level_objectives/
  tag: ドキュメント
  text: SLO(サービスレベル目標) の概要、構成、計算
- link: https://www.datadoghq.com/blog/define-and-manage-slos/
  tag: ブログ
  text: Datadog で SLO を管理するためのベストプラクティス
- link: https://learn.datadoghq.com/courses/getting-started-slos
  tag: ラーニングセンター
  text: サービスレベル目標 (SLO) 入門
title: メトリクスベースの SLO
---
## 概要 {#overview}

メトリクスベースの SLO は、良好なイベントと不良なイベントを区別するカウントベースのデータストリームに役立ちます。メトリクスクエリは、一定期間における良好なイベントの合計を全イベントの合計で割ることで、サービスレベル指標 (SLI) を計算します。[APM スパン][1]、[RUM イベント][2]、[ログ][3] から生成されたカスタムメトリクスを含む、あらゆるメトリクスを使用して SLO を作成できます。SLO の設定および計算方法の概要については、[サービスレベル目標][4] ページを参照します。

{{< img src="service_level_objectives/metric/metric_slo_side_panel.png" alt="メトリクスベースの SLO の例" >}}

## セットアップ {#setup}

[SLO ステータスページ][5] で、{{< ui >}}\+ New SLO{{< /ui >}} をクリックします。次に、[{{< ui >}}By Count{{< /ui >}}][6] を選択します。

### クエリの定義 {#define-queries}

1. 定義するクエリは、{{< ui >}}Sum of the good events{{< /ui >}} と {{< ui >}}Sum of the bad events{{< /ui >}} の 2 つです。<br>これらは、良好なイベント数と良好なイベントと不良なイベントの合計数との比率として定義される SLI の計算に使用されます。<br><div class="alert alert-danger">合計イベントクエリは、レガシーな SLO 定義です。合計イベントを使用する SLO は UI や API から変更できますが、合計イベントクエリを作成するには API を使用する必要があります。</div>
SLO の計算が正しく機能するように、クエリには COUNT、RATE、またはパーセンタイル対応の DISTRIBUTION メトリクスを使用する必要があります。詳細については、[Querying][9] を参照します。
1. タグを使用して特定のグループを含めたり除外したりするには、{{< ui >}}FROM{{< /ui >}} フィールドを使用します。
1. パーセンタイル対応の DISTRIBUTION メトリクスの場合、`count values...` アグリゲーターを使用して、カウントするメトリクス値の数値しきい値を指定する必要があります。この機能はしきい値クエリと呼ばれ、数値しきい値に一致する生の値をカウントして、分子と分母のカウントを生成できます。詳細については、[しきい値クエリ][7]を参照してください。
1. 必要に応じて、パーセンタイル対応の DISTRIBUTION メトリクスでは、`count values..` アグリゲーターのすぐ右にあるドロップダウンを使用して、特定のグループごとに SLI を分類できます。
1. 必要に応じて、COUNT または RATE メトリクスでは、`sum by` アグリゲーターを使用して、特定のグループごとに SLI を分類できます。

**例:** HTTP リターンコードを追跡しており、メトリクスに `code:2xx OR code:3xx OR code:4xx OR code:5xx` のようなタグが含まれている場合。良好なイベントの合計は `sum:httpservice.hits{code:2xx} + sum:httpservice.hits{code:4xx}` になります。一方、`bad` のイベントは `sum:httpservice.hits{code:5xx}` になります。

なぜ `HTTP 3xx` は除外されるのですか？- これらは通常リダイレクトであり、SLI の良否どちらにもカウントすべきではありませんが、3xx 以外のエラーコードはカウントすべきです。`total` の場合はすべてのタイプから `HTTP 3xx` を除いたものが必要ですが、`numerator` の場合は `OK` タイプのステータスコードのみが必要です。

#### メトリクスベース SLI のマルチグループ{#multi-group-for-metric-based-slis}

メトリクスベース SLI を使用すると、SLI の最も重要な属性に焦点を当てることができます。エディターで `datacenter`、`env`、`availability-zone`、`resource` のようなタグ、またはその他の関連するグループを使用して、メトリクスベース SLI にグループを追加できます。

{{< img src="service_level_objectives/metric/good_bad_events_creation.png" alt="グループ化されたメトリクスベース SLO のエディター" >}}

これらの SLI をグループ化することで、各グループのステータス、良好なリクエスト数、残りのエラーバジェットを詳細パネルで可視化できます。

{{< img src="service_level_objectives/metric/good_bad_events_status.png" alt="メトリクスベース SLO のグループ別結果" >}}

デフォルトでは、棒グラフに SLO 全体の良好なリクエスト数と不良なリクエスト数が表示されます。テーブル内の対応する行をクリックすることで、棒グラフを個々のグループの良好なリクエスト数と不良なリクエスト数に絞り込むことができます。さらに、棒グラフのすぐ下にある凡例で適切なオプションを選択することで、良好なリクエスト数または不良なリクエスト数の表示・非表示を切り替えることもできます。

### SLO 目標の設定 {#set-your-slo-targets}

SLO 目標は、目標パーセンテージと期間で構成されます。メトリクスベースの SLO の目標を設定する場合、目標パーセンテージは SLO の分母で指定された全イベントのうち良好なイベントが占めるべき割合を指定し、期間は目標を追跡するローリング期間を指定します。

例: `99% of requests should be error-free over the past 7 days`。

SLO が目標パーセンテージを上回っている間、SLO のステータスは緑色のフォントで表示されます。目標パーセンテージを下回ると、SLO のステータスは赤色のフォントで表示されます。必要に応じて、SLO 違反が近づいていることを示すために、目標パーセンテージより低い警告パーセンテージを設定することもできます。警告パーセンテージを下回った場合 (ただし、目標パーセンテージは下回っていない場合)、SLO のステータスは黄色のフォントで表示されます。

**注:** メトリクスベースの SLO 目標には、小数点以下 3 桁まで指定できます。SLO の詳細 UI に表示される精度は、最大で `num_target_decimal_places + 1 = 4 decimal places` となります。表示される正確な精度は、分母クエリの値の大きさによって異なります。分母の値が大きいほど、小数点以下 4 桁を上限として、より高い精度で表示できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://docs.datadoghq.com/ja/tracing/generate_metrics/
[2]: https://docs.datadoghq.com/ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[3]: https://docs.datadoghq.com/ja/logs/log_configuration/logs_to_metrics/#overview
[4]: /ja/service_level_objectives
[5]: https://app.datadoghq.com/slo
[6]: https://app.datadoghq.com/slo/new/metric
[7]: /ja/metrics/distributions/#threshold-queries
[8]: /ja/service_level_objectives/monitor/
[9]: https://docs.datadoghq.com/ja/dashboards/querying/#advanced-graphing