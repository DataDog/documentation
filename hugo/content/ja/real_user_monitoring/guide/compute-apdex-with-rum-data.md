---
description: RUM(Real User Monitoring) データを使用して Apdex スコアとカスタムパフォーマンス指標を計算するためのガイド
further_reading:
- link: /tracing/guide/configure_an_apdex_for_your_traces_with_datadog_apm
  tag: ドキュメント
  text: サービスごとの Apdex スコアの設定
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM ダッシュボード
- link: /real_user_monitoring/setup/data_collected/?platform=browser
  tag: ドキュメント
  text: 収集される RUM ブラウザデータ
- link: /real_user_monitoring/android/data_collected
  tag: ドキュメント
  text: 収集される RUM Android データ
- link: /real_user_monitoring/ios/data_collected
  tag: ドキュメント
  text: 収集される RUM iOS データ
title: RUM データを使用した Apdex およびカスタムパフォーマンス指標の計算
---
## 概要 {#overview}

Datadog は、ブラウザおよびモバイル RUM SDK(ソフトウェア開発キット)から Real User Monitoring (RUM) イベントを収集し、このイベントを使用してクイックグラフを作成したり、Apdex などのパフォーマンス指標メトリクスを計算したりできます。

Apdex スコアを計算するには、APM(アプリケーションパフォーマンスモニタリング)のサービスモニタリング、または RUM SDK のユーザーモニタリングデータを使用できます。このガイドでは、RUM データと [Quick Graph][1] 内の {{< ui >}}Query Value{{< /ui >}} ウィジェットを使用して、アプリケーションの Apdex を計算する手順を説明します。

サービスモニタリングデータを使用した Apdex の計算について詳しくは、[サービスごとの Apdex スコアの設定][2]を参照してください。

## 前提条件 {#prerequisites}

- Web またはモバイルアプリケーションが RUM SDK でインスツルメントされていること。インスツルメンテーションの設定については、[RUM ブラウザモニタリング][3]、[RUM Android モニタリング][4]、および [RUM iOS モニタリング][5] を参照してください。
- アプリケーションからのイベントが Datadog で利用可能であること。

## Apdex スコアの計算 {#compute-an-apdex-score}

以下の例では、RUM イベントの Largest Contentful Paint パフォーマンスメトリクスと `T = 2 sec` の仮のしきい値を使用して、Apdex スコアを計算します。不満を感じる最短の待ち時間は `4T = 8 sec` です。結果の値は、ダッシュボードやノートブックにエクスポートできるクエリ値ウィジェットのクイックグラフに表示されます。

### クイックグラフの作成 {#create-a-quick-graph}

