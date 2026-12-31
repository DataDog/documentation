---
aliases:
- /ja/account_management/org_settings/oauth_apps/
description: 権限、Application Scope Management、ユーザーアクセス、アプリケーションのステータス制御を含め、組織内の OAuth
  アプリケーションを管理・監視します。
further_reading:
- link: /account_management/org_settings/
  tag: ドキュメント
  text: 組織設定について詳しく見る
- link: /account_management/rbac/permissions/
  tag: ドキュメント
  text: Datadog ロールの権限
- link: /account_management/rbac/mcp_access/
  tag: ドキュメント
  text: MCP(モデルコンテキストプロトコル) のアクセス制御
title: '[Mobile and Third-Party Access](モバイルおよびサードパーティアクセス)'
---
## 概要 {#overview}

[Organization Settings][1] の [{{< ui >}}Mobile and Third-Party Access{{< /ui >}}] ページを使用して、アプリケーションに付与されたスコープと権限、そのアプリケーションへのアクセスを承認したユーザーなど、組織の OAuth アプリケーションを管理し、その状況を把握します。

{{< img src="account_management/mobile_third_party_access/org-management-page.png" alt="Datadog の [Mobile and Third-Party Access] 管理ページ" style="width:100%;">}}

## セットアップ {#setup}
### 権限 {#permissions}

デフォルトでは、[Datadog Admin role][2] を持つユーザーが [Mobile and Third-Party Access] ページにアクセスできます。組織で [カスタムロール][3] が定義されている場合は、{{< ui >}}Org Management{{< /ui >}} (`org_management`) 権限を持つカスタムロールにユーザーを追加します。

Datadog Admin role または {{< ui >}}Org Management{{< /ui >}} (`org_management`) 権限を持つユーザーのみが、このページでアプリケーションの無効化やユーザーの OAuth アクセスの取り消しなど、OAuth アプリケーションを管理できます。

### 有効化 {#enable}

有効な OAuth アプリケーションでは、必要な権限を持つユーザーが、自分に代わるアクセスをアプリケーションに承認できます。OAuth アプリケーションには Datadog Mobile App が含まれます。

### 無効化 {#disable}

アプリケーションの OAuth アクセスを無効にすると、組織内のすべてのユーザーがそのアプリケーションに付与したアクセス権が取り消されます。アプリケーションはインストールされたままですが、ユーザーはアプリケーションを使用できなくなり、承認を試みるとエラーが表示されます。

[Mobile and Third-Party Access] ページからアプリケーションを無効にするには: 
1. アプリのテーブルで対象のアプリケーションにカーソルを合わせ、行の右側に [{{< ui >}}Disable{{< /ui >}}] ボタンを表示します。
{{< img src="account_management/mobile_third_party_access/disable-app-table.png" alt="カーソルを合わせると [Disable](無効化) ボタンが表示されるアプリのテーブル" style="width:100%;">}}

2. アプリケーションをクリックして詳細ビューを開き、[{{< ui >}}Disable Application{{< /ui >}}] ボタンをクリックします。
{{< img src="account_management/mobile_third_party_access/app-detail-scopes.png" alt="スコープと [Disable Application](アプリケーションを無効化) ボタンが表示されているアプリケーションの詳細ビュー" style="width:100%;">}}

**注**: 再有効化すると、以前にアプリケーションを承認したユーザーは、アクセスを回復するためにアプリケーションを再承認する必要があります。

### アクセスの取り消し {#revoke-access}

ユーザーのアプリケーションへの OAuth アクセスを取り消すと、そのアプリケーションへのすべてのアクセス権が削除されます。ユーザーがアプリケーションを承認するために必要な権限を持っている場合、再承認することでアクセスを回復できます。

{{< img src="account_management/mobile_third_party_access/revoke-user.png" alt="[Users](ユーザー) タブと、ユーザーのアクセスを取り消すオプションが表示されているアプリケーションの詳細ビュー" style="width:100%;">}}

### Application Scope Management {#application-scope-management}

アプリケーションに許可するスコープを変更するには、Application Scope Management を有効にします。

スコープを追加または削除すると、組織内のすべてのユーザーのアプリケーションへのアクセスに影響します。スコープを無効にすると、そのスコープを含む既存の承認が取り消されます。影響を受けるユーザーは、引き続き許可されているスコープで再びアクセスするために、アプリケーションを再承認する必要があります。スコープを有効にしても、既存の承認には追加されません。ユーザーは、新しく許可されたスコープを付与するために、アプリケーションを再承認する必要があります。

[{{< ui >}}Automatically allow new scopes{{< /ui >}}] を使用して、設定の保存後にアプリケーションが新たに要求するスコープを Datadog がどのように処理するかを選択します: 

- 選択すると、Datadog は新たに要求されたスコープを自動的に許可します。明示的に無効にしたスコープはブロックされたままになります。
- 選択を解除すると、Datadog は管理者が許可するまで、新たに要求されたスコープをブロックします。

Datadog Mobile App では、必須のスコープは常に許可され、無効にはできません。

Claude Code など、OAuth を通じて Datadog MCP Server に接続する各 AI(人工知能) クライアントは、それぞれ個別のアプリケーションとして表示されます。AI クライアントからスコープを削除すると、ユーザーが Datadog の他の場所でその操作を実行する権限を持っていても、そのクライアントを通じた操作はブロックされます。[MCP のアクセス制御][4] を参照します。

1. [{{< ui >}}Mobile and Third-Party Access{{< /ui >}}] ページで、アプリケーションをクリックして詳細ビューを開きます。

2. [{{< ui >}}Scopes{{< /ui >}}] タブを選択し、各スコープの [{{< ui >}}Allowed{{< /ui >}}] チェックボックスで、そのスコープをアプリケーションに付与するかどうかを設定します。

3. [{{< ui >}}Automatically allow new scopes{{< /ui >}}] を選択するか選択を解除し、保存後にアプリケーションが要求する新しいスコープを Datadog が自動的に許可するかどうかを選びます。

4. [{{< ui >}}Enable{{< /ui >}}] または [{{< ui >}}Save{{< /ui >}}] をクリックして、スコープ設定を保存します。

{{< img src="account_management/mobile_third_party_access/scope-restrictions-enable-2.png" alt="[Automatically allow new scopes](新しいスコープを自動的に許可) と許可スコープのコントロールを示す Application Scope Management ビュー" style="width:100%;">}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/organization-settings/
[2]: /ja/account_management/rbac/permissions/#general-permissions
[3]: /ja/account_management/rbac/?tab=datadogapplication#custom-role
[4]: /ja/account_management/rbac/mcp_access/#restrict-actions-for-a-specific-ai-client