---
description: パートナー経由で Datadog を購入した場合、[Bill Overview](請求概要) で、当月の推定累計コストと過去の Datadog
  コストを、日次の内訳や製品別・サブ組織別の詳細とともに確認できます。
further_reading:
- link: /account_management/plan_and_usage/bill_overview/
  tag: ドキュメント
  text: Bill Overview
- link: /account_management/plan_and_usage/
  tag: ドキュメント
  text: Plan & Usage
title: パートナー経由で購入されたお客様向けのコスト可視化
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-danger">パートナー経由で購入したお客様向けのコスト可視化は、選択された <a href="/getting_started/site">Datadog サイト</a> ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

パートナー経由で Datadog を購入した場合、Datadog 組織内の [Bill Overview][1] ページで、Datadog コストをより詳しく把握できます。[Bill Overview] では、当月の推定累計コストと過去のコスト、日次コストの内訳を 1 つの画面で確認でき、コストを製品別・サブ組織別にグループ化できるため、請求期間中の任意の時点で Datadog の支出状況を把握できます。

{{< img src="account_management/plan_and_usage/bill-overview-main-light.png" alt="コストサマリーのヘッダーと日次コスト内訳の積み上げ棒グラフを表示した [Bill Overview] ページ。" >}}

## 主な機能 {#key-features}

- **当月の推定累計コスト**: 請求書を待たずに、当月中の任意の時点で Datadog コストの累計を確認できます。
- **過去のコスト**: 各月の締め後に、過去の月のコストを確認できます。パートナーが料金を公開している契約については、最大 15 か月前までのデータを確認できます。契約が変更された場合、それ以前の月については、変更前の契約料金に基づいたコストが表示され続けます。
- **日次コストの内訳**: 日別のコストを棒グラフで確認し、コストの変化をその都度把握できます。
- **製品別にグループ化**: 製品カテゴリや、インフラストラクチャホスト、インデックス化されたログ、カスタムメトリクスなどの課金ディメンション別にコストの内訳を表示します。
- **サブ組織別にグループ化**: 複数の Datadog サブ組織を使用している場合は、各サブ組織のコストを個別に絞り込んで表示できます。

## 仕組み {#how-it-works}

パートナーがお客様の料金を Datadog と共有します。Datadog は、その料金とお客様の使用状況データを使って Datadog コストを計算し、コスト可視化機能に反映します。

## 制限事項 {#limitations}

### 機能の提供状況 {#feature-availability}

- **高度なコスト可視化機能はサポートされていません。**これには、予測コスト、[Cost by Tag]、Cloud Cost Management の [Datadog Costs][2] が含まれます。
- **ドローダウン契約のない Cloud Marketplace のお客様はサポートされていません。**AWS、Google Cloud、または Azure Marketplace を通じて Datadog を購入しており、ドローダウン契約がない場合、コスト可視化は利用できません。これはプラットフォーム全体にわたる制限であり、一部の直接契約のお客様にも影響します。
- **従来の MSP (マネージドサービスプロバイダー) 契約 (1 つの契約に多数の顧客が含まれる場合) はサポートされていません。**
- **同時に 2 つのチャネルパートナーを通じて調達しているお客様はサポートされていません。**Datadog 製品が 2 社のリセラーを経由する場合 (例: Datadog からパートナー 1、パートナー 2 を経由してお客様へ)、コスト可視化は利用できません。

### 推定コストの精度 {#estimated-cost-accuracy}

- **割合に基づく製品はサポートされていません。**Audit Trail または Premier Support の SKU については、コストデータが表示されません。
- **すべてのコストは推定値です。**コストはパートナーが提供する料金に基づいて計算されるため、月が終了した後も過去のコストは推定値です。ほとんどの場合、[Bill Overview] に表示されるコストはパートナーの請求書の金額と一致します。請求計算の細かな違いにより、わずかな差 (数セント) が生じることがあります。大幅な不一致に気付いた場合は、パートナーにお問い合わせください。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/account_management/plan_and_usage/bill_overview/
[2]: /ja/cloud_cost_management/datadog_costs/