---
description: Organization Groups を使用して、複数の Datadog 組織にまたがるロール、ポリシー、ユーザーを一元管理します。
further_reading:
- link: /account_management/multi_organization/
  tag: ドキュメント
  text: 複数組織アカウントの管理
- link: /account_management/organization_topology/
  tag: ドキュメント
  text: 組織トポロジー
- link: /account_management/rbac/
  tag: ドキュメント
  text: ロールベースのアクセス制御 (RBAC)
- link: /account_management/organization_groups/shared_roles/
  tag: ドキュメント
  text: 共有ロール
title: Organization Groups
---
## 概要 {#overview}

複数組織構成を維持する場合、Organization Groups によって組織間のガバナンスを一元化し、複数の組織を運用する際のオーバーヘッドを削減できます。

## 組織間のガバナンスを一元化 {#centralize-governance-across-organizations}

Organization Groups を使用すると、管理者は複数の Datadog 組織を単一のユニットとして管理できます。組織ごとにロール、ポリシー、設定を個別に構成する代わりに、グループレベルで一度定義し、メンバー組織にプッシュします。

- **グループ内の組織を表示および管理します。**グループからすべてのメンバー組織を確認し、それらの間を移動します。
- **グループからメンバー組織へポリシーをプッシュします。**オーナー組織でポリシーを定義し、メンバー組織に適用します。
- **メンバー組織間でカスタムロールを共有します。**オーナー組織でカスタムロールを一度定義し、すべてのメンバー組織にプロビジョニングします。[共有ロール][1] を参照します。

{{< img src="account_management/org-groups-policies.png" alt="Datadog の [Organization Settings](組織設定) にある Organization Groups のポリシーセクションを示す画像。" style="width:100%;" >}}

## 仕組み {#how-it-works}

### 組織タイプ {#organization-types}

組織グループ内のすべての組織は、少なくとも以下のいずれかのタイプに分類されます。

| タイプ | 説明 |
| ---------- | ----------------- |
| **オーナー** | 組織グループを作成および管理します。すべてのメンバー組織のポリシー、適用ティア、共有ロールを設定します。|
| **メンバー** | グループによって管理されます。組織は、一度に 1 つの組織グループにのみ所属します。オーナー組織は、自身の組織グループのメンバーになることもできます。|

オーナー組織の管理者は、**[Organization Settings]** の **[Organization Groups]** ページにアクセスして、グループメンバー、ポリシー、共有ロールを管理できます。組織グループを表示および管理するには、オーナー組織のユーザーに **[Org Group Read](組織グループの読み取り)** 権限と **[Org Group Write](組織グループの書き込み)** 権限の両方が必要です。メンバー組織に追加の権限は必要ありません。[Datadog ロール権限][2] を参照します。

### 子組織のデフォルトグループ {#default-group-for-child-organizations}

子組織を作成すると、Datadog はその組織を直属の親組織の Organization Group に自動的に追加します。子組織には、親組織グループのポリシーと共有ロールが直ちに適用されます。

この動作は、UI、API (`POST /api/v1/org`)、または Terraform のいずれを使用して子組織を作成した場合でも適用されます。UI の Organization Group から直接子組織を作成することもできます。

### 組織グループポリシー {#organization-group-policies}

組織グループポリシーは、特定の組織設定を対象とし、それに値と適用ティアを組み合わせます。ポリシーはオーナー組織によって作成され、すべてのメンバー組織に適用されます。

#### 適用ティア {#enforcement-tiers}

各組織グループポリシーには、メンバー組織に許される自由度を決める適用ティアがあり、その動作は次のとおりです。

| ティア | 動作 |
| --- | --- |
| **[Group managed](グループ管理)** | グループで設定された値は、すべてのメンバー組織で固定されます。組織ごとの逸脱は許可されません。|
| **[Override allowed](オーバーライド許可)** | グループがベースライン値を設定します。メンバー組織は、独自の組織設定でその設定を変更できます。|

{{< img src="account_management/org-groups-create-policy.png" alt="Datadog の [Organization Settings] にある Organization Groups のポリシー作成を示す画像。" style="width:100%;" >}}

### 共有ロール {#shared-roles}

共有ロールを使用すると、カスタムロールにも同じグループレベルの制御を適用できます。メンバー組織は共有ロールをユーザーやチームに割り当てることができますが、編集や削除はできません。共有ロールは常に **[Group managed]** です。組織グループポリシーとは異なり、**[Override allowed]** ティアはありません。メンバー組織による独自のカスタムロール作成を停止する方法など、詳細については [共有ロール][1] を参照します。

## Organization Groups の適用 {#apply-organization-groups}

### 新規のマルチ組織デプロイメントの場合 {#for-new-multi-organization-deployments}

ユースケースで複数組織構成が必要な場合、Organization Groups を使用すると、単一のオーナー組織から一元的に管理できます。

### 統合を検討している既存のマルチ組織のお客様の場合 {#for-existing-multi-organization-customers-considering-consolidation}

Organization Groups は、全面的な統合と現状維持の中間にあたる選択肢です。完全な統合が現実的でない場合、Organization Groups を使用すると、移行せずに単一組織の利点の多くを得られます。これらの利点には、ポリシーの一元管理、設定のばらつきの抑制、ユーザー管理の簡素化が含まれます。

## 制限事項 {#limitations}

Organization Groups は、単一リージョンのグループのみをサポートします。異なるリージョンの組織は、それぞれのリージョン内の個別の組織グループで管理する必要があります。

組織グループは、組織階層のルートにある親組織によって所有されます。グループは、そのオーナー組織からのみ表示および管理できます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/organization_groups/shared_roles/
[2]: /ja/account_management/rbac/permissions/