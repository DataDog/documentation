---
description: DatadogのライブCloudcraftダイアグラムを使用して、AWS、Azure、GCP、OCI、およびvSphereのインフラストラクチャを可視化・分析し、トラブルシューティング、セキュリティ分析、コスト最適化を行います。
further_reading:
- link: https://www.datadoghq.com/blog/cloud-architecture-diagrams-cost-compliance-cloudcraft-datadog/
  tag: ブログ
  text: Cloudcraft (Standalone) による新しいアーキテクチャの計画とクラウドフットプリントの追跡
- link: https://www.datadoghq.com/blog/introducing-cloudcraft/
  tag: ブログ
  text: Datadog の Cloudcraft による AWS インフラストラクチャの詳細で最新の可視化
- link: https://www.datadoghq.com/blog/cloudcraft-security/
  tag: ブログ
  text: Cloudcraft を使用したセキュリティリスクの視覚的な特定と優先順位付け
title: DatadogのCloudcraft
---
## 概要 {#overview}

Cloudcraftは、クラウドアーキテクチャ向けの強力なライブ読み取り専用可視化ツールを提供し、インフラストラクチャを簡単に調査、分析、管理できるようにします。[Standalone Cloudcraft のドキュメント][1]と混同しないように、このガイドでは Cloudcraft *in Datadog* の機能、セットアップ、ユースケースの概要を説明し、さまざまなユーザーにとっての利点と主な機能を紹介します。

<div class="alert alert-info">このドキュメントは、Cloudcraft <em>in Datadog</em>製品に適用されます。スタンドアロンの Cloudcraft 製品については、<a href="/cloudcraft">Cloudcraft (Standalone)</a> のドキュメントを参照してください。</div>

Cloudcraftの主要な機能は、詳細なアーキテクチャ図を生成できることです。これらの図は、AWS、Azure、GCP、OCI、およびvSphereのリソースを視覚的に表現し、環境の調査と分析を可能にします。Cloudcraftの図は、明瞭さとパフォーマンスのために最適化されており、大規模なデプロイメントをナビゲートするための直感的なインターフェースを提供します。これにより、チームは以下のことが可能になります: 

- インフラストラクチャの依存関係を通じて、インシデントの根本原因を追跡する。
- リージョン間トラフィックによるレイテンシーやコスト増加など、インフラストラクチャがインシデントの原因であるかどうかを判断する。
- 最も関連性の高いセキュリティ設定ミスを分析し、対処する。
- 新しいチームメンバーをオンボーディングする。
- インフラストラクチャのナビゲーションを簡素化することで、インシデントのMTTR（平均復旧時間）を短縮し、プロアクティブなガバナンス業務を迅速化する。

{{< img src="datadog_cloudcraft/cloudcraft_with_gcp_tab_2.mp4" alt="Security オーバーレイを表示した Cloudcraft の図を示す動画EC2 インスタンスを選択するとミニパネルが開き、[View Full Details](詳細を表示) をクリックするとサイドパネルが開きます。サイドパネルの [Security](セキュリティ) セクションに、セキュリティの設定ミスが一覧表示されます。設定ミスの横にある [Investigate](調査) ボタンをクリックすると、設定ミスの詳細、修復方法を示す [Next Steps](次のステップ) セクション、Context Graph が表示されたパネルが開きます。" video=true >}}

## 前提条件 {#prerequisites}

{{< tabs >}}
{{% tab "AWS" %}}

