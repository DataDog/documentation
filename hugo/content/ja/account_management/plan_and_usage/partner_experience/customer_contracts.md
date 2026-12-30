---
description: Datadog 管理組織から、経常収益、更新日、ドローダウン残高、請求書、コスト可視化ステータスなど、エンド顧客の契約ポートフォリオを表示します。
further_reading:
- link: /account_management/plan_and_usage/partner_experience/customer_pricing/
  tag: ドキュメント
  text: '[Customer Pricing](顧客向け料金設定)'
- link: /account_management/plan_and_usage/bill_overview/partner_purchased_cost_visibility/
  tag: ドキュメント
  text: パートナー経由で購入する顧客向けのコスト可視化
- link: /account_management/plan_and_usage/partner_experience/
  tag: ドキュメント
  text: パートナー向けのプランと利用状況の確認
title: '[Customer Contracts](顧客契約)'
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">[Customer Contracts] は、選択された <a href="/getting_started/site">Datadog サイト</a>では利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Customer Contracts][1] ページでは、Datadog パートナーが経常収益、更新日、請求書、コスト可視化ステータスなど、エンド顧客の契約ポートフォリオを一元的に表示できます。ページ上部のサマリータイルには、更新予定の契約数、コスト可視化機能を使用する前に料金の入力が必要な顧客数、および期限切れの請求書の件数と合計金額が表示されます。

{{< img src="account_management/plan_and_usage/customer-contracts-overview.png" alt="顧客の表の上に、更新、コスト可視化、期限切れの請求書のサマリータイルが表示されている [Customer Contracts] ページ。" >}}

**注**: このページのデータは 30 分ごとに更新されます。

## 前提条件 {#prerequisites}

[Customer Contracts] を使用するには、以下が必要です。

- Datadog 管理組織。お持ちでない場合は、Datadog パートナーチームにお問い合わせください。
- 管理組織における [Billing Read](請求情報の閲覧) (`billing_read`) 権限。この権限を持つユーザーは、ページ上のすべての情報を表示できます。権限の管理については、[ロールベースのアクセス制御][4]を参照します。

## [Customer Contracts] へのアクセス {#access-customer-contracts}

1. Datadog 管理組織にログインします。
2. [{{< ui >}}Plan & Usage{{< /ui >}} > {{< ui >}}Customer Contracts{{< /ui >}}][1] に移動します。

## 顧客テーブル {#customer-table}

顧客テーブルには、管理組織下のすべての顧客が一覧表示されます。顧客を選択して、その契約詳細パネルを開きます。

