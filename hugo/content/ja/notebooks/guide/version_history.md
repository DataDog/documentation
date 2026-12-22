---
description: ノートブックおよび個々のウィジェットの以前のバージョンを表示、復元、複製できます (保持期間は 30-90 日間)。
disable_toc: false
further_reading:
- link: /notebooks/
  tag: ドキュメント
  text: ノートブックの概要
- link: /account_management/audit_trail/
  tag: ドキュメント
  text: 監査証跡の概要
- link: https://www.datadoghq.com/blog/dashboards-notebooks-version-history/
  tag: ブログ
  text: バージョン履歴による Datadog のダッシュボードとノートブックの変更追跡
title: ノートブックのバージョン履歴
---
## 概要 {#overview}
バージョン履歴はノートブックへの変更を自動的に追跡し、以前のバージョンを保存するため、何が変更されたか、誰が各変更を行ったかを確認できます。以前のノートブックバージョンのプレビュー、復元、複製を行うか、[ウィジェットのバージョン履歴](#widget-version-history)を使用して個々のウィジェットを操作します。

## 前提条件 {#prerequisites}
ノートブックのバージョン履歴は、デフォルトで 30 日間保持されます。以前のバージョンを表示するには、保持期間内にノートブックが編集されている必要があります。

[Audit Trail][1] を有効にすると、バージョン履歴は 90 日間まで延長され、Audit Trail が有効になる前に行われた編集も含まれます。

## バージョンを表示 {#view-versions}
ノートブックから、ノートブックの右側にある {{< ui >}}Version History{{< /ui >}} ボタン (<i class="icon-clock-historical-wui"></i>) をクリックします。または、右上の3点リーダーメニューを開き、{{< ui >}}Version History{{< /ui >}}を選択します。

{{< img src="/notebooks/guide/version_history/open_version_history.png" alt="ノートブックのメニューで [Version History](バージョン履歴) が選択された状態。" style="width:100%;" >}}

[Version History] サイドパネルでは、各バージョンについて以下を確認できます。
- 変更を行った Datadog ユーザー
- 変更の日時
- 変更の概要と、そのバージョンで前のバージョンから変更された内容の詳細な説明

## バージョンをプレビュー {#preview-a-version}
[Version History] サイドパネルでバージョンを選択すると、その時点のノートブックをプレビューできます。プレビューでは、変更されたウィジェットとセルが強調表示されます。

**注**: バージョンをプレビューしても、変更は保存されず、他のユーザーには影響しません。変更は、バージョンを復元した後にのみ有効になります。

## バージョンを復元 {#restore-a-version}
以前のバージョンを復元するには、ノートブックへの編集アクセス権が必要です。

1. バージョン履歴を開き、復元するバージョンを選択します。
1. そのバージョンの3点リーダーメニューを開き、{{< ui >}}Restore this version{{< /ui >}}を選択します。
1. ダイアログで復元を確定します。

バージョンを選択し、ノートブック上部の{{< ui >}}Restore this version{{< /ui >}}をクリックすることもできます。

{{< img src="/notebooks/guide/version_history/notebook_version_history.png" alt="選択されたバージョンと、[Restore this version](このバージョンを復元) および [Clone notebook](ノートブックを複製) のアクションが表示されているノートブックのバージョン履歴。" style="width:100%;" >}}

ノートブックを復元すると、すべてのユーザーに表示されるノートブックの内容が置き換えられます。1 つのウィジェットを復元するには、[ウィジェットのバージョン履歴](#widget-version-history)を使用します。

復元を行うとバージョン履歴にエントリが追加され、保持期間内の以前のバージョンは保持されます。

## バージョンを複製 {#clone-a-version}
以前のバージョンから別のノートブックを作成するには、そのバージョンの3点リーダーメニューを開き、{{< ui >}}Clone notebook{{< /ui >}}を選択します。複製を行っても、元のノートブックは変更されません。

## ウィジェットのバージョン履歴 {#widget-version-history}

ノートブックの履歴全体を参照せずに、個々のウィジェットへの変更を確認するには: 

1. ウィジェットにカーソルを合わせ、3点リーダーメニューを開きます。
1. {{< ui >}}Widget history{{< /ui >}}を選択します。
1. 誰がいつ変更したかなど、保存されたバージョンを確認します。利用可能な場合は、{{< ui >}}Load older history{{< /ui >}}をクリックして追加のバージョンを表示します。{{< ui >}}Full notebook version history{{< /ui >}}をクリックしてノートブックの履歴を開きます。

{{< img src="/notebooks/guide/version_history/widget_history_menu.png" alt="ウィジェットのメニューで [Widget history](ウィジェットの履歴) が選択された状態。" style="width:100%;" >}}

保存されたウィジェットのバージョンを操作するには、そのバージョンの 3 点リーダーメニューを開きます: 

- {{< ui >}}Restore version{{< /ui >}}は、ウィジェットを選択したバージョンに置き換えます。その他のノートブックの内容は変更されません。
- {{< ui >}}Clone widget{{< /ui >}}選択したバージョンのコピーをウィジェットの下に挿入します。

{{< img src="/notebooks/guide/version_history/widget_version_history.png" alt="[Restore version](バージョンを復元) および [Clone widget](ウィジェットを複製) のアクションが表示されているウィジェットのバージョン履歴。" style="width:100%;" >}}

ウィジェットを復元または複製するには、編集権限が必要です。ノートブックのバージョンをプレビューしている間は、ウィジェットを復元または複製することはできません。リッチテキストでは、ウィジェットの履歴は利用できません。

ウィジェットのバージョン履歴には、2026-10-14 以降に行われた変更のみが含まれます。これはノートブックの[保持期間](#version-history-retention)に従います。

## バージョン履歴の保持 {#version-history-retention}

|                          | 保持期間    |
| -----------------------  | ------- |
| Audit Trail **無効** | 30 日間 |
| Audit Trail **有効**  | 90 日間 |


[1]: /ja/account_management/audit_trail/

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}