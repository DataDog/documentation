---
aliases:
- /ja/real_user_monitoring/generate_metrics/
- /ja/real_user_monitoring/platform/generate_metrics/
description: RUM(リアルユーザーモニタリング) イベントからカスタムメトリクスを作成します。
further_reading:
- link: /real_user_monitoring/setup/
  tag: ドキュメント
  text: ブラウザおよびモバイルアプリケーションから RUM イベントをキャプチャする方法を学習します
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer でクエリを作成する方法を学習します
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/#event-types
  tag: ドキュメント
  text: RUM イベントタイプについて学習します
- link: /logs/log_configuration/logs_to_metrics/
  tag: ドキュメント
  text: 取り込まれたログからメトリクスを生成します
- link: https://www.datadoghq.com/blog/track-customer-experience-with-rum-metrics/
  tag: ブログ
  text: RUM ベースのメトリクスを生成して、顧客体験の長期的な傾向を追跡します
title: カスタムメトリクスの作成
---
## 概要 {#overview}

RUM ベースのカスタムメトリクスは、保持期間に関係なく、取り込まれたすべてのセッションに対して計算されます。[保持フィルター][16]によってセッションの一部のみが [RUM Explorer][2] に保持される場合でも、メトリクスには Datadog SDK が送信するトラフィックの 100% が反映されます。そもそも SDK(ソフトウェア開発キット) が送信するセッション数を制御するには、[セッションの管理][1]を参照します。

RUM ベースのカスタムメトリクスは、RUM イベントセットのデータを要約するための費用対効果の高いオプションです。RUM データ全体の傾向や異常を、最大 15 か月間、詳細なレベルで可視化できます。カスタムメトリクスを作成したら、[RUM カスタムメトリクスを使用したグラフの作成][17]を参照して、ダッシュボードに追加します。

**課金に関する注意:**  RUM イベントから作成されたメトリクスは、[カスタムメトリクス][3]として課金されます。

## RUM ベースのカスタムメトリクスの作成 {#create-a-rum-based-custom-metric}