| 列 | 説明 |
|---|---|
| {{< ui >}}Customer{{< /ui >}} | エンド顧客の名前 |
| {{< ui >}}CMRR{{< /ui >}} | 契約の月次経常収益 |
| {{< ui >}}UMRR{{< /ui >}} | 契約上のコミットメントではなく、顧客の従量制の使用量に基づく月次経常収益 |
| {{< ui >}}Overdue Balance{{< /ui >}} | 支払期日を過ぎた顧客の請求書の合計金額 |
| {{< ui >}}Cost Visibility{{< /ui >}} | 顧客が Datadog のコストを確認できるかどうか。[コスト可視化ステータスの確認](#check-cost-visibility-status)を参照してください。|
| {{< ui >}}Contract Status{{< /ui >}} | 契約が有効か、更新日が近いか、期限切れか|

検索ボックスを使用して特定の顧客を検索するか、{{< ui >}}Cost Visibility{{< /ui >}}または{{< ui >}}Contract Status{{< /ui >}}でテーブルをフィルタリングします。

## 更新の追跡 {#track-renewals}

顧客テーブルには各顧客の契約ステータスが表示されるため、どの契約が更新日に近づいているか、どの契約がすでに期限を過ぎているかを確認できます。{{< ui >}}Contract Status{{< /ui >}}で並べ替えまたはフィルタリングを行い、最も緊急度の高い契約を上位に表示します。

{{< img src="account_management/plan_and_usage/customer-contracts-renewals.png" alt="契約ステータスで並べ替えられた顧客テーブル。期限切れおよび期限切れ間近の契約が表示されています。" >}}

## 契約詳細の確認 {#review-contract-details}

顧客を選択して、その契約詳細パネルを開きます。{{< ui >}}Current Contract{{< /ui >}}タブには以下が表示されます: 

- {{< ui >}}Spend Overview{{< /ui >}}: 前月の CMRR(Contract Monthly Recurring Revenue)、前月の UMRR(Usage Monthly Recurring Revenue)、および契約利用率。
- {{< ui >}}Contract Info{{< /ui >}}: 影響ステータス ([Influenced](影響あり) または [Not Influenced](影響なし))、契約開始日、および契約終了日。
- {{< ui >}}Drawdown Depletion{{< /ui >}}: 総コミットメント、現在までの利用額、残高、予測合計、予測超過額、および契約終了日と比較した予測枯渇日。このセクションは、顧客の利用によって契約期間中にコミットされた資金プールが減少するドローダウン契約の場合にのみ表示されます。

{{< img src="account_management/plan_and_usage/customer-contracts-detail.png" alt="利用額の概要、ドローダウンの残高枯渇を示す進捗バー、および契約情報サイドバーを表示する顧客の契約詳細パネル。" >}}

[Customer Pricing][2] ページに移動する代わりに、このパネルの {{< ui >}}Custom Pricing Configuration{{< /ui >}} タブから顧客の料金を設定できます。

## 請求書の監視{#monitor-invoices}

契約詳細パネルの {{< ui >}}Invoices{{< /ui >}} タブには、その顧客のすべての請求書が、発行日、期日、金額、および支払ステータスとともに一覧表示されます。このタブから任意の請求書の PDF を開きます。各顧客の延滞残高はメインの顧客テーブルにも表示され、ページ上部のサマリータイルには、ポートフォリオ全体の延滞請求書の件数と合計金額が表示されます。

**注**: 支払ステータスは、その顧客の利用分に対する Datadog の請求書を支払ったかどうかを示します。エンド顧客があなたに支払ったかどうかは追跡されません。

{{< img src="account_management/plan_and_usage/customer-contracts-invoices.png" alt="発行日、期日、金額、支払ステータス、および PDF を表示するためのリンクを含む請求書が一覧表示された、契約詳細パネルの請求書タブ。" >}}

## コスト可視化ステータスの確認 {#check-cost-visibility-status}

エンド顧客は、公開された料金に基づいて計算された当月の推定 Datadog コストと過去の Datadog コストを、自身の Datadog 組織で確認できます。{{< ui >}}Cost Visibility{{< /ui >}}列には、各顧客の状況が表示されます。

- {{< ui >}}Enabled{{< /ui >}}: 顧客は自身の組織内で Datadog コストを確認できます。
- {{< ui >}}Not configured{{< /ui >}}: この顧客向けの料金はまだ公開していません。
- {{< ui >}}Update needed{{< /ui >}}: 顧客の契約が変更されたため、公開されている料金の更新が必要です。

ページ上部の{{< ui >}}Cost Visibility Action Needed{{< /ui >}}タイルには、{{< ui >}}Not configured{{< /ui >}}および{{< ui >}}Update needed{{< /ui >}}の状態にある顧客数が表示されます。

料金を公開または更新するには、[Customer Pricing][2] を参照します。顧客にこの機能を説明するには、[パートナー経由で購入する顧客向けのコスト可視化][3]を共有します。

{{< img src="account_management/plan_and_usage/customer-contracts-cost-visibility.png" alt="[Cost Visibility](コスト可視化) 列が強調表示された顧客テーブル。[Enabled](有効) または [Update needed](更新が必要) と表示された顧客が示されています。" >}}

## アカウントの連絡先を検索{#find-account-contacts}

契約詳細パネルの {{< ui >}}Contacts{{< /ui >}} セクションには、アカウント固有の質問に対応する Datadog カスタマーサクセスマネージャー (CSM)、Datadog アカウントエグゼクティブ (AE)、パートナーセールスマネージャーに加え、顧客の請求書を受け取る請求担当者が記載されています。

{{< img src="account_management/plan_and_usage/customer-contracts-contacts.png" alt="Datadog CSM、Datadog AE、請求担当者、およびパートナーセールスマネージャーが記載された契約詳細パネルの連絡先セクション。" >}}

## 詳細資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/billing/customer-contracts
[2]: /ja/account_management/plan_and_usage/partner_experience/customer_pricing/
[3]: /ja/account_management/plan_and_usage/bill_overview/partner_purchased_cost_visibility/
[4]: /ja/account_management/rbac/