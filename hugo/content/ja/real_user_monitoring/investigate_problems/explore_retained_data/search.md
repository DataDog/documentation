---
aliases:
- /ja/real_user_monitoring/explorer/search/
- /ja/real_user_monitoring/explorer/analytics/
description: RUM イベントをタイプ、属性、全文検索クエリで検索・フィルタリングして、ユーザーセッション、パフォーマンス、エラーを分析します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/group/
  tag: ドキュメント
  text: クエリされた RUM イベントのグループ化
- link: /real_user_monitoring/investigate_problems/explore_retained_data/visualize/
  tag: ドキュメント
  text: イベントへの可視化の適用
title: RUM イベントの検索
---
## 概要 {#overview}

右上で時間範囲を適用した後、RUM Explorer で `key:value` ペアと全文検索を使用してイベントを見つけることができます。

## イベントタイプ {#event-types}

RUM は自動的にイベントをキャプチャしますが、独自のイベントをキャプチャすることもできます。自動収集されたイベントとカスタムイベントはすべて、[browser][1]、[iOS][2]、[Android][3]、[React Native][4] アプリケーションの 8 つのイベントタイプに保存され、検索できるようにインデックスが作成されます。

| イベントタイプ | 保持期間 | 説明                                                                                                                                                                                                                                                               |
|------------|-----------|---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| セッション    | 30 日間   | ユーザーがウェブアプリケーションの閲覧を開始すると、ユーザーセッションが始まります。これには、ユーザーに関する高レベルの情報 (ブラウザ、デバイス、地理的位置情報など) が含まれます。これは、ユーザーのジャーニー中に収集されたすべての RUM イベントを、一意の `session.id` 属性で集約します。|
| ビュー       | 30 日間   | ビューイベントは、ユーザーがウェブアプリケーションのページにアクセスするたびに生成されます。ユーザーが同じページに留まっている間、リソース、ロングタスク、エラー、およびアクションイベントは、`view.id` 属性を使用して関連する RUM ビューにリンクされます。                                  |
| アクション     | 30 日間   | RUM アクションイベントは、ユーザーセッション中のユーザーインタラクションを追跡し、カスタムユーザーアクションを監視するために手動で送信できます。                                                                                                                                                 |
| エラー      | 30 日間   | RUM は、ブラウザによって出力されたすべてのフロントエンドエラーを収集します。                                                                                                                                                                                                                |
| リソース   | 15 日間   | リソースイベントは、ウェブページ上で読み込まれる画像、XHR、Fetch、CSS、または JS ライブラリに対して生成されます。これには、詳細な読み込みタイミング情報が含まれます。                                                                                                                         |
| ロングタスク  | 15 日間   | ロングタスクイベントは、ブラウザ内でメインスレッドを 50 ms を超える時間ブロックするタスクに対して生成されます。                                                                                                                                                               |
| バイタル      | 15 日間   | バイタルイベントは、カスタムの継続時間バイタルごとに生成されます。                                                                                                                                                                                                               |
| オペレーション  | 15 日間   | オペレーションイベントは、ユーザー体験の重要なステップを、開始から成功または失敗まで追跡します。[重要なオペレーションの監視][10] を参照してください。                                                                                                                                  |

RUMイベントを検索するには、検索バーの左側にあるドロップダウンメニューからイベントタイプを選択します。

{{< img src="real_user_monitoring/explorer/search/rum-explorer-search-4.png" alt="RUM Explorer" style="width:100%;">}}

## 検索クエリ {#search-query}

過去 1 日間に特定のアプリケーションで実際のユーザーによって生成されたセッションをフィルタリングするには、上部ナビゲーションのアプリケーションセレクターを使用し、`@session.type:user` のようなカスタムクエリを作成して、時間範囲を `1d` に設定します。

**注:**  クエリにファセットを含める場合は、必ず先にファセットを作成してください。

### 検索構文 {#search-syntax}

