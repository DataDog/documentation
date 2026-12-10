---
aliases:
- /ja/graphing/widgets/geomap/
description: 地理データを色分けされた地域やポイントで可視化し、場所に基づいた指標やパターンを表示します。
further_reading:
- link: /dashboards/graphing_json/
  tag: ドキュメント
  text: JSON を使用したダッシュボードの構築
- link: /notebooks/
  tag: ドキュメント
  text: ノートブック
title: Geomap ウィジェット
widget_type: geomap
---
Geomap ウィジェットは、地理データを色分けされた地域やポイントで可視化します。以下の用途に使用できます: 
- 国別のユーザーセッションを表示します。
- フィルタリングして、すべてのセッションのリストを新しいタブで表示します。
- 従業員別にフィルタリングされたユーザーセッションを表示します。
- 読み込み時間、Core Web Vitals、エラーが発生したビューの割合などのパフォーマンス指標を監視します。
- 地図上に指標をプロットして、店舗やデバイスなどの物理的な場所の健全性を監視します。

{{< img src="/dashboards/widgets/geomap/geomap_zoom_region.mp4" alt="Geomap ウィジェットでの地域へのズーム" video=true >}}

## 設定 {#setup}

{{< img src="dashboards/widgets/geomap/geomap_setup3.png" alt="ウィジェット設定の [Geomap] の [Graph your data](データをグラフ化) セクション">}}

### 構成 {#configuration}
1. 可視化レイヤーを選択します: 
    * {{< ui >}}Regions{{< /ui >}}: 国または国の行政区画レベルでメジャーを集計します。
    * {{< ui >}}Points{{< /ui >}}: 地理的なイベントデータを表示するために、イベントをポイントとして地図上に重ね合わせます。

