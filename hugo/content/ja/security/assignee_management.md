---
description: Datadog ユーザーをセキュリティの検出結果に割り当て、Cloud Security、Code Security、App and API
  Protection、Workload Protection にわたるトリアージの担当を管理します。
further_reading:
- link: /security/ticketing_integrations/
  tag: ドキュメント
  text: サードパーティのチケット管理ツールでセキュリティの検出結果を管理する
- link: /incident_response/case_management/
  tag: ドキュメント
  text: Case Management
products:
- icon: cloud-security-management
  name: Cloud Security
  url: /security/cloud_security_management/
- icon: security-code-security
  name: Code Security
  url: /security/code_security/
- icon: app-sec
  name: App and API Protection
  url: /security/application_security/
- icon: cloud-security-management
  name: Workload Protection
  url: /security/workload_protection/
site_support_id: case_management
title: 担当者管理
---
{{< product-availability >}}

担当者管理では、Datadog ユーザーをセキュリティの検出結果に直接割り当て、トリアージ中の担当者を明確にできます。[Case][1] やサードパーティのチケットを先に作成しなくても、ユーザーを割り当てることができます。

検出結果が Case またはチケットにリンクされている場合、検出結果の担当者とリンクされた Case またはチケットの担当者は同期されたままになります。Case とチケットは引き続きオプションです。

## サポートされている製品 {#supported-products}

以下の製品で検出結果にユーザーを割り当てることができます。

- [Cloud Security][2]
- [Code Security][3]
- [App and API Protection][4]
- [Workload Protection][5]

## 検出結果にユーザーを割り当てる {#assign-a-user-to-a-finding}

検出結果エクスプローラー、検出結果のサイドパネル、または検出結果の詳細ページからユーザーを割り当てることができます。

1. 検出結果を開くか、エクスプローラーで検出結果にカーソルを合わせます。
2. {{< ui >}}Assignee{{< /ui >}} コントロールで、Datadog ユーザーを選択します。

{{< img src="security/assignee_management/assign_finding.png" alt="Datadog ユーザーが選択された状態の検出結果の [Assignee](担当者) コントロール" responsive="true" style="width:100%;">}}

検出結果の割り当てを解除するには、{{< ui >}}Assignee{{< /ui >}} コントロールを開き、選択されているユーザーをクリアします。

{{< img src="security/assignee_management/unassign_finding.png" alt="検出結果の割り当てを解除するために [Assignee] コントロールから選択されたユーザーをクリアする様子" responsive="true" style="width:100%;">}}

## 複数の検出結果を一度に割り当てる {#assign-multiple-findings-at-once}

1 人のユーザーを複数の検出結果に一度に割り当てるには、次の手順を実行します。

1. 検出結果エクスプローラーで、最大 100 件の検出結果を選択します。
2. {{< ui >}}Assign{{< /ui >}} をクリックし、Datadog ユーザーを選択します。
3. 選択した検出結果の一部にすでに担当者が割り当てられている場合は、その処理方法を選択します。
   - {{< ui >}}Exclude Vulnerabilities with Existing Assignees{{< /ui >}}: すでに担当者が割り当てられている検出結果をスキップします。
   - {{< ui >}}Override Existing Assignees{{< /ui >}}: 選択したすべての検出結果を新しいユーザーに再割り当てします。

   {{< img src="security/assignee_management/bulk_assign_options.png" alt="既存の担当者がいる脆弱性を除外するか、既存の担当者を上書きするオプションを備えた一括割り当てダイアログ" responsive="true" style="width:100%;">}}
4. 選択した検出結果のいずれかが共有チケットにリンクされている場合、再割り当てによってチケットの担当者が更新され、そのチケットにリンクされているすべての検出結果に影響が及ぶことを Datadog が警告します。

   {{< img src="security/assignee_management/bulk_assign_shared_ticket_warning.png" alt="共有チケットにリンクされた検出結果を再割り当てすると、チケットの担当者が更新され、リンクされているすべての検出結果に影響が及ぶという警告" responsive="true" style="width:100%;">}}
5. 確認して割り当てを適用します。

## 担当者、Case、およびチケット {#assignees-cases-and-tickets}

割り当ては Case とは独立して機能し、検出結果の担当者とリンクされている Case またはチケットの担当者は同期されたままになります。

### 双方向同期 {#bidirectional-sync}

[双方向同期][6] が設定されている場合、Case またはチケットにリンクされている検出結果の担当者を割り当てまたは割り当て解除すると、リンクされている Case またはチケットの担当者も更新されます。外部ツールで行われた担当者の変更は、検出結果に反映されます。

担当者の同期は、Jira および Linear でサポートされています。ServiceNow チケットの担当者は同期されません。

### Case 作成時の引き継ぎ {#case-creation-carryover}

すでに担当者が設定されている検出結果の Case を作成すると、その担当者が新しい Case に引き継がれます。

### 担当者の優先順位 {#assignee-precedence}

検出結果の担当者は次のように解決されます。

| アクション | 検出結果の担当者の結果 |
|--------|--------------------------|
| 検出結果の Case を作成する | 検出結果の担当者が Case に引き継がれます。|
| 担当者が設定されている Case を添付する | Case の担当者が優先されます。|
| 担当者が設定されていない Case を添付する | 検出結果の担当者が保持されます。|
| Case の添付を解除または削除する | 検出結果の担当者が保持されます。|

### リンクされた Case およびチケットの権限 {#permissions-for-linked-cases-and-tickets}

リンクされた Case またはチケットの担当者の更新には、[Case Management プロジェクト][7] の権限が必要です。あなたまたは割り当て先の担当者が Case のプロジェクトに対する権限を持っていない場合でも、Datadog は検出結果に担当者を割り当て、Case の担当者は変更せず、Case が更新されなかったことを通知します。

### 共有チケット {#shared-tickets}

複数の検出結果が 1 つのチケットにリンクされている場合、ある検出結果の担当者を割り当てまたは割り当て解除すると、そのチケットおよびそのチケットにリンクされている他のすべての検出結果が更新されます。

## 担当者ファセット {#assignee-facet}

担当者別に検出結果をフィルタリングするために、以下のファセットが利用可能です。

- {{< ui >}}Assignee{{< /ui >}}: 割り当てられたユーザーの名前です。

このファセットをクエリし、ダッシュボードの作成に使用できます。

## 権限 {#permissions}

検出結果を割り当てまたは割り当て解除するには、`security_monitoring_findings_write`または`appsec_vm_write`の権限が必要です。Datadog のデフォルトロールおよびきめ細かなロールベースのアクセス制御権限の詳細については、[Role Based Access Control][8] を参照してください。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/incident_response/case_management/
[2]: https://app.datadoghq.com/security/compliance
[3]: https://app.datadoghq.com/security/code-security
[4]: https://app.datadoghq.com/security/appsec/inventory/finding
[5]: https://app.datadoghq.com/security/workload-protection/findings
[6]: /ja/security/ticketing_integrations/#bidirectional-ticket-syncing
[7]: /ja/incident_response/case_management/projects/
[8]: /ja/account_management/rbac/permissions/#cloud-security-platform