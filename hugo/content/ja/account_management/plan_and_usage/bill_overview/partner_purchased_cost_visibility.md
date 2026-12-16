---
description: パートナー経由で Datadog を購入した場合は、[Bill Overview](請求概要) で、月間累計および過去の Datadog
  推定コストを、日次内訳や製品別・サブ組織別の詳細とともに確認できます。
further_reading:
- link: /account_management/plan_and_usage/bill_overview/
  tag: ドキュメント
  text: Bill Overview
- link: /account_management/plan_and_usage/
  tag: ドキュメント
  text: Plan & Usage
title: パートナー経由で購入したお客様向けのコスト可視化
---
パートナー経由で Datadog を購入した場合は、Datadog 組織内の [Bill Overview][1] ページから、Datadog のコストをより詳細に把握できます。Bill Overview では、月間累計および過去の推定コスト、日次コストの内訳、製品別およびサブ組織別にコストをグループ化する機能を 1 つの画面で確認できるため、請求期間中の任意の時点で Datadog の支出状況を把握できます。

{{< img src="account_management/plan_and_usage/bill-overview-main-light.png" alt="コストサマリーヘッダーと日次コスト内訳の積み上げ棒グラフが表示された Bill Overview ページ" >}}

## 主な機能 {#key-features}

- **月間累計推定コスト**: 請求書を待つことなく、月中の任意の時点で Datadog コストの累計を確認できます。
- **過去のコスト**: 各月の締め処理後に、過去の月のコストを確認できます。データは最大 15 か月前までの分が利用でき、パートナーが料金を公開しているすべての契約が対象となります。契約が変更された場合、それ以前の月については、以前の契約料金に基づいたコストが表示され続けます。
- **日次コストの内訳**: コストの日次棒グラフを表示して、コストの変化をその都度把握できます。
- **製品別のグループ化**: 製品カテゴリや、インフラストラクチャホスト、インデックス化されたログ、カスタムメトリクスなどの課金ディメンションごとにコストを分類します。
- **サブ組織別のグループ化**: 複数の Datadog サブ組織を使用している場合は、各組織のコストを個別にフィルタリングして表示できます。

## 仕組み {#how-it-works}

パートナーがお客様の料金を Datadog と共有します。Datadog は、その料金とお客様の使用状況データを使用して Datadog コストを計算し、コスト可視化機能に反映させます。

## 制限事項 {#limitations}

### 機能の利用可否 {#feature-availability}

- **高度なコスト可視化機能はサポートされていません。**これには、予測コスト、Cost by Tag、および Cloud Cost Management の [Datadog Costs][2] が含まれます。
- **ドローダウン契約のない Cloud Marketplace のお客様はサポートされていません。**AWS (Amazon Web Services)、Google Cloud、または Azure Marketplace を通じて Datadog を購入しており、ドローダウン契約を結んでいない場合、コストの可視化は利用できません。これはプラットフォーム全体の制限であり、一部の直接契約のお客様にも影響します。
- **レガシーのマネージドサービスプロバイダー (MSP) 契約 (単一の契約下に複数の顧客がいる場合) はサポートされていません。**
- **同時に 2 つのチャネルパートナーを通じて調達しているお客様はサポートされていません。**Datadog 製品が 2 つのリセラーを経由している場合 (例: Datadog からパートナー 1、パートナー 1 からパートナー 2、パートナー 2 からお客様へ)、コストの可視化は利用できません。
- **GovCloud 組織はサポートされていません。**

### 推定コストの精度 {#estimated-cost-accuracy}

- **パーセントベースの製品はサポートされていません。**Audit Trail または Premier Support の SKU (在庫管理単位) のコストデータは表示されません。
- **すべてのコストは推定値です。**コストはパートナーが提供する料金に基づいて計算されるため、月が終了した後も、過去のコストは推定値です。ほとんどの場合、Bill Overview に表示されるコストはパートナーの請求書と一致します。請求額の計算方法の細かな違いにより、わずかな差 (数セント) が生じることがあります。大幅な不一致に気付いた場合は、パートナーにお問い合わせください。

## 詳細資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/plan_and_usage/bill_overview/
[2]: /ja/cloud_cost_management/datadog_costs/