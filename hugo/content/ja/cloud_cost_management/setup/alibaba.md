---
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: クラウドコスト管理
- link: /cloud_cost_management/setup/aws
  tag: ドキュメント
  text: AWS の請求内容を詳しく把握する
- link: /cloud_cost_management/setup/azure
  tag: ドキュメント
  text: Azure の請求内容を詳しく把握する
- link: /cloud_cost_management/setup/google_cloud
  tag: ドキュメント
  text: Google Cloud の請求内容を詳しく把握する
- link: /cloud_cost_management/setup/oracle
  tag: ドキュメント
  text: Oracle の請求内容を詳しく把握する
title: Alibaba Cloud
---
## 前提条件 {#prerequisites}

Alibaba Cloud のクラウドコスト管理をセットアップする前に、以下が準備されていることを確認してください。

- 国際サイトの Alibaba Cloud アカウント

## セットアップ {#setup}

### Alibaba Cloud 統合の設定 {#configure-the-alibaba-cloud-integration}
クラウドコストページの[プロバイダー設定][1]に移動し、Alibaba Cloud アカウントを追加して、手順に従って Alibaba Cloud 統合を設定します。

### Alibaba Cloud で FOCUS 形式の請求データをサブスクライブする {#subscribe-to-focus-bills-in-alibaba-cloud}
FinOps Open Cost and Usage Specification (FOCUS) 形式のコストレポートをサブスクライブし、Object Storage Service (OSS) バケットに配信します。

1. コストレポートを受け取るための OSS バケットを作成するか、既存のバケットを使用します。
2. [**Expenses and Costs**](経費とコスト) コンソールで [**Bills > Bill Subscription**](請求書 > 請求書サブスクリプション) に移動し、[**Create Bill Subscription**](請求書サブスクリプションの作成) をクリックします。
3. FOCUS 形式と利用可能なすべてのサブスクリプションフィールドを選択し、宛先として OSS バケットを選択します。
4. これが最初の OSS サブスクリプションである場合は、[**Authorize**](承認) をクリックしてサービスへのアクセスを許可します。

Alibaba Cloud は、当月のコストレポートを毎日再生成し、翌月 3 日の 12:00 に確定します。国際サイトでは、費用は米ドルで請求されます。

### Cloud Cost Management を有効にする {#enable-cloud-cost-management}
Alibaba Cloud 統合タイルで、Cloud Cost Management のトグルを有効にし、以下を入力します。
- FOCUS コストレポートが配信される OSS バケット名、リージョン、およびプレフィックスパス
- `ReadOnlyAccess` ポリシーがアタッチされた Resource Access Management (RAM) ユーザーの AccessKey ペア

### 履歴データ {#historical-data}

Datadog は、FOCUS コストレポートから最大 12 か月分の利用可能な履歴コストデータを自動的に取り込みます。

## コストタイプ {#cost-types}
取り込んだデータは、以下のコストタイプを使用して可視化できます。

| コストタイプ                                       | 説明 |
|-------------------------------------------------| ----------------------------------|
| `alibaba_cloud.cost.amortized`                            | 期間中の使用時点で割り当てられたリソースの合計コスト。コストには、該当するすべての割引が含まれます。|
| `alibaba_cloud.cost.ondemand`                             | パブリック割引とプライベート割引の適用前における、期間中のリソースの公開オンデマンド料金の合計。|
| `alibaba_cloud.usage`                                    | 期間中のリソースの使用量。|

### すぐに使えるタグ {#out-of-the-box-tags}
Datadogは、取り込まれたコストデータにすぐに使えるタグを追加し、コストのさらなる内訳と割り当てを支援します。これらのタグはFOCUSコストレポートから派生したもので、コストデータの発見と理解に役立ちます。

データのフィルタリングやグループ化には、以下のすぐに使えるタグが利用可能です。

| タグ名                         | タグの説明       |
| ---------------------------- | ----------------- |
| `billingaccountid`           | プロバイダーによって請求アカウントに割り当てられた識別子。|
| `billingaccountname`          | 請求アカウントに割り当てられた表示名です。|
| `billingcurrency`            | リソースまたはサービスの料金が請求された通貨を表す識別子です。|
| `chargecategory`              | 請求行における最上位の料金タイプです。|
| `chargedescription`                | 料金の目的と価格を説明する自己完結型の概要です。|
| `chargefrequency`  | 料金が発生する頻度を示すもので、定期的なものかどうかを特定し、将来の料金を予測するのに役立ちます。|
| `chargesubcategory`| 請求方法の性質に基づいた、料金のサブレベルの分類を表します。|
| `commitmentdiscountcategory`| コミットメント割引が使用量に基づいているか、コスト (支出) に基づいているかを示します。|
| `commitmentdiscountid`| プロバイダーによってコミットメント割引に割り当てられた識別子です。|
| `commitmentdiscountname`| コミットメント割引に割り当てられた表示名です。|
| `commitmentdiscounttype`| 適用されたコミットメント割引のタイプを識別するためにプロバイダーが割り当てた名前です。|
| `invoiceissuer` | 消費されたリソースまたはサービスの請求を担当するエンティティです。|
| `pricingcategory` | 使用時または購入時に料金に適用される料金モデルを説明します。|
| `pricingunit` | ブロック料金などの料金ルールの適用後に計測された使用量や購入数量をプロバイダーがどのように評価するかを示す、単価を決定するためのプロバイダー指定の測定単位です。|
| `providername` | リソースまたはサービスを購入可能にしたエンティティの名前です。|
| `publishername` | 購入されたリソースまたはサービスを生み出すエンティティの名前です。|
| `region` | リソースがプロビジョニングされる、またはサービスが提供される分離された地理的領域に対して、プロバイダーが割り当てた表示名です。|
| `resourceid` | プロバイダーによってリソースに割り当てられた識別子です。|
| `resourcename` | リソースに割り当てられた表示名です。|
| `resourcetype` | 料金が適用されるリソースの種類を説明します。|
| `servicecategory` | サービスの中心的な機能に基づく、サービスの最上位の分類です。|
| `servicename` | プロバイダーから購入できる提供サービス (例: クラウド仮想マシン、SaaS データベース、システムインテグレーターの専門サービス)。|
| `skuid` | 特定の SKU を表す、プロバイダーが指定した一意の識別子。|
| `subaccountid` | リソースまたはサービスのグループに割り当てられた ID で、アクセスやコスト、あるいはその両方を管理するためによく使用されます。|
| `subaccountname` | アクセスやコスト、あるいはその両方を管理するために、リソースまたはサービスのグループに割り当てられた名前。|
| `usageunit` | プロバイダーが計測された使用量や購入数量にどのように料金を設定するかを示す、プロバイダー指定の測定単位。|
| `x_instanceid` | 料金に関連付けられたリソースのインスタンス識別子。|

## 関連資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/cost/setup