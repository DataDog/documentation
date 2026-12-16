---
aliases:
- /ja/continuous_integration/explorer/saved_views/
further_reading:
- link: /continuous_integration/explorer/search_syntax/
  tag: ドキュメント
  text: 検索クエリの作成方法を学ぶ
- link: /continuous_integration/explorer
  tag: ドキュメント
  text: CI Visibility Explorerについて学ぶ
title: 保存済みビュー
---
## 概要 {#overview}

保存済みビューを使用すると、[**Executions** ページ][3]にある [CI Visibility Explorer][2] の状態を保存し、対象を絞ったクエリ、関連するファセット、可視化オプション、時間範囲にすばやくアクセスして、効率的にトラブルシューティングできます。

保存済みビューでは、以下を追跡できます。

- パイプラインの実行
- 検索クエリ (失敗したジョブなど)
- 列のソート順
- ライブ時間範囲 (過去 1 時間や過去 1 週間など)
- 可視化 (時系列、トップリスト、テーブル、分布グラフなど)
- ファセットのサブセット

保存済みビューを使用して、共通のクエリや構成をチームメイトと共有することもできます。

## 保存済みビュー {#saved-views}

<div class="alert alert-info">読み取り専用ユーザーの場合、更新、名前の変更、削除のアクションは無効になります。</div>

保存済みビューにアクセスするには、[CI Visibility Explorer][1] の左側にある {{< ui >}}> Views{{< /ui >}} を展開します。

{{< img src="continuous_integration/saved-view-pipelines-executions.png" alt="CI Visibility の左側にあるタブをクリックして、[Saved Views](保存済みビュー) にアクセスします" width="50%" >}}

[デフォルトビュー](#default-views)を除くすべての保存済みビューは、ユーザーが作成したカスタムの保存済みビューを含め、組織全体で共有されます。これらは組織内の誰でも編集可能で、ビューを作成したユーザーのアバターが表示されます。

{{< ui >}}Save{{< /ui >}} をクリックすると、CI Visibility Explorer の現在のコンテンツからカスタム保存済みビューを作成できます。

以下の操作が可能です。

- 保存済みビューの読み込みまたは再読み込み
- 現在のビューの構成で保存済みビューを更新する
- 保存済みビューの名前変更または削除
- 短いリンクを使用して保存済みビューを共有する
- 保存済みビューをお気に入りに追加して、ナビゲーションメニューからアクセスできる [Saved Views] リストに追加する

## デフォルトビュー {#default-views}

[CI Visibility Explorer][2] で、保存済みビューをデフォルトのランディングページとして設定できます。デフォルトビューはユーザーごとに設定され、組織には影響しません。

UI (ユーザーインターフェイス) で操作を完了するか、異なる構成を埋め込んだリンクを Explorer で開くことで、デフォルトの保存済みビューを一時的に上書きできます。

{{< ui >}}Views{{< /ui >}}パネルのデフォルトビューエントリでは、以下の操作が可能です。

- エントリをクリックして、デフォルトビューを再読み込みする
- 現在のパラメータでデフォルトビューを更新する
- デフォルトビューを初期設定にリセットして、最初からやり直す

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test-runs
[2]: /ja/continuous_integration/explorer/
[3]: https://app.datadoghq.com/ci/pipeline-executions