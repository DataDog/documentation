---
aliases:
- /ja/real_user_monitoring/product_analytics/sankey
- /ja/product_analytics/sankey
- /ja/product_analytics/journeys/sankey
- /ja/product_analytics/journeys/pathways
further_reading:
- link: /dashboards/widgets/sankey/
  tag: ドキュメント
  text: ダッシュボードでの Sankey ウィジェットの作成
title: Pathways
---
Pathways チャートは、アプリケーション全体のすべてのユーザージャーニーを可視化し、クリティカルパスを分析します。

{{< img src="/product_analytics/journeys/pathways/pathways_chart.png" alt="アプリのデフォルトの Pathways 図" style="width:90%;" >}}

各ノードは、ユーザーが閲覧したビューまたは実行したアクションを表します。各ノードの太さは、そのイベントを実行したユーザーセッションの数を表します。たとえば、訪問者が少ないページは、訪問者が多いページよりも図内のノードが細くなります。

ユーザーがセッション中に同じページを複数回訪問したり、同じアクションを複数回実行したりした場合、そのセッションは 1 回のみカウントされます。

ビュー、アクション、カスタムアクションは、図の中でそれぞれ異なる色で表示されるため、パスの各ステップでイベントの種類を識別できます。[Views](ビュー) と [Actions](アクション) のトグルを使用して、パスノードとして表示するイベントタイプを制御します。


## Pathways チャートの作成 {#create-a-pathways-chart}

任意のビューまたはアクションを中心に Pathways チャートを作成し、その前または後にユーザーがたどったステップを表示するかを選択します。

1. {{< ui >}}Product Analytics{{< /ui >}} で、{{< ui >}}Create New{{< /ui >}} > {{< ui >}}Pathways{{< /ui >}} を選択します。

1. {{< ui >}}Select a step{{< /ui >}}ユーザージャーニー内で探索する対象を選び、隣のドロップダウンを使用して、その {{< ui >}}before{{< /ui >}} または {{< ui >}}after{{< /ui >}} のステップを表示します。

   <div class="alert alert-tip">Pathways チャートは <a href="/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/#wildcards">Datadog ワイルドカード</a>をサポートしているため、たとえば次のように、1 つのエントリで複数のビューやアクションに一致させることができます <code>/department/*</code>.</div>

1. (オプション) {{< ui >}}Filter by{{< /ui >}} 条件を使用して、国やデバイスタイプなどのプロパティに基づいてチャートの結果をフィルタリングします。

## Pathways チャートの分析 {#analyze-a-pathways-chart}

Pathways チャートを作成すると、選択したステップ数の範囲内でユーザーがたどった最も一般的なパスが図に表示されます。

各ノードには、前のステップを基準として、そのビューまたはアクションに到達したセッションの割合と数が表示されます。ノードにカーソルを合わせると、正確なカウントが表示されます。ドロップオフとは、選択したステップ数以内に次のイベントに到達することなく終了したセッションのことです。

{{< img src="/product_analytics/journeys/pathways/pathways_analysis.png" alt="上位パスとステップのコントロール、期間セレクター、図のノード、開いたノードメニュー、[Build Funnel](ファネルの作成) ボタンを指す番号付きの吹き出しが付いた Pathways チャートです。" style="width:90%;" >}}

Pathways チャートをさまざまな方法で絞り込むことで、分析したいパスに焦点を合わせることができます。

1. 表示するパスの数や、各パスに含めるステップ数を変更するには、表示コントロールを使用します。

2. チャートが分析するデータの期間を変更するには、期間セレクターを使用します。

3. ノードは、ユーザーが閲覧したビューや実行したアクションを表します。ノードの太さは、そのイベントを実行したセッションの数を反映しています。

4. ノードをクリックするとメニューが開き、そのイベントから新しい Pathways チャートを開始する(どちらの方向にも可能)、表示されているパスからノイズとなるイベントを非表示にする、Live Feed でそのイベントのすべての発生を表示する、サンプルセッションのリプレイを表示する、またはヒートマップデータを表示する(View イベントのみ)といったオプションを選択できます。

5. {{< ui >}}Build Funnel{{< /ui >}} をクリックしてから、含めたいノードをクリックします。{{< ui >}}Create Funnel From Selection{{< /ui >}} をクリックして、選択した内容を[ファネル][1](固定された順序のステップを通じてコンバージョンを追跡するチャート)に変換します。

## 関連情報 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/product_analytics/charts/funnel_analysis/