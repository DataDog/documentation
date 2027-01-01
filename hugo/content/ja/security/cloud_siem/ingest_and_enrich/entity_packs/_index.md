---
description: ユーザーディレクトリを Cloud SIEM に同期し、シグナル、リスク、調査にアイデンティティコンテキストを追加します。
further_reading:
- link: /security/cloud_siem/ingest_and_enrich/entity_packs/okta/
  tag: ドキュメント
  text: Okta Identity Entity Pack のセットアップ
- link: /security/cloud_siem/ingest_and_enrich/entity_packs/google_workspace/
  tag: ドキュメント
  text: Google Workspace Identity Entity Pack のセットアップ
- link: /security/cloud_siem/ingest_and_enrich/entity_packs/microsoft_entra_id/
  tag: ドキュメント
  text: Microsoft Entra ID Entity Pack のセットアップ
- link: /security/cloud_siem/triage_and_investigate/user_inventory/
  tag: ドキュメント
  text: '[User Inventory] で同期済みユーザーを閲覧'
- link: /security/cloud_siem/triage_and_investigate/entities_and_risk_scoring/
  tag: ドキュメント
  text: '[Entity Risks] でエンティティとリスクスコアリングを確認'
- link: /security/cloud_siem/ingest_and_enrich/content_packs/
  tag: ドキュメント
  text: Cloud SIEM Content Packs の詳細
- link: /security/cloud_siem/triage_and_investigate/investigator/
  tag: ドキュメント
  text: Investigator の詳細
- link: /account_management/rbac/permissions/
  tag: ドキュメント
  text: Datadog のロール権限の確認
- link: https://www.datadoghq.com/blog/cloud-siem-investigate-user-entity-risks/
  tag: ブログ
  text: Datadog Cloud SIEM でリスクの背後にいる人物を調査
title: エンティティパック
---
{{< site-region region="gov" >}}
<div class="alert alert-warning">エンティティパックは、US1-FED Datadog サイトでは利用できません。</div>
{{< /site-region >}}

## 概要 {#overview}

エンティティパックは、ユーザーディレクトリを Cloud SIEM に同期する [Cloud SIEM コンテンツパック][1] の一種です。
- **コンテンツパック**は、検知ルールやダッシュボードなどのログベースのセキュリティコンテンツを取り込みます。
- ****は、そのアクティビティの背後にあるアイデンティティレコードを取り込むため、Cloud SIEM は、シグナルが *誰* に関するものかを、*何が* 起きたかと併せて示せます。

エンティティパックが有効な場合、Cloud SIEM はディレクトリユーザーとその属性をログおよびセキュリティシグナルと関連付けます。各エンティティパックには以下が含まれます: 

- **自動同期**: Cloud SIEM は、アイデンティティプロバイダーからユーザーとその属性を同期し、最新の状態に保ちます。
- **[User Inventory][2]**: Cloud SIEM に同期されたユーザーを閲覧、検索、フィルタリングします。表示名、プリンシパル ID、ユーザータイプ、アカウントステータスなど、ユーザーの属性を表示します。ユーザーに関連付けられたすべてのシグナル、リスク、ログを調査します。
- **シグナルのユーザーピル**: セキュリティシグナルにアイデンティティコンテキストが直接付加されるため、トリアージ中にシグナルに関係するユーザーを確認できます。
- **[Entity Risks][8] におけるユーザーリスクのロールアップ**: リスクスコアがユーザーごとに集計されるため、シグナルを 1 つずつ確認せずに、あるユーザーの全シグナルにわたる合計リスクを確認できます。

<div class="alert alert-info">エンティティパックは、名前やメールアドレスなどの個人データを含むユーザーディレクトリデータを同期します。ディレクトリを接続する前に、組織のプライバシー要件を確認してください。</div>

## 利用可能なエンティティパック {#available-entity-packs}

Cloud SIEMは、以下のエンティティパックをサポートしています。

| エンティティパック | 同期されるディレクトリ | 認証情報タイプ |
|---|---|---|
| [Okta Identity][3] | Okta のユーザーとその属性 | Okta ドメインと API トークン |
| [Google Workspace Identity][4] | Google Workspace のユーザーとその属性 | サービスアカウントの JSON キーファイル |
| [Microsoft Entra ID][5] | Microsoft Entra ID のユーザーとその属性 | Azure アプリの登録 |

Datadog でこれらを見つけるには、**Cloud SIEM** > [**Content Packs**][6] に移動します。次に、`type:entityPack` を検索するか、[**Entity Pack**] フィルターをクリックして、エンティティパックを絞り込みます。

## 前提条件 {#prerequisites}

### 権限 {#permissions}

エンティティパックは、以下の権限を使用します。[Datadog Admin Role][7] を持つユーザーは、これらの権限をユーザーアカウントに付与できます。

| 権限 | 許可される操作 |
|---|---|
[| **SIEM Entities Notification** | ] この権限を持つユーザーは、Entity Risk の通知を変更できます。|
[| **SIEM Entities Read** | ] [User Inventory] で同期済みユーザーを表示し、シグナルと [Entity Risks] でユーザーピルを確認し、エンティティパックのサイドパネルを開けます。|
[| **SIEM Entities Admin** | ] [**SIEM Entities Read**] で許可されるすべての操作に加え、ユーザーディレクトリの接続、認証情報の追加と削除、同期の有効化と無効化ができます。|
[| **Integrations Manage** | ] Microsoft Entra ID Entity Pack でのみ必要です。Azure サブスクリプションとリソースコレクションを構成できます。|

