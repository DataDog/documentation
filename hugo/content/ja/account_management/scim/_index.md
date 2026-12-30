---
algolia:
  tags:
  - scim
  - identity provider
  - IdP
description: Microsoft Entra ID および Okta ID プロバイダーとの SCIM 統合を使用して、Datadog でのユーザーのプロビジョニングとプロビジョニング解除を自動化します。
further_reading:
- link: /account_management/scim/azure/
  tag: ドキュメント
  text: Azure Active Directory で SCIM を構成する
- link: account_management/scim/okta
  tag: ドキュメント
  text: Okta で SCIM を構成する
title: SCIM によるユーザープロビジョニング
---
<div class="alert alert-info">
SCIM は、Infrastructure Pro、Infrastructure Enterprise、および Startup プランで利用可能です。
</div>

## 概要 {#overview}

System for Cross-domain Identity Management（[SCIM][9]）は、ユーザープロビジョニングの自動化を可能にするオープン標準です。SCIM を使用すると、組織の ID プロバイダー（IdP）と同期して、Datadog 組織内のユーザーを自動的にプロビジョニングおよびプロビジョニング解除できます。

### サポートされている機能 {#supported-capabilities}

- Datadog でのユーザー作成
- アクセスが不要になった場合の Datadog でのユーザー削除
- Datadog へのシングルサインオン（推奨）
- Managed Teams: ID プロバイダーのグループから Datadog Teams を作成し、Datadog Teams のメンバーを ID プロバイダーのグループメンバーと同期させます。
- ロールのプロビジョニング: ID プロバイダーの属性からユーザーの Datadog ロール（組み込みまたはカスタム）をプロビジョニングし、同期を維持します。ID プロバイダーで属性が変更されると、ユーザーの Datadog ロールがリアルタイムで更新されます。

Datadog は SCIM サーバープロトコルを実装しています。Datadog は、Microsoft Entra ID および Okta ID プロバイダーでの SCIM の使用をサポートしています。他の ID プロバイダーでも動作する可能性がありますが、明示的にはサポートされていません。

サポートされている ID プロバイダーで SCIM を構成するには、お使いの IdP のドキュメントを参照してください。
- [Microsoft Entra ID][2]
- [Okta][3]

### 前提条件{#prerequisites}

Datadog の SCIM は、Infrastructure Pro、Infrastructure Enterprise、および Startup プランで利用可能な高度な機能です。

このドキュメントは、組織がアイデンティティプロバイダーを使用してユーザーアイデンティティを管理していることを前提としています。

Datadog では、SCIM の構成時にサービスアカウントのアプリケーションキーを使用してアクセスの中断を回避することを強く推奨します。詳細については、「[SCIM でサービスアカウントを使用する][4]」を参照してください。

SAML と SCIM を併用する場合、Datadog ではアクセスの不一致を避けるために SAML のジャストインタイム (JIT) プロビジョニングを無効にすることを強く推奨します。SCIM のみでユーザープロビジョニングを管理します。

### ロールのプロビジョニングの動作 {#role-provisioning-behavior}

SCIM リクエストに 1 つ以上のロールが含まれている場合、Datadog は組織内のロールと一致するロールのみをプロビジョニングします。一致するロールがない場合、ユーザーは組織のデフォルトロール（Standard）にフォールバックします。一致しなかったロールは、[Audit Trail][11] に記録されます。

SCIM はロール割り当ての信頼できる唯一のソースであり、[SAML ロールマッピング][12] よりも優先されます。SCIM ロールプロビジョニングイベントは、Audit Trail および StatsD メトリクスとして記録されます。

ロールは、[RFC 7643][13] で定義されている SCIM 複数値属性の規則に従います。Okta と Microsoft Entra ID はどちらもこのマッピングをネイティブでサポートしており、カスタムスクリプトは不要です。セットアップ手順については、ご利用の ID プロバイダーのドキュメントを参照してください。

## サービスアカウントを SCIM で使用する {#using-a-service-account-with-scim}

SCIM を有効にするには、[アプリケーションキー][5] を使用して、ID プロバイダーと Datadog アカウント間のコネクションを保護する必要があります。各アプリケーションキーは、特定のユーザーまたはサービスアカウントによって管理されます。

SCIM を有効にするためにユーザーに紐付けられたアプリケーションキーを使用しており、そのユーザーが組織を離れると、そのユーザーの Datadog アカウントはプロビジョニング解除されます。そのユーザー固有のアプリケーションキーは取り消され、SCIM 統合が完全に切断されるため、組織内のユーザーは Datadog にアクセスできなくなります。

データへのアクセスが失われないように、Datadog では SCIM 専用の [サービスアカウント][6] を作成することを強く推奨しています。そのサービスアカウント内で、SCIM 統合で使用するアプリケーションキーを作成します。

サービスアカウントには、最低限 `user_access_invite` および `user_access_manage` の権限が必要です。必要な権限の完全なリストについては、[SCIM API ドキュメント][10] を参照してください。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/scim/#email-verification
[2]: /ja/account_management/scim/azure
[3]: /ja/account_management/scim/okta
[4]: /ja/account_management/scim/#using-a-service-account-with-scim
[5]: /ja/account_management/api-app-keys
[6]: /ja/account_management/org_settings/service_accounts
[7]: https://app.datadoghq.com/organization-settings/users
[8]: /ja/help/
[9]: https://scim.cloud/
[10]: /ja/api/latest/scim/
[11]: /ja/account_management/audit_trail/
[12]: /ja/account_management/saml/mapping/#map-saml-attributes-to-datadog-roles
[13]: https://www.rfc-editor.org/rfc/rfc7643.html#section-4.1.2