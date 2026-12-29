---
aliases:
- /ja/tests/explorer/export/
further_reading:
- link: /tests/explorer/
  tag: ドキュメント
  text: テストを検索する
- link: /tests/explorer/saved_views/
  tag: ドキュメント
  text: 保存されたビューについて学ぶ
- link: /monitors/types/ci/
  tag: ドキュメント
  text: CI Test Monitors について学ぶ
title: テスト実行のエクスポート
---
## 概要 {#overview}

Test Optimization の検索クエリと可視化グラフは、ダッシュボード、モニター、ノートブックで使用したり、[Search Tests Events エンドポイント][1] を使用してプログラムでイベントを検索したりできます。

## 検索クエリまたは可視化のエクスポート {#export-the-search-query-or-visualization}

[Test Optimization Explorer][2] で、集計された検索クエリと可視化グラフをコピー、エクスポート、またはダウンロードできます。

{{< img src="/tests/explorer/export_updated.png" text="Download the list of queried tests results in the Test Optimization as a CSV file" style="width:100%" >}}

右上の {{< ui >}}Export{{< /ui >}} ボタンをクリックし、ドロップダウンメニューからオプションを選択します: 

- [Test Optimization Explorer][3] の [保存されたビュー][6] を共有します。
- 検索結果を、定義済みのしきい値に基づいてアラートをトリガーする [CI Test monitor][4] にエクスポートします。
- レポートや統合の目的で、検索結果を [既存のノートブック][5] にエクスポートします。
- 個別の CI Visibility テストイベントおよび特定の集計について、検索結果を CSV ファイルとしてダウンロードします。
- 複雑な集計やカスタム分析を行うために、検索結果を [DDSQL Editor][7] にエクスポートします。

一部の可視化タイプで利用可能なオプションは、他のタイプではサポートされていません。たとえば、分布グラフを CSV ファイルとしてダウンロードすることはできません。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/api/latest/ci-visibility-tests/#search-tests-events
[2]: https://app.datadoghq.com/ci/test-runs
[3]: /ja/tests/explorer/
[4]: /ja/monitors/types/ci/
[5]: /ja/notebooks/
[6]: /ja/tests/explorer/saved_views/
[7]: /ja/ddsql_editor