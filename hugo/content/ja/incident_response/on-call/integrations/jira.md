---
description: On-Call Page から Jira 作業項目を作成し、ステータス、優先度、コメントを同期します。
further_reading:
- link: /integrations/jira/
  tag: ドキュメント
  text: Jira 統合をインストールする
- link: /incident_response/on-call/routing_rules/
  tag: ドキュメント
  text: ルーティングルール
- link: /incident_response/on-call/integrations/
  tag: ドキュメント
  text: On-Call 統合
title: Jira と Datadog On-Call を統合する
---
{{< callout url="https://www.datadoghq.com/product-preview/on-call-integrations/" btn_hidden="false" header="プレビューに参加する">}}
Datadog On-Call の Jira 統合はプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

Datadog On-Call の Jira 統合では、On-Call Page から Jira 作業項目を作成します。ルーティングルールによって Page が作成されると、Datadog は Jira 作業項目を作成し、その Page と同期させます。ステータス、優先度、コメントは、設定したマッピングに基づいて同期されます。

## 前提条件 {#prerequisites}

- On-Call 設定で Jira 接続を作成するために必要な [On-Call Admin (`on_call_admin`)][1] 権限があることを確認してください。
- [Jira 統合タイル][6]から統合をインストールし、Jira アカウントを追加します。詳細については、[Jira 統合][2]のドキュメントを参照してください。
- 双方向同期を有効にするには、Jira Webhook を設定します。[Jira Webhook の設定][7]を参照してください。

## セットアップ {#setup}

### Jira 接続を作成する {#create-a-jira-connection}

接続は、どの Jira プロジェクトが作業項目を受け取るか、また Page と作業項目の同期をどのように維持するかを定義します。接続は複数作成でき、たとえばプロジェクトや作業タイプごとに 1 つずつ作成できます。

1. Datadog で、[**[On-Call > Settings > Integrations](On-Call > 設定 > インテグレーション)**][3]に移動します。
2. **[Jira]** を選択し、**[Add Connection](接続を追加)** をクリックします。
3. Jira アカウント、プロジェクト、および **[Task](タスク)** などの作業タイプを選択します。

### 同期方法とマッピングを設定する {#configure-sync-methods-and-mappings}

接続内で、各フィールドを Page と Jira 作業項目の間でどのように同期するかを選択し、その値をマッピングします。

- **[Status](ステータス)**: 各 Page のステータス (**[Triggered](トリガー済み)**、**[Acknowledged](確認済み)**、**[Resolved](解決済み)**) を、**[Open](未着手)**、**[In Progress](進行中)**、**[Done](完了)** などの Jira ステータスにマッピングします。
- **[Priority](優先度)**: 各 Page の緊急度 (**[High](高)** と **[Low](低)**) を、**[Highest](最高)** や **[Low]** などの Jira 優先度にマッピングします。
- **[Comments](コメント)**: Page と Jira 作業項目の間でコメントを同期します。

完了したら、接続を保存します。

### ルーティングルールに Jira ターゲットを追加する {#add-a-jira-target-to-a-routing-rule}

接続を作成した後、チームの[ルーティングルール][4]に Jira ターゲットを追加します: 

1. [**[On-Call > Teams](On-Call > チーム)**][5]に移動し、チームを選択します。
2. **[Page Routing](Page ルーティング)** セクションを見つけて、**[Edit](編集)** をクリックします。
3. ルーティングルールを追加または編集します。
4. **[Configure targets](ターゲットを設定)** の下で、**[Add](追加)** をクリックし、**[Jira work item](Jira 作業項目)** を選択してから、使用する接続を選択します。
5. ルーティングルールを保存します。

ルールがアラートに一致すると、Datadog は Page と Jira 作業項目を同時に作成します。作業項目は、接続の設定に基づいて Page との同期を維持します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/permissions/#on-call
[2]: /ja/integrations/jira/
[3]: https://app.datadoghq.com/on-call/settings/integrations
[4]: /ja/incident_response/on-call/routing_rules/
[5]: https://app.datadoghq.com/on-call/teams
[6]: https://app.datadoghq.com/integrations/jira
[7]: /ja/integrations/jira/#configure-a-jira-webhook