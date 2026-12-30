---
description: サードパーティサービスと連携するアクションに固有の設定、アクセス制御、および動作。
disable_toc: false
further_reading:
- link: /actions/connections/
  tag: ドキュメント
  text: 接続
- link: /actions/actions_catalog/
  tag: ドキュメント
  text: アクションカタログ
- link: /actions/private_actions/
  tag: ドキュメント
  text: プライベートアクション
title: 連携アクション
---
## 概要 {#overview}

Workflow Automation や App Builder における多くのアクションは、Slack へのメッセージ投稿など、サードパーティサービスに対して実行されます。連携ごとに認証とアクセスの処理方法が異なります。

## 認証と認可 {#authentication-and-authorization}

すべての連携アクションは、次の 2 つの要素に依存します。

認証
: アクションがサービスにサインインするために使用する資格情報。資格情報は、連携タイル、[接続][1]、または連携タイルの資格情報と接続のアクセス制御を組み合わせた[連携接続][2]から取得されます。

認可
: どの Datadog ユーザーが、どのターゲットに対して、どのアクションを実行できるか。アクションが連携タイルの資格情報を使用する場合、Workflows または App Builder でその連携のアクションを使用できるすべてのユーザーが、そのアクションを実行できます。一部の連携では、特定の Slack のプライベートチャンネルにアクションを制限するなど、より詳細な制御のために[実行ポリシー][3]もサポートしています。

## 利用可能な連携 {#available-integrations}

| 連携 | 認証 | アクセス制御 |
|---|---|---|
| [Slack][4] | Slack 連携タイル | プライベートチャンネル向けの Slack 実行ポリシー |

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/actions/connections/
[2]: /ja/actions/connections/integration/
[3]: /ja/actions/execution_policies/
[4]: /ja/actions/integrations/slack/