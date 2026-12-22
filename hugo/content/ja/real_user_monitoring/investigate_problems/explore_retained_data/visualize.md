---
aliases:
- /ja/real_user_monitoring/explorer/visualize/
description: RUM データからリスト、時系列、テーブル、グラフなどの可視化を作成し、パフォーマンスやユーザー行動の傾向を分析します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: イベントの検索
title: 可視化
---
## 概要 {#overview}

可視化は、[RUM Explorer][1] に表示されるフィルターと集計の結果を定義します。検索クエリに基づいて必要な情報を表示するには、適切な可視化タイプを選択します。

## リスト {#lists}

リストはイベントの検索結果をページに分けて表示するもので、個々の結果が重要な場合に最適です。リストを使用する際、一致する結果を決める条件を事前に把握しておく必要はありません。

{{< img src="real_user_monitoring/explorer/visualize/rum_explorer_lists-1.mp4" alt="RUM Explorer のリスト" video="true" style="width:70%;" >}}

検索した情報は列に表示されます。以下を管理できます。

- 最初の行に利用可能なインタラクションがあるテーブル。列の並べ替え、再配置、削除が可能です。
- 左側のファセットパネル、または右側の RUM [イベントサイドパネル][2]。フィールドの列を追加できます。

デフォルトでは、リスト可視化の RUM イベントはタイムスタンプ順に整理され、最新のイベントが最初に表示されます。ファセットなどを使用して、イベントを自由に並べ替えることができます。メジャーの値が最小または最大の RUM イベントを先頭に表示し、次にファセットの個々の値を基準にイベントを辞書順に並べ替えます。これは、ファセットに従って列を並べ替えます。

列に属性やタグを追加することはできますが、Datadogでは、まず[ファセットを宣言][3]してからテーブルを並べ替えることを推奨しています。テーブルの各行にあるカスタム属性の値を確認するには、ファセットとして設定されていない属性を列に追加できますが、正しく並べ替えられない場合があります。

RUM イベントテーブルの構成は、トラブルシューティングのコンテキストの追加要素とともに [Saved Views][4] に保存されます。

### リストウィジェット {#list-widget}

[ダッシュボードのリストウィジェット][8] には、RUM データを含む、特定のデータソースの個々のイベントが表示されます。リストウィジェットを使用すると、特定のページのすべてのエラーなど、ダッシュボード上の任意の RUM イベントを表示できます。

リストウィジェットはダッシュボードだけでなく Notebooks でも使用できるため、レポートや調査の一部として RUM イベントを追加できます。

## 時系列 {#timeseries}

選択した期間における単一のメジャー (または [ファセット][5] の値のユニークカウント) の推移を可視化し、必要に応じて利用可能な [ファセット][5] で分割します。

{{< img src="real_user_monitoring/explorer/visualize/timeseries-2.png" alt="RUM Explorer の時系列グラフ" style="width:90%;" >}}

時系列グラフは、Shopist アプリケーションにおける過去 1 日間のビューパスごとのページビュー数の推移を示しています。

次のような追加の表示オプションを選択できます。

- 表示: 結果は棒グラフ (カウントやユニークカウントに推奨)、折れ線グラフ (統計的集計に推奨)、面グラフとして表示され、いくつかのカラーセットを利用できます。
- ロールアップ間隔: 棒グラフのバケットの幅を決定します。

## トップリスト {#top-list}

選択したメジャーに基づいて、ファセットの上位値を可視化します。

{{< img src="real_user_monitoring/explorer/visualize/top-list-2.png" alt="RUM Explorer のトップリスト棒グラフ" style="width:90%;" >}}

トップリストには、過去 1 日間に Shopist ウェブサイトへのアクセスに使用されたブラウザの上位が表示されています。

## ネストされたテーブル {#nested-tables}

選択した [メジャー][5] (リストで最初に選択したメジャー) に基づいて、最大 3 つの [ファセット][5] の上位値を可視化し、ネストされたテーブルに表示される要素について追加メジャーの値を表示します。検索クエリを更新するか、いずれかのディメンションに対応する RUM イベントを調査します。

