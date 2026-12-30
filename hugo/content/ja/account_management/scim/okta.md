---
algolia:
  tags:
  - scim
  - identity provider
  - IdP
  - Okta
description: SCIM を使用して Okta から Datadog へユーザーとチームを同期し、ユーザープロビジョニング、チーム管理、アクセス制御を自動化します。
further_reading:
- link: /account_management/scim/
  tag: ドキュメント
  text: SCIM によるユーザープロビジョニング
- link: account_management/saml/mapping/#map-saml-attributes-to-datadog-roles
  tag: ドキュメント
  text: グループ属性マッピング
title: Okta での SCIM の設定
---
<div class="alert alert-info">
SCIM は、Infrastructure Pro、Infrastructure Enterprise、および Startup プランで利用できます。
</div>

SCIM を使用して Datadog ユーザーを Okta と同期するには、以下の手順を参照します。

この機能の機能と制限事項については、[SCIM][1] を参照します。

## 前提条件 {#prerequisites}

Datadog の SCIM は、Infrastructure Pro、Infrastructure Enterprise、および Startup プランで利用できる高度な機能です

このドキュメントでは、組織が ID プロバイダーを使用してユーザー ID を管理していることを前提としています。

Datadog では、アクセスの中断を避けるため、SCIM の設定時にサービスアカウントのアプリケーションキーを使用することを強く推奨しています。詳細については、[SCIM でのサービスアカウントの使用][2] を参照します。

SAML(セキュリティアサーションマークアップ言語) と SCIM(クロスドメイン ID 管理システム) を併用する場合、アクセスの不整合を避けるため、SAML のジャストインタイム (JIT) プロビジョニングを無効にすることを強く推奨します。ユーザープロビジョニングは SCIM 経由でのみ管理します。

## Okta アプリケーションギャラリーで Datadog アプリケーションを選択します {#select-the-datadog-application-in-the-okta-application-gallery}

1. Okta ポータルで、{{< ui >}}Applications{{< /ui >}} に移動します
2. {{< ui >}}Browse App Catalog{{< /ui >}} をクリックします
3. 検索ボックスに「Datadog」と入力します
4. Datadog アプリケーションを選択します
5. {{< ui >}}Add Integration{{< /ui >}} をクリックします

**注:**  すでに Datadog を Okta で構成している場合は、既存の Datadog アプリケーションを選択します。

## 自動ユーザープロビジョニングの設定 {#configure-automatic-user-provisioning}

1. アプリケーション管理画面で、左側のパネルの {{< ui >}}Provisioning{{< /ui >}} を選択します
2. {{< ui >}}Configure API integration{{< /ui >}} をクリックします。
3. {{< ui >}}Enable API integration{{< /ui >}} を選択します。
4. {{< ui >}}Credentials{{< /ui >}} セクションに次のように入力します。
    - {{< ui >}}Base URL{{< /ui >}}: `{{< region-param key="dd_api" >}}/api/v2/scim` **注:**  アプリホストではなく、サイトの API ホストを使用します。各サイトの SCIM エンドポイントについては、[SCIM API リファレンス][3] を参照します。
    - {{< ui >}}API Token{{< /ui >}}: 有効な Datadog アプリケーションキーを使用します。アプリケーションキーは、[組織設定ページ][4] で作成できます。データへの継続的なアクセスを維持するには、[サービスアカウント][5] のアプリケーションキーを使用します。

{{< img src="/account_management/scim/okta-admin-credentials.png" alt="Okta 管理者資格情報設定画面">}}

5. {{< ui >}}Test API Credentials{{< /ui >}} をクリックし、資格情報の検証を確認するメッセージが表示されるまで待ちます。
6. {{< ui >}}Save{{< /ui >}} をクリックします。設定セクションが表示されます。
7. {{< ui >}}Provisioning to App{{< /ui >}} の横で、{{< ui >}}Edit{{< /ui >}} を選択して機能を有効にします。
    - {{< ui >}}Create Users{{< /ui >}}
    - {{< ui >}}Update User Attributes{{< /ui >}}
    - {{< ui >}}Deactivate Users{{< /ui >}}
8. {{< ui >}}Datadog Attribute Mappings{{< /ui >}} の下で、事前に設定されている Okta 属性と Datadog 属性のマッピングを確認します。必要に応じて再マッピングできますが、Okta の値を同じ Datadog の値のセットにマッピングします。

