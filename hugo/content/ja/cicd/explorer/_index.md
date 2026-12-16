---
aliases:
- /ja/continuous_integration/explorer/
cascade:
  algolia:
    rank: 70
    tags:
    - ci/cd
    - continuous integration
description: CI Visibility Explorer でパイプライン実行を検索およびフィルタリングする方法を学びます。
further_reading:
- link: /continuous_integration/pipelines/
  tag: ドキュメント
  text: パイプラインデータを調査してビルドの問題を解決する
- link: https://www.datadoghq.com/blog/configure-pipeline-alerts-with-ci-monitors/
  tag: ブログ
  text: Datadog CI モニターでパイプラインアラートを設定する
title: Continuous Integration Visibility Explorer
---
## 概要 {#overview}

CI Visibility Explorer を使用すると、任意のタグを使用して、複数のレベルでパイプライン実行を [検索およびフィルタリング](#search-and-filter)し、[可視化](#visualize)して、[エクスポート](#export)できます。

[{{< ui >}}Software Delivery{{< /ui >}} > {{< ui >}}CI Visibility{{< /ui >}} > {{< ui >}}Executions{{< /ui >}}][5] に移動して、{{< ui >}}Pipeline{{< /ui >}}、{{< ui >}}Stage{{< /ui >}}、{{< ui >}}Job{{< /ui >}}、{{< ui >}}Step{{< /ui >}}、および {{< ui >}}Command{{< /ui >}} の各レベルで CI パイプラインの実行結果を確認します。

{{< img src="/continuous_integration/pipeline_executions.png" text="CI Pipeline Executions page" style="width:100%" >}}

## デフォルトの CI ファセット {#default-ci-facets}

左側の {{< ui >}}CI{{< /ui >}} パネルには、パイプライン実行の検索に使用できるデフォルトのファセットが一覧表示されます。

| ファセット | 説明 |
|---|---|
| [CI Status](CI ステータス) | CI 実行のステータス: `Success`、`Failure`、または `Canceled`。|
| [CI Instance](CI インスタンス) | CI プロバイダーのインスタンス名。|
| [Duration](所要時間) | パイプラインの実行にかかった時間。|
| [Pipeline ID](パイプライン ID) | パイプラインの ID。|
| [CI Provider](CI プロバイダー) | CI プロバイダーの名前。|
| [Node Labels](ノードラベル) | ノードのラベル。|
| [Node Name](ノード名) | ノードの名前。|
| [Partial Pipeline](部分パイプライン) | 再試行、手動承認、またはその他の不完全なシーケンスを含む CI パイプライン実行を指します。|
| [Partial Retry](部分的な再試行) | CI 実行が以前の実行の再試行であったかどうかを示します。|
| [Manually Triggered](手動トリガー) | CI 実行が手動でトリガーされたかどうかを示します。|
| [Parameters](パラメーター) | パイプラインまたはジョブのトリガー時に使用されるユーザー定義のパラメーター。|
| [Pipeline Number](パイプライン番号) | パイプラインの番号。|
| [Pipeline URL](パイプライン URL) | パイプラインの URL。|
| [Queue Time](キュー時間) | ジョブまたはタスクが実行前に CI キューで待機していた合計時間。|
| [Deployment](デプロイメント) | CI パイプラインでデプロイされた GitLab 環境。|
| [Deployment Action](デプロイメントアクション) | GitLab のデプロイ済み環境内で実行されたアクション。|
| [Command Name](コマンド名) | CI パイプライン内の特定のコマンドに対してユーザーが定義した識別子。|
| [Command](コマンド) | カスタムパイプラインスパンを生成するために実行されたコマンドライン。|
| [Downstream Pipeline](ダウンストリームパイプライン) | このパイプラインが別のパイプラインのダウンストリームにあるかどうかを示します。|
| [Upstream Pipeline ID](アップストリームパイプライン ID) | 現在のパイプラインに先行し、その実行をトリガーしたパイプライン実行の識別子。|
| [Step Name](ステップ名) | CI パイプライン内の特定のステップに割り当てられた名前。|
| [Error Domain](エラードメイン) | プロバイダー、ユーザー、不明など、CI 実行のエラーの種類。|
| [Run time](実行時間) | CI パイプラインの実行に費やされた合計時間。|
| [Wait time](待機時間) | CI 実行中に手動承認を待っていた合計時間。|
| [Is Deployment](デプロイメントか) | パイプライン内のジョブがデプロイメントを開始したかどうかを示します。|
| [Contains Deployment](デプロイメントを含む) | パイプラインにデプロイメントをトリガーするジョブが含まれているかどうかを示します。|
| [On Critical Path](クリティカルパス上) | そのジョブが CI パイプライン実行のクリティカルパス上にあるかどうかを示します。|

CI Visibility Explorer の検索クエリの一部として使用できる一般的なファセットの詳細については、[パイプライン実行ファセット][3] を参照してください。

## パイプライン実行の詳細とトレース {#pipeline-executions-details-and-traces}

選択した期間におけるパイプライン実行に関する集計データを確認できます。検索フィールドとファセットを使用して、調査対象の実行までリストを絞り込みます。上部のボタンを使用して、リストの表示をパイプライン、ステージ、またはジョブに切り替えます。

以下に、最もアクティブなパイプラインの実行時間、失敗したパイプラインの経時変化、累積実行時間への表示切り替えが可能なパイプラインの実行状況を、それぞれ可視化した 3 つのグラフを示します。これらのグラフは、左上で選択したレベル ({{< ui >}}Pipeline{{< /ui >}}、{{< ui >}}Stage{{< /ui >}}、{{< ui >}}Job{{< /ui >}} など) を対象としています。

{{< img src="ci/pipeline_explorer_trends.png" alt="エクスプローラービューに表示される [Duration](所要時間)、[Errored](エラー発生)、[Executions](実行回数) のトレンドグラフ" style="width:100%;">}}

各パイプライン実行はトレースとして報告され、これにはステージとジョブの情報が含まれます。リスト内の実行をクリックすると、個々のパイプライン、ステージ、ジョブの実行トレースにアクセスできます ([Pipeline Details](パイプライン詳細) ビューでパイプライン実行をクリックする場合と同様です)。

CI パイプラインのデータは [ダッシュボード][6] や [ノートブック][7] で利用でき、ビルドエンジニアリングチームは優先度の高い作業や CI の経時的な傾向について、伝える内容や方法をカスタマイズできます。

## 検索とフィルタリング {#search-and-filter}

左側のファセットをクリックするか、検索バーにカスタムクエリを入力すると、対象とするパイプライン実行の範囲を絞ったり、広げたり、変更したりできます。ファセットを選択または選択解除すると、検索バーにその変更が自動的に反映されます。同様に、検索バーのクエリを変更したり、検索バーにクエリを新規作成したりすることで、左側のファセットを選択または選択解除することもできます。

- パイプラインの検索方法については、[検索と管理][1] を参照してください。
- クエリの作成方法については、[検索構文][2] を参照してください。

## 分析 {#analyze}

クエリで取得したパイプライン実行をフィールド、パターン、トランザクションなどの上位エンティティにグループ化し、情報を導き出したり統合したりします。[ファセット][3] を使用すると、次の操作を実行できます。属性を検索するためにファセットを作成する必要はありません。

- CI/CD パイプラインで実行中のテストを検索し、その進捗状況を追跡します。
- すべての CI/CD ジョブ実行を調査し、失敗したテスト実行を特定してトラブルシューティングを行います。

## 可視化 {#visualize}

可視化タイプを選択して、フィルターや集計の結果を可視化し、パイプラインの実行状況をより深く理解します。たとえば、パイプラインの実行をリスト形式で表示してパイプラインデータを列ごとに整理したり、[時系列グラフ][8] で表示してパイプラインデータを時系列で測定したりできます。

## エクスポート {#export}

CI Visibility Explorer で [ビューをエクスポート][4] すると、後から再利用したり、別のコンテキストで使用したりできます。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/continuous_integration/search
[2]: /ja/continuous_integration/explorer/search_syntax
[3]: /ja/continuous_integration/explorer/facets
[4]: /ja/continuous_integration/explorer/saved_views
[5]: https://app.datadoghq.com/ci/pipeline-executions
[6]: https://app.datadoghq.com/dashboard/lists
[7]: https://app.datadoghq.com/notebook/list
[8]: https://app.datadoghq.com/ci/pipeline-executions?viz=timeseries