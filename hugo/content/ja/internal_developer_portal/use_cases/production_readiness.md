---
aliases:
- /ja/tracing/software_catalog/use_cases/production_readiness
- /ja/software_catalog/use_cases/production_readiness
description: Catalog を使用して、サービスが本番環境に移行する前に、監視カバレッジを評価し、ガバナンスのベストプラクティスを適用し、セキュリティとコスト最適化の機会を特定します。
further_reading:
- link: /infrastructure/
  tag: ドキュメント
  text: Infrastructure Monitoring
- link: /internal_developer_portal/scorecards/
  tag: ドキュメント
  text: Scorecards
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Cloud Cost Management
title: 本番運用への準備状況を評価する
---
Catalog を使用すると、監視カバレッジの評価、ガバナンスのベストプラクティスの適用、セキュリティとコスト最適化の機会の特定を行うことで、エンティティが本番環境に対応していることを確認できます。

## 監視カバレッジを評価する {#evaluate-monitoring-coverage}

Catalog を使用すると、以下のことができます。
- 監視データやオブザーバビリティデータが不足しているエンティティを特定します。
- SLO(サービスレベル目標) やモニターの欠落、所有者のいないエンティティなどのギャップを検出します。
- タグ付けのベストプラクティスを適用し、クロステレメトリインサイトを有効にするための構成を確認します。

[Catalog][3] でエンティティをクリックして詳細なサイドパネルを開き、[Setup Guidance] タブを見つけます。このセクションでは、サービスに Monitors、SLOs、Error Tracking などの Datadog 機能を利用するための設定がされているかどうかを確認できます。また、サービスがトレースやログなどの主要なテレメトリデータを収集するように適切に構成されているかどうかも確認できます。

{{< img src="tracing/software_catalog/production-readiness-setup-guidance.png" alt="サービスの構成の完了状況と推奨される設定手順を示す、サービスの [Setup Guidance] タブ " style="width:100%;" >}}

**注**: この表はサービスのアクティビティを反映したものであり、製品の請求額ではありません。例えば、サービスが長期間インフラストラクチャメトリクスを出力していない場合、ホストやコンテナでそのサービスが稼働していても、Infrastructure Monitoring には [Not Detected](未検出) と表示されることがあります。

## ガバナンスと観測 {#governance-and-observation}

### Scorecards を使用して健全性とパフォーマンスを追跡する {#use-scorecards-to-track-health-and-performance}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">選択した <a href="/getting_started/site">Datadog サイト</a>では、Scorecards はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

[Scorecards][1] は、チームやサービス全体にわたるベストプラクティスの概要を提供し、効果的なコミュニケーションと、サービスの健全性やパフォーマンスを改善するための情報に基づいた行動を支援します。Catalog でメタデータが定義されているエンティティは、Production Readiness、Observability Best Practices、Ownership & Documentation の合否基準に照らして自動的に評価されます。

{{< img src="tracing/software_catalog/production-readiness-governance-and-obs.png" alt="Production Readiness、Observability Best Practices、Ownership and Documentation のデフォルトのスコアカードと、それぞれのパーセントスコア" style="width:100%;" >}}

### [Security] タブを使用して脆弱性に対処する {#use-the-security-tab-to-address-vulnerabilities}

Catalog の [Security] タブを使用して、サービスの依存関係にある脆弱性を特定し、修復します。このビューでは、どのサービスが最も攻撃の標的となり、深刻な脅威にさらされているかもわかります。

{{< img src="tracing/software_catalog/security-tab.png" alt="各サービスの脆弱性リスクと攻撃へのエクスポージャーを示す、Catalog の [Security] タブのビュー" style="width:100%;" >}}

特定のサービスのセキュリティ詳細を確認するには、次のいずれかの操作を行います。

- Catalog でサービスをクリックしてサービスのサイドパネルを開き、[Security] タブを見つけます。

  {{< img src="tracing/software_catalog/production-readiness-security.png" alt="脆弱性リスクと攻撃へのエクスポージャーの詳細を示す、単一のサービスの [Security] タブ" style="width:100%;" >}}

- [Service Page](サービスページ) の [Security] タブを確認します。[Service Page] を開くには、サービス名にカーソルを合わせて **[Service Page]** を選択するか、サイドパネルの右上隅にある **[Service Page]** ボタンを使用します。

### [Costs] タブを使用して支出を最適化する {#use-the-costs-tab-to-optimize-spending}

[Cloud Cost Management][2] を利用した [Costs] タブでは、非効率性、コスト削減の機会、経時的な傾向を特定できます。コストデータとサービスメトリクスを一元管理することで、エンジニアリングの変更がクラウド全体の支出にどのような影響を与えるかを把握できます。

{{< img src="tracing/software_catalog/production-readiness-cost-changes.png" alt="サービスごとの合計コストと経時的な変化を示す、Catalog の [Costs] ビュー" style="width:100%;" >}}

特定のサービスのコスト詳細を確認するには、次のいずれかの操作を行います。

- Catalog でサービスをクリックしてサービスのサイドパネルを開き、[Costs] タブを見つけます。
- [Service Page] の [Costs] タブを確認します。[Service Page] を開くには、サービス名にカーソルを合わせて **[Service Page]** を選択するか、サイドパネルの右上隅にある **[Service Page]** ボタンを使用します。


## 詳細資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/internal_developer_portal/scorecards/
[2]: /ja/cloud_cost_management/
[3]: https://app.datadoghq.com/software