- DatadogでCloudcraftにアクセスするには、`cloudcraft_read` [権限](#permissions)が必要です。
- [リソース収集][2]がAWSアカウントで有効になっている必要があります。
- 最適なエクスペリエンスのために、DatadogではAWS管理の[`SecurityAudit`][5]ポリシー、またはより広範な権限を持つ[`ReadOnlyAccess`][6]ポリシーの使用を強く推奨しています。

- [セキュリティオーバーレイ][10]のコンテンツを表示するには、追加の製品を有効にする必要があります: 
  - セキュリティの誤設定やアイデンティティリスクを表示するには、[Cloud Security][3]を有効にする必要があります。
  - 機密データを表示するには、[Sensitive Data Scanner][12]を有効にする必要があります。ユーザーがこのレイヤーをオンにするには、[`data_scanner_read`][13]権限が必要です。

**注**: Cloudcraftは、アクセス権限に制限がある場合、アクセスできないリソースを除外します。例えば、S3バケットを一覧表示する権限を付与しない場合、ダイアグラムはそのバケットを除外します。権限によって特定のリソースがブロックされている場合、UIにアラートが表示されます。

<div class="alert alert-warning">
リソース収集を有効にすると、AWS CloudWatchのコストに影響を与える可能性があります。これらの料金を回避するには、<a href="https://app.datadoghq.com/integrations/amazon-web-services">Datadog AWS Integration</a> の {{< ui >}}Metric Collection{{< /ui >}} タブで {{< ui >}}Usage{{< /ui >}} メトリクスを無効にします。
</div>

{{< img src="/infrastructure/resource_catalog/aws_usage_toggle.png" alt="AWS インテグレーションタイルの [Metric Collection](メトリクス収集) タブで強調表示された [Usage](使用状況) サービス" style="width:100%;" >}}

[2]: /ja/integrations/amazon_web_services/#resource-collection
[3]: /ja/security/cloud_security_management
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[10]: /ja/datadog_cloudcraft/overlays#security
[12]: /ja/security/sensitive_data_scanner
[13]: /ja/account_management/rbac/permissions/#compliance

{{% /tab %}}
{{% tab "Azure" %}}

- DatadogでCloudcraftにアクセスするには、`cloudcraft_read` [権限](#permissions)が必要です。
- Datadog管理者ロール、または`azure_configurations_manage`権限を持つロールが必要です。詳細については、[Azure セットアップ][16]の手順を参照してください。 

- Azure アカウントの[リソース収集][14]を有効にします。
  1. [{{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Azure{{< /ui >}}][15] に移動します。
  2. まだ追加されていない場合は、{{< ui >}}\+ Add New App Registration{{< /ui >}} を選択して Azure サブスクリプションを追加します。
  3. Azure サブスクリプションを含むアプリ登録を選択します。
  4. {{< ui >}}Resource Collection{{< /ui >}} タブで、{{< ui >}}Enable Resource Collection{{< /ui >}} トグルが有効になっていることを確認します。

- [セキュリティオーバーレイ][10]のコンテンツを表示するには、追加の製品を有効にする必要があります: 
  - セキュリティの設定ミスや ID リスクを表示するには、[Cloud Security][3] を有効にする必要があります。

[3]: /ja/security/cloud_security_management
[10]: /ja/datadog_cloudcraft/overlays#security
[14]: /ja/getting_started/integrations/azure/
[15]: https://app.datadoghq.com/integrations/azure
[16]: /ja/integrations/guide/azure-manual-setup/?tab=azurecli#setup

{{% /tab %}}
{{% tab "GCP" %}}

- Datadog で Cloudcraft にアクセスするには、`cloudcraft_read` [権限](#permissions)が必要です。
- GCP アカウントの[リソース収集][17]を有効にします: 
  1. Datadog で、{{< ui >}}Datadog Setup{{< /ui >}} > {{< ui >}}Integration Catalog{{< /ui >}} > {{< ui >}}Google Cloud{{< /ui >}} に移動します。
  2. プロジェクト名をクリックし、{{< ui >}}Resource Collection{{< /ui >}} を選択します。
  3. {{< ui >}}Enable Resource Collection{{< /ui >}} トグルを有効にします。

- [セキュリティオーバーレイ][10]のコンテンツを表示するには、追加の製品を有効にする必要があります: 
  - セキュリティの構成ミスや ID リスクを表示するには、[Cloud Security][3] を有効にする必要があります。

**注**: [Cloud Cost Management][11] の [Cost](コスト) ビューとセキュリティオーバーレイの機密データは、GCP アカウントでは利用できません。CCM 推奨事項ビューはサポートされています。

[3]: /ja/security/cloud_security_management
[10]: /ja/datadog_cloudcraft/overlays#security
[11]: /ja/datadog_cloudcraft/overlays/ccm/
[17]: /ja/integrations/google_cloud_platform/#resource-changes-collection
[18]: https://app.datadoghq.com/integrations/google-cloud-platform
[19]: /ja/datadog_cloudcraft/overlays#observability

{{% /tab %}}
{{% tab "OCI" %}}

- Datadog で Cloudcraft にアクセスするには、`cloudcraft_read` [権限](#permissions)が必要です。
- OCI テナントを[Oracle Cloud Infrastructure インテグレーション][20]に追加し、[リソース収集][21]を有効にします。

- [セキュリティオーバーレイ][10]のコンテンツを表示するには、追加の製品を有効にする必要があります: 
  - セキュリティの構成ミスや ID リスクを表示するには、[Cloud Security][3] を有効にする必要があります。

[3]: /ja/security/cloud_security_management
[10]: /ja/datadog_cloudcraft/overlays#security
[20]: /ja/integrations/oracle_cloud_infrastructure/
[21]: /ja/integrations/oracle_cloud_infrastructure/#resource-collection

{{% /tab %}}
{{% tab "vSphere" %}}

- Datadog で Cloudcraft にアクセスするには、`cloudcraft_read` [権限](#permissions)が必要です。
- Datadog Agent を vSphere 環境にインストールする必要があります。vSphere チェックは Datadog Agent パッケージに含まれています。
- [vSphere インテグレーション][22]を有効にして設定する必要があります。

**注**: vSphere アカウントでは、[Infrastructure](インフラストラクチャ) と [Monitors](モニター) のオーバーレイのみを利用できます。

[22]: /ja/integrations/vsphere/

{{% /tab %}}
{{< /tabs >}}

## 利用開始{#getting-started}

Cloudcraft の利用を開始するには、以下の手順に従います: 
1. [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7]に移動します。
2. 環境内のリソースのリアルタイムダイアグラムが表示されます。

**注**: 環境内のリソースが 10,000 を超える場合は、アカウント、リージョン、またはタグで図をフィルタリングして表示します。

{{< img src="datadog_cloudcraft/getting_started_5.png" alt="Cloudcraft の利用開始、選択したアカウントとリージョンのリソース一覧の表示" style="width:100%;" >}}

<div class="alert alert-tip">ドロップダウン内のプロバイダーアカウント名は、それぞれのインテグレーションタイルから取得されます。
<ul>
<li><strong>AWS(Amazon Web Services)</strong>: {{< ui >}}Account{{< /ui >}} 名は、AWS インテグレーションタイルの AWS アカウントタグから取得されます。</li>
<li><strong>Azure</strong>: {{< ui >}}Subscription{{< /ui >}} 名は、Azure インテグレーションタイルの管理対象サブスクリプションリストにあるサブスクリプション名から取得されます。</li>
<li><strong>GCP(Google Cloud Platform)</strong>: {{< ui >}}Project{{< /ui >}} ドロップダウンには、Google Cloud インテグレーションタイルから取得した GCP プロジェクト ID が一覧表示されます。</li>
<li><strong>OCI(Oracle Cloud Infrastructure)</strong>: {{< ui >}}Tenancy{{< /ui >}} 名は、Oracle Cloud Infrastructure インテグレーションタイルのテナンシーから取得されます。</li>
</ul>
</div>

### [Group By](グループ化){#group-by}

[Group By] を使用すると、Cloudcraft はグループの種類に応じてダイアグラムを個別のセクションに分割します。この機能により、リソースを明確かつ整理された視点で把握できるため、複雑なクラウド環境を可視化する際に特に役立ちます。

ダイアグラムの下部にある [{{< ui >}}Full Map Controls{{< /ui >}}] をクリックすると、利用可能な [{{< ui >}}Group by{{< /ui >}}] オプションが表示されます。VPC(仮想プライベートクラウド) やリージョンなどのグループの目のアイコンをクリックすると、Network ACL(ネットワークアクセス制御リスト)、セキュリティグループ、サブネットの各レイヤーを含め、そのグループの表示と非表示を切り替えられます。タグでグループ化するには、[{{< ui >}}\+ Tags{{< /ui >}}] をクリックします。

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_network_acl_3.png" alt="[Group By] メニューが強調表示された Cloudcraft のグループ化機能" >}}

#### タグでグループ化{#group-by-tags}

リソースを AWS や Azure のタグ (app、service、team、cost center など) でグループ化して、チームやワークロードごとにビューを整理できます。タグでグループ化すると、各グループに色分けされたラベルが表示されます。`service` タグでグループ化すると、サービスごとのグループ化を視覚的に示すため、一段高くなったブロックが表示されます。

**注**: タグによるグループ化は、AWS タグ、Azure タグ、GCP ラベル、OCI タグ、vSphere タグでサポートされています。Datadog Agent からのタグ (例: ローカルで構成された `env` タグや `team` タグ) はサポートされていません。

{{< img src="datadog_cloudcraft/cloudcraft_group_by_with_team_tags_3.png" alt="[Group by] が強調表示され、[Team](チーム) でグループ化された Cloudcraft のランディングページ" >}}

### 保存済みビュー{#saved-views}

保存されたビューを使用すると、ダイアグラム上の特に重要なフィルター設定を保存でき、アカウント、リージョン、環境、リソースを対象に絞ったクエリで効率的にトラブルシューティングできます。

保存済みビューをダイアグラムに適用するには: 

- [{{< ui >}}Infrastructure{{< /ui >}} > {{< ui >}}Resources{{< /ui >}} > {{< ui >}}Cloudcraft{{< /ui >}}][7] に移動します。1 つ以上のアカウント、リージョン、リソースを選択します。保存済みビューに任意のフィルターを適用してから、[{{< ui >}}\+Save as new view{{< /ui >}}] をクリックします。
- ダイアグラムビューの左上にある [{{< ui >}}Views{{< /ui >}}] をクリックし、目的の保存済みビューを選択します。ダイアグラムは、選択したビューを反映するように自動的に更新されます。

{{< img src="datadog_cloudcraft/saved_views_2.png" alt="保存済みビューのスクリーンショット" style="width:50%;" >}}

### リソースを探索{#explore-resources}

ズーム機能を使用して、最も重要なリソースを特定します。ズームインすると、追加のリソース名が表示されます。リソースをクリックすると、基本情報が記載されたミニパネルが開きます。ミニパネルで [{{< ui >}}View Full Details{{< /ui >}}] をクリックすると、オブザーバビリティ、コスト、セキュリティのデータと、関連する他の Datadog 製品へのクロスリンクを含むサイドパネルが開きます。

{{< img src="datadog_cloudcraft/cloudcraft_with_security_4.mp4" alt="Cloudcraft ダイアグラムにズームインし、S3 バケットをクリックしてミニパネルを開き、[View Full Details](詳細を表示) をクリックしてバケットのセキュリティ上の検出事項を含むサイドパネルを開く様子を示す動画" video=true >}}

#### 投影の切り替え{#projection-toggle}

投影を 3D (デフォルト) から 2D に切り替えると、リソースを真上から可視化できます。

{{< img src="datadog_cloudcraft/cloudcraft_2D_4.png" alt="2D 切り替えが有効になっている Cloudcraft ランディングページ" >}}

### フィルタリングと検索{#filtering-and-search}

ダイアグラムは、チーム、アプリケーション、サービスなどのタグでフィルタリングできるため、接続されたリソースを通じてコンテキストを維持しながら、関連するリソースに集中できます。さらに、Cloudcraft には検索およびハイライト機能が備わっており、特定のリソースやリソースグループを簡単に見つけることができます。

{{< ui >}}Full Map Controls{{< /ui >}} で [{{< ui >}}\+ Filter{{< /ui >}}] メニューをクリックすると、サービス、チーム、リージョンなど、よく使用されるタグでリソースをフィルタリングできます。さらに、[{{< ui >}}More Filters{{< /ui >}}] オプションをクリックすると、AWS と Azure のタグ、カスタムタグ、Terraform タグでフィルタリングできます。フィルターオプションを選択すると、ダイアグラムが再読み込みされ、フィルター条件に一致するインフラストラクチャのみが表示されます。

### 検索とハイライト{#search-and-highlight}

検索バーを使用して、名前、ID、またはタグでダイアグラム上のリソースを検索します。この機能は、クラウドアーキテクチャ内の特定のリソースを見つけるのに効果的です。この機能は、新しいダイアグラムを作成することなく、検索条件に一致しない要素をグレーアウトして、ダイアグラム内の一致する要素をハイライトします。

{{< img src="datadog_cloudcraft/search_highlight_6.mp4" alt="Cloudcraft の検索およびハイライト機能を示す動画" video=true >}}

## 権限{#permissions}

Datadog で Cloudcraft にアクセスするには、`cloudcraft_read` 権限が必要です。この権限は、デフォルトで Datadog Read Only Role に含まれています。組織でカスタムロールを使用している場合は、適切なロールにこの権限を追加します。権限の管理に関する詳細については、[RBAC ドキュメント][14] を参照します。

## 次のステップ{#next-steps}

[組み込みオーバーレイ][4] 間を移動して、さまざまな視点からアーキテクチャを表示する方法を学習します。各オーバーレイは、次のような特定の運用目標をサポートするように設計されています。

- [Infrastructure][8]: サービスとリソースの概要を表示します。
- [Agent][9]: Agent がインストールされているホストと、有効になっているオブザーバビリティ機能を示します。
- [Security][10]: IAM(アイデンティティおよびアクセス管理)、ファイアウォール、セキュリティグループの可視性。
- [Cloud Cost Management][11]: リソースにかかる費用を追跡し、最適化します。
- [APM][15]: クラウドリソース間の分散トレースを可視化します (AWS のみ、プレビュー)。

## 関連ドキュメント{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloudcraft
[2]: /ja/integrations/amazon_web_services/#resource-collection
[3]: /ja/security/cloud_security_management
[4]: /ja/datadog_cloudcraft/overlays
[5]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/SecurityAudit.html
[6]: https://docs.aws.amazon.com/aws-managed-policy/latest/reference/ReadOnlyAccess.html
[7]: https://app.datadoghq.com/cloud-maps
[8]: /ja/datadog_cloudcraft/overlays#infrastructure
[9]: /ja/datadog_cloudcraft/overlays#observability
[10]: /ja/datadog_cloudcraft/overlays#security
[11]: /ja/datadog_cloudcraft/overlays/ccm/
[12]: /ja/security/sensitive_data_scanner
[13]: /ja/account_management/rbac/permissions/#compliance
[14]: /ja/account_management/rbac/permissions/#infrastructure
[15]: /ja/datadog_cloudcraft/overlays/apm/