* 複数のメジャーがある場合、上位または下位のリストは最初のメジャーに基づいて決定されます。
* サブセット（上位または下位）のみが表示されるため、小計がグループ内の値の実際の合計と異なる場合があります。このディメンションの値がnullまたは空のイベントは、サブグループとして表示されません。

 **注**: 単一のメジャーと単一のディメンションに使用されるテーブルの可視化は、表示形式が異なるだけで、[トップリスト](#top-list)と同じです。

 以下の RUM 分析テーブルは、過去 1 日間、ブラウザ別にグループ化された、米国と日本の **2 か国**の **上位 5 つの URL パス**を示しています。

{{< img src="real_user_monitoring/explorer/visualize/nested-table-4.png" alt="RUM Explorer のネストされたテーブル" style="width:90%;">}}

## 分布{#distributions}

選択した期間におけるメジャー属性の分布を表示して、値の変動を確認できます。

{{< img src="real_user_monitoring/explorer/visualize/distribution-2.png" alt="RUMエクスプローラーの分布グラフ" style="width:90%;">}}

分布グラフには、Shopist ランディングページのユーザーエクスペリエンスを測定する Largest Contentful Paint の分布が表示されます。

## ジオマップ{#geomaps}

単一の [メジャー][5] (または [ファセット][5] のユニークカウント) を世界地図上に可視化します。

{{< img src="real_user_monitoring/explorer/visualize/geomap-2.png" alt="RUM Explorer のジオマップ" style="width:90%;">}}

RUM 分析のジオマップには、過去 1 日間の **Largest Contentful Paint** の 75 パーセンタイルが表示されます。

## ファネル{#funnels}

ファネル分析は、主要なワークフロー全体のコンバージョン率を追跡し、エンドツーエンドのユーザーワークフローにおけるボトルネックを特定して対処するのに役立ちます。具体的には、以下のことができます。

- Web サイトのパフォーマンス低下が原因で、特定のポイントで顧客が離脱しているかどうかを確認する
- 新機能の開発に伴い、コンバージョン率が時間の経過とともにどのように変化するかを追跡する
- ワークフローに新しいステップを追加することが、離脱率にどのような影響を与えるかを測定する

**注**: コンバージョン率とは、ウェブサイトへの全訪問者のうち、目的の目標 (コンバージョン) を達成した訪問者の割合のことです。

### ファネルの構築 {#build-a-funnel}

ファネルを構築するには、開始ビューまたはアクションを選択し、プラスアイコンをクリックしてステップを追加します。ドラッグ＆ドロップ機能を使用してステップを移動することもできます。

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-building-a-funnel-1.mp4" alt="検索によるネットワークマップのフィルタリング" video=true >}}

### 推奨される次のステップ {#suggested-next-steps}

開始点は決まっているものの、ユーザーが次に何をしたか確信が持てない場合は、{{< ui >}}Search for View or Action Name{{< /ui >}}と表示されている検索入力ボックスをクリックして、推奨される次のステップを表示します。この入力ボックスには、ユーザーが次に見ることが多い**ビュー**と、次に行うことが多い**アクション**の上位候補が自動的に読み込まれます。これにより、ユーザーが辿る一連のパスを把握し、より迅速にファネルを構築できるようになります。

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-suggested-next-steps-1.png" alt="ファネルの構築" style="width:90%;" >}}

**注**: ファネル内の 2 つのステップの間で発生するアクションやビューは、ステップごとのコンバージョン率や全体のコンバージョン率には影響しません。特定のセッション内でステップ 1 とステップ 2 が少なくとも 1 回正しい順序で発生すれば、そのセッションはコンバージョンしたセッション 1 件としてカウントされます。

### フィルタリング{#filtering}

ファネルを構築する際、[デフォルト属性][2] (コア、デバイス、オペレーティングシステム、地理的位置情報、ユーザー) や [セッション固有の][3] 属性を追加して、データをさらに分析できます。{{< ui >}}Add Filter{{< /ui >}}ボタンをクリックすると、利用可能な属性の全リストが表示されます。

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-filtering.png" alt="属性を使用したファネル構築時の情報のフィルタリング" style="width:80%;" >}}

### ファネルの分析 {#analyze-your-funnel}

ファネルを構築した後、{{< ui >}}View Funnel Insights{{< /ui >}}をクリックして{{< ui >}}Funnel Analysis{{< /ui >}}パネルを開くと、パフォーマンスやユーザー行動の傾向に関する相関データを確認できます。この情報は、コンバージョン率を理解するのに役立ちます。

- 高レベルの傾向については、ワークフロー全体の最初から最後までのコンバージョン率を確認できるほか、ステップごとのコンバージョン率や離脱率も確認できます。コンバージョンに至ったユーザーと離脱したユーザーの状況を把握したい場合は、それぞれのケースで [Session Replay][4] を視聴できます。

  {{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-analyzing-funnel.jpg" alt="Funnel Insights パネルを使用して、パフォーマンスとユーザー行動の傾向を確認する" style="width:90%;" >}}

- {{< ui >}}Performance{{< /ui >}}セクションでは、パフォーマンスの低下がコンバージョンに影響を与えた可能性があるかどうかを把握できます。そのページの読み込み時間とコンバージョン率の相関関係を示すグラフを表示できるほか、そのページで ([Error Tracking][5] によって検出された) 問題が発生したかどうかも確認できます。
- {{< ui >}}User Behavior{{< /ui >}}セクションでは、平均フラストレーション数（[フラストレーションシグナル][6]による）とコンバージョン率を比較し、個々のアクションから検出されたフラストレーションシグナルをさらに分析できます。このセクションの横には、特定の国におけるコンバージョン率と離脱率を示すチャートがあり、地域がユーザーのコンバージョンに影響しているかどうかを把握できます。

{{< img src="real_user_monitoring/funnel_analysis/funnel-analysis-user-behavior.jpg" alt="ファネル分析内のユーザー行動セクション" style="width:90%;" >}}

## 円グラフ{#pie-charts}
円グラフは、データを全体に対する割合として整理し、表示するのに役立ちます。これは、ログデータ内のサービス、ユーザー、ホスト、国など、異なるディメンション間の関係を比較する場合に便利です。

次の円グラフは、[**View Path**](ビューパス) 別の内訳をパーセンテージで示しています。

{{< img src="real_user_monitoring/explorer/visualize/pie-chart.png" alt="RUM Explorer の円グラフ" style="width:90%;">}}

## 関連イベント{#related-events}

すべての可視化で、グラフの一部を選択するかグラフをクリックして、ズームインするか、選択した範囲に対応するイベントの一覧を表示します。

{{< img src="real_user_monitoring/explorer/visualize/related-events-2.png" alt="グラフをクリックすると表示される関連イベントリンク" width="90%" >}}

その他の可視化オプションでは、グラフをクリックしてから {{< ui >}}View events{{< /ui >}} をクリックし、選択した範囲に対応するイベントの一覧を表示します。

## 関連資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/events/
[3]: /ja/logs/explorer/facets/
[4]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/saved_views/
[5]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search#setup-facets-and-measures
[6]: /ja/notebooks
[8]: /ja/dashboards/widgets/list/