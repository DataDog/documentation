---
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
- link: /cloud_cost_management/setup/aws
  tag: ドキュメント
  text: AWS の請求内容について理解を深める
- link: /cloud_cost_management/setup/azure
  tag: ドキュメント
  text: Azure の請求内容について理解を深める
- link: /cloud_cost_management/setup/google_cloud
  tag: ドキュメント
  text: Google Cloud の請求内容について理解を深める
- link: /cloud_cost_management/setup/oracle
  tag: ドキュメント
  text: Oracle の請求内容について理解を深める
title: Nebius Cloud
---
## 前提条件 {#prerequisites}

Nebius Cloud 向けの Cloud Cost Management をセットアップする前に、次の条件を満たしていることを確認してください。

- Nebius Cloud アカウント

## セットアップ {#setup}

### Nebius Cloud インテグレーションの設定 {#configure-the-nebius-cloud-integration}
[クラウドコストページの Provider Settings (プロバイダー設定)][1] に移動し、Nebius Cloud アカウントを追加して、手順に従って Nebius Cloud インテグレーションを設定します。

### コストエクスポートの設定 {#configure-a-cost-export}
Nebius コンソールで、**[Billing] > [Export] > [Periodic Export]** に移動し、FinOps Open Cost and Usage Specification (FOCUS) 形式のエクスポートを作成して、Nebius Object Storage バケットに保存します。Datadog は、このバケットからエクスポートされたコストレポートを直接読み取ります。

### Cloud Cost Management の有効化 {#enable-cloud-cost-management}
Nebius Cloud インテグレーションタイルで、Cloud Cost Management のトグルを有効にし、以下を入力します。
- コストレポートのエクスポート先となる Object Storage バケットの名前、リージョン、プレフィックスパス
- バケットへの読み取りアクセス権を持つサービスアカウントのアクセスキーペア

### 履歴データ {#historical-data}

Datadog は、Nebius のコストエクスポートから、利用可能な最大 12 か月分の履歴コストデータを自動的に取り込みます。

## コストタイプ {#cost-types}
取り込まれたデータは、以下のコストタイプを使用して可視化できます。

| コストタイプ                                       | 説明 |
|-------------------------------------------------| ----------------------------------|
| `nebius.cost.amortized`                            | 期間中の使用時点で割り当てられたリソースの合計コスト。コストには、適用可能なすべての割引が反映されます。|
| `nebius.cost.ondemand`                             | 公開割引および非公開割引の適用前における、期間中のリソースの公開オンデマンド価格に基づく合計コスト。|
| `nebius.usage`                                    | 期間中のリソースの使用量。|

### 標準タグ {#out-of-the-box-tags}
Datadog は、取り込まれたコストデータに標準タグを追加し、コストのさらなる内訳表示や割り当てを支援します。これらのタグは FOCUS コストエクスポートから取得され、コストデータの発見と理解に役立ちます。

データのフィルタリングやグループ化には、以下の標準タグが利用可能です。

| タグ名                         | タグの説明       |
| ---------------------------- | ----------------- |
| `billingaccountid`           | プロバイダーによって請求アカウントに割り当てられた識別子。|
| `billingaccountname`          | 請求アカウントに割り当てられた表示名。|
| `billingcurrency`            | リソースまたはサービスの料金が請求された通貨を表す識別子。|
| `chargecategory`              | 請求行における料金の大分類。|
| `chargedescription`                | 料金の内容と価格をそれだけで理解できる概要。|
| `chargefrequency`  | 料金の発生頻度を示し、定期的な料金かどうかの特定や将来の料金予測に役立つ指標。|
| `chargesubcategory`| 請求方法の性質に基づいた、料金のサブレベル分類を表します。|
| `commitmentdiscountcategory`| コミットメント割引が使用量に基づいているか、コスト (支出) に基づいているかを示します。|
| `commitmentdiscountid`| プロバイダーによってコミットメント割引に割り当てられた識別子です。|
| `commitmentdiscountname`| コミットメント割引に割り当てられた表示名です。|
| `commitmentdiscounttype`| 適用されたコミットメント割引の種類を識別するために、プロバイダーが割り当てた名前です。|
| `invoiceissuer` | 消費されたリソースまたはサービスに対して請求を行う責任があるエンティティです。|
| `pricingcategory` | 使用時または購入時に料金に適用される価格モデルを説明します。|
| `pricingunit` | 単価を決定するためにプロバイダーが指定する測定単位で、ブロック料金制などの価格設定ルールを適用した後、測定された使用量や購入数量に対してプロバイダーがどのように料金を算定するかを示します。|
| `providername` | リソースまたはサービスを購入可能にしたエンティティの名前です。|
| `publishername` | 購入されたリソースまたはサービスを製造・制作するエンティティの名前です。|
| `region` | リソースがプロビジョニングされる、またはサービスが提供される分離された地理的領域に対して、プロバイダーが割り当てた表示名です。|
| `resourceid` | プロバイダーによってリソースに割り当てられた識別子です。|
| `resourcename` | リソースに割り当てられた表示名です。|
| `resourcetype` | 料金が適用されるリソースの種類を説明します。|
| `servicecategory` | サービスの中心的な機能に基づいた、サービスの最上位レベルの分類です。|
| `servicename` | プロバイダーから購入できる商品やサービス (例: クラウド仮想マシン、SaaS データベース、システムインテグレーターによるプロフェッショナルサービス) です。|
| `skuid` | 特定の SKU を表す、プロバイダーが指定した一意の識別子です。|
| `subaccountid` | アクセス、コスト、またはその両方を管理するために使用されることが多い、リソースまたはサービスのグループに割り当てられた ID です。|
| `subaccountname` | アクセス、コスト、またはその両方を管理するために、リソースまたはサービスのグループに割り当てられた名前です。|
| `usageunit` | 測定された使用量や購入数量に対してプロバイダーがどのように料金を算定するかを示す、プロバイダー指定の測定単位です。|

## 参考資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/setup