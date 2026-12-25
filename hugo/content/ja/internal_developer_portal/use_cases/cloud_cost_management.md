---
aliases:
- /ja/tracing/software_catalog/guides/cloud_cost_management
- /ja/software_catalog/guides/cloud_cost_management
- /ja/tracing/service_catalog/guides/cloud_cost_management
- /ja/service_catalog/guides/cloud_cost_management
- /ja/service_catalog/use_cases/cloud_cost_management
- /ja/software_catalog/use_cases/cloud_cost_management
description: Catalog、Scorecards、Cloud Cost Management を組み合わせることで、チームレベルでコストの異常を監視し、タグ付けのコンプライアンスを徹底します。
further_reading:
- link: /internal_developer_portal/catalog/
  tag: ドキュメント
  text: Datadog Catalog
- link: /internal_developer_portal/scorecards/
  tag: ドキュメント
  text: Datadog Scorecards
- link: /cloud_cost_management/
  tag: ドキュメント
  text: Datadog Cloud Cost Management
- link: https://www.datadoghq.com/blog/monitor-cloud-costs-with-scorecards/
  tag: ブログ
  text: Scorecards を使用してクラウドコストを監視するためのベストプラクティス
title: クラウドコストの管理と最適化
---
{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">選択した <a href="/getting_started/site">Datadog サイト</a> では Scorecards はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

Datadog の [Catalog][4]、[Scorecards][2]、[Workflow Automation][5] を活用することで、組織はチームレベルの粒度でクラウドコストを監視・最適化し、適切なコスト配分とプロトコルの遵守を確実にします。

## コストの急増を積極的に監視 {#proactively-monitor-cost-spikes}

[Datadog's Cloud Cost Management][1] は Catalog と統合されており、コストの異常をリアルタイムで検知してアラートを送信します。チームは、トラフィックの変動、デプロイ、PR(プルリクエスト) のマージといったサービスレベルの変更とコストの急増を関連付けることで、迅速に調査できます。

{{< img src="tracing/software_catalog/ccm-use-cases-cost-spikes.png" alt="Catalog のサービスの [Costs](コスト) タブに表示された、インフラストラクチャの各コンポーネントのコストメトリクス。" >}}

## コストのコンプライアンスと透明性を確保 {#ensure-cost-compliance-and-transparency}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">選択した <a href="/getting_started/site">Datadog サイト</a> では Scorecards はサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

チームは、クラウドのリソースにタグを付け、[Scorecards][2] でコンプライアンスを追跡することで、コスト配分を監視・最適化できます。

例えば、インフラストラクチャのコンポーネントに "team" タグを適用し、カスタムのスコアカードルールを設定してこの運用を徹底することで、チームレベルのコスト追跡を有効にできます。

Datadog では、コスト管理プロセスの構築を支援する事前設定済みの [Workflow blueprints][3] を提供しています。これらのブループリントはそのまま使用することも、評価ロジックを修正してユースケースに合わせて調整することも可能です。

{{< img src="tracing/software_catalog/ccm-use-cases-finops.png" alt="サービスのコストの 80% にチームを示すタグを付けることを求めるスコアカードルール。" >}}


## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloud_cost_management/
[2]: /ja/internal_developer_portal/scorecards/
[3]: https://app.datadoghq.com/workflow/blueprints?selected_category=SCORECARDS
[4]: /ja/internal_developer_portal/catalog/
[5]: /ja/actions/workflows/