RUM イベントの検索や期間指定の使用に関する詳細については、[検索構文][5] および [カスタム期間][6] を参照してください。

## ファセットとメジャーの設定 {#setup-facets-and-measures}

すべての RUM イベントには、RUM SDK によって自動的に収集される属性と、[イベントサイドパネル][7] に表示されるカスタム属性が含まれています。

自動収集される属性のほとんどにはファセットがあります。カスタムイベント属性にファセットがない場合でも、その属性で検索できます。カスタム属性のファセットまたはメジャーを作成すると、検索や [可視化][8] において、オートコンプリート、値の提案、ファセットの説明、検証機能を利用できるようになります。

### ファセット {#facets}

ファセットには、属性またはタグの異なる値がすべて表示され、該当する RUM イベントの数などの基本的な分析情報が示されます。ファセットを使用すると、特定の属性に基づいてデータセットをピボットしたりフィルタリングしたりできます。値を選択すると、検索バーにフィルタが適用されます。

{{< img src="real_user_monitoring/explorer/rum-facet-3.png" alt="イベントリストの左側にあるファセットのリスト" style="width:90%;">}}

ファセットを作成するには、[イベントサイドパネル][7] で属性を見つけてクリックします。これにより、サイドパネル内の [Country subdivision](国の行政区画) などの値に対応する属性のセクションが作成されます。

{{< img src="real_user_monitoring/explorer/create_facet.png" alt="ファセットの作成" style="width:40%;">}}

また、左側のサイドパネルから {{< ui >}}\+ Add{{< /ui >}} をクリックし、ファセットへのパスを入力または選択することで、セッションからメタデータを取得してファセット (例: Virginia) に変換することもできます。

{{< img src="real_user_monitoring/explorer/create-facet-3.png" alt="ファセットリストの [+Add](追加) ボタンを使用したファセットの作成" style="width:40%;">}}

{{< ui >}}Advanced options{{< /ui >}} をクリックすると、別の表示名、タイプ、グループ、説明を指定するなど、ファセットをさらにカスタマイズできます。

{{< img src="real_user_monitoring/explorer/create-facet-2.png" alt="新しいファセットの詳細オプション" style="width:40%;">}}

属性の値は、すべての新しいビューに保存されます。これらの属性には、検索バー、{{< ui >}}Facets{{< /ui >}} パネル、および [可視化][8] からアクセスできます。

### メジャー {#measures}

メジャーとは、RUM イベントに含まれる数値を持つ属性のことです。

メジャーを作成するには、[イベントサイドパネル][7] で数値属性を見つけてクリックします。

{{< img src="real_user_monitoring/explorer/create_measure.png" alt="メジャーの作成" style="width:40%;">}}

この属性の値は、すべての新しい RUM イベントに保存されます。これらの属性には、検索バー、{{< ui >}}Facets{{< /ui >}} パネル、および [可視化][8] からアクセスできます。

{{< img src="real_user_monitoring/explorer/edit_measure.png" alt="メジャーの編集" style="width:40%;">}}

すべてのメジャーには、[RUM Explorer][9] の列および [可視化][8] に表示される単位があります。

## ファセットの検索 {#search-for-facets}

特定の属性を検索するには、[ファセットとして追加](#facets)し、検索クエリに `@` と入力します。これは、ファセットを検索していることを指定します。

例えば、ファセット名が **url** で、**url** の値 `www.datadoghq.com` でフィルタリングする場合は、`@url:www.datadoghq.com` と入力します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/real_user_monitoring/setup/data_collected/?platform=browser
[2]: /ja/real_user_monitoring/setup/data_collected/?platform=android
[3]: /ja/real_user_monitoring/setup/data_collected/?platform=ios
[4]: /ja/real_user_monitoring/setup/install/?platform=react_native
[5]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
[6]: /ja/dashboards/guide/custom_time_frames
[7]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/events/
[8]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/visualize#timeseries
[9]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/
[10]: /ja/real_user_monitoring/track_critical_operations/