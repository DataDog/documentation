---
description: Slack のメッセージと絵文字リアクションを Datadog に保存し、通知、マスキング、保持、削除を管理します。
further_reading:
- link: /integrations/slack/
  tag: ドキュメント
  text: Datadog Slack インテグレーション
- link: https://app.datadoghq.com/integrations/slack
  tag: アプリ
  text: Slack インテグレーションタイル
title: Slack メッセージストレージ
---
## 概要 {#overview}

Slack メッセージストレージは、Datadog Slack アプリがメンバーであるチャンネルのメッセージと絵文字リアクション、および Datadog アプリとの 1 対 1 のダイレクトメッセージをキャプチャします。管理者は、[Slack インテグレーションタイル][1]で、Datadog 組織および Slack ワークスペースごとにオプトインして保存を有効にし、保持設定を構成できます。デフォルトの保持期間は 30 日間です。

メッセージの保存に関する通知を受け取った Slack ユーザーは、[通知を受け取った理由](#why-you-received-a-notification)のセクションを参照します。

## Datadog が保存するデータ {#what-datadog-stores}

Datadog は、保存を有効にした後に送信されたメッセージとリアクションのみを保存します。それ以前のメッセージ履歴はインポートされません。

### 保存されるデータ {#stored-data}

Datadog は、Datadog アプリがメンバーであるパブリックチャンネルとプライベートチャンネル、および Datadog アプリとの 1 対 1 のダイレクトメッセージから、ボットのメッセージを含むすべてのメッセージと絵文字リアクション(`@Datadog`メンションだけでなく)を保存します。

各メッセージについて、Datadog は以下を保存します。

- メッセージテキスト、構造化ブロック、およびレガシー添付ファイル
- ファイルメタデータ(ファイル URL を含む)
- タイムスタンプ、スレッド関係、および編集ステータス
- 送信者のメタデータ(Slack ユーザー ID、表示名、ボットステータス)
- チャンネルのメタデータ(チャンネル ID、名前、タイプ、ワークスペース ID)

ユーザーが Slack でメッセージを編集すると、Datadog は保存されているテキストを更新します。ユーザーが Slack でメッセージを削除するか、絵文字リアクションを削除すると、Datadog は保存されている該当のメッセージまたはリアクションを削除します。

### 除外データ {#excluded-data}

Datadog は以下を保存しません。

- 保存が有効になる前、または Datadog アプリがチャンネルに参加する前に送信されたメッセージ。
- Datadog Incident Management によって作成されたプライベートインシデントチャンネル。パブリックインシデントチャンネルは保存されます。
- 外部組織と共有されている Slack Connect チャンネル。同じ Slack Enterprise Grid 組織内のワークスペース間で共有されているチャンネルは保存されます。
- 個人間のダイレクトメッセージおよびグループダイレクトメッセージ。
- アップロードされたファイルと画像(Datadog はファイルメタデータと URL のみを保存します)。

一部の Datadog 機能では、Datadog に保存することなく、オンデマンドで Slack から個々のメッセージを直接取得することもできます。

## 保存されたメッセージの使用方法 {#how-stored-messages-are-used}

保存されたメッセージとリアクションは、さまざまな Datadog 製品やワークフローで会話のコンテキストを提供します。Datadog の AI 機能は、組織で AI 機能が有効になっている場合にのみ、保存された Slack メッセージを使用します。Datadog は、保存された Slack メッセージを製品の改善、汎用 AI モデルのトレーニング、または他の Datadog 顧客の利益のために使用しません。

## セキュリティ、マスキング、アクセス制御 {#security-redaction-and-access-controls}

受信メッセージを保存する前に、Datadog は正規表現ベースの [Sensitive Data Scanner][2] ルールでメッセージテキストをスキャンし、一致したシークレット、金融識別子、機密性の高い個人データを `[REDACTED]` に置き換えます。会話の読みやすさを保つため、Datadog は人名、メールアドレス、URL、IP アドレス、MAC アドレスをマスキングしません。

保存されたデータには、Slack メッセージの保存を有効にした、接続済みの Datadog 組織のみがアクセスできます。Datadog UI でプライベートチャンネルのメッセージを表示する際、Datadog は閲覧ユーザーが Slack のそのプライベートチャンネルのメンバーであることを確認します。

## Slack メッセージの保存を設定する {#configure-slack-message-storage}

<div class="alert alert-info">
<p>Slack メッセージの保存を有効にすると、Datadog アプリが存在し、必要な OAuth スコープが付与されている Slack チャンネル、プライベートチャンネル、および Datadog アプリとのダイレクトメッセージから、メッセージ、リアクション、関連メタデータを含む Slack API データを収集、処理、保存することを Datadog に対して明示的に許可したことになります。</p>
<p>このデータはさまざまな Datadog 製品で使用され、組織で AI 機能が有効になっている場合にのみ、Datadog の AI 機能によって使用されます。保存されたデータは、セットアップ時に選択した期間保持され、この機能を有効にした、Slack ワークスペースに接続されている Datadog 組織のみがアクセスできます。</p>
<p>この承認は組織を代表して行われるものであり、Datadog アプリが存在するチャンネルにメッセージが表示される、接続された Slack ワークスペース内のすべてのユーザーに適用されます。Datadog は、管理者がこの機能の有効化をワークスペースのユーザーに通知することを推奨します。保持設定、削除権限、その他の詳細については、<a href="#retention-and-data-deletion">保持とデータ削除</a>のセクションを参照します。</p>
</div>

対象となるチャンネルは、Datadog アプリがメンバーであるすべてのチャンネルです([除外データ](#excluded-data)のセクションに記載されているものを除く)。メッセージの保存は、すべての対象チャンネルに適用されます。チャンネルごとや製品ごとに有効にすることはできません。有効にするには `Integrations Manage` 権限が必要で、[Granular Access Control][3] によってワークスペースが制限されている場合は [**Editor**](編集者)アクセス権も必要です。

1. [Slack インテグレーションタイル][1]に移動し、[**Channels**](チャンネル)タブを選択します。
2. Slackワークスペースを選択します。
3. [**Store Slack messages in Datadog**](Datadog に Slack メッセージを保存)の下で、[**Store messages and reactions**](メッセージとリアクションを保存)をオンにします。プロンプトが表示された場合は、[**Reauthorize the Slack integration**](Slack インテグレーションを再認証)をクリックし、Slack でオプションのボットトークンスコープ(`channels:history`、`groups:history`、`reactions:read`)を承認します。
4. [**Retain Slack messages for**](Slack メッセージの保持期間)の下で、保持期間(デフォルトは [**30 days**](30 日間))を選択します。利用可能なオプションと動作については、[保持期間](#retention-periods)のセクションを参照します。
5. 承認通知を確認し、既存のワークスペースメンバーへの通知方法を選択して、確定します。

| 通知オプション | 動作 |
| ------------------- | -------- |
[| **Send a private message to every member in channels where the Datadog app is present](Datadog アプリが存在するチャンネルのすべてのメンバーにプライベートメッセージを送信する)** | Datadog アプリと対象チャンネルを共有している各ワークスペースメンバーにダイレクトメッセージを送信します。ダイレクトメッセージは非同期で送信されるため、大規模なワークスペースのユーザーには遅延が発生する可能性があります。|
[| **Post a message in a single channel](単一のチャンネルにメッセージを投稿する)** | 選択した、Datadog アプリが既に参加しているアーカイブされていないチャンネルに通知を投稿します。Datadog は自動的にチャンネルに参加せず、そのチャンネル外のユーザーはこの最初の通知を受け取りません。|
[| **Don't send a notification](通知を送信しない)** | 最初の通知を行わずにメッセージの保存を有効にします。チャンネルへの参加時、メンバーの参加時、および App Home での通知は引き続き行われます。詳細については、[通知を受け取った理由](#why-you-received-a-notification)セクションを参照します。|

## 保持とデータ削除 {#retention-and-data-deletion}

### 保持期間 {#retention-periods}

管理者は、[Slack インテグレーションタイル][1]で Datadog 組織および Slack ワークスペースごとの保持期間を **30 日間** (デフォルト)、**90 日間**、**1 年間**、または **無期限** (ストレージが無効になるか、ワークスペースまたは Datadog 組織が削除されるまで保持)に設定します。

保持期間は Slack のワークスペースの保持設定とは独立しており、接続されている各 Datadog 組織によって個別に管理されます。メッセージが保持期間を過ぎると、Datadog はそのメッセージを削除キューに入れ、通常 24 時間以内に自動的に削除します。

保持期間を更新すると、新規メッセージと以前に保存されたメッセージの両方に適用されます。Datadog は、新しい保持期間よりも古いメッセージを自動的に削除キューに入れます。Datadog は、メッセージストレージの設定および保持期間の変更も [Datadog Audit Trail][4] に記録します。別の Datadog 機能 (Incident Management のタイムライン同期など)には、それぞれ独自の保持ポリシーが適用されます。

### メッセージストレージを無効にする {#disable-message-storage}

ストレージを無効にすると、新しいメッセージの取り込みが停止し、以前に保存されたメッセージとリアクションへの Datadog 組織のアクセス権が完全に削除されます。接続されている他の Datadog 組織がそれらのメッセージにアクセスできない場合、Datadog はそれらを完全に削除します。

1. [Slack インテグレーションタイル][1]に移動し、[**Channels**](チャンネル)タブを選択します。
2. Slack ワークスペースを選択します。
3. [**Store messages and reactions**](メッセージとリアクションを保存)をオフにして確定します。

### Slack ユーザーデータの削除{#delete-slack-user-data}

<div class="alert alert-warning">Slack ユーザーデータを削除すると、リクエストを送信した Datadog サイト (US1 や EU1 など)のデータのみが削除されます。Slack ワークスペースが他のサイトの Datadog 組織に接続されている場合は、各サイトでリクエストを送信します。</div>

管理者は、特定の Slack ユーザーが作成した保存済みのメッセージとリアクションをすべて完全に削除できます: 

1. [Slack インテグレーションタイル][1]に移動し、[**Channels**] タブを選択します。
2. Slack ワークスペースを選択します。
3. ワークスペースのオーバーフローメニューを開き、[**Delete Slack user data**](Slack ユーザーデータの削除)を選択します。
4. Slack ユーザーを選択して確定します。

削除は永続的で、[Datadog Audit Trail][4] に記録され、現在の Datadog サイトでワークスペースに接続されているすべての Datadog 組織から、そのユーザーが作成した保存済みのメッセージとリアクションがすべて削除されます。他のユーザーによるメッセージ、返信、リアクションには影響しません。以前に保存されたデータを削除しても、Datadog アプリが参加しているチャンネルで、Datadog がそのユーザーの今後のメッセージやリアクションを保存することは停止されません。

### ワークスペースの削除、アプリのアンインストール、組織の削除{#workspace-removal-app-uninstall-and-organization-deletion}

Slack インテグレーションタイルからワークスペースを削除するか、Datadog Slack アプリをアンインストールするか、Datadog 組織を削除すると、新しいメッセージの取り込みが停止し、その組織による Slack メッセージの保存への同意が無効になり、保存済みのメッセージとリアクションへのアクセス権が完全に削除されます。接続されている他の Datadog 組織がそれらのメッセージにアクセスできない場合、Datadog はそれらを完全に削除します。セルフサービスの操作では対応できない削除リクエスト (特定のチャンネルの保存済みメッセージの削除など)については、[Datadog Support][5] にお問い合わせください。

## 通知を受け取った理由{#why-you-received-a-notification}

組織の管理者が、あなたの Slack ワークスペースに接続されている Datadog 組織で Slack メッセージの保存を有効にしました。保存が有効な間、Datadog は Slack に以下の案内通知を投稿します: 

- Datadog アプリがチャンネルに参加したとき。
- Datadog アプリが参加しているチャンネルにあなたが参加した際、あなただけに表示される一時的なメッセージとして。
- ストレージが有効になっている接続済みの各 Datadog 組織の Datadog App Home に表示されるバナーとして。
- 任意で、管理者が保存を有効にした際にアナウンスチャンネルまたはダイレクトメッセージで。

### Slack ユーザーができること {#options-for-slack-users}

- Slack のチャンネルから Datadog アプリを削除し、そのチャンネルの今後のメッセージの保存を停止します。
- [Slack インテグレーションタイル][1]で保存が有効かどうかと保持期間を確認します (`Integrations Read` 権限が必要です)。
- Datadog に保存された Slack のメッセージとリアクションの削除を依頼するには、Datadog 管理者に連絡してください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/integrations/slack
[2]: /ja/security/sensitive_data_scanner/
[3]: /ja/account_management/rbac/granular_access/
[4]: /ja/account_management/audit_trail/
[5]: /ja/help/