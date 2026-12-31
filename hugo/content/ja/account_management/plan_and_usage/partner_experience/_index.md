---
description: Datadog パートナーが Datadog 管理組織から [Plan and Usage](プランと使用量) ページを使用して、顧客組織全体のコストと使用量のデータを表示する方法を説明します。
further_reading:
- link: https://docs.datadoghq.com/account_management/plan_and_usage/
  tag: ドキュメント
  text: プランと使用量
- link: https://docs.datadoghq.com/account_management/plan_and_usage/cost_details/
  tag: ドキュメント
  text: コストの詳細
- link: https://docs.datadoghq.com/account_management/plan_and_usage/usage_details/
  tag: ドキュメント
  text: 使用量の詳細
- link: https://docs.datadoghq.com/api/latest/usage-metering/
  tag: ドキュメント
  text: 使用量計測API
- link: https://docs.datadoghq.com/account_management/plan_and_usage/partner_experience/customer_pricing/
  tag: ドキュメント
  text: 顧客向け価格設定
- link: https://docs.datadoghq.com/account_management/plan_and_usage/partner_experience/customer_contracts/
  tag: ドキュメント
  text: 顧客契約
title: パートナー向けのプランと使用量エクスペリエンス
---
Datadog パートナーには、複数の顧客組織の管理向けに設計された [Plan & Usage](プランと使用量) ページのカスタマイズ版が表示されます。このページでは、**Datadog 管理組織**から UI を表示するパートナー向けの [Plan & Usage] エクスペリエンスについて説明します。

## 前提条件{#prerequisites}

パートナー向けの [Plan & Usage] エクスペリエンスにアクセスするには、組織が Datadog 管理組織、つまりパートナーが顧客アカウントを管理できるよう Datadog がプロビジョニングする最上位の組織である必要があります。組織が Datadog Partner Program を通じて設定され、その下で顧客組織を管理している場合は、Datadog 管理組織を使用しています。確認するには、Datadog との契約が複数あり、[Plan & Usage] ですべての契約にわたる統合されたコストと使用量のデータを表示できることを確認します。

**注**: Datadog パートナーの*顧客*(パートナー自身ではなく)である場合、標準の [Plan & Usage] エクスペリエンスを利用できます。パートナーとの価格設定の取り決めによっては、コストデータが表示されず、使用量データのみが表示される場合があります。詳細については、[Plan & Usage][1] を参照します。

パートナーが [Plan & Usage] のデータを表示するには、**Datadog Admin** ロール、または `billing_read` と `usage_read` の権限を持つカスタムロールが必要です。これらは、直接の顧客に必要とされる権限と同じです。

## 概要 {#overview}

Datadog 管理組織から [Plan & Usage] にアクセスするパートナーは、すべての顧客組織のコストと使用量のデータを確認できます。パートナービューには、[**Usage & Cost**] タブに加え、パートナー専用の [**Customer Pricing**] タブと [**Customer Contracts**] タブが表示されます。[Plan](プラン)、[Billing History](請求履歴)、[Usage Notifications](使用量通知) の各タブは表示されません。

### コストの詳細 {#cost-details}

すべての顧客組織の推定コスト、過去のコスト、予測コストデータを一元的に表示します。パートナーは、全顧客の合計を確認したり、顧客組織、製品、アカウントごとにグループ化やフィルタリングを行ったりできます。詳細なドキュメントについては、[Cost Details][2] を参照します。

{{< img src="account_management/plan_and_usage/partner-cost-details.png" alt="顧客組織全体の推定コストと予測コストを、累積コストの内訳グラフと顧客別コスト表とともに表示する [Cost Summary](コストサマリー) ページ。" >}}

### 使用量の詳細 {#usage-details}

すべての顧客組織の使用量データを一元的に表示します。パートナーは、全顧客の合計を確認したり、顧客組織、製品、アカウントごとにグループ化やフィルタリングを行ったりできます。詳細なドキュメントについては、[使用量の詳細][3] を参照します。

{{< img src="account_management/plan_and_usage/partner-usage-details-v2.png" alt="顧客組織全体の使用量データを示す Datadog 管理組織向けの使用量サマリーページ。" >}}

## パートナー専用機能 {#partner-only-features}

以下の機能は、Datadog 管理組織から [Plan & Usage] を表示するパートナーのみが利用できます。

### 顧客向け価格設定 {#customer-pricing}

