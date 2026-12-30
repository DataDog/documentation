---
descriptions: Learn how to create and share saved views in the CD Visibility Explorer.
further_reading:
- link: /continuous_delivery/explorer/search_syntax/
  tag: ドキュメント
  text: 検索クエリの作成方法
title: Saved Views
---
{{< callout btn_hidden="true" header="false" >}}
CD Visibilityはプレビュー中です。アクセスは、すでに登録されている組織に限定されています。
{{< /callout >}}

## 概要 {#overview}

Saved Views を使用すると、[Deployment Executions ページ][1] の状態を保存でき、スコープを絞ったクエリ、関連するファセット、視覚化オプション、時間範囲にアクセスして効率的にトラブルシューティングできます。

保存ビューは、次のものを追跡できます。

- デプロイ結果と環境データ
- 検索クエリ (特定の CD プロバイダーでの失敗したデプロイ実行、特定の環境におけるデプロイステータス別の失敗したデプロイ実行、ロールバックが必要だったデプロイ実行、デプロイ ID や URL など)
- ライブの時間範囲 (過去 1 時間や過去 1 週間など)
- 視覚化 (時系列、トップリスト、テーブル、リストなど)

また、保存ビューを使用して、チームメイトと共通のクエリや構成を共有することもできます。

## 保存済みビュー {#saved-views}

保存ビューにアクセスするには、[Deployment Executions ページ][1] の左側にある **> Views** を展開します。

[デフォルトビュー](#default-views) を除くすべての保存ビューは、ユーザーが作成したカスタム保存ビューを含め、組織全体で共有されます。これらは組織内の誰でも編集可能で、ビューを作成したユーザーのアバターが表示されます。**Save** をクリックして、エクスプローラーの現在のコンテンツからカスタム保存ビューを作成します。

<div class="alert alert-info">読み取り専用ユーザーの場合、更新、名前の変更、削除のアクションは無効になります。</div>

{{< img src="continuous_delivery/explorer/saved_view.png" alt="CD Visibility エクスプローラーのデフォルトビュー" width="100%" >}}

以下が可能です。

- 保存ビューをロードまたはリロード
- 現在のビューの構成で保存ビューを更新
- 保存ビューの名前を変更または削除
- ショートリンクを使用して保存ビューを共有
- 保存ビューをお気に入りに登録し、ナビゲーションメニューからアクセスできる Saved Views リストに追加

<div class="alert alert-info">読み取り専用ユーザーの場合、更新、名前の変更、削除のアクションは無効になります。</div>

## デフォルトビュー {#default-views}

[Deployment Executions ページ][1] で、保存ビューをデフォルトのランディングページとして設定できます。デフォルトビューはユーザーごとに設定され、組織には影響しません。

{{< img src="continuous_delivery/explorer/default_view.png" alt="CD Visibility エクスプローラーのデフォルトビュー" width="100%" >}}

デフォルトの保存ビューは、UI でアクションを完了するか、別の構成が埋め込まれた Explorer のリンクを開くことで、一時的にオーバーライドされます。

**Views** パネルのデフォルトビューエントリでは、以下のアクションが可能です。

- エントリをクリックして、デフォルトビューをリロード
- 現在のパラメーターでデフォルトビューを更新
- デフォルトビューを初期設定にリセットして、最初からやり直す

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/ci/deployments/executions