### Datadog ロール属性 {#map-the-datadog-role-attribute} のマッピング

SCIM を介してユーザーの Datadog ロール (組み込みまたはカスタム) をプロビジョニングするには、`roles` 属性の明示的なマッピングを追加します。Okta はデフォルトではこの属性をマッピングしません。

Datadog は、[RFC 7643][8] で定義されているように、ロールを複数値の SCIM 属性として表します。各ロールには UUID (`value`) と名前 (`display`) があります。ユーザーがロールを 1 つだけ持っている場合、Datadog はそのロールに対して `primary: true` を返します: 

```json
{
  "roles": [
    { "value": "<DATADOG_ROLE_UUID>", "display": "<DATADOG_ROLE_NAME>", "primary": true }
  ]
}
```

1. {{< ui >}}Directory{{< /ui >}} > {{< ui >}}Profile Editor{{< /ui >}} で、Datadog SCIM 用に構成されたアプリケーションのユーザープロファイルを選択し、{{< ui >}}Add Attribute{{< /ui >}} をクリックして `roles` 属性を作成します: 
    - {{< ui >}}Data type{{< /ui >}}: **string**
    - {{< ui >}}Display name{{< /ui >}}: **Roles**
    - {{< ui >}}Variable name{{< /ui >}}: **roles**
    - {{< ui >}}External name{{< /ui >}}: `roles.^[primary==true].value`
    - {{< ui >}}External namespace{{< /ui >}}: `urn:ietf:params:scim:schemas:core:2.0:User`
    - {{< ui >}}Enum{{< /ui >}} には、{{< ui >}}Define enumerated list of values{{< /ui >}} を選択し、表示名にロール名、値にロール UUID を使用して、Datadog ロールごとに 1 つのエントリを追加します。ロールの UUID は、[Organization Settings][9] ページにあるロールの URL で確認できます。カスタムロールも同様に追加します。
2. Datadog アプリケーションの {{< ui >}}Provisioning{{< /ui >}} > {{< ui >}}To App{{< /ui >}} 設定で、Okta の `roles` 属性を Datadog の `roles` 属性にマッピングします。
3. アプリの {{< ui >}}Assignments{{< /ui >}} タブで、各ユーザーに適切なロールをドロップダウンから割り当てます。

このマッピングにより、Okta でロールを変更すると、次回のプロファイルプッシュ時にユーザーの単一の Datadog ロールが置き換えられます。例えば、割り当てを Standard から Read Only に変更すると、Standard が削除され、Read Only が割り当てられます。

