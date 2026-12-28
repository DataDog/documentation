---
description: Datadog-Azure インテグレーションがテナントの詳細を取得できるように、Azure アプリの登録に Microsoft Graph
  API の権限を付与します。
further_reading:
- link: /integrations/azure/
  tag: ドキュメント
  text: Datadog-Azure インテグレーション
title: Microsoft Graph API Permissions for Monitoring Azure
---
Azure アプリの登録情報を取得するには、[Datadog-Azure インテグレーション][1]が、テナントレベルでクエリする[Microsoft Graph API][2]へのアクセスを必要とします。

**注**: Datadog の Azure インテグレーションタイルで、同じテナントに複数のアプリ登録(クライアント ID)が使用されている場合、権限が必要なのは 1 つのアプリ登録だけです。

## セットアップ {#setup}

1. Azure ポータルで、[**App registrations**](アプリの登録)ページに移動します。変更するアプリの登録をクリックします。
2. 左側のサイドバーの [_Manage_](管理)セクションで、[**API permissions**](API のアクセス許可)をクリックします。
3. [**+ Add a permission**](アクセス許可の追加)をクリックします。
4. 開いたパネルで、[**Microsoft Graph**]を選択します。
5. 次のページで、[**Application permissions**](アプリケーションのアクセス許可)を選択します。次に、[_Select permissions_](アクセス許可の選択)で、以下の各アクセス許可を検索して有効にします。
   - `AdministrativeUnit.Read.All`
   - `Application.Read.All`
   - `AuditLog.Read.All`
   - `Directory.Read.All`
   - `Domain.Read.All`
   - `EntitlementManagement.Read.All`
   - `Group.Read.All`
   - `Policy.Read.All`
   - `PrivilegedAssignmentSchedule.Read.AzureADGroup`
   - `PrivilegedEligibilitySchedule.Read.AzureADGroup`
   - `RoleManagement.Read.All`
   - `User.Read.All`
     
   左側のチェックボックスをオンにし、下部の [**Add permissions**](アクセス許可の追加)ボタンをクリックして、各アクセス許可を追加します。
   {{< img src="integrations/guide/azure-graph-api-permissions/permission-select-1.png" alt="Microsoft Graph API のアクセス許可を追加するためのパネル。[Application permissions] が選択されています。[Select permissions] セクションで、ユーザーが Application.Read.All と入力しています。下のセクションでは、[Application (1)](アプリケーション (1)) の下に、オンになったチェックボックスの横に Application.Read.All のアクセス許可が表示されています。">}}

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/azure
[2]: https://learn.microsoft.com/en-us/graph/permissions-reference