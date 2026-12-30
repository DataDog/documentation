---
aliases:
- /ja/tests/explorer/saved_views/
further_reading:
- link: /tests/explorer/search_syntax/
  tag: ドキュメント
  text: 検索クエリの作成方法を学ぶ
- link: /tests/explorer
  tag: ドキュメント
  text: Test Optimization Explorer について学ぶ
title: 保存済みビュー
---
## 概要 {#overview}

保存済みビューを使用すると、[**[Test Runs](テスト実行)** ページ][1]の [Test Optimization Explorer][2] の状態を保存でき、スコープを指定したクエリ、関連するファセット、視覚化オプション、時間範囲にすばやくアクセスして効率的にトラブルシューティングできます。

保存済みビューには、以下の項目を保存できます。

- テスト実行
- 検索クエリ (不安定なテストなど)
- 列のソート順
- ライブ時間範囲 (過去 1 時間や過去 1 週間など)
- 視覚化 (時系列、トップリスト、テーブル、分布グラフなど)
- ファセットのサブセット

保存済みビューを使用して、共通のクエリや構成をチームメイトと共有することもできます。

## 保存済みビュー {#saved-views}

<div class="alert alert-info">読み取り専用ユーザーの場合、更新、名前の変更、削除のアクションは無効になります。</div>

保存済みビューにアクセスするには、[Test Optimization Explorer][1] の左側にある {{< ui >}}> Views{{< /ui >}} を展開します。

{{< img src="/tests/explorer/saved_view.png" alt="Test Optimization の左側にあるタブをクリックして、保存済みビューにアクセスします" width="50%" >}}

[デフォルトビュー](#default-views)を除くすべての保存済みビューは、ユーザーが作成したカスタム保存済みビューを含め、組織全体で共有されます。これらは組織内の誰でも編集可能で、ビューを作成したユーザーのアバターが表示されます。

{{< ui >}}Save{{< /ui >}} をクリックして、Test Optimization Explorer の現在の内容からカスタム保存済みビューを作成します。

以下の操作が可能です。

- 保存済みビューの読み込みまたは再読み込み
- 現在のビューの構成で保存済みビューを更新する
- 保存済みビューの名前変更または削除
- 短いリンクを使用して保存済みビューを共有する
- 保存済みビューをお気に入りに登録し、ナビゲーションメニューからアクセスできる [Saved Views](保存済みビュー) リストに追加する

## デフォルトビュー {#default-views}

[Test Optimization Explorer][2]で、保存済みビューをデフォルトのランディングページとして設定できます。デフォルトビューはユーザーごとに設定され、組織には影響しません。

UI で操作を実行するか、異なる構成が埋め込まれた Test Optimization Explorer のリンクを開くことで、デフォルトの保存済みビューを一時的に上書きできます。

{{< ui >}}Views{{< /ui >}} パネルのデフォルトビューの項目では、以下の操作が可能です。

- エントリをクリックして、デフォルトビューを再読み込みする
- 現在のパラメーターでデフォルトビューを更新する
- デフォルトビューを初期設定にリセットして、最初からやり直す

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/test-runs
[2]: /ja/tests/explorer/