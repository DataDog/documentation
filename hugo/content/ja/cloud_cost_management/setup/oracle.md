---
aliases:
- /ja/cloud_cost_management/oracle/
further_reading:
- link: /cloud_cost_management/
  tag: ドキュメント
  text: クラウドコスト管理
- link: /cloud_cost_management/setup/aws
  tag: ドキュメント
  text: AWS の請求内容に関するインサイトを得る
- link: /cloud_cost_management/azure
  tag: ドキュメント
  text: Azure の請求内容に関するインサイトを得る
- link: /cloud_cost_management/setup/google_cloud
  tag: ドキュメント
  text: Google Cloud の請求内容に関するインサイトを得る
- link: https://www.datadoghq.com/blog/monitor-oracle-ai-database-across-clouds/
  tag: ブログ
  text: Datadog で複数のクラウドにまたがる Oracle AI Database を監視する
title: Oracle
---
## 概要 {#overview}

Datadog で Oracle Cloud Infrastructure (OCI) の Cloud Cost Management を設定するには、以下の手順に従います。
1. OCI テナンシーを所有していること
2. Datadog に [OCI インテグレーション][1] がインストールされていること

## セットアップ {#setup}

### OCI インテグレーションを設定する {#configure-the-oci-integration}
[Setup & Configuration][2] (セットアップと構成) に移動し、OCI アカウントを追加して、親テナンシーの OCI インテグレーションを設定する手順に従います。

**注**: OCI インテグレーションが QuickStart メソッドを使用せずに作成された場合は、[ドキュメント][3] に従って QuickStart 移行を行う必要があります。

### Cloud Cost Management を有効にする {#enable-cloud-cost-management}
インテグレーションが作成されたら、Cloud Cost Management のトグルを有効にします。

{{< img src="cloud_cost/oci/oci_ccm_enablement.png" alt="Cloud Cost Management を有効にするためのトグル" style="width:100%;" >}}

### 履歴データの取得 {#getting-historical-data}

Oracle Cloud Infrastructure は、コストレポートを 1 年間保持します。Cloud Cost Management を有効にすると、Datadog は保持されているこれらのレポートから、利用可能な最大 15 か月分の過去のコストデータを自動的に取り込みます (Oracle の保持期間に基づき最大 1 年分)。

Oracle は、コストレポートに既に保持されているデータを超えて、追加の過去データをバックフィルするプロセスを提供していません。

## コストタイプ {#cost-types}
取り込まれたデータは、以下のコストタイプを使用して可視化できます。

| コストタイプ                                       | 説明 |
|-------------------------------------------------| ----------------------------------|
| `oci.cost.amortized`                            | 期間中の使用時点でリソースに割り当てられたコストの合計。コストには、適用されるすべての割引が含まれます。|
| `oci.cost.ondemand`                             | 期間中のリソースについて、公開割引および非公開割引が適用される前の公開オンデマンド価格に基づく総コスト。|

### すぐに使えるタグ {#out-of-the-box-tags}
Datadog は、取り込まれたコストデータにすぐに使えるタグを追加し、コストのさらなる内訳と割り当てを支援します。これらのタグは [FOCUS コストエクスポート][4] に基づいており、コストデータを見つけて理解しやすくします。

データのフィルタリングとグループ化には、以下のすぐに使えるタグを使用できます: 

