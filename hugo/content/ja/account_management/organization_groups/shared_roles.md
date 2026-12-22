---
description: 組織グループの所有者組織でカスタムロールを一度定義し、すべてのメンバー組織にプロビジョニングして、メンバー組織が独自のカスタムロールを作成できるかどうかを制御します。
further_reading:
- link: /account_management/organization_groups/
  tag: ドキュメント
  text: 組織グループ
- link: /account_management/rbac/
  tag: ドキュメント
  text: ロールベースのアクセス制御 (RBAC)
- link: /account_management/saml/mapping/
  tag: ドキュメント
  text: SAML グループマッピング
title: 共有ロール
---
## 概要 {#overview}

共有ロールを使用すると、[組織グループ][1]の所有者組織の管理者がカスタムロールを一度定義できます。Datadog は、グループ内のすべてのメンバー組織にそのロールをプロビジョニングします。各組織で同じロールを維持する代わりに、共有ロールを使用して、組織間でロール定義の一貫性を保ちます。

各メンバー組織では、共有ロールは [Datadog 管理ロール][2] のように動作しますが、Datadog ではなく組織グループが管理する点が異なります。メンバー組織の管理者は、そのロールをユーザーやチームに割り当てることはできますが、編集や削除はできません。グループレベルで行われた変更はすべてのメンバー組織に反映され、後からグループに参加した組織もそのグループの共有ロールを受け取ります。