2. グラフ化するデータを選択します: <br>
  **注**: データソースのサポートは、選択した可視化レイヤーによって異なります。
  {{< tabs >}}
  {{% tab "地域" %}}
  |  データソース    | 注    |
  | --------------  | -------- |
  |ログイベント   | グループ化タグには、国の ISO コード(alpha-2 ISO 形式)または国の行政区画の ISO コード(ISO-3166-2 形式)を含める必要があります。これを行うには [GeoIP Processor][1] を使用するか、取り込み時に手動で [タグを含める][2] ことができます。[ログ検索ドキュメント][3]を参照して、ログイベントクエリを設定します。|
  |メトリクス   | グループ化タグには、国の ISO コード(alpha-2 ISO 形式)または国の行政区画の ISO コード(ISO-3166-2 形式)を含める必要があります。[取り込まれたログからメトリクスを生成する][4]か、取り込み時に手動で[タグを含める][2]ことができます。[クエリに関するドキュメント][5]を参照して、メトリクスクエリを設定します。|
  |RUM   | [RUM ドキュメント][6]を参照して、RUM クエリを設定します。|
  |SLO | [SLO 検索ドキュメント][7]を参照して、SLO クエリを設定します。|
  |Security Signals <br> App and API Protection <br> Audit Trail | [ログ検索ドキュメント][3]を参照して、クエリを設定します。 |

  [1]: /logs/log_configuration/processors/geoip_parser/
  [2]: /getting_started/tagging/#define-tags
  [3]: /logs/search_syntax/
  [4]: /logs/logs_to_metrics/
  [5]: /dashboards/querying/
  [6]: /real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
  [7]: /service_level_objectives/#searching-slos
  {{% /tab %}}

  {{% tab "ポイント" %}}
  |  データソース | 注 |
  | -----------  | ----- |
  |ログイベント   | グループ化タグには、alpha-2 ISO 形式の国の ISO コードを含める必要があります。これを行うには [GeoIP Processor][1] を使用するか、取り込み時に手動で [タグを含める][2] ことができます。[ログ検索ドキュメント][3]を参照して、ログイベントクエリを設定します。|
  |RUM   | [RUM ドキュメント][4]を参照して、RUM クエリを設定します。|
  |メトリクス   | メトリクスクエリには地理座標は含まれません。メトリクスをプロットするには、クエリを緯度と経度の座標を提供する参照テーブルと結合します。[参照テーブルを使用したメトリクスのプロット](#plot-metrics-with-a-reference-table)を参照します。|

  **注**: ポイントレイヤーには、一度に最大 100,000 件のイベントが表示されます。
  
  [1]: /logs/log_configuration/processors/geoip_parser/
  [2]: /getting_started/tagging/#define-tags
  [3]: /logs/search_syntax/
  [4]: /real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
  {{% /tab %}}
  {{< /tabs >}}

3. (オプション) {{< ui >}}Visual Options{{< /ui >}} の下で、{{< ui >}}Set widget default view{{< /ui >}} ドロップダウンを使用して、マップの初期フォーカス位置を選択します。{{< ui >}}Custom{{< /ui >}}を選択してカスタム領域を定義するか、国、州、省の名前を検索します。

### 参照テーブルを使用したメトリクスのプロット {#plot-metrics-with-a-reference-table}

メトリクスクエリには地理座標が含まれていません。{{< ui >}}Points{{< /ui >}}レイヤーにメトリクスをプロットするには、メトリクスクエリを、緯度と経度の座標を提供する[参照テーブル][10]と結合します。参照テーブルは、マップ上に表示する場所の名前などのメタデータを提供することもできます。

開始する前に、以下を設定します: 
- 各場所を識別する値(`store_id` など)でタグ付けされたメトリクス。
- そのタグと一致する値を持つ列、および各場所の緯度列と経度列を含む参照テーブル。列名はウィジェットエディタでマッピングできるため、特定の形式に従う必要はありません。

参照テーブルを使用してメトリクスをプロットするには: 

1. Geomap ウィジェットをダッシュボードに追加し、{{< ui >}}Points{{< /ui >}} レイヤーを選択します。
1. ソースセレクターで{{< ui >}}Metrics{{< /ui >}}を選択し、メトリクスクエリを記述します。
1. 結合のタイプと、メトリクスと結合する参照テーブルを指定します。Geomap ウィジェットでは、{{< ui >}}All locations{{< /ui >}}(左結合)と {{< ui >}}Locations with data only{{< /ui >}}(内部結合)の 2 種類の結合タイプが用意されています。
1. メトリクスタグ(`store_id` など)と、それに対応する参照テーブルの列を使用して、結合条件を定義します。結合の詳細については、[メトリクスと参照テーブルの結合][11]を参照してください。
1. {{< ui >}}latitude{{< /ui >}}および{{< ui >}}longitude{{< /ui >}}には、各場所の座標を含む参照テーブルの列を選択します。
1. (オプション) 条件付き書式ルールを追加して、メトリクス値に基づいてポイントに色を付けます。例えば、しきい値を定義してポイントを緑、黄、または赤にし、ステータスを強調表示します。
1. (オプション) {{< ui >}}Tooltip Fields{{< /ui >}} で、店舗名などの追加の参照テーブル列を選択し、ポイントのツールチップに表示します。

### オプション {#options}

#### コンテキストリンク {#context-links}

[コンテキストリンク][7]はデフォルトで有効になっていますが、オンまたはオフに切り替えることができます。コンテキストリンクは、ダッシュボードウィジェットを Datadog 内やサードパーティのページにリンクします。

#### 表示形式のルール {#visual-formatting-rules}

Geomap ウィジェットの領域やポイントの色を、条件付きルールでカスタマイズします。

## API {#api}

このウィジェットは**[Dashboards API][8]**で使用できます。[ウィジェットの JSON スキーマ定義][9]については、次の表を参照します。

{{< dashboards-widgets-api >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/log_configuration/processors/geoip_parser/
[2]: /ja/getting_started/tagging/#define-tags
[3]: /ja/logs/search_syntax/
[4]: /ja/logs/logs_to_metrics/
[5]: /ja/dashboards/querying/
[6]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/search_syntax/
[7]: /ja/dashboards/guide/context-links/
[8]: /ja/api/latest/dashboards/
[9]: /ja/dashboards/graphing_json/widget_json/
[10]: /ja/reference_tables/
[11]: /ja/metrics/reference_table_joins_with_metrics/