ユーザーが複数の Datadog ロールを持っている場合、Datadog はいずれもプライマリとしてマークしません。単一ロールのマッピングでは、蓄積されたロールは自動的に削除されません。ユーザーに必要なロールが 1 つだけの場合は、Okta で意図したロールを確認してください。Datadog でユーザーのロールを編集し、そのロールのみが残るようにします。この 1 度限りのクリーンアップの後、Okta は以降の更新でロールを置き換えることができます。複数のロールが必要なユーザーには、[ロールスロット](#assign-multiple-roles-to-a-user) を使用します。

SCIM リクエストが複数のロールを送信した場合、Datadog は組織内のロールと一致するロールのみをプロビジョニングします。一致しないロールは Audit Trail に記録されます。ロールが一致しないユーザーには、[SAML ログイン方法][10] ページの {{< ui >}}Assign Role to auto-created users{{< /ui >}} で設定されたロールが割り当てられます。その設定が空の場合、ユーザーにはロールが付与されません。詳細については、[SCIM][1] を参照します。

#### ユーザーへの複数ロールの割り当て {#assign-multiple-roles-to-a-user}

`roles.^[primary==true].value` フィルターは更新ごとに 1 つのロールを送信するため、一度に複数のロールをユーザーやグループに割り当てることはできません。ユーザーに複数のロールを付与するには、ユーザーが同時に保持できるロールごとに、ロールスロット属性を 1 つ作成します。各スロットは 1 つのロールを送信し、Datadog はすべてのスロットからロールをプロビジョニングします。これは、ユーザーへの直接割り当てとグループへの割り当ての両方に対応しています。

1. {{< ui >}}Directory{{< /ui >}} > {{< ui >}}Profile Editor{{< /ui >}} で、Datadog SCIM 用に構成されたアプリケーションのユーザープロファイルを選択し、{{< ui >}}Add Attribute{{< /ui >}} をクリックします。以下のフィールドを除き、前のセクションの `roles` 属性と同じ設定で最初のスロットを作成します: 
    - {{< ui >}}Display name{{< /ui >}}: **Datadog Role 1**
    - {{< ui >}}Variable name{{< /ui >}}: **datadogRole1**
    - {{< ui >}}External name{{< /ui >}}: `roles.^[type=='slot1'].value`
    - {{< ui >}}Attribute type{{< /ui >}}: Okta グループを通じてアプリを割り当てる場合は **Group**、ユーザーに直接割り当てる場合は **Personal**。
2. 追加するスロットごとに前の手順を繰り返し、そのたびに数値を増やします。例えば、2 番目のスロットでは **datadogRole2** と `roles.^[type=='slot2'].value` を使用します。各スロットの外部名には、それぞれ異なる `slot<N>` 値が必要です。1 人のユーザーが保持できる最大ロール数と同じ数のスロットを作成します。
3. 単一の `roles` 属性を作成した場合は、競合するロールが送信されないように、空のままにするか削除します。
4. Okta アプリの {{< ui >}}Provisioning{{< /ui >}} > {{< ui >}}To App{{< /ui >}} 設定で、各スロット属性が Datadog にマッピングされていることを確認します。
5. アプリの{{< ui >}}Assignments{{< /ui >}}タブで、ロールを割り当てます。
    - **グループ割り当て**: 各 Okta グループを編集し、1 つのスロットでロールを選択します。ロールを付与する各グループに、専用のスロットを割り当てます。例えば、`dd-admins` グループは **Datadog Role 1** で Datadog Admin Role を設定し、`dd-org-managers` グループは **Datadog Role 2** でカスタムロールを設定します。両方のグループに所属するユーザーは、両方のロールを取得します。
    - **直接割り当て**: ユーザーの割り当てを編集し、各スロットで 1 つのロールを選択します。
6. Datadog で [Organization Settings > Users][11] に移動し、ユーザーに想定したすべてのロールが割り当てられていることを確認します。広範囲に展開する前に、1 人のユーザーでテストします。

**注**:
- 2 つのグループが同じスロットを設定した場合、Datadog には 1 つの値しか送信されません。
- Okta は属性を置き換えるのではなく、属性の変更を追加します。スロットを変更またはクリアしても、以前のロールがユーザーに残る場合があります。ユーザーをグループ間で移動したりオフボードしたりした後は、Datadog でユーザーのロールを確認し、不要なロールを削除します。
- 新しい Datadog ロールを追加するには、すべてのスロットの列挙リストに追加します。
- 各スロットを **string** 属性として保持します。データ型を文字列配列に設定すると、Datadog はエラー `'roles' should be object` でリクエストを拒否します。

## チームの自動プロビジョニングの設定 {#configure-automatic-team-provisioning}

[Managed Teams][6] を使用すると、Datadog チームの名前、ハンドル、メンバーシップの基本的なプロビジョニングを ID プロバイダー経由で制御できます。セットアッププロセスは、チームが Datadog に既に存在するかどうかによって異なります。

**注:** ユーザーをチームに追加するには、そのユーザーが Datadog に存在している必要があります。そのため、SCIM(System for Cross-domain Identity Management) を通じて Datadog でユーザーが作成されるように、Okta の Datadog アプリにユーザーを割り当てる必要があります。チームメンバー全員が Datadog で自動的に作成されるように、Okta グループに Datadog アプリケーションを割り当てます。

### Datadog での新しいチームの作成 {#create-a-new-team-in-datadog}

1. Okta の Datadog アプリケーションで、{{< ui >}}Push Groups{{< /ui >}} タブに移動します。
{{< img src="/account_management/scim/okta/pushed-groups.png" alt="Okta のグループプッシュ設定インターフェース">}}
1. {{< ui >}}Push Groups{{< /ui >}}ボタンをクリックします。グループプッシュインターフェースが開きます。
1. Datadog にプッシュする Okta グループを選択します。
1. {{< ui >}}Match result & push action{{< /ui >}}列で、{{< ui >}}Create group{{< /ui >}}が選択されていることを確認します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

操作が正常に完了したことを確認するには、Datadog の [チーム一覧][7] に移動します。設定した Okta グループと一致する Datadog チームを検索します。チームが Datadog に存在し、外部管理されていることを確認します。チームが Datadog に表示されるまで 1〜2 分かかる場合があります。

{{< img src="/account_management/scim/okta/managed-externally.png" alt="外部管理されている「Identity team」というチームが表示された Datadog のチーム一覧。">}}

### 既存の Datadog チームと Okta グループの同期 {#synchronize-an-existing-datadog-team-with-an-okta-group}

既存の Datadog チームを Okta グループにマッピングできます。Okta グループから Datadog チームへのリンクを確立すると、今後その Datadog チームは Okta によって管理されるようになります。

**注:** 既存の Datadog チームを Okta グループと同期するには、Okta グループ名から派生したハンドルが、既存の Datadog チームのハンドルと完全に一致している必要があります。

1. Okta の Datadog アプリケーションで、{{< ui >}}Push Groups{{< /ui >}} タブに移動します。
1. {{< ui >}}Push Groups{{< /ui >}}ボタンをクリックします。グループプッシュインターフェースが開きます。
1. Datadog チームと同期する Okta グループを選択します。
1. {{< ui >}}Match result & push action{{< /ui >}}列で、{{< ui >}}Create group{{< /ui >}}が選択されていることを確認します。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

**注:** {{< ui >}}Create group{{< /ui >}} を選択すると、Okta に {{< ui >}}No match found{{< /ui >}} メッセージが表示されます。このメッセージは無視してグループの作成を進め、同期を確立できます。

### Okta グループと Datadog チーム間の接続の削除 {#delete-the-connection-between-an-okta-group-and-a-datadog-team}

Okta グループと Datadog チームの接続を解除するには 2 つのオプションがあり、Datadog チームのメンバーシップへの影響が異なります。

#### Datadog のチームメンバーの保持 {#keep-team-members-in-datadog}

この手順により、Okta ではなく Datadog でチームメンバーシップを管理できるようになります。チームメンバーは変更されません。

1. Okta の Datadog アプリケーションで、{{< ui >}}Push Groups{{< /ui >}} タブに移動します。
1. {{< ui >}}Push Groups{{< /ui >}}ボタンをクリックします。グループプッシュインターフェースが開きます。
1. Datadog チームからリンクを解除する Okta グループを選択します。
1. {{< ui >}}Match result & push action{{< /ui >}}列で、{{< ui >}}Unlink Pushed Group{{< /ui >}}を選択します。ダイアログボックスが表示されます。
1. {{< ui >}}Leave the group in the target app{{< /ui >}}を選択します。
1. {{< ui >}}Unlink{{< /ui >}}をクリックします。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

#### Datadog からのチームメンバーの削除 {#remove-team-members-from-datadog}

この手順により、Okta ではなく Datadog でチームメンバーシップを管理できるようになり、Datadog チームからチームメンバーが削除されます。

1. Okta の Datadog アプリケーションで、{{< ui >}}Push Groups{{< /ui >}} タブに移動します。
1. {{< ui >}}Push Groups{{< /ui >}}ボタンをクリックします。グループプッシュインターフェースが開きます。
1. Datadog チームからリンクを解除する Okta グループを選択します。
1. {{< ui >}}Match result & push action{{< /ui >}}列で、{{< ui >}}Unlink Pushed Group{{< /ui >}}を選択します。ダイアログボックスが表示されます。
1. {{< ui >}}Delete the group in the target app (recommended){{< /ui >}}を選択します。
1. {{< ui >}}Unlink{{< /ui >}}をクリックします。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

**注:** オプション名とは異なり、{{< ui >}}Delete the group in the target app{{< /ui >}} を選択しても Datadog のチームが _削除されることはありません_。その代わり、チームからすべてのメンバーが削除され、Okta のグループと Datadog チーム間のリンクが解除されます。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/scim/
[2]: /ja/account_management/scim/#using-a-service-account-with-scim
[3]: /ja/api/latest/scim/
[4]: https://app.datadoghq.com/organization-settings/application-keys
[5]: /ja/account_management/org_settings/service_accounts
[6]: /ja/account_management/teams/manage/#manage-teams-through-an-identity-provider
[7]: https://app.datadoghq.com/teams
[8]: https://www.rfc-editor.org/rfc/rfc7643.html#section-4.1.2
[9]: https://app.datadoghq.com/organization-settings/roles
[10]: https://app.datadoghq.com/organization-settings/login-methods/saml
[11]: https://app.datadoghq.com/organization-settings/users