顧客ごとの料金を設定し、リセラーの顧客が自身の組織で Datadog の推定コストを確認できるようにします。設定手順については、[顧客向け価格設定][12] を参照します。

### 顧客契約 {#customer-contracts}

経常収益、更新日、ドローダウン残高、請求書、コスト可視化ステータス、アカウント担当者など、エンド顧客の契約ポートフォリオを一元的に表示します。[顧客契約][13] を参照します。

## 機能の利用可否 {#feature-availability}

以下の表は、[Plan & Usage] の各機能と、直接の顧客および Datadog 管理組織から表示するパートナーが利用できるかどうかを示しています。

| 機能 | 直接の顧客 | パートナー | 備考 |
|---|---|---|---|
| コストサマリー | {{< X >}} | {{< X >}} |  |
| 予測コスト | {{< X >}} | {{< X >}} |  |
| 使用量サマリー | {{< X >}} | {{< X >}} |  |
| コストと使用量の API エンドポイント | {{< X >}} | {{< X >}} | 全一覧については、[サポートされている API エンドポイント](#supported-api-endpoints)を参照します |
| [顧客向け価格設定][12] | | {{< X >}} | パートナー限定。リセラーの顧客に対するコストの可視化を有効にします |
| [Customer Contracts][13] | | {{< X >}} | パートナー限定。契約ポートフォリオ、更新、請求書、およびアカウントの連絡先 |
| コスト配分 | {{< X >}} |  | 個別の顧客組織は、自身の [Plan & Usage][1] ページからコスト配分にアクセスできます |
| 使用量の帰属 | {{< X >}} |  | 個別の顧客組織は、自身の [Plan & Usage][1] ページから使用量の帰属情報にアクセスできます |
| 製品別の使用量テーブル(例: カスタムメトリクス、インデックス別のログ使用量) | {{< X >}} |  | 個別の顧客組織は、自身の [使用量の詳細][3] ページでこれらの表を表示できます |
| Cloud Cost Management における Datadog のコスト | {{< X >}} |  | 個別の顧客組織は、自身の Cloud Cost Management ページから [Datadog Costs](/cloud_cost_management/datadog_costs/) にアクセスできます |
| [Plan] および [Billing History] タブ | {{< X >}} |  | 個別の顧客組織は、自身の [Plan & Usage][1] ページから [Plan] および [Billing History] タブにアクセスできます |
| [Bill Overview][4] | {{< X >}} |  | Datadog 管理組織レベルでは利用できません |
| [Usage Notifications] タブ | {{< X >}} |  | 個別の顧客組織は、自身の [Plan & Usage][1] ページから使用量通知を設定できます |

## サポートされている API エンドポイント {#supported-api-endpoints}

パートナーは、以下の [Usage Metering API][5] エンドポイントを通じて、プログラムからコストと使用量のデータにアクセスすることもできます。

| エンドポイント                                     | 説明                                              |
|----------------------------------------------|----------------------------------------------------------|
| [アカウント全体の推定コストを取得][6]  | 当月の推定コストデータを取得します       |
| [アカウント全体の課金対象使用量を取得][7]  | 課金対象使用量の概要を取得します                        |
| [製品ファミリー別の時間単位の使用量を取得][8]      | 製品ファミリー別に分類された時間単位の使用量データを取得します |
| [アカウント全体の過去のコストを取得][9] | 過去の月のコストデータを取得します        |
| [アカウント全体の予測コストを取得][10] | 月末の予測コストデータを取得します                |
| [アカウント全体の使用量を取得][11]          | アカウント全体の使用量の概要データを取得します          |

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/plan_and_usage/
[2]: /ja/account_management/plan_and_usage/cost_details/
[3]: /ja/account_management/plan_and_usage/usage_details/
[4]: /ja/account_management/plan_and_usage/bill_overview/
[5]: /ja/api/latest/usage-metering/
[6]: /ja/api/latest/usage-metering/#get-estimated-cost-across-your-account
[7]: /ja/api/latest/usage-metering/#get-billable-usage-across-your-account
[8]: /ja/api/latest/usage-metering/#get-hourly-usage-by-product-family
[9]: /ja/api/latest/usage-metering/#get-historical-cost-across-your-account
[10]: /ja/api/latest/usage-metering/#get-projected-cost-across-your-account
[11]: /ja/api/latest/usage-metering/#get-usage-across-your-account
[12]: /ja/account_management/plan_and_usage/partner_experience/customer_pricing/
[13]: /ja/account_management/plan_and_usage/partner_experience/customer_contracts/