---
aliases:
- /ja/monitors/monitor_types/real_user_monitoring
- /ja/monitors/create/types/real_user_monitoring/
description: RUM (Real User Monitoring) データを使用して、Web アプリケーションとモバイルアプリケーションの実際のユーザーのパフォーマンスとエラーを監視し、顧客体験を向上させます。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM データの探索
- link: /monitors/notify/
  tag: ドキュメント
  text: モニター通知の設定
- link: /monitors/downtimes/
  tag: ドキュメント
  text: モニターをミュートするためのダウンタイムのスケジュール
- link: /monitors/status/
  tag: ドキュメント
  text: モニターのステータスの確認
title: Real User Monitoring モニター
---
## 概要 {#overview}

Datadog の [Real User Monitoring (RUM)][1] は、Web アプリケーションとモバイルアプリケーションでの個々のユーザーの活動をリアルタイムで可視化します。パフォーマンスの追跡、エラー管理、分析、サポートのユースケースに対応します。[RUM without Limits™][8] を使用すると、15 か月分のデータを活用した異常検知などの高度なアラート条件を設定でき、メトリクスベースのモニターで、サンプリングされていない全トラフィックを対象にアラートを発することができます。

組織で RUM を有効にした後、特定の種類の RUM イベントが一定期間内に事前定義したしきい値を超えたときに通知する RUM モニターを作成できます。

## RUM モニターの作成 {#create-a-rum-monitor}

