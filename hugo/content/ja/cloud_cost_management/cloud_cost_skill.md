---
algolia:
  rank: 75
  tags:
  - cloud cost
  - cloud cost management
  - ccm
  - finops
  - cloud cost skill
  - savings analysis
  - savings opportunities
  - bits ai assistant
  - bits assistant
  - mcp
description: Bits Chat の Cloud Cost スキルを使用して、クラウドコストを調査し、その結果を説明・共有して、コスト削減の機会を見つけます。
further_reading:
- link: /bits_ai/bits_chat/
  tag: ドキュメント
  text: Bits Chat
- link: /mcp_server/
  tag: ドキュメント
  text: Datadog MCP Server
- link: /cloud_cost_management/reporting/explorer/
  tag: ドキュメント
  text: Cost Explorer
- link: /cloud_cost_management/planning/budgets/
  tag: ドキュメント
  text: 予算
- link: /cloud_cost_management/recommendations/
  tag: ドキュメント
  text: Cloud Cost Recommendations
- link: https://www.datadoghq.com/blog/cloud-cost-skill-bits-chat/
  tag: ブログ
  text: Bits Chat の Cloud Cost スキルを使用して、コストに関するあらゆる質問に迅速に回答します
site_support_id: bits_ai
title: Bits Chat の Cloud Cost スキル
---
## 概要 {#overview}

Cloud Cost スキルは、[Bits Chat][1] における Cloud Cost Management の分析ワークフローです。これは、根本原因分析、予算追跡、削減機会の発見、一般的なコストに関する質問への回答など、FinOps タスク向けに設計されています。例えば、Bits Chat に次のようなことを依頼できます。

- [コストモニターアラート][2]、[コスト異常][3]、および [コスト変動][4] を調査する
- 支出の原因となっているチーム、サービス、アカウント、リージョン、またはリソースを特定する
- クラウド、SaaS、カスタム、または Datadog のコストに関するアドホックな質問に回答する
- 実際の支出と予測を [予算][5] と比較する
- チーム、サービス、またはその他の範囲で削減機会を見つけ、それぞれの担当者、推定削減額、裏付けとなる根拠を提示する
- コストの変動を、CPU、メモリ、リクエスト量、ストレージサイズなどのオブザーバビリティメトリクスと関連付ける
- 引き継ぎや将来の参照のために調査を記録する [Notebooks][15] を作成する

## 前提条件 {#prerequisites}

Bits ChatでCloud Costスキルを使用するには、以下の条件を満たす必要があります。

- 分析したいコストソースについて、[Cloud Cost Managementを設定][6]する
- 以下の権限を持つ：
  - [Bits Chat Access][7]権限
  - 問い合わせるデータに対する[Cloud Cost Management権限][8]
  - （任意）調査用の[Notebooks][15]を作成または編集する場合は、[Notebook権限][9]

## Cloud Cost スキルで調査を開始する {#start-an-investigation-with-the-cloud-cost-skill}

{{< img src="cloud_cost/cc_skill_anomalies.png" alt="各グラフに [Investigate with Bits AI](Bits AI で調査) ボタンが表示されているコスト異常のグラフ。" style="width:80%;" >}}

[コスト異常][3] などの調査を開始したい場合は、{{< ui >}}Investigate{{< /ui >}} をクリックするか、 {{< img src="bits_ai/dev_agent/twinkling_stars_icon.png" inline="true" style="width:24px">}} (きらめく星のアイコン) をクリックして Cloud Cost スキルを開きます。

または、Datadog のどのページでもナビゲーションバーの右上にある {{< ui >}}Ask Bits{{< /ui >}} をクリックして Bits Chat を開き、コストに関する質問をすることもできます。

