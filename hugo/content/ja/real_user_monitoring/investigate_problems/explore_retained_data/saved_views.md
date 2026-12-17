---
aliases:
- /ja/real_user_monitoring/explorer/saved_views/
description: RUM Explorer の設定（クエリ、ファセット、可視化、時間範囲など）を保存して、すばやくアクセスし、チームで共有します。
further_reading:
- link: /real_user_monitoring/investigate_problems/explore_retained_data/search/
  tag: ドキュメント
  text: イベントの検索
title: 保存済みビュー
---
## 概要 {#overview}

保存済みビューを使用すると、RUM Explorer の状態を保存できます。これにより、スコープを指定したクエリ、関連するファセット、可視化オプション、時間範囲にすばやくアクセスでき、効率的にトラブルシューティングできます。

保存済みビューには、以下の情報を保存できます。

- RUM イベント（セッション、ビュー、エラー、アクション、リソース、ロングタスクなど）
- 検索クエリ（トップユーザーやアプリバージョンの採用状況など）
- 列の並べ替え順序
- ライブ時間範囲（過去 1 時間や過去 1 週間など）
- 可視化（時系列、トップリスト、テーブル、ファネルグラフなど）
- ファセットのサブセット

保存済みビューを使用して、共通のクエリや設定をチームメンバーと共有することもできます。

## 保存済みビュー {#saved-views}

保存済みビューにアクセスするには、[RUM Explorer][1] の {{< ui >}}Sessions & Replays{{< /ui >}} タブの上の左側にある {{< ui >}}> Views{{< /ui >}} を展開します。

[デフォルトビュー](#default-views) を除くすべての保存済みビューは、以下を含め、組織全体で共有されます。

- ユーザーが作成したカスタム保存済みビュー。これらは組織内の誰でも編集可能で、ビューを作成したユーザーのアバターが表示されます。{{< ui >}}Save{{< /ui >}} をクリックして、現在の RUM Explorer の内容からカスタム保存済みビューを作成します。
- 保存済みビューテンプレートは、RUM Explorer で事前定義された、すぐに使える保存済みビューです。これらのテンプレートを使用して、Datadog のアバター付きの保存済みビューを作成できます。保存済みビューのリストの一番下までスクロールして、テンプレートにアクセスします。
<br /><br />
  {{< img src="real_user_monitoring/explorer/rum-saved-views-2.png" alt="[Real User Monitoring](リアルユーザーモニタリング) の左側にあるタブをクリックして、[Saved Views](保存済みビュー) にアクセスします。" width="90%" >}}

以下の操作が可能です。

- 保存済みビューの読み込みまたは再読み込み
- 現在のビューの構成で保存済みビューを更新
- 保存済みビューの名前変更または削除
- 短いリンクで保存済みビューを共有
- 保存済みビューをお気に入りに登録し、ナビゲーションメニューからアクセスできる [Saved Views] リストに追加

<div class="alert alert-info">読み取り専用ユーザーの場合、更新、名前の変更、削除のアクションは無効になります。</div>

## デフォルトビュー {#default-views}

[保存済みビュー](#saved-views) を、[RUM Explorer][2] のデフォルトのランディングページとして設定できます。デフォルトビューはユーザーごとに設定され、組織には影響しません。

UI で操作するか、異なる構成が埋め込まれた RUM Explorer のリンクを開いて、デフォルトの保存済みビューを一時的に上書きします。

{{< ui >}}Views{{< /ui >}} パネルのデフォルトビューの項目では、以下の操作が可能です。

- エントリをクリックして、デフォルトビューを再読み込みします
- 現在のパラメータでデフォルトビューを更新します
- デフォルトビューを初期設定にリセットして、最初からやり直します

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/rum/explorer
[2]: /ja/real_user_monitoring/investigate_problems/explore_retained_data/