RUM イベントデータからカスタムメトリクスを作成するには、[{{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Application Management{{< /ui >}} > {{< ui >}}Generate Metrics{{< /ui >}}][4]に移動し、{{< ui >}}\+ New Metric{{< /ui >}}をクリックします。

{{< img src="real_user_monitoring/generate_metrics/new_metrics_button-2.png" alt="[+ New Metric](新しいメトリクス) をクリックして、RUM ベースのカスタムメトリクスを作成します" width="80%" >}}

[RUM Explorer][5] で検索クエリからカスタムメトリクスを作成するには、{{< ui >}}Export{{< /ui >}}ボタンをクリックし、ドロップダウンメニューから {{< ui >}}Generate new metric{{< /ui >}} を選択します。

{{< img src="real_user_monitoring/generate_metrics/generate_metric_example.png" alt="RUM ベースのカスタムメトリクスの生成" width="80%" >}}

1. [カスタムメトリクス][3]には、`rum.sessions.count_by_geography` のような標準メトリクス用に予約されている `datadog.estimated_usage`、`rum.measure`、`rum.investigate` で始まらない名前を付けます。詳細については、[命名規則][6]を参照してください。
2. `Sessions`など、カスタムメトリクスを作成するイベントタイプを選択します。オプションには、{{< ui >}}Sessions{{< /ui >}}、{{< ui >}}Views{{< /ui >}}、{{< ui >}}Actions{{< /ui >}}、{{< ui >}}Errors{{< /ui >}}、{{< ui >}}Resources{{< /ui >}}、{{< ui >}}Long Tasks{{< /ui >}}、および{{< ui >}}Vitals{{< /ui >}}があります。詳細については、[RUMイベントの検索][7]を参照してください。
3. `@session.type:user` など、RUM Explorer の[検索構文][8]を使用して、RUM イベントをフィルタリングする検索クエリを作成します。
4. {{< ui >}}Count{{< /ui >}}の横にあるドロップダウンメニューから、追跡するフィールドを選択します。

   - `*` を選択すると、検索クエリに一致するすべての RUM イベントのカウントメトリクスが生成されます。
   - 必要に応じて、`@session.time_spent` などのイベント属性を入力し、数値を集計して、セッション継続時間などの RUM イベントに含まれる数値に対応する `count` または [`distribution`][11] メトリクスを作成します。

   RUM 属性ファセットがメジャーである場合、メトリクス値は RUM 属性値になります。

5. {{< ui >}}group by{{< /ui >}}の横にあるドロップダウンメニューから、グループ化するパスを選択します。メトリクスタグ名は、`@` を除いた元の属性名またはタグ名です。デフォルトでは、RUM イベントから生成されたカスタムメトリクスには、明示的に追加されない限りタグは含まれません。`@error.source` や `env` など、RUM イベントに存在する属性またはタグディメンションを使用して、メトリクスタグを作成できます。
   
   <div class="alert alert-danger">RUM ベースのカスタムメトリクスは <a href="/metrics/custom_metrics/">カスタムメトリクス</a>とみなされ、それに応じて課金されます。タイムスタンプ、ユーザー ID、リクエスト ID、セッション ID など、カーディナリティに上限がない、またはカーディナリティが非常に高い属性によるグループ化は避けてください。
   </div>

6. セッションとビューを対象に作成したカスタムメトリクスについては、{{< ui >}}The active session/view starts matching the query{{< /ui >}}または{{< ui >}}The session/view becomes inactive or is completed{{< /ui >}}を選択して、セッションとビューの照合基準を設定します。詳細については、[セッションおよびビューへの RUM ベースのメトリクスの追加](#add-a-rum-based-metric-on-sessions-and-views)を参照します。

7. 必要に応じて、分布メトリクスのパーセンタイル集計を追加します。[パーセンタイル集計](#percentile-aggregation)を参照します。

8. {{< ui >}}Create Metric{{< /ui >}} をクリックします。

RUM ベースのカスタムメトリクスは {{< ui >}}Custom RUM Metrics{{< /ui >}} の下のリストに表示され、[ダッシュボード][9]と[モニター][10]で利用可能になるまで少し時間がかかる場合があります。

履歴データを持つメトリクスに対してデータポイントは作成されません。RUM ベースのカスタムメトリクスのデータポイントは、10 秒間隔で生成されます。メトリクスデータは 15 か月間保持されます。

### パーセンタイル集計{#percentile-aggregation}

高度なクエリ機能を有効にして、分布メトリクスにグローバルに正確なパーセンタイル(P50、P75、P90、P95、P99 など)を使用できます。

<div class="alert alert-danger">パーセンタイルを使用した高度なクエリ機能を有効にすると、より多くの <a href="/metrics/custom_metrics/">カスタムメトリクス</a>が生成され、<a href="/account_management/billing/custom_metrics/">それに応じて課金されます</a>。</div>

### セッションとビューへの RUM ベースのメトリクスの追加 {#add-a-rum-based-metric-on-sessions-and-views}

RUM アプリケーションでアプリケーションまたはユーザーのアクティビティが継続している場合、セッションとビューはアクティブとみなされます。例えば、ユーザーが新しいページを開くと、これらのページビューがユーザーセッションに収集されます。ユーザーがページ上のボタンを操作すると、これらのアクションがページビューに収集されます。

   5 つを超えるエラーを含むユーザーセッション数をカウントする RUM ベースのカスタムメトリクスがあり、セッション ID `123` が午前 11 時に 5 つのエラーに達し、午後 12 時に終了すると仮定します。

   - クエリに一致した時点でセッションまたはビューを計上すると、午前 11 時のタイムスタンプでカウントメトリクスの値が 1 増加します。
   - 非アクティブになったセッションまたはビューを計上すると、午後 12 時のタイムスタンプでカウントメトリクスの値が 1 増加します。

## RUM ベースのカスタムメトリクスの管理 {#manage-rum-based-custom-metrics}

### RUM ベースのカスタムメトリクスの更新 {#update-a-rum-based-custom-metric}

メトリクスを更新するには、メトリクスにカーソルを合わせ、右隅にある{{< ui >}}Edit{{< /ui >}}アイコンをクリックします。

- フィルタークエリ: メトリクスに集計される RUM イベントのセットを変更します。
- 集計グループ: タグを更新して、生成されるメトリクスのカーディナリティを管理します。
- パーセンタイル選択: {{< ui >}}Calculate percentiles{{< /ui >}} トグルをクリックして、パーセンタイルメトリクスの削除または生成を行います。

既存のメトリクス名を変更することはできないため、Datadogでは別のメトリクスを作成することを推奨しています。

### RUM ベースのカスタムメトリクスの削除 {#delete-a-rum-based-custom-metric}

カスタムメトリクスのデータポイントの計算と課金を停止するには、メトリクスにカーソルを合わせ、右隅にある{{< ui >}}Delete{{< /ui >}}アイコンをクリックします。

## 使用量 {#usage}

RUM(リアルユーザーモニタリング) ベースのカスタムメトリクスは、以下の操作に使用できます: 

- [ダッシュボード][12]で一定期間の傾向を可視化します。
- [異常検知モニター][13]で、メトリクスの挙動が過去と異なる場合にアラートをトリガーします。
- [予測モニター][14]で、将来的にメトリクスがしきい値を超えることが予測される場合にアラートをトリガーします。
- チームや組織のユーザー中心のパフォーマンス目標を追跡するために、[メトリクスベースの SLO(サービスレベル目標)][15] を作成します。 

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/enable_rum/manage_sessions/
[2]: https://app.datadoghq.com/rum/explorer
[3]: /ja/metrics/custom_metrics/
[4]: https://app.datadoghq.com/rum/generate-metrics
[5]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[6]: /ja/metrics/custom_metrics/#naming-custom-metrics
[7]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/#event-types
[8]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
[9]: /ja/dashboards/
[10]: /ja/monitors/
[11]: /ja/metrics/distributions/
[12]: /ja/dashboards/querying/#configuring-a-graph
[13]: /ja/monitors/types/anomaly/
[14]: /ja/monitors/types/forecasts/
[15]: /ja/service_level_objectives/metric/
[16]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[17]: /ja/real_user_monitoring/guide/create-charts-with-rum-custom-metrics