1. [{{< ui >}}Dashboards{{< /ui >}}] > [{{< ui >}}Quick Graph{{< /ui >}}] に移動します。
2. 3 つの RUM クエリを作成します。
   * [満足と評価されるすべてのページ読み込み(Largest Contentful Paint の読み込み時間が 2 秒未満の RUM ビュー)を対象に、クエリ `a`](#query-a) を作成します。
   * [許容範囲内のすべてのページ読み込み(Largest Contentful Paint の読み込み時間が 8 秒未満の RUM ビュー)を対象に、クエリ `b`](#query-b) を作成します。
   * [すべてのページ読み込み(すべての RUM ビュー)を対象に、クエリ `c`](#query-c) を作成します。
3. [{{< ui >}}Formula{{< /ui >}}] フィールドに Apdex の式 `(a + 0.5 * b) / c` を入力します。
4. [{{< ui >}}Select a visualization{{< /ui >}}] の下で [{{< ui >}}Query Value{{< /ui >}}] をクリックします。クエリ値ウィジェットが表示されます。
5. [時間枠セレクター] で [{{< ui >}}Past 1 Day{{< /ui >}}] を選択します。デフォルトでは、ウィジェットは [Global Time](グローバル時間)で表示されます。
6. グラフの名前(`Apdex Score` など)を入力します。
7. 必要に応じて、クイックグラフをダッシュボードやノートブックにエクスポートするか、コピーして貼り付けます。または、[{{< ui >}}Export{{< /ui >}}] > [{{< ui >}}New Dashboard{{< /ui >}}] をクリックして、このクイックグラフを含むダッシュボードを作成します。

#### クエリ A {#query-a}

1. [{{< ui >}}Graph your data{{< /ui >}}] で、クエリ `a` のデータソースとして [`RUM`] を選択し、`@view.largest_contentful_paint:<2s` を入力します。
2. Enter キーを押すか、ドロップダウンメニューの [**Update query**](クエリを更新)をクリックします。`Largest Contentful Paint:<2s` クエリが、クエリ `a` の `RUM` の横に表示されます。

#### クエリ B {#query-b}

1. クエリ `b` を作成するには、[{{< ui >}}\+ Add Query{{< /ui >}}] をクリックします。
2. クエリ `b` のデータソースとして [`RUM`] を選択し、`@view.largest_contentful_paint:[2s TO 8s]` を入力します。
3. Enter キーを押すか、ドロップダウンメニューの [**Update query**] をクリックします。`Largest Contentful Paint:[2s - 8s]` クエリが、クエリ `b` の `RUM` の横に表示されます。

#### クエリ C {#query-c}

1. クエリ `c` を作成するには、[{{< ui >}}\+ Add Query{{< /ui >}}] をクリックします。
2. クエリ `c` のデータソースとして [`RUM`] を選択し、`@type:view` を入力します。
3. Enter キーを押すか、ドロップダウンメニューの [**Update query**] をクリックします。`type:view` クエリが、クエリ `c` の `RUM` の横に表示されます。

{{< img src="real_user_monitoring/guide/quick-graph.png" alt="クイックグラフでの Apdex スコア" style="width:100%;">}}

### JSON 設定 {#json-configuration}

このグラフの JSON コードにアクセスするには、[{{< ui >}}Edit{{< /ui >}}] の横にある [{{< ui >}}JSON{{< /ui >}}] タブをクリックします。

右上のコピーアイコンをクリックして、クイックグラフの JSON をクリップボードにコピーします。

{{< code-block lang="json" filename="JSON" disable_copy="false" collapsible="true" >}}
{
    "viz": "query_value",
    "requests": [
        {
            "formulas": [
                {
                    "formula": "(query1 + 0.5 * query2) / query3"
                }
            ],
            "queries": [
                {
                    "search": {
                        "query": "@type:view @view.largest_contentful_paint:<2000000000"
                    },
                    "data_source": "rum",
                    "compute": {
                        "aggregation": "count"
                    },
                    "name": "query1",
                    "indexes": [
                        "*"
                    ],
                    "group_by": []
                },
                {
                    "search": {
                        "query": "@type:view @view.largest_contentful_paint:[2000000000 TO 8000000000]"
                    },
                    "data_source": "rum",
                    "compute": {
                        "aggregation": "count"
                    },
                    "name": "query2",
                    "indexes": [
                        "*"
                    ],
                    "group_by": []
                },
                {
                    "search": {
                        "query": "@type:view"
                    },
                    "data_source": "rum",
                    "compute": {
                        "aggregation": "count"
                    },
                    "name": "query3",
                    "indexes": [
                        "*"
                    ],
                    "group_by": []
                }
            ],
            "response_format": "scalar",
            "conditional_formats": []
        }
    ],
    "autoscale": true,
    "precision": 2
}
{{< /code-block >}}

## その他の可視化と Apdex スコア {#additional-visualizations-and-apdex-scores}

上記の例では、Apdex スコアは View RUM イベントと Largest Contentful Paint パフォーマンスメトリクスに関連しています。 

以下の方法で他の Apdex スコアを計算することもできます。

- 時間の経過に伴う Apdex スコアの傾向を確認するには、[{{< ui >}}Select your visualization{{< /ui >}}] で [{{< ui >}}Query Value{{< /ui >}}] の代わりに [{{< ui >}}Timeseries{{< /ui >}}] を選択します。
- 特定のアプリケーションの Apdex スコアを計算するには、`@application.name` クエリをもう 1 つ追加して数式を更新します。
- First Contentful Paint などの別の RUM パフォーマンスメトリクスを使用して Apdex スコアを計算するには、クエリ内の `@view.largest_contentful_paint` を `@view.first_contentful_paint` に置き換えます。

アプリケーションの追加のパフォーマンス指標を計算するには、[クイックグラフを作成する](#create-a-quick-graph)前に、必要なデータポイントと関連する RUM イベントを特定します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/dashboards/guide/quick-graphs/
[2]: /ja/tracing/guide/configure_an_apdex_for_your_traces_with_datadog_apm
[3]: /ja/real_user_monitoring/application_monitoring/browser/
[4]: /ja/real_user_monitoring/setup/install/?platform=android
[5]: /ja/real_user_monitoring/setup/install/?platform=ios