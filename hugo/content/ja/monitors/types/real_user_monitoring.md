---
aliases:
- /ja/monitors/monitor_types/real_user_monitoring
- /ja/monitors/create/types/real_user_monitoring/
description: RUM データを使用して、Web アプリケーションとモバイルアプリケーションで実際のユーザーが体験するパフォーマンスとエラーを監視し、顧客体験を向上させます。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM データを探索する
- link: /monitors/notify/
  tag: ドキュメント
  text: モニター通知を設定する
- link: /monitors/downtimes/
  tag: ドキュメント
  text: ダウンタイムをスケジュールしてモニターをミュートする
- link: /monitors/status/
  tag: ドキュメント
  text: モニターのステータスを確認する
title: Real User Monitoring モニター
---
## 概要 {#overview}

Datadog の [Real User Monitoring (RUM)][1] は、Web アプリケーションとモバイルアプリケーションにおける個々のユーザーのアクティビティをリアルタイムで可視化します。パフォーマンス追跡、エラー管理、分析、およびサポートのユースケースに対応します。[RUM without Limits™][8] を使用すると、メトリクスベースのモニターでサンプリングされていないトラフィック全体を対象にアラートを設定し、15 か月分のデータを活用して異常検知などの高度なアラート条件を設定できます。

組織で RUM を有効にした後、特定の RUM イベントタイプが一定期間にわたって定義済みのしきい値を超えたときに通知する RUM モニターを作成できます。

## RUM モニターを作成する {#create-a-rum-monitor}

