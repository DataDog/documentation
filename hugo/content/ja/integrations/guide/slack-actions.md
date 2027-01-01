---
description: Datadog アプリがインストールされた Slack ワークスペースから直接、Slack アクションを使用してインシデント、オンコール、モニター、ダッシュボード、ワークフロー、フォーム、アカウントを管理します。
further_reading:
- link: /integrations/slack/?tab=datadogforslack
  tag: ドキュメント
  text: Slackインテグレーション
title: Slackアクション
---
## 概要 {#overview}

Slack アクションは、Datadog App がインストールされているすべての Slack ワークスペースで利用可能です。ワークスペースで `/dd` と入力すると、利用可能なすべてのアクションが一覧表示されるアクショントレイが開きます。または、コマンド全体を直接入力します。

## インシデント {#incidents}
どのチャンネルからでも、インシデントの宣言、テストインシデントの宣言、またはインシデントの一覧表示が可能です。特定のインシデントを管理するには、そのインシデントチャンネルでコマンドを実行します。`/dd inc` を `/dd incident` のエイリアスとして使用します。アクショントレイのボタンとカスタマイズ方法の詳細については、[Slack と Datadog Incident Management の連携][2]を参照してください。

| コマンド | 説明|
| ------------------ | ---------- |
| `/dd inc` または `/dd incident` |  インシデントを宣言します。|
| `/dd inc test` |  インシデントタイプに対してテストインシデントが有効になっている場合、テストインシデントを宣言します。|
| `/dd inc update` または `/dd inc edit`|  インシデントのタイトル、状態、重大度、属性を更新します。|
| `/dd inc responders`|  対応担当者を追加し、対応ロールを割り当てます。|
| `/dd inc investigate` |  Bits Investigation をトリガーします。|
| `/dd inc summary` |  自分だけが閲覧できるインシデントの AI(人工知能) による要約を生成します。このコマンドは、US1-FED および US2-FED では使用できません。|
| `/dd inc notify` |  インシデントについて @ハンドルに通知します。|
| `/dd inc list` |  アクティブなインシデントと安定状態のインシデントを一覧表示します。|
| `/dd inc private`|  現在のチャンネルをアーカイブし、プライベートチャンネルを作成して、既存の対応担当者をすべて追加します。プライベートインシデントを有効にする必要があります。|
| `/dd inc public` |  インシデントとそのタイムラインを、インシデント読み取り権限を持つすべてのユーザーに公開します。|
| `/dd followup` |  新しいフォローアップを作成します。|
| `/dd followup list`  |  既存のインシデントフォローアップを表示および管理します。|
| `/dd task` |  インシデントタスクを作成します。|
| `/dd task list` |  インシデントタスクを一覧表示します。|
| `/dd shortcuts` |  Incident Actions を表示します。|

## オンコール {#on-call}
オンコールには以下のコマンドを使用します。詳細については、[オンコールページ][3]を参照してください。

| コマンド | 説明|
| ------------------ | ---------- |
| `/dd page` |  オンコールチームを呼び出します。|
| `/dd shifts`|  今後のオンコールシフトを確認します。|
| `/dd override`|  オンコールシフトの代行を依頼します。|

## モニター {#monitors}
モニターには以下のコマンドを使用します。Slack をモニターに追加する方法の詳細については、[モニター通知][4]を参照してください。

| コマンド | 説明|
| ------------------ | ---------- |
| `/dd monitors` |  現在アラートを出しているモニターを一覧表示します。|


## ダッシュボード {#dashboard}
[ダッシュボード][5]には以下のコマンドを使用します。

| コマンド | 説明|
| ------------------ | ---------- |
| `/dd dashboard` |  ダッシュボードウィジェットをこのチャンネルに共有します。|


## ワークフロー {#workflows}
ワークフローには以下のコマンドを使用します。ワークフローで Slack を使用する方法の詳細については、[ワークフローをトリガーする][6]を参照してください。

| コマンド | 説明|
| ------------------ | ---------- |
| `/dd workflow` |  自動化ワークフローを実行します。|


## フォーム {#forms}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-warning">
[<strong>Share a Form</strong>](フォームを共有) Slack アクションは、 {{< region-param key="dd_site_name" >}} サイトではサポートされていません。
</div>
{{% /site-region %}}

フォームには以下のコマンドを使用します。詳細については、[フォーム][8]を参照してください。

| コマンド | 説明|
| ------------------ | ---------- |
| `/dd` を選択してから [**Share a Form** | ] を選択し、Datadog フォームを検索してこのチャンネルで共有すると、受信者は Slack でフォームに記入するか、Datadog で開くことができます。|


## アカウント {#accounts}
[アカウント管理][7]には、以下のコマンドを使用します。

| コマンド | 説明|
| ------------------ | ---------- |
| `/dd accounts` |  リンクされた Datadog アカウントを管理します。 |


[1]: /ja/integrations/slack/?tab=datadogforslack
[2]: /ja/incident_response/incident_management/setup_and_configuration/integrations/slack/#action-tray-buttons
[3]: /ja/incident_response/on-call/pages/#through-slack
[4]: /ja/monitors/notify/#notification-recipients
[5]: /ja/dashboards/
[6]: /ja/actions/workflows/trigger/#slack-triggers
[7]: /ja/account_management/
[8]: /ja/actions/forms/