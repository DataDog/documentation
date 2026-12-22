---
aliases:
- /ja/incident_response/case_management/approvals/
further_reading:
- link: /incident_response/work_management/automation_rules
  tag: ドキュメント
  text: 作業項目の自動化ルール
- link: /incident_response/work_management
  tag: ドキュメント
  text: 作業管理
title: 作業項目の承認
---
## 概要 {#overview}

作業項目の承認機能を使用すると、作業項目に対してアクションを実行する前に、1 人以上のチームメンバーに承認を依頼できます。この機能は、すべての標準およびカスタム作業タイプで使用できます。すべての承認アクティビティは、作業項目のアクティビティタイムラインで追跡されます。

## 承認の依頼 {#requesting-approvals}

作業項目で承認を依頼するには、次の手順を実行します。
1. 作業項目の右側にある **[More Options](その他のオプション)** アイコンをクリックします。
1. **[Request approval](承認を依頼)** を選択します。
1. **[Add reviewer](レビュー担当者を追加)** ドロップダウンを使用して、1 人以上のユーザーを選択します。
1. (任意) **[Describe your request](依頼内容を記述)** フィールドにメッセージを入力します。
1. **[Request](依頼)** をクリックします。

**注**: レビュー担当者が回答した後は、依頼を編集できません。

承認を依頼すると、作業項目の詳細パネルに **[Reviewers](レビュー担当者)** セクションが表示されます。各レビュー担当者の名前と現在のステータス([Requested](依頼済み)、[Approved](承認済み)、[Declined](却下済み)のいずれか)が表示されます。レビュー担当者の一覧を変更するには、**[Reviewers]** の横にある編集アイコンをクリックします。すべての承認イベントは、作業項目のアクティビティタイムラインに記録されます。

### 通知 {#notifications}

- 承認が要求されると、承認者にメールで通知されます。
- 承認または却下を受けるたびに、依頼者に通知されます。

### 権限 {#permissions}

| アクション | 必要な権限 |
|---|---|
| 作業項目の承認を依頼する | Cases Write |
| 作業項目の承認者として追加される | Cases Read |
| 作業項目を承認または却下する | Cases Read |

詳細については、[Datadog ロール権限][2]を参照してください。

## 自動化ルール {#automation-rules}

作業項目の承認イベントに基づいて、作業項目の自動化ルールをトリガーできます。例えば、すべての承認を受けた時点で作業項目のステータスを自動的に更新するワークフローをトリガーできます。

利用可能なトリガーは以下の通りです。
- 作業項目に対する最初の承認、承認のたび、またはすべての承認
- 作業項目に対する最初の却下、または却下のたび

設定手順については、[作業項目の自動化ルール][1]を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/work_management/automation_rules
[2]: /ja/account_management/rbac/permissions/#case-and-incident-management