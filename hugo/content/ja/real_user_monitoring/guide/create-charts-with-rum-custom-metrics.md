---
description: RUM(リアルユーザーモニタリング) カスタムメトリクスをダッシュボードやノートブックでグラフとして可視化する方法を学びます。
further_reading:
- link: /real_user_monitoring/measure_health_with_metrics/create_custom_metrics
  tag: ドキュメント
  text: RUM イベントからカスタムメトリクスを生成する
- link: /real_user_monitoring/guide/alerting-with-rum
  tag: ドキュメント
  text: RUM データでアラートを作成する
- link: /real_user_monitoring/administer_and_extend_rum/dashboards/
  tag: ドキュメント
  text: RUM ダッシュボード
- link: /dashboards/
  tag: ドキュメント
  text: ダッシュボード
title: RUM カスタムメトリクスでグラフを作成する
---
## 概要 {#overview}

[RUM ベースのカスタムメトリクス][1] を使用すると、ブラウザやモバイルアプリケーションからのイベントデータを集計し、最大 15 か月間の傾向を可視化できます。[カスタムメトリクスを作成][1] すると、ダッシュボード、ノートブック、SLO(サービスレベル目標) など、Datadog のメトリクスが表示されるあらゆる場所で使用できます。

## RUM カスタムメトリクスをダッシュボードに追加する {#add-a-rum-custom-metric-to-a-dashboard}

1. 既存のダッシュボードを開くか、[ダッシュボードを作成][2]します。
2. [**Add Widgets**](ウィジェットを追加) をクリックし、ウィジェットタイプを選択します。詳細は、[適切なウィジェットを選択する](#choose-the-right-widget)を参照してください。
3. ウィジェットエディターで、データソースを [**Metrics**](メトリクス) に設定します。
4. カスタムメトリクス名を入力します (例: `rum.sessions.count_by_geography`)。
5. タグフィルターを適用してデータの範囲を絞ります (例: `env:prod`)。
6. データを分類するために [**group by**](グループ化) タグを選択します (例: `@application.name`)。
7. [**Save**](保存) をクリックして、ウィジェットをダッシュボードに追加します。

## 適切なウィジェットを選択する {#choose-the-right-widget}

次の表は、一般的な RUM のユースケースとウィジェットタイプを対応させたものです。

| ユースケース | 推奨ウィジェット |
|---|---|
| 時間の経過に伴うエラー率またはセッション数 | [Timeseries](時系列) |
| 読み込み時間が長いページ上位 | [Top List](トップリスト) |
| クラッシュフリー率などの単一の KPI(重要業績評価指標) | [Query Value](クエリ値) |
| 読み込み時間の分布 ([パーセンタイル集計][3] が必要) | [Distribution](分布) |
| 国またはバージョン別の内訳 | [Geomap](ジオマップ) または [Top List] |

## 数式を使用してメトリクスを組み合わせる {#combine-metrics-with-formulas}

数式を使用して、単一のウィジェット内で複数の RUM カスタムメトリクスを組み合わせることができます。これは、レートや比率などの派生値を計算するのに役立ちます。

たとえば、クラッシュフリー率を計算するには、2 つのカスタムメトリクスを作成します。
- **`rum.sessions.crash_free`**: クラッシュせずに完了したセッションの数。
- **`rum.sessions.total`**: 全セッションの数。

ウィジェットエディターで、両方のメトリクスを個別のクエリとして追加し、数式 `a / b * 100` を入力してパーセンテージを計算します。

{{< img src="real_user_monitoring/guide/create-charts-with-custom-metrics/custom-metrics-formulas-example.png" alt="2 つの RUM カスタムメトリクスクエリを数式で組み合わせ、クラッシュフリー率をパーセンテージで計算するウィジェットエディター。" style="width:100%;" >}}

## 再利用可能なチャートにテンプレート変数を使用する {#use-template-variables-for-reusable-charts}

テンプレート変数を使用すると、ウィジェットを複製することなく、複数のアプリケーション、環境、またはバージョンで機能するダッシュボードを作成できます。

ダッシュボードにテンプレート変数を追加するには、次の手順を実行します。

1. ダッシュボード上部の [**Add Variable**](変数を追加) をクリックします。
2. データソースとして [**Metrics**] を選択します。
3. `application.name`、`env`、`version` などのタグキーを選択します。

変数を追加した後、`$variable_name` 構文を使用してウィジェットクエリ内でその変数を参照します。たとえば、ウィジェットを `application.name:$application` でフィルタリングし、閲覧者が表示するアプリケーションを選択できるようにします。

## チャート作成の例 {#charting-examples}

### 国別のコンバージョンファネルでの離脱を追跡する {#track-conversion-funnel-drop-off-by-country}

[**Geomap**] ウィジェットで、国別にグループ化されたチェックアウト完了セッションをカウントするカスタムメトリクスを使用します。`@session.type:user` でフィルタリングして合成トラフィックを除外し、`@geo.country` タグでグループ化して、コンバージョンファネルでユーザーが離脱する箇所を可視化します。

### リリースバージョン別のクラッシュフリー率を監視する {#monitor-crash-free-rate-by-release-version}

[**Timeseries**] ウィジェットで、[数式を使用してメトリクスを組み合わせる](#combine-metrics-with-formulas)セクションの数式パターンを使用し、クラッシュフリー率の経時的な変化を追跡します。`version` でグループ化して、リリース間の安定性を比較し、特定のビルドによって生じたリグレッションを検出します。

### ページ読み込みパフォーマンスの傾向を可視化する {#visualize-page-load-performance-trends}

[**Distribution**] ウィジェットで、パーセンタイル集計が有効な分布メトリクスを使用し、P50、P75、P90、P99 の値を表示します。特定のビュー名でフィルタリングして、チェックアウトやサインアップフローなどの重要なページに焦点を当てます。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /ja/real_user_monitoring/measure_health_with_metrics/create_custom_metrics#percentile-aggregation