Datadog で RUM モニターを作成するには、まず {{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > [{{< ui >}}Real User Monitoring{{< /ui >}}][2] に移動します。

<div class="alert alert-info">アカウントごとの RUM モニター数のデフォルトの上限は 1,000 です。この制限に達した場合は、<a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">マルチアラート</a>の使用を検討するか、<a href="/help/">[Contact Support](サポートへのお問い合わせ)</a>からお問い合わせください。</div>

次に、以下のいずれかの方法を選択してモニターを作成します。

- {{< ui >}}Start with a template{{< /ui >}}: Datadog は、エラー率、パフォーマンスの重要指標、可用性チェックなど、一般的な RUM 監視シナリオ向けに、あらかじめ構築された複数のテンプレートを提供しています。[テンプレートギャラリー全体][9] を参照して開始します。
- {{< ui >}}Build a custom monitor{{< /ui >}}: すぐに使用できるメトリクスまたはカスタムメトリクスから選択し、対象をアプリケーション、特定のページ、またはビューに絞り込みます。

### 検索クエリを定義する {#define-the-search-query}

検索フィルターを追加すると、検索バーの上のグラフが更新されます。

1. [RUM Explorer 検索][3] と同じロジックを使用して検索クエリを作成します。
2. [全トラフィックのメトリクスまたは保持されたイベント][10] のいずれかを監視対象に選択します。
3. RUM イベント数、[ファセット][4]、または [メジャー][5] のいずれかを監視対象に選択します。
    * {{< ui >}}Monitor over a RUM event count{{< /ui >}}: 必要に応じて検索バーを使用し、ファセットやメジャーは **選択しません**。Datadog は、選択した期間の RUM イベント数を評価し、しきい値条件と比較します。
    * {{< ui >}}Monitor over a facet{{< /ui >}}: [ファセット][4] を選択した場合、モニターはファセットの {{< ui >}}Unique value count{{< /ui >}} に基づいてアラートを発します。
    * {{< ui >}}Monitor over measure{{< /ui >}}: [メジャー][5] を選択した場合、モニターは RUM ファセットの数値に基づいてアラートを発します(メトリクスモニターと同様)。集計タイプ(`min`、`avg`、`sum`、`median`、`pc75`、`pc90`、`pc95`、`pc98`、`pc99`、または `max`)を選択します。
4. RUM イベントを複数のディメンションでグループ化します(オプション): 
  クエリに一致するすべての RUM イベントは、最大 4 つのファセットの値に基づいてグループに集計されます。複数のディメンションがある場合、上位の値は最初のディメンションに従って決定され、次に最初のディメンションの上位値内で2番目のディメンションに従って決定され、最後のディメンションまで同様に続きます。ディメンションの制限は、ディメンションの合計数によって異なります: 
   * **1 ファセット**: 上位 1000 個の値
   * **2 ファセット**: ファセットごとに上位 30 個の値(最大 900 グループ)
   * **3 ファセット**: ファセットごとに上位 10 個の値(最大 1000 グループ)
   * **4 ファセット**: ファセットごとに上位 5 個の値(最大 625 グループ)

5. 複数のクエリを追加し、数式と関数を適用します(オプション): 

    * **複数のクエリ**: {{< ui >}}Add Query{{< /ui >}} をクリックして、複数の異なる RUM データセットを相互に関連付けて分析します。
    * **数式と関数**: 目的のクエリを追加した後、{{< ui >}}Add Function{{< /ui >}} アイコンをクリックして数式による計算を追加します。以下の例では、数式 `(a/b)*100` を使用してカートページのエラー率を計算します。

   {{< img src="monitors/monitor_types/rum/rum_multiple_queries_3.png" alt="カートページのエラー率についてアラートを出すように構成されたモニター。このモニターには 2 つのクエリ(a と b)があり、数式 (a/b)*100 が含まれています。" style="width:80%;" >}}

   オプションで、[カスタムスケジュール][12] を追加して、特定の評価時間を設定し、モニターの評価頻度を制御できます。

### アラート条件の設定{#set-alert-conditions}

メトリクスがしきい値を超えると、アラートがトリガーされます。

* メトリクスが `above`、`above or equal to`、`below`、または `below or equal to` のときにトリガーされます。
* 過去 `5 minutes`、`15 minutes`、`1 hour`、または `custom` のしきい値(5 分から 48 時間の範囲で値を設定)。
* アラートしきい値`<NUMBER>`。
* 警告しきい値`<NUMBER>`。

#### データなしおよびしきい値未満のアラート{#no-data-and-below-alerts}

アプリケーションが RUM イベントの送信を停止したときに通知を受け取るには、条件を `below 1` に設定します。指定された時間枠内に、どの集計グループでもモニタークエリに一致する RUM イベントがない場合に通知します。

モニターを任意のディメンション(タグまたはファセット)で分割し、`below` 条件を使用する場合、アラートがトリガーされるのは 指定されたグループに RUM イベントが存在し、その数がしきい値を下回る場合、または **すべて** のグループに RUM イベントが存在しない**場合に限られます**。

#### アラートの例{#alerting-examples}

たとえば、このモニターは、すべてのアプリケーションで RUM イベントが存在しない場合に限りトリガーされます: 

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_application_id-1.png" alt="検索クエリを空欄にし、過去 5 分間のすべての RUM イベントの件数を @application.id でグループ化するよう設定されたモニター設定ページ。[Set alert conditions](アラート条件の設定)セクションは、値がしきい値の 1 を下回ったときにトリガーされ、データが 5 分を超えて欠落している場合はゼロとして評価されるように設定されています。" style="width:70%;" >}}

このモニターは、アプリケーション `Shop.ist` の RUM イベントが存在しない場合にトリガーされます: 

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_shopist-1.png" alt="検索クエリに Application Id:Shopist が入力され、過去 5 分間にそのアプリケーションに一致するすべての RUM イベントの件数に設定されたモニター設定ページ。[Set alert conditions] セクションは、値がしきい値の 1 を下回ったときにトリガーされ、データが 5 分を超えて欠落している場合はゼロとして評価されるように設定されています。" style="width:70%;" >}}

#### 高度なアラート条件 {#advanced-alert-conditions}

評価遅延などの高度なアラートオプションの詳細については、[Configure Monitors][6] を参照します。

### 通知 {#notifications}

{{< ui >}}Configure notifications and automations{{< /ui >}} セクションの詳細については、[Notifications][7] を参照します。

### 権限と監査通知 {#permissions-and-audit-notifications}

{{< ui >}}Define permissions and audit notifications{{< /ui >}} セクションの詳細については、[権限][11]を参照します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/
[2]: https://app.datadoghq.com/monitors/create/rum
[3]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search/
[4]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/?tab=facets#setup-facets-measures
[5]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/?tab=measures#setup-facets-measures
[6]: /ja/monitors/configuration/#advanced-alert-conditions
[7]: /ja/monitors/notify/
[8]: /ja/real_user_monitoring/retain_and_recover_valuable_sessions/
[9]: https://app.datadoghq.com/monitors/templates?q=real%20user%20monitoring&origination=installed&p=1
[10]: /ja/real_user_monitoring/guide/alerting-with-rum/#choosing-between-monitoring-metrics-and-events
[11]: /ja/monitors/configuration/?tab=evaluateddata#permissions
[12]: /ja/monitors/guide/custom_schedules/?tab=day