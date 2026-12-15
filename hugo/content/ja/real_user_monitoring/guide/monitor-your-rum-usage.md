---
description: RUM (Real User Monitoring) の使用状況を監視し、予期しない急増やしきい値への接近に関するアラートを受け取る方法を学びます。
further_reading:
- link: /real_user_monitoring/
  tag: ドキュメント
  text: Real User Monitoring について学ぶ
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM イベントをクエリする方法を学ぶ
- link: /monitors/
  tag: ドキュメント
  text: モニターについて学ぶ
title: RUM の使用状況の監視
---
## 概要 {#overview}

このガイドでは、以下を使用して RUM の使用状況を監視する方法を説明します。

- RUM 推定使用状況メトリクス
- アカウントに保存されている RUM イベント

このガイドでは、特定の SKU (Stock Keeping Unit) またはアプリケーションに該当する RUM セッションの数を追跡する方法、予想されるトラフィックの急増に対してアラートを設定する方法、およびセッションの予算しきい値に近づいたときにアラートを設定する方法について説明します。

## RUM 使用状況メトリクス {#rum-usage-metrics}

このメトリクスは無料で、15 か月間利用可能です。

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/estimated-usage-metric-details.png" alt="推定使用状況メトリクスの詳細サイドパネル" style="width:90%" >}}

デフォルトでは、RUM `datadog.estimated_usage.rum.sessions` [メトリクス][1] を使用して、以下の情報を含むユーザーセッション数を追跡できます。

- アプリケーション ID: {{< ui >}}Application Overview{{< /ui >}} ページで利用可能なアプリケーションを識別します。
- サービス: 特定のチームに属する RUM アプリケーション内のスコープ。
- ソース: どのプログラミング言語またはフレームワークで構築されているか。
- SKU: セッションがどの有料プランに基づいて価格設定されているか。

### アプリケーションのセッション数の追跡 {#track-count-of-sessions-for-an-application}

RUM アプリケーションによって生成されたセッション数を追跡するには、[Dashboard List][2] に移動し、ダッシュボードを選択して RUM の使用状況の傾向を追跡します。

1. {{< ui >}}\+ Add Widgets{{< /ui >}}をクリックして、ウィジェットとアプリのサイドパネルを開きます。
2. {{< ui >}}Graphs{{< /ui >}}の下にある{{< ui >}}Timeseries{{< /ui >}}を選択します。
3. {{< ui >}}Graph your data{{< /ui >}}セクションで、ドロップダウンメニューから{{< ui >}}Metrics{{< /ui >}}と`datadog.estimated_usage.rum.sessions`を選択します。
4. `from`句で、追跡対象のアプリケーションIDを選択します。RUMアプリケーションIDは、その{{< ui >}}Application Overview{{< /ui >}}ページで確認できます。
5. 表示設定を行い、グラフの名前を入力します。
6. {{< ui >}}Save{{< /ui >}}をクリックします。

### SKU の課金対象となるセッション数の追跡 {#track-count-of-sessions-priced-under-a-sku}

特定の RUM SKU の課金対象となるセッション数を追跡するには、[Dashboard List][2] に移動し、RUM の使用状況の傾向を追跡するダッシュボードを選択します。

1. {{< ui >}}\+ Add Widgets{{< /ui >}}をクリックして、ウィジェットとアプリのサイドパネルを開きます。
2. {{< ui >}}Graphs{{< /ui >}}の下にある{{< ui >}}Timeseries{{< /ui >}}を選択します。
3. {{< ui >}}Graph your data{{< /ui >}}セクションで、ドロップダウンメニューから{{< ui >}}Metrics{{< /ui >}}と`datadog.estimated_usage.rum.sessions`を選択します。
4. `sum`句で、ドロップダウンメニューから`sku`タグを選択します。
5. 表示設定を行い、グラフの名前を入力します。
6. {{< ui >}}Save{{< /ui >}}をクリックします。

## 予期しない急増に関するアラート{#alert-on-unexpected-spikes}

RUM メトリクスは、[異常検知モニター][3] で使用できます。

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notification.png" alt="異常検知モニターでの通知メッセージの例" style="width:90%" >}}

予期しないセッション数の急増についてアラートを受け取るための異常検知モニターを作成するには、次の手順に従います。

1. RUM アプリケーションの {{< ui >}}Application Overview{{< /ui >}} ページに移動し、アプリケーション ID をコピーします。
2. [異常検知モニターを作成][4] します。
3. ドロップダウンメニューから`datadog.estimated_usage.rum.sessions`メトリクスを選択します。
4. `from` 句に、RUM アプリケーションでトラフィックの急増が発生した場合やイベントの送信が停止した場合に通知を受け取るための `application.id` を入力します。
5. 評価ウィンドウや期待される範囲外の回数など、ユースケースに合わせてアラート条件を設定します。
6. 実行可能な手順を含む通知メッセージを設定します。

   この通知メッセージの例には、以下のコンテキストリンクが含まれています。

   ```
   An unexpected amount of sessions has been captured for application.id {{application.id}}.

   1. [このアプリケーションの RUM Explorer でセッション数を確認する](https://app.datadoghq.com/rum/explorer?query=%40type%3Asession%20%40application.id%{{application.id}}&viz=timeseries&from_ts=1649824870521&to_ts=1649828470521&live=true).
   2. [クエリエンジンを使用して、このセッション数が特定の地域やデバイスで予期しないものかどうかを調査します](https://docs.datadoghq.com/ja/real_user_monitoring/investigate_problems/explore_retained_data/group/)。
   ```

7. Set permissions and notification settings for this monitor.
8. Click {{< ui >}}Create{{< /ui >}}.

## Monitor RUM sessions with a fixed threshold 

{{< img src="real_user_monitoring/guide/monitor-your-rum-usage/anomaly-monitor-notifications-warning-rate.png" alt="異常検知モニターでの警告レートを含む通知メッセージの例" style="width:90%" >}}

セッション数が予期せず増加し、しきい値に近づいたときにアラートを受け取る異常検知モニターを作成するには、次の手順に従います。

1. [Datadog RUM Explorer][5]ビューに移動します。
2. 監視するボリュームを表す検索クエリを作成します。すべてのユーザーセッションを監視するには、クエリを空白のままにします。
3. {{< ui >}}Export to monitor{{< /ui >}}をクリックします。
4. 設定するレートを`warning`または`error`として定義します。
5. 具体的な通知メッセージを設定します。

   この通知メッセージの例には、実行可能な手順が含まれています: 

   ```
   Shopist.io is sending too many user sessions. Go to the application's codebase and decrease the sample rate. Here is the (documentation)[https://docs.datadoghq.com/real_user_monitoring/guide/sampling-browser-plans] for how to do so.

   {{#is_warning}}@slack-Shopist-alerts {{/is_warning}}

   {{#is_alert}}@pagerduty-shopist{{/is_alert}}
   ```

6. Set permissions and notification settings for this monitor.
7. Click {{< ui >}}Create{{< /ui >}}.

You are notified about the amount of sessions captured in any scope (such as the `application.id`, `geography`, `device`, and more) for your application.

## Further Reading 

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/billing/usage_metrics/
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /ja/monitors/types/anomaly/
[4]: https://app.datadoghq.com/monitors/create/anomaly
[5]: https://app.datadoghq.com/rum/explorer?query=%40type%3Asession