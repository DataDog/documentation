---
description: Datadogパートナーが、Datadog管理組織から顧客組織全体のコストと使用量のデータを表示するために、Plan and Usageページを使用する方法を説明します。
further_reading:
- link: https://docs.datadoghq.com/account_management/plan_and_usage/
  tag: ドキュメント
  text: プランと使用量
- link: https://docs.datadoghq.com/account_management/plan_and_usage/cost_details/
  tag: ドキュメント
  text: コスト詳細
- link: https://docs.datadoghq.com/account_management/plan_and_usage/usage_details/
  tag: ドキュメント
  text: 使用量の詳細
- link: https://docs.datadoghq.com/api/latest/usage-metering/
  tag: ドキュメント
  text: Usage Metering API
- link: https://docs.datadoghq.com/account_management/plan_and_usage/partner_experience/customer_pricing/
  tag: ドキュメント
  text: Customer Pricing
title: パートナー向けプランと使用量エクスペリエンス
---
Datadogパートナーには、複数の顧客組織の管理向けに設計されたPlan & Usageページが表示されます。このページでは、**Datadog管理組織**からUIを表示するパートナー向けのPlan & Usageについて説明します。

## 前提条件 {#prerequisites}

パートナー向けのPlan & Usageにアクセスするには、組織がDatadog管理組織である必要があります。これは、パートナーが顧客アカウントを管理できるよう、Datadogがプロビジョニングする最上位の組織です。組織がDatadogパートナープログラムを通じて設定され、その下で顧客組織を管理している場合、Datadog管理組織を使用しています。確認するには、Datadogと複数の契約を結んでおり、すべての契約にわたるコストと使用量の統合データをPlan & Usageで表示できることを確認してください。

**注**：Datadogパートナー自身ではなく、その*顧客*である場合は、標準のPlan & Usageを利用できます。パートナーとの価格設定契約によっては、コストデータが表示されず、使用量データのみが表示される場合があります。詳細は[Plan & Usage][1]を参照してください。

パートナーが「プランと使用量」データを表示するには、**Datadog Admin**ロール、または`billing_read`および`usage_read`権限を持つカスタムロールが必要です。これらは、直接の顧客に必要とされる権限と同じです。

## 概要 {#overview}

Datadog管理組織からPlan & Usageにアクセスするパートナーは、すべての顧客組織のコストと使用量のデータを表示できます。パートナー向けの表示では、**Usage & Cost**タブのみを利用できます。Plan、Billing History、Usage Notificationsタブは表示されません。

### Cost Details {#cost-details}

すべての顧客組織の推定コスト、過去のコスト、予測コストデータを一元的に表示します。パートナーは、全顧客の合計を表示したり、顧客組織、製品、アカウントごとにグループ化やフィルタリングを行ったりできます。詳細なドキュメントについては、[Cost Details][2]を参照してください。

{{< img src="account_management/plan_and_usage/partner-cost-details.png" alt="顧客組織全体の推定コストと予測コスト、累積コストの内訳グラフ、および顧客ごとのコストテーブルを表示するDatadog管理組織のCost Summaryページ。" >}}

### Usage Details {#usage-details}

すべての顧客組織の使用量データを一元的に表示します。パートナーは、全顧客の合計を表示したり、顧客組織、製品、アカウントごとにグループ化やフィルタリングを行ったりできます。詳細なドキュメントについては、[Usage Details][3]を参照してください。

{{< img src="account_management/plan_and_usage/partner-usage-details-v2.png" alt="顧客組織全体の使用量データを表示する、Datadog管理組織のUsage Summaryページ。" >}}

## パートナー専用機能 {#partner-only-features}

以下の機能は、Datadog管理組織からPlan & Usageを表示するパートナーのみが利用できます。

### Customer Pricing {#customer-pricing}

顧客固有の料金を設定することで、リセラー顧客が自身の組織で推定 Datadog コストを確認できるようにします。設定手順については、[Customer Pricing][12]を参照してください。

## 機能の利用可否 {#feature-availability}

次のテーブルは、Plan & Usageの各機能について、直接の顧客とDatadog管理組織から表示するパートナーそれぞれの利用可否を示しています。

| 機能 | 直接の顧客 | パートナー | 備考 |
|---|---|---|---|
| Cost Summary | {{< X >}} | {{< X >}} |  |
| Projected costs | {{< X >}} | {{< X >}} |  |
| Usage summary | {{< X >}} | {{< X >}} |  |
| コストと使用量のAPIエンドポイント | {{< X >}} | {{< X >}} | 完全なリストについては、[サポートされている API エンドポイント](#supported-api-endpoints)を参照してください |
| [Customer Pricing][12] | | {{< X >}} | パートナー専用。リセラー顧客のコスト可視化を有効にします |
| コスト配分 | {{< X >}} |  | 個別の顧客組織は、自身の[Plan & Usage][1]ページからコスト配分にアクセスできます |
| 使用量の配分 | {{< X >}} |  | 個別の顧客組織は、自身の[Plan & Usage][1]ページから使用量の配分にアクセスできます |
| 製品固有の使用状況テーブル（例：Custom Metrics、インデックス別のログ使用状況） | {{< X >}} |  | 個別の顧客組織は、自身の[Usage Details][3]ページからこれらのテーブルを表示できます |
| Cloud Cost ManagementにおけるDatadogのコスト | {{< X >}} |  | 個別の顧客組織は、自身のCloud Cost Managementページから[Datadog Costs](/cloud_cost_management/datadog_costs/)にアクセスできます |
| PlanタブとBilling Historyタブ | {{< X >}} |  | 個別の顧客組織は、自身の[Plan & Usage][1]ページからPlanタブとBilling Historyタブにアクセスできます |
| [Bill Overview][4] | {{< X >}} |  | Datadog管理組織レベルでは利用できません |
| Usage Notificationsタブ | {{< X >}} |  | 個別の顧客組織は、自身の[Plan & Usage][1]ページからUsage Notificationsを設定できます |

## サポートされているAPIエンドポイント{#supported-api-endpoints}

パートナーは、以下の[Usage Metering API][5]エンドポイントを通じて、コストと使用量のデータにプログラムからアクセスすることもできます。

| エンドポイント                                     | 説明                                              |
|----------------------------------------------|----------------------------------------------------------|
| [アカウント全体の概算コストを取得][6]  | 当月の概算コストデータを取得します       |
| [アカウント全体の請求対象の使用量を取得][7]  | 請求対象の使用量の概要を取得します                        |
| [製品ファミリー別の時間単位の使用量を取得][8]      | 製品ファミリー別に内訳された時間単位の使用量データを取得します |
| [アカウント全体の履歴コストを取得][9] | 過去数か月の履歴コストデータを取得します        |
| [アカウント全体の予測コストを取得][10] | 月末の予測コストデータを取得します                |
| [アカウント全体の使用量を取得][11]          | アカウント全体の使用量の概要データを取得します          |

## 参考資料{#further-reading}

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