| タグ名                         | タグの説明       |
| ---------------------------- | ----------------- |
| `availabilityzone`             | 高可用性と耐障害性を提供するリージョン内の、物理的に分離および隔離された領域に対してプロバイダーが割り当てた識別子。|
| `billingaccountid`           | プロバイダーによって請求アカウントに割り当てられた識別子。|
| `billingaccountname`          | 請求アカウントに割り当てられた表示名。|
| `billingcurrency`            | リソースまたはサービスの料金が請求された通貨を表す識別子。|
| `chargecategory`              | 請求行における最上位の料金タイプ。|
| `chargedescription`                | 料金の目的と価格を説明する自己完結型の概要。|
| `chargefrequency`  | 料金の発生頻度を示す指標で、定期的な料金かどうかの判断や将来の料金の予測に役立ちます。|
| `chargesubcategory`| 請求方法の性質に基づいた、料金のサブレベル分類を表します。|
| `commitmentdiscountcategory`| 利用枠が予約されていたものの、使用されなかったかどうか。|
| `commitmentdiscountid`| プロバイダーによってコミットメント割引に割り当てられた識別子です。|
| `commitmentdiscountname`| コミットメント割引に割り当てられた表示名です。|
| `commitmentdiscounttype`| 適用されたコミットメント割引の種類を特定するためにプロバイダーが割り当てた名前です。|
| `invoiceissuer` | 消費されたリソースやサービスに対して請求を行う責任を負う事業体です。|
| `pricingcategory` | 使用時または購入時に料金に適用される価格モデルを説明します。|
| `pricingunit` | 単価を決定するためのプロバイダー指定の測定単位であり、ブロック価格設定などの価格設定ルールを適用した後、測定された使用量や購入数量に対してプロバイダーがどのように料金を算定するかを示します。|
| `providername` | リソースやサービスを購入可能にした事業体の名前です。|
| `publishername` | 購入されたリソースやサービスを生成する事業体の名前です。|
| `region` | リソースがプロビジョニングされる、またはサービスが提供される分離された地理的領域に対して、プロバイダーが割り当てた表示名です。|
| `resourceid` | プロバイダーによってリソースに割り当てられた識別子です。|
| `resourcename` | リソースに割り当てられた表示名です。|
| `resourcetype` | 料金が適用されるリソースの種類を説明します。|
| `servicecategory` | サービスの中心的な機能に基づく、サービスの最上位レベルの分類です。|
| `servicename` | プロバイダーから購入できる製品やサービス (例: クラウド仮想マシン、SaaS データベース、システムインテグレーターによるプロフェッショナルサービス) です。|
| `skuid` | 特定の SKU を表す、プロバイダーが指定した一意の識別子です。|
| `skupriceid` | 使用または購入されたリソースやサービスに関連付けられた、特定の SKU 価格を表すプロバイダー指定の一意の識別子です。|
| `subaccountid` | リソースやサービスのグループに割り当てられた ID で、アクセスやコストの管理によく使用されます。|
| `subaccountname` | リソースまたはサービスのグループに割り当てられた名前で、アクセスやコストの管理によく使用されます。|
| `usageunit` | プロバイダーが指定する測定単位で、測定された使用量や購入数量に対してプロバイダーがどのように料金を算定するかを示します。|


#### コストとオブザーバビリティの相関関係 {#cost-and-observability-correlation}

オブザーバビリティデータのコンテキストでコストを表示することは、インフラストラクチャの変更がコストにどのような影響を与えるかを理解し、コストが変化する理由を特定し、コストとパフォーマンスの両面でインフラストラクチャを最適化するために重要です。

Datadog は、主要な OCI 製品のコストデータに関するリソース識別タグを更新し、オブザーバビリティメトリクスとコストメトリクスの相関付けを簡素化します。例えば、各 Compute インスタンスのコストと使用率を表示するには、`oci.cost.amortized`、`oci.computeagent.cpu_utilization`、および `oci.computeagent.memory_utilization` (またはその他の Compute メトリクス) を使用してテーブルを作成し、`host` でグループ化します。Object Storage の使用量とコストを並べて表示するには、`oci.objectstorage.stored_bytes` と `oci.cost.amortized` をグラフ化し、`name` でグループ化します。

以下のすぐに使えるタグが利用可能です。
| OCI 製品        | タグ                        |
| -------------------| ----------------------------- |
| Compute            | `host`                        |
| Object Storage     | `name`                        |

さらに、Datadog では多くのオブザーバビリティメトリクスで使用できる以下のタグを提供しています。例えば、コンパートメントごとの OCI Functions のコストと実行時間を表示するには、`oci.cost.amortized` と `oci.faas.function_execution_duration` を使用してテーブルを作成し、`compartment_id` でグループ化します。
| タグ名                         | タグの説明       |
| ---------------------------- | ----------------- |
| `compartment_id`             | コンパートメントの識別子 (OCID (Oracle Cloud Identifier))。|
| `compartment_name`           | コンパートメントの名前。|
| `tenancy_ocid`          | OCI テナントの識別子 (OCID)。|
| `tenancy_name`            | OCI (Oracle Cloud Infrastructure) テナントの名前。|
| `resource_id`              | プロバイダーによってリソースに割り当てられた識別子。|
| `resource_type`                | 課金対象となるリソースの種類を説明します。|
| `dd_resource_key`  | リソースの正規クラウドリソース識別子 (CCRID)。OCI の OCID (Oracle Cloud Identifier) と同じです。|

### コンテナのコスト配分 {#container-cost-allocation}
コンテナのコスト配分は、OCI では利用できません。詳細については、[コンテナのコスト配分][5]を参照します。

## 詳細情報 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/oracle-cloud-infrastructure/
[2]: https://app.datadoghq.com/cost/setup
[3]: /ja/integrations/oracle-cloud-infrastructure/?tab=createvcnrecommended#oci-integration-manual-to-quickstart-migration
[4]: https://docs.oracle.com/en-us/iaas/Content/Billing/Concepts/costusagereportsoverview.htm
[5]: /ja/cloud_cost_management/allocation/container_cost_allocation/