コスト削減の機会を見つけるには、[Cloud Cost Recommendations][17] ページで {{< ui >}}Optimize{{< /ui >}} をクリックします。詳細については、[削減分析](#savings-analysis) セクションを参照してください。

プロンプトの例

- `Investigate why EC2 costs increased last week for team:payments.`
- `Which teams are responsible for the highest S3 storage costs this month?`
- `Why is the infrastructure budget projected to go over this month?`
- `Show total cloud cost by provider for the last 30 complete days.`
- `Find savings opportunities for team:payments.`

### コスト変動の調査 {#cost-change-investigations}

Cloud Cost スキルでコスト変動を調査すると、Bits Chat が簡潔な要約を提供し、次に何を調査したいかを尋ねます。初期分析には通常、以下が含まれます: 

- ベースライン期間と調査期間の日次コストチャート
- ベースライン期間、調査期間、合計金額（米ドル）と変化率、および該当する場合は予測される年間影響額
- 価格の変化と使用量の変化を区別するのに役立つ、料金と使用量の比較情報
- コストタグに基づく所有者またはチームへのコストの割り当て

{{< img src="cloud_cost/cc_skill_cost_summary.png" alt="初期分析を示す Bits Chat の調査サマリー。" style="width:60%;" >}}

初期サマリーの後、Bits Chat は以下のことができます: 

- 変動の要因となっている上位のサービス、アカウント、リージョン、リソース、またはタグを見つける
- コスト変動を、CPU リクエスト、メモリリクエスト、リクエスト数、バケットサイズ、データベース使用量などのメトリクスと関連付ける
- 関連する予算を見つけ、実績または予測支出を予算目標と比較する
- サービスを担当するチームが調査結果を確認し、対応できるよう、Datadog Notebook を作成する
- 調査結果を記録としてノートブックに保存する

### 予算と予測 {#budgets-and-forecasting}

[予算][5] を設定した後、Bits Chat の Cloud Cost スキルを使用して、予算状況と支出について説明してもらいます。Bits Chat は以下を要約するのに役立ちます: 

- 実際の支出と予算額の比較
- 予測される支出と予算額の比較
- 予算のフィルターに基づき、予算がどのコスト範囲をカバーしているか
- どの予算項目、チーム、サービス、またはプロバイダーが超過の原因となっているか

初期サマリーの後、Bits Chat は以下のことができます: 

- 支出の主な要因となっているサービス、アカウント、リージョン、リソース、またはタグを見つける
- コスト変動の原因となっているリソースを所有するチームを特定する
- 予算を更新する
- 調査結果を記録として Notebook に保存する

### 削減分析 {#savings-analysis}

チーム、サービス、またはその他のスコープにおける削減の機会を見つけるよう Bits Chat に依頼するか、[Cloud Cost Recommendations][17] ページのフィルターバーにある {{< ui >}}Optimize{{< /ui >}} をクリックします。Bits Chat はスコープのコストおよび使用状況データを調査し、見つかった削減の機会を要約します。要約には通常、以下が含まれます。

- スコープの現在の年間コストと推定年間削減額の合計
- 削減の機会の表。それぞれに担当チーム、推定年間削減額、**Effort**、**Risk**、**Confidence** の評価が含まれます
- 既存の [Work Management][18] の作業項目、Jira の課題、およびそのスコープに関連する Cloud Cost Recommendations

初期サマリーの後、Bits Chat は以下のことができます: 

- 削減の機会の根拠を説明する
- 各担当チーム向けに、詳細なレポートを含む作業項目または [Notebook][15] を作成する
- 会話の中で詳細なレポートをすべて表示する

## Datadog MCP Server を使用したコスト分析 {#use-the-datadog-mcp-server-for-cost-analysis}

[Datadog MCP Server][10] を使用すると、外部の AI エージェントが Datadog のデータをクエリできるようになります。これは、IDE、ターミナルベースのアシスタント、またはカスタム AI ワークフローからコストに関する質問をしたい場合に便利です。

外部 AI エージェントを使用するには、[Datadog MCP Server をセットアップ][11] します。MCP クライアントでツールセットをフィルタリングしている場合は、エージェントがツールを呼び出せるように、関連するツールセットを有効にする必要があります: 

- [`cost_recommendations`][16] を使用してコスト削減の推奨事項を一覧表示するには、`cost` ツールセットを有効にします。
- メトリクスツールを使用して Cloud Cost Management のメトリクスをクエリするには、`core` ツールセットを有効にします。

### コスト削減の推奨事項を一覧表示{#list-cost-saving-recommendations}

`cost` ツールセットは [`cost_recommendations`][16] ツールを提供します。このツールは、組織のコスト削減の推奨事項を、推定される 1 日あたりの潜在的な削減額が高い順に一覧表示します。クラウドプロバイダー、推奨タイプ、ステータス、削減額のしきい値、リソースタグによるフィルタリングをサポートしています。このツールには `Cloud Cost Management Read` 権限が必要です。

`cost` ツールセットのプロンプト例

- `What are my top cloud cost-saving recommendations?`
- `How much could I save per day, and how many open recommendations do I have?`
- `Show me open AWS recommendations for my Kubernetes clusters.`

### Cloud Cost Management メトリクスのクエリ {#query-cloud-cost-management-metrics}

`core` ツールセットは、Cloud Cost Management データをクエリできるメトリクスツールを提供します: 

| MCP ツール                          | 用途                                 |
| --------------------------------- | ------------------------------------- |
| [`get_datadog_metric`][12]         | コストメトリクスのクエリ、期間の比較、およびプロバイダー、サービス、チーム、アカウント、リソース、またはタグごとのコストのグループ化を行います。 |
| [`get_datadog_metric_context`][13] | コストメトリクスをクエリする前に、メタデータ、利用可能なタグキー、およびタグ値を確認します。              |

Cloud Cost Management メトリクスの `use_cloud_cost` を `true` に設定するようエージェントに依頼します。対象となるメトリクスには `all.cost`、`aws.cost.*`、`azure.cost.*`、`gcp.cost.*`、`oci.cost.*`、`custom.cost.*`、`datadog.cost.*` などがあります。Kubernetes CPU や S3 バケットサイズなど、コスト変動を説明するオブザーバビリティメトリクスには、標準のメトリクスクエリ動作を使用します。

`core` ツールセットのプロンプト例

- `Use Datadog MCP to query cloud cost data. Set use_cloud_cost=true and show daily all.cost grouped by provider for the last 30 complete days.`
- `Use get_datadog_metric_context with use_cloud_cost=true to find available tags for aws.cost.net.amortized.shared.resources.allocated, then group EC2 costs by team.`
- `Compare this week's complete EC2 cost to the previous week and explain which teams or accounts changed the most.`

接続手順、サポートされているクライアント、ツールセットの設定については、[Set Up the Datadog MCP Server][11] を参照します。MCP ツールの完全なリファレンスについては、[Datadog MCP Server Tools][14] を参照します。

## 詳細情報{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/bits_ai/bits_chat/
[2]: https://app.datadoghq.com/cost/monitor/monitors
[3]: https://app.datadoghq.com/cost/monitor/anomalies
[4]: https://app.datadoghq.com/cost/summarize/overview
[5]: https://app.datadoghq.com/cost/plan/budgets
[6]: /ja/cloud_cost_management/setup/
[7]: /ja/account_management/rbac/permissions/#bits-assistant
[8]: /ja/cloud_cost_management/setup/permissions/
[9]: /ja/account_management/rbac/permissions/#notebooks
[10]: /ja/mcp_server/
[11]: /ja/mcp_server/setup/
[12]: /ja/mcp_server/tools/#get_datadog_metric
[13]: /ja/mcp_server/tools/#get_datadog_metric_context
[14]: /ja/mcp_server/tools/
[15]: /ja/notebooks/
[16]: /ja/mcp_server/tools/#cost_recommendations
[17]: https://app.datadoghq.com/cost/optimize/recommendations
[18]: /ja/incident_response/work_management/