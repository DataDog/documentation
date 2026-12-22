---
description: きめ細かなアクセス制御を使用して、RUM アプリケーションの設定を編集できるロールを制限します。
further_reading:
- link: /account_management/rbac/
  tag: ドキュメント
  text: ロールベースのアクセス制御
- link: /account_management/rbac/granular_access/
  tag: ドキュメント
  text: きめ細かなアクセス制御
title: 権限の設定
---
## 概要 {#overview}

デフォルトでは、{{< ui >}}RUM Apps Write{{< /ui >}} 権限を持つすべてのユーザーがアプリケーションの RUM 設定を変更できます。きめ細かなアクセス制御を使用して、特定のアプリケーションを編集できるロール、チーム、またはユーザーを制限します。制限は、アプリケーションの[リモート設定][3]にも適用されます。組織全体の RUM 権限については、[RUM 権限][2]を参照してください。

## アプリケーションへのアクセスを制限する {#restrict-access-to-an-application}

特定のアプリケーションの RUM 設定を編集できる[ロール][1]を制限するには、次の手順を実行します。

1. アプリケーションの RUM 設定を表示しているときに、画面上部の [{{< ui >}}Edit application{{< /ui >}}] ボタンをクリックします。ドロップダウンが表示されます。
1. [{{< ui >}}Manage Permissions{{< /ui >}}] を選択します。
1. [{{< ui >}}Restrict Access{{< /ui >}}] をクリックします。
1. ダイアログボックスが更新され、組織のメンバーにデフォルトで{{< ui >}}Viewer{{< /ui >}}アクセス権があることが示されます。
1. ドロップダウンを使用して、アプリケーションを編集できる 1 つ以上のロール、チーム、またはユーザーを選択します。どのユーザーでもオープンチームに参加できるため、オープンチームではアクセスを制限できません。
1. [{{< ui >}}Add{{< /ui >}}] をクリックします。
1. ダイアログボックスが更新され、選択したロールに{{< ui >}}Editor{{< /ui >}}権限があることが示されます。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

**注:** アプリケーションへの編集アクセス権を維持するには、保存する前に、自身がメンバーであるロールを少なくとも 1 つ含める必要があります。

## フルアクセスを復元 {#restore-full-access}

制限付きアプリケーションへの一般的なアクセス権を復元するには、編集アクセス権が必要です。次の手順を実行します。

1. アプリケーションの RUM 設定を表示しているときに、画面上部の [{{< ui >}}Edit application{{< /ui >}}] ボタンをクリックします。ドロップダウンが表示されます。
1. [{{< ui >}}Manage Permissions{{< /ui >}}] を選択します。
1. [{{< ui >}}Restore Full Access{{< /ui >}}] をクリックします。
1. [{{< ui >}}Save{{< /ui >}}] をクリックします。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/rbac/
[2]: /ja/account_management/rbac/permissions/#real-user-monitoring
[3]: /ja/real_user_monitoring/remote_configuration/