Datadog で RUM モニターを作成するには、まず {{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > [{{< ui >}}Real User Monitoring{{< /ui >}}][2] に移動します。

<div class="alert alert-info">アカウントあたりの RUM モニター数のデフォルトの上限は 1000 です。この上限に達した場合は、<a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">マルチアラート</a>の使用を検討するか、<a href="/help/">サポートに問い合わせる</a>ことを検討してください。</div>

次に、以下のいずれかの方法を選択してモニターを作成します。

- {{< ui >}}Start with a template{{< /ui >}}: Datadog は、エラー率、パフォーマンスの主要指標、可用性チェックなど、一般的な RUM 監視シナリオ向けに、事前構築済みのテンプレートを複数提供しています。開始するには、[テンプレートギャラリー全体][9] を参照します。
- {{< ui >}}Build a custom monitor{{< /ui >}}: すぐに使用できるメトリクスまたはカスタムメトリクスを選択し、対象をアプリケーション、特定のページ、またはビューに絞り込みます。

### 検索クエリの定義 {#define-the-search-query}

検索フィルターの条件を広げると、検索バーの上にあるグラフが更新されます。

1. [RUM Explorer の検索][3] と同じロジックを使用して検索クエリを作成します。
2. [全トラフィックのメトリクスまたは保持されたイベント][10] のいずれを監視するか選択します。
3. RUM イベント数、[ファセット][4]、または[メジャー][5]のいずれを監視するか選択します。
    * {{< ui >}}Monitor over a RUM event count{{< /ui >}}: 必要に応じて検索バーを使用し、ファセットやメジャーは **選択しません**。Datadog は、選択した期間中の RUM イベント数を評価し、しきい値条件と比較します。
    * {{< ui >}}Monitor over a facet{{< /ui >}}: [ファセット][4]を選択すると、モニターはそのファセットの {{< ui >}}Unique value count{{< /ui >}} に基づいてアラートを発します。
    * {{< ui >}}Monitor over measure{{< /ui >}}: [メジャー][5]を選択すると、モニターは RUM ファセットの数値に基づいてアラートを発します(メトリクスモニターと同様です)。集計タイプ (`min`、`avg`、`sum`、`median`、`pc75`、`pc90`、`pc95`、`pc98`、`pc99`、または `max`) を選択します。
4. RUM イベントを複数のディメンションでグループ化します(任意): 
  クエリに一致するすべての RUM イベントは、最大 4 つのファセットの値に基づいてグループに集計されます。複数のディメンションがある場合、上位の値はまず最初のディメンションに基づいて決まり、次にその上位の値の範囲内で 2 番目のディメンションに基づいて決まり、最後のディメンションまで同様に決まります。ディメンションの上限は、ディメンションの総数によって異なります: 
   * **1 ファセット**: 上位 1000 件の値
   * **2 ファセット**: ファセットごとに上位 30 件の値(最大 900 グループ)
   * **3 ファセット**: ファセットごとに上位 10 件の値(最大 1000 グループ)
   * **4 ファセット**: ファセットごとに上位 5 件の値(最大 625 グループ)

6. 複数のクエリを追加し、数式と関数を適用します(任意): 

    * **複数のクエリ**: {{< ui >}}Add Query{{< /ui >}} をクリックして、複数の異なる RUM データセットを相互に関連付けて分析します。
    * **数式と関数**: 必要なクエリを追加した後、{{< ui >}}Add Function{{< /ui >}} アイコンをクリックして数値計算を追加します。以下の例では、数式 `(a/b)*100` を使用してカートページのエラー率を計算します。

   {{< img src="monitors/monitor_types/rum/rum_multiple_queries_3.png" alt="カートページのエラー率についてアラートするように構成されたモニター。このモニターには 2 つのクエリ (a と b) があり、数式 (a/b)*100 が含まれています。" style="width:80%;" >}}

   必要に応じて、[カスタムスケジュール][12] を追加し、モニターの評価時刻と評価頻度を設定できます。

### アラート条件の設定{#set-alert-conditions}

メトリクスがしきい値を超えるたびに、アラートがトリガーされます。

* メトリクスが `above`、`above or equal to`、`below`、または `below or equal to` の場合にトリガーされます。
* 過去 `5 minutes`、`15 minutes`、`1 hour`、または `custom` のしきい値を、5 分から 48 時間の範囲で設定します。
* アラートしきい値`<NUMBER>`。
* 警告しきい値`<NUMBER>`。

#### データなしおよびしきい値未満のアラート{#no-data-and-below-alerts}

アプリケーションが RUM イベントの送信を停止したときに通知を受け取るには、条件を `below 1` に設定します。指定した期間に、どの集計グループでもモニタークエリに一致する RUM イベントがない場合に通知します。

アラートがトリガーされるのは、モニターをいずれかのディメンション (タグまたはファセット) で分割し、`below` 条件を使用している場合に、特定のグループに RUM イベントがあり、その数がしきい値を下回るとき、または **すべて**のグループに RUM イベントがないとき**に限ります**。

#### アラートの例{#alerting-examples}

たとえば、このモニターは、すべてのアプリケーションで RUM イベントが存在しない場合にのみトリガーされます: 

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_application_id-1.png" alt="検索クエリを空欄にし、過去 5 分間のすべての RUM イベント数を監視して、@application.id でグループ化するモニター設定ページ。[Set alert conditions](アラート条件の設定) セクションでは、値がしきい値の 1 を下回るとトリガーされ、5 分を超えてデータがない場合は 0 として評価されるように設定されています。" style="width:70%;" >}}

このモニターは、アプリケーション `Shop.ist` のログがない場合にトリガーされます: 

  {{< img src="monitors/monitor_types/rum/rum_monitoring_by_shopist-1.png" alt="検索クエリに Application Id:Shopist を入力し、過去 5 分間にこのアプリケーションに一致したすべての RUM イベント数を監視するよう設定したモニター設定ページ。[Set alert conditions] セクションでは、値がしきい値の 1 を下回るとトリガーされ、5 分を超えてデータがない場合は 0 として評価されるように設定されています。" style="width:70%;" >}}

#### 高度なアラート条件{#advanced-alert-conditions}

評価の遅延などの高度なアラートオプションの詳細については、[モニターの設定][6]を参照します。

### 通知{#notifications}

{{< ui >}}Configure notifications and automations{{< /ui >}} セクションの詳細については、[通知][7]を参照します。

### 権限と監査通知 {#permissions-and-audit-notifications}

{{< ui >}}Define permissions and audit notifications{{< /ui >}}セクションの詳細については、[権限][11]を参照します。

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