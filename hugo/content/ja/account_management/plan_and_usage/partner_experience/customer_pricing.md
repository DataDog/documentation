---
description: Datadog で顧客がコストを確認できるようにするには、[Customer Pricing](顧客価格設定) ページから顧客ごとの価格を設定します。
further_reading:
- link: /partners/multi_tenant_billing/
  tag: ドキュメント
  text: マルチテナント使用量の計測と請求
- link: /account_management/plan_and_usage/bill_overview/partner_purchased_cost_visibility/
  tag: ドキュメント
  text: パートナー経由で購入する顧客向けのコスト可視化
- link: /account_management/plan_and_usage/partner_experience/
  tag: ドキュメント
  text: パートナー向けのプランと使用状況の確認
- link: /account_management/plan_and_usage/bill_overview/
  tag: ドキュメント
  text: 請求の概要
title: Customer Pricing
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">選択した <a href="/getting_started/site">Datadog サイト</a> では、Customer Pricing を利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Customer Pricing][2] ページでは、パートナーが顧客ごとの料金を設定し、再販先の顧客がコストを確認できるようにします。料金の設定は顧客ごとに一度行えばよく、価格はいつでも更新できます。顧客側での利用体験について知りたい場合や、顧客と共有できる資料を探している場合は、[パートナー経由で購入する顧客向けのコスト可視化][1] を参照します。

## 前提条件 {#prerequisites}

顧客の価格を設定するには、以下が必要です。

- [Multi-Tenant Usage Metering and Billing][3] プログラムを通じて申請できる Datadog 管理組織。
- Billing Edit (`billing_edit`) 権限。Billing Read (`billing_read`) 権限のみを持つユーザーは、保存または公開された顧客の料金を表示できますが、編集はできません。

## 顧客の価格を設定する {#set-up-customer-pricing}

1. Datadog 管理組織にログインします。
1. [{{< ui >}}Plan & Usage{{< /ui >}} > {{< ui >}}Customer Pricing{{< /ui >}}][2] に移動します。
   {{< img src="account_management/plan_and_usage/customer-pricing-nav.png" alt="[Plan & Usage](プランと使用状況) セクションの [Customer Pricing] タブ。" >}}
1. ドロップダウンから顧客を選択します。対象となる再販契約を結んでいる顧客のみが一覧表示されます。
   {{< img src="account_management/plan_and_usage/customer-pricing-select-customer.png" alt="再販先の顧客を一覧表示する顧客選択ドロップダウン。" >}}
1. 表で顧客の契約製品と対応するパートナー価格を確認します。
1. {{< ui >}}Edit{{< /ui >}} をクリックし、各契約製品の顧客価格を入力します。価格は一括、個別、またはその両方を組み合わせて編集できます。
   {{< img src="account_management/plan_and_usage/customer-pricing-edit-bulk.png" alt="顧客の契約製品に対する一括価格編集コントロール。" >}}
   {{< img src="account_management/plan_and_usage/customer-pricing-edit-individual.png" alt="各契約製品の下書き価格を入力する個別のフィールド。" >}}
1. 顧客の契約に含まれていない製品のデフォルト価格設定ルールを設定します。
    - デフォルトでは、契約外製品のオンデマンド料金は Datadog のリスト価格に設定されています。代わりにパートナー価格に一定の割合を上乗せし、必要に応じて上乗せ後の料金の上限を Datadog のリスト価格に設定できます。
   {{< img src="account_management/plan_and_usage/customer-pricing-default-rule.png" alt="契約対象外の製品のデフォルト価格設定ルールの構成。" >}}
1. {{< ui >}}Save{{< /ui >}} をクリックして下書きを保存します。下書きは、Datadog 管理組織内でのみ表示されます。
1. 入力内容を確認し、{{< ui >}}Publish{{< /ui >}} をクリックします。

公開後、24 時間以内にその顧客のコスト可視化が有効になります。その後、顧客は使用量とパートナーが設定した料金に基づいて、自身の Datadog 組織で推定コストと過去のコストを確認できます。公開された価格は、新規契約であれ既存契約の条件変更であれ、顧客の契約に対する直近の変更時点から有効になります。

## 価格を更新{#update-pricing}

公開後に顧客の料金を変更するには、{{< ui >}}Customer Pricing{{< /ui >}} ページに戻って値を編集し、再公開します。更新が顧客に表示されるまで、最大 24 時間かかる場合があります。

## 制限事項 {#limitations}

顧客のドロップダウンに表示されるには、その顧客が対象となる再販契約を結んでいる必要があります。Customer Pricing は、以下の契約タイプをサポートしていません: 

- **従来のマネージドサービスプロバイダー (MSP) 契約**。1 つの契約で多数の顧客を対象とします。
- **ドローダウン契約のないクラウドマーケットプレイス契約**。AWS、Google Cloud、または Azure Marketplace を通じて購入する顧客が対象です。
- **顧客が同時に 2 つのチャネルパートナーを通じて調達する契約。**例: Datadog からパートナー 1、パートナー 2 を経由して顧客へ。

機能の利用可否やコストの精度に関する注意点を含む制限事項の全リストについては、[パートナー経由で購入する顧客向けのコスト可視化][1] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/plan_and_usage/bill_overview/partner_purchased_cost_visibility/
[2]: https://app.datadoghq.com/billing/customer-pricing
[3]: /ja/partners/multi_tenant_billing/#requesting-an-admin-org