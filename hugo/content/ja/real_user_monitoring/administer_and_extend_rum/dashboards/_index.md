---
aliases:
- /ja/real_user_monitoring/dashboards
- /ja/real_user_monitoring/platform/dashboards/
description: すぐに使える RUM ダッシュボードを使用して、アプリケーションのデータとパフォーマンスの詳細を確認します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/
  tag: ドキュメント
  text: RUM Explorer について学ぶ
- link: https://www.datadoghq.com/blog/datadog-geomaps/
  tag: ブログ
  text: ジオマップを使用して、場所別にアプリのデータを可視化する
- link: https://www.datadoghq.com/blog/datadog-executive-dashboards
  tag: ブログ
  text: Datadog で効果的なエグゼクティブダッシュボードを設計する
title: RUM ダッシュボードを使用する
---
## 概要 {#overview}

RUM アプリケーションを作成すると、Datadog は[データを収集][1]し、アプリケーションのパフォーマンス、エラー、リソース、ユーザーセッションに関するダッシュボードを生成します。

{{< img src="real_user_monitoring/dashboards/rum-dashboards-performance-summary.png" alt="RUM アプリケーションの概要ページ" style="width:90%;" >}}

[{{< ui >}}Dashboard List{{< /ui >}}][2] の検索クエリで `RUM` を条件にフィルタリングするか、アプリケーションの概要ページ ({{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Performance Summary{{< /ui >}} および {{< ui >}}Digital Experience{{< /ui >}} > {{< ui >}}Product Analytics{{< /ui >}} > {{< ui >}}Analytics Summary{{< /ui >}}) から RUM ダッシュボードにアクセスします。

{{< img src="real_user_monitoring/dashboards/available-rum-dashboards.png" alt="すぐに使える RUM ダッシュボード" style="width:90%;" >}}

{{< whatsnext desc="以下のすぐに使える RUM ダッシュボードを探索できます。" >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/performance" >}}<u>パフォーマンスダッシュボード</u>: ウェブサイトやアプリのパフォーマンスとユーザー層の全体像を確認します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/testing_and_deployment" >}}<u>テストおよびデプロイメントダッシュボード</u>: ブラウザテストによるアプリケーションのカバレッジを評価し、RUM および Synthetics のデータで追跡する、アプリケーション内のよく使用される要素を特定します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/usage" >}}<u>使用状況ダッシュボード</u>: フラストレーションシグナルを含む、RUM アプリケーションのユーザーセッションと使用状況のデータを分析します。{{< /nextlink >}}
  {{< nextlink href="/real_user_monitoring/administer_and_extend_rum/dashboards/errors" >}}<u>エラーダッシュボード</u>: ブラウザとデバイスの種類別に、ユーザーのコンソールに表示されるエラーを監視します。{{< /nextlink >}}
{{< /whatsnext >}}

## RUM ダッシュボードを操作する {#interact-with-rum-dashboards}

[ダッシュボード][3] を複製してカスタマイズし、[RUM Explorer][4] でアプリケーションのデータを探索できます。

### テンプレート変数 {#template-variables}

生成された RUM ダッシュボードには、デフォルトのテンプレート変数が自動的に含まれます。テンプレート変数のドロップダウンを使用して値を選択し、検索を絞り込みます。詳細については、[テンプレート変数][5] のドキュメントを参照します。

### RUM イベントを表示 {#view-rum-events}

個々のイベントを調査するには、グラフをクリックしてから {{< ui >}}View RUM events{{< /ui >}} をクリックします。これにより、検索フィルターが事前に選択された状態で RUM Explorer にリダイレクトされます。

{{< img src="real_user_monitoring/dashboards/rum-view-events-2.mp4" alt="RUM イベントを表示" video=true style="width:80%;" >}}

### ダッシュボードをカスタマイズ{#customize-dashboards}

RUM ダッシュボードを複製するには、{{< ui >}}Settings{{< /ui >}} アイコンをクリックして {{< ui >}}Clone dashboard{{< /ui >}} を選択します。ウィジェット、パワーパック、またはアプリを追加するには、一番下までスクロールして {{< ui >}}\+{{< /ui >}} アイコンをクリックします。

テンプレート変数を変更して、[保存済みビュー][6] を作成することもできます。

## 関連情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/data_collected/
[2]: https://app.datadoghq.com/dashboard/lists
[3]: /ja/dashboards/
[4]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[5]: /ja/dashboards/template_variables
[6]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/