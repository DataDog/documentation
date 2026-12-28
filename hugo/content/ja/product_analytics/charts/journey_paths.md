---
description: 2 番目のイベントに到達する前に離脱したセッションのパスを含む、2 つのイベント間でユーザーがたどる最も一般的なパスを確認します。
further_reading:
- link: https://www.datadoghq.com/blog/product-analytics-journey-paths/
  tag: ブログ
  text: Journey Paths でユーザーのコンバージョンと離脱につながる主なパスを把握する
- link: https://learn.datadoghq.com/courses/define-user-behavior-with-labeled-actions-in-product-analytics
  tag: ラーニングセンター
  text: Product Analytics でラベル付きアクションを使用してユーザーの行動を定義する
title: Journey Paths
---
Journey Paths は、ユーザーが選択したイベント間でたどる最も一般的なパスを表示します。

Journey Paths を使用して、次のことを行います。
- ユーザーが主要なジャーニーをどのようにたどり、ワークフローを完了するかを確認します。
- ユーザーが効率的にコンバージョンしているか、想定されていない回り道をしているかを把握します。
- ユーザーがどこでなぜ離脱しているかを調査します。

{{< img src="product_analytics/journeys/journey_paths/pana_journey_paths_conversion_chart_2.png" alt="2 つのビュー間をユーザーが移動する際に最もよく使用するパスが示されている、レンダリングされた Journey Paths チャート。" style="width:100%;" >}}

## Journey Paths グラフを作成する {#create-a-journey-paths-chart}

1. {{< ui >}}Product Analytics{{< /ui >}} で、{{< ui >}}Create New{{< /ui >}} > {{< ui >}}Journey Paths{{< /ui >}} を選択します。

1. {{< ui >}}User steps{{< /ui >}} を定義するには、パスを分析するイベントを少なくとも 2 つ選択します。

   特定のステップについて、{{< ui >}}or...{{< /ui >}} をクリックして複数のイベントを指定するか、フィルターアイコンをクリックして指定したプロパティでステップをフィルタリングします。

1. (オプション) {{< ui >}}Filter by{{< /ui >}} 条件を使用して、国やデバイスタイプなどのプロパティに基づいてグラフの結果をフィルタリングします。

## Journey Paths グラフを分析する {#analyze-a-journey-paths-chart}

ジャーニーのステップを定義すると、ユーザーがそれらの間をたどった最も一般的なパスがグラフに表示されます。

各パスには、そのパスをたどったセッションの割合と数、およびそのパスに費やされた平均時間が表示されます。イベントが表示されていないパスは、開始イベントから終了イベントまで、中間のビューやアクションなしで直接移動したセッションを表します。

{{< img src="product_analytics/journeys/journey_paths/journey-paths-customization-2.png" alt="コンバージョン/離脱セレクター、ステップセレクター、時間範囲、イベントタイプの切り替え、詳細表示、パスオプションメニュー、パスを増やす/パスを減らすコントロールを示す番号付きの吹き出しが表示された Journey Paths グラフ。" style="width:100%;" >}}

Journey Paths グラフをさまざまな方法で絞り込み、分析したいパスに焦点を合わせることができます。

1. {{< ui >}}Converted{{< /ui >}} / {{< ui >}}Dropped{{< /ui >}} セレクターを使用して、最終ステップに到達したパスと離脱したパスを切り替えます。離脱パスには終了ノードがありません。

2. 複数のステップがあるジャーニーでは、ステップセレクターを使用して、パスの分析対象となるステップのペアを選択します。 

3. 時間範囲セレクターを使用して、グラフが分析するデータの期間を変更します。

4. {{< ui >}}Views{{< /ui >}} と {{< ui >}}Actions{{< /ui >}} トグルを使用して、パスノードとして表示するイベントタイプを制御します。ビュー、アクション、カスタムアクションは、ダイアグラム内でそれぞれ異なる色とアイコンで表示されるため、パスの各ステップでイベントのタイプを識別できます。

5. 省略されたパスの場合、{{< ui >}}View more{{< /ui >}} をクリックすると、そのパスの次のイベントが表示されます。{{< ui >}}View less{{< /ui >}} をクリックすると、再び折りたたまれます。

6. イベントをクリックすると、そのパスに関連付けられたセッションリプレイやユーザーを表示するオプションを含むメニューが開きます。または、**Option** (macOS) または **Alt** (Windows/Linux) を押しながらイベントをクリックすると、そのイベントをダイアグラムから非表示にできます。

7. {{< ui >}}More Paths{{< /ui >}} と {{< ui >}}Fewer Paths{{< /ui >}} を使用して、表示されるパスの数を調整します。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}