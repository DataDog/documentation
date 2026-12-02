---
further_reading:
- link: /continuous_integration/search/
  tag: ドキュメント
  text: パイプラインを検索する
- link: /continuous_integration/explorer/saved_views
  tag: ドキュメント
  text: Saved Views について
- link: /monitors/types/ci
  tag: ドキュメント
  text: CI Pipeline Monitors について
title: パイプライン実行のエクスポート
---
## 概要 {#overview}

CI Visibility の検索クエリと可視化グラフは、ダッシュボード、モニター、ノートブックで使用できます。また、[Search Pipeline Events エンドポイント][1] を使用して、プログラムからイベントを検索することもできます。

## 検索クエリまたは可視化をエクスポートする {#export-the-search-query-or-visualization}

[CI Visibility Explorer][2] では、集計された検索クエリや可視化グラフをコピー、エクスポート、またはダウンロードできます。

{{< img src="continuous_integration/explorer/pipeline_export_updated.png" alt="CI Visibility Explorer でパイプラインビューをエクスポートする" style="width:100%;">}}

右上の {{< ui >}}Export{{< /ui >}} ボタンをクリックし、ドロップダウンメニューからオプションを選択します：

- [CI Visibility Explorer][3] の [保存されたビュー][7] を共有します。
-  検索結果を、定義済みのしきい値に基づいてアラートをトリガーする [CI パイプラインモニター][5] にエクスポートします。
- 検索結果を[既存のノートブック][6]にエクスポートして、レポート作成や統合を行います。
-  個別の CI Visibility テストやパイプラインイベント、および特定の集計に関する検索結果を CSV ファイルとしてダウンロードします。
-  検索結果を [Datadog Sheets][8] にエクスポートして、より詳細なデータ探索や可視化を行います。
-  検索結果を [DDSQL Editor][9] にエクスポートして、複雑な集計やカスタム分析を行います。

一部の可視化タイプで利用可能なオプションは、他のタイプではサポートされていません。例えば、分布グラフを CSV ファイルにダウンロードすることはできません。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/latest/ci-visibility-pipelines/#search-pipelines-events
[2]: https://app.datadoghq.com/ci/pipeline-executions
[3]: /ja/continuous_integration/explorer/
[4]: /ja/api/latest/
[5]: /ja/monitors/types/ci/
[6]: /ja/notebooks/
[7]: /ja/continuous_integration/explorer/saved_views/
[8]: /ja/sheets
[9]: /ja/ddsql_editor