メンバー組織による独自のカスタムロール作成も停止するには、グループの[ロールの排他性](#role-exclusivity)を{{< ui >}}Strict{{< /ui >}}に設定します。

## 共有ロールの仕組み {#how-shared-roles-work}

メンバー組織では、共有ロールは{{< ui >}}Roles{{< /ui >}}ページにタイプ{{< ui >}}Group Managed{{< /ui >}}として表示されます。その他のロールには、タイプ{{< ui >}}Custom{{< /ui >}}または{{< ui >}}Datadog Managed{{< /ui >}}が表示されます。

{{< img src="account_management/org-groups-shared-roles-member-org.png" alt="メンバー組織の [Roles](ロール) ページ。[Type](タイプ) 列には、[Datadog Managed](Datadog 管理)、[Group Managed](グループ管理)、[Custom](カスタム) の各ロールが表示されています。" style="width:100%;" >}}

共有ロールは常に{{< ui >}}Group Managed{{< /ui >}}です。[組織グループポリシー][3]とは異なり、{{< ui >}}Override Allowed{{< /ui >}}階層がないため、メンバー組織が共有ロールの権限を独自に変更することはできません。1 つのメンバー組織に共有ロールのバリエーションを提供するには、別の共有ロールを作成します。ロールの排他性が{{< ui >}}Flexible{{< /ui >}}の場合、メンバー組織は共有ロールをカスタムロールに複製し、その複製を編集することもできます。

ロールの割り当ては、各メンバー組織の管理者が行います。所有者組織の管理者は、メンバー組織のユーザーにロールを割り当てたり、メンバー組織のどのユーザーが共有ロールを持っているかを確認したりすることはできません。

組織がグループを脱退した場合、その共有ロールは通常のカスタムロールになります。

## ロールの排他性 {#role-exclusivity}

ロールの排他性は、メンバー組織がグループの共有ロールを使用することに加えて、独自のカスタムロールを作成できるかどうかを制御します。グループの{{< ui >}}Roles{{< /ui >}}タブの{{< ui >}}Role Exclusivity{{< /ui >}}セクションで設定します。

| 設定 | メンバー組織での動作 |
| --- | --- |
| {{< ui >}}Flexible{{< /ui >}} | メンバー組織は、独自のカスタムロールを作成、複製、編集でき、共有ロールを使用できます。|
| {{< ui >}}Strict{{< /ui >}} | メンバー組織は、共有ロールと Datadog 管理ロールのみを使用できます。カスタムロールの作成、複製、編集はブロックされます。|

{{< img src="account_management/org-groups-shared-roles-exclusivity.png" alt="組織グループの [Roles] タブ。[Role Exclusivity](ロールの排他性) セクションでは [Strict](厳格) が選択されています。" style="width:100%;" >}}

ロールの排他性が{{< ui >}}Strict{{< /ui >}}の場合:

- **既存のカスタムロールは凍結されますが、削除はされません。**それらは読み取り専用となり、それらを持つユーザーとチームはアクセス権を保持します。メンバー組織の管理者は、引き続きそれらを割り当てることができます。
- **カスタムロールの削除は引き続き可能です**。ロールを削除してもアクセス権が削除されるだけだからです。
- **この制限は、API と Terraform にも適用されます。**メンバー組織でカスタムロールを作成または変更する Terraform の適用操作は失敗します。
- **所有者組織が自身のグループのメンバーである場合、その所有者組織も含まれます**。

{{< img src="account_management/org-groups-shared-roles-strict-member.png" alt="[Strict] グループのメンバー組織の [Roles] ページ。[New Role](新しいロール) ボタンは無効になっており、[Group Managed] ツールチップが表示されています。" style="width:100%;" >}}

グループを{{< ui >}}Flexible{{< /ui >}}に戻すと、メンバー組織は凍結されたロールを含め、カスタムロールを再び作成および編集できるようになります。

<div class="alert alert-info">グループを<strong>Strict</strong>に切り替える前に、メンバー組織に必要なアクセス権を含む共有ロールを作成し、ユーザーとチームに割り当てます。</div>

## 共有ロールの管理{#manage-shared-roles}

所有者組織の組織グループの{{< ui >}}Roles{{< /ui >}}タブから共有ロールを管理します。

{{< img src="account_management/org-groups-shared-roles-tab.png" alt="組織グループの [Roles] タブにある [Shared Roles](共有ロール) リスト。[Group Managed] ロールと [Add Role](ロールを追加) ボタンが表示されています。" style="width:100%;" >}}

### 共有ロールの作成{#create-a-shared-role}

1. 所有者組織で、{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}Organization Groups{{< /ui >}}に移動します。
2. 組織グループを選択します。
3. {{< ui >}}Roles{{< /ui >}}タブを開きます。
4. {{< ui >}}Add Role{{< /ui >}}をクリックします。
5. ロールの名前を入力します。
6. ロールの権限を選択します。[Datadog ロール権限][4]を参照します。
7. ロールを保存します。

メンバー組織に同じ名前のロールが既に存在する場合、Datadog はその操作をブロックします。[ロール名の競合を解決する](#resolve-a-role-name-conflict)を参照します。

既存の共有ロールから開始するには、{{< ui >}}Shared Roles{{< /ui >}}リストでそのロールの{{< ui >}}Clone{{< /ui >}}をクリックします。

### 共有ロールの編集または名前変更{#edit-or-rename-a-shared-role}

1. グループの{{< ui >}}Roles{{< /ui >}}タブで、{{< ui >}}Shared Roles{{< /ui >}}リストからロールを見つけます。
2. {{< ui >}}Edit{{< /ui >}}をクリックします。
3. 名前または権限を変更します。
4. 変更を保存します。

### 共有ロールの無効化 {#disable-a-shared-role}

共有ロールを削除すると、メンバー組織のユーザーが予期せずアクセス権を失う可能性があるため、共有ロールは削除できません。グループからのロールの管理を停止するには、そのロールを無効にします。

<div class="alert alert-warning">共有ロールを無効にする操作は元に戻せません。無効にした共有ロールを再度有効にすることはできません。</div>

1. グループの{{< ui >}}Roles{{< /ui >}}タブで、{{< ui >}}Shared Roles{{< /ui >}}リストからロールを見つけます。
2. {{< ui >}}Disable{{< /ui >}}をクリックします。
3. 操作を確認します。

共有ロールを無効にしても、Datadogはメンバー組織からそのロールを削除しません。各メンバー組織では通常のカスタムロールとなり、そのロールを持つユーザーやチームは引き続きアクセス権を保持します。他のカスタムロールと同様に、ロールの排他性が{{< ui >}}Flexible{{< /ui >}}の場合は編集可能で、{{< ui >}}Strict{{< /ui >}}の場合は編集できなくなります。そのロールは、グループの{{< ui >}}Shared Roles{{< /ui >}}リストに表示されなくなります。

## ユーザーの共有ロールへの移行 {#move-users-to-a-shared-role}

Datadog は、既存のロールから共有ロールへユーザーを移動しません。各メンバー組織で、他のロールと同様の方法で共有ロールを割り当てます:

- Datadog で[ユーザーのロールを編集][5]します。
- [SCIM][6] を使用して、ID プロバイダーからロールをプロビジョニングします。
- [SAML グループマッピング][7]を使用して、ID プロバイダーの属性をロールにマッピングします。

## ロール名の競合の解決 {#resolve-a-role-name-conflict}

既存のカスタムロールを共有ロールに変換することはできません。また、Datadog は、新しい共有ロールと同じ名前の既存のロールを引き継ぎません。既存のカスタムロールを共有ロールに置き換える手順: 

1. 競合するロールを持つメンバー組織で、{{< ui >}}Roles{{< /ui >}} ページからそのロールを開き、権限を控えます。ロールが異なる権限で複数のメンバー組織に存在する場合は、共有ロールにどの権限を付与するかを決定します。
2. オーナー組織で、それらの権限を持ち、`<ROLE_NAME> (Shared)`のような別の名前の[共有ロールを作成](#create-a-shared-role)します。
3. 各メンバー組織で、元のロールを持つユーザーとチームに[共有ロールを割り当て](#move-users-to-a-shared-role)ます。
4. 各メンバー組織で、元のカスタムロールを削除します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/organization_groups/
[2]: /ja/account_management/rbac/#datadog-default-roles
[3]: /ja/account_management/organization_groups/#organization-group-policies
[4]: /ja/account_management/rbac/permissions/
[5]: /ja/account_management/users/#edit-a-users-roles
[6]: /ja/account_management/scim/#role-provisioning-behavior
[7]: /ja/account_management/saml/mapping/#map-saml-attributes-to-datadog-roles