アイデンティティコンテキストを扱うすべてのユーザーには、[**SIEM Entities Read**] または [**SIEM Entities Admin**] が必要です。ユーザーがこれらの権限をどちらも持っていない場合: 

- エンティティパックが有効で同期中でも、[User Inventory] は空になります。
- シグナルや [Entity Risks] にユーザーピルが表示されません。
- [Content Packs] の画面からエンティティパックのサイドパネルを開けません。

<div class="alert alert-info">エンティティパックの展開の一環として、アナリストに [<strong>SIEM Entities Read</strong>] を付与します。その権限がない場合、ディレクトリの同期が成功しても、アナリストは同期によって提供されるアイデンティティコンテキストを確認できません。[User Inventory] が空の場合は、同期のトラブルシューティングを行う前に権限を確認します。</div>

### アイデンティティプロバイダーへのアクセス {#identity-provider-access}

エンティティパックをセットアップするには、必要な認証情報を作成できるだけの、接続先のアイデンティティプロバイダーに対する管理者アクセス権も必要です。各エンティティパックは、異なる種類の認証情報を使用します。

- Okta Identity には、Okta ドメインと API トークンが必要です。
- Google Workspace Identity には、Google サービスアカウントの JSON キーファイル、ドメイン、Workspace 管理者のメールアドレスが必要です。
- Microsoft Entra ID には、Azure アプリの登録が必要です。提供されている Quickstart スクリプトか Terraform でアプリを登録するか、必要な権限がすでに付与されたアプリ登録を接続できます。

各認証情報に必要な正確なプロバイダー側の権限とスコープについては、そのエンティティパックのセットアップページを参照してください。

### ログ統合{#log-integrations}

エンティティパックは、対応するログ統合やコンテンツパックを必要とせず、対応するコンテンツパックもエンティティパックを必要としません。Okta のログを Datadog に送信せずに、Okta Identity エンティティパックで Okta ユーザーディレクトリを同期できます。

両者を組み合わせると最も効果的です。エンティティパックがアイデンティティコンテキストを提供し、ログベースのコンテンツパックが Cloud SIEM によってそのコンテキストと関連付けられるアクティビティを提供します。プロバイダーのログから生成されたシグナルにアイデンティティコンテキストを付与するには、両方を構成します。

## エンティティパックの状態{#entity-pack-states}

他のコンテンツパックと同様に、各エンティティパックは [Content Packs] の画面にタイルとして表示され、2 つの状態を持ちます。タイルのサイドパネルを開くには、[**SIEM Entities Read**] または [**SIEM Entities Admin**] 権限が必要です。

### Available{#available}

まだ接続していないエンティティパックには、[**Available**] と表示されます。サイドパネルには、Entity Pack を有効にすると利用できる機能が表示され、ユーザーディレクトリを接続できます。[**Add Credentials**](認証情報を追加) (Microsoft Entra ID の場合は [**Add Account**](アカウントを追加)) をクリックして、セットアップを開始します。ディレクトリを接続するには、**SIEM Entities Admin** 権限が必要です。

### [ Active {#active}](アクティブ)

認証情報を接続し、Datadog が検証すると、Entity Pack は [**Active**] と表示されます。サイドパネルには、Entity Pack の健全性が表示されます: 

[- **Credentials**](認証情報): 接続された各アカウントについて、ドメイン、検証ステータス、有効または無効の状態、最終更新時刻、同期ステータス、最終同期時刻、最終同期所要時間を表示します。アカウントを追加したり、個々のアカウントの同期を有効または無効にしたりできます。
[- **Key Metrics**](主要メトリクス): 同期されたユーザー数、認証情報別のユーザー数、認証情報別の同期履歴、認証情報別の同期所要時間を表示するインタラクティブなダッシュボードです。
[- **Entities**](エンティティ): この Entity Pack で同期されたユーザーについて、表示名、プリンシパル ID、ユーザータイプ (例えば `human` または `service_account`)、アカウントステータスを表示します。[**View in User Inventory**](ユーザーインベントリで表示) をクリックすると、インベントリ全体を確認できます。

[**Key Metrics**] と [**Credentials**] のセクションを使用して、同期が最新であり、認証情報が引き続き有効であることを確認します。

## Entity Pack のセットアップ {#set-up-an-entity-pack}

セットアップの手順は、IDプロバイダーによって異なります。接続するディレクトリに対応するガイドに従います: 

- [Okta Identity Entity Pack][3]
- [Google Workspace Identity Entity Pack][4]
- [Microsoft Entra ID Entity Pack][5]

各ガイドでは、ID プロバイダーで認証情報を作成し、Datadog に追加して接続をテストするまでの手順を説明します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/security/cloud_siem/ingest_and_enrich/content_packs/
[2]: /ja/security/cloud_siem/triage_and_investigate/user_inventory/
[3]: /ja/security/cloud_siem/ingest_and_enrich/entity_packs/okta/
[4]: /ja/security/cloud_siem/ingest_and_enrich/entity_packs/google_workspace/
[5]: /ja/security/cloud_siem/ingest_and_enrich/entity_packs/microsoft_entra_id/
[6]: https://app.datadoghq.com/security/siem/content-packs
[7]: /ja/account_management/rbac/
[8]: /ja/security/cloud_siem/triage_and_investigate/entities_and_risk_scoring/