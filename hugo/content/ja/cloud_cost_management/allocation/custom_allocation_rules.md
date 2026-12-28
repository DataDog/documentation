---
aliases:
- /ja/cloud_cost_management/custom_allocation_rules
description: カスタム配分ルールに基づいてクラウドコストを配分します。
further_reading:
- link: https://docs.datadoghq.com/cloud_cost_management/?tab=aws#overview
  tag: ドキュメント
  text: クラウドコスト管理
- link: https://www.datadoghq.com/blog/cloud-cost-management-ai-costs/
  tag: ブログ
  text: Datadog Cloud Cost Management でプロバイダー間の AI コストを配分
- link: https://www.datadoghq.com/blog/finops-at-datadog/
  tag: ブログ
  text: Datadog で成功した FinOps プラクティスを構築した方法
title: カスタム配分ルール
---
## 概要 {#overview}

カスタム配分ルールを使用すると、共有コストをチーム、プロジェクト、環境などの利用可能なタグに分割および割り当てることができ、正確なショーバックとチャージバックをサポートします。

以下の配分方法が利用可能です。

 | 配分方法 | 説明 | ユースケース | 例 |
 | ----------------  | ----------- | -------- | --------|
 | 均等 | すべての配分先にコストを均等に配分します。| 各チーム、プロジェクト、または環境が共有コストに対して同額を負担すべきシナリオ。| タグ付けされていないサポートコストは、チーム `teamA`、`teamB`、`teamC` に均等に配分されます。|
 | カスタム | 指定した割合に基づいて、各配分先にコストを配分します。| ビジネスルールや合意によって各チームの負担額が決定されるシナリオ。| タグ付けされていないサポートコストは、`teamA` に 60%、`teamB` に 30%、`teamC` に 10% 配分されます。|
 | 支出額に比例 | 各配分先が総支出額に占める割合に基づいてコストを配分します。| チームが実際の支出に比例して負担すべきシナリオ。| タグ付けされていないサポートコストは、Amazon EC2 の総支出額に占める割合に基づいて、チーム `teamA`、`teamB`、`teamC` に配分されます。|
 | メトリックに基づく動的配分 | 各配分先が合計使用量に占める割合に基づいてコストを配分します。| チームが実際の使用量に応じて支払うべきシナリオ。| 共有 PostgreSQL コストは、チームごとの合計クエリ実行時間に基づいて配分されます。|

カスタム配分ルールは [Tag Pipelines][1] の後に実行されるため、最新のユーザー定義タグに基づいてコストを配分できます。コストは日次で配分されます。コスト配分は、AWS、Google Cloud、Azure、Oracle Cloud のコスト、および設定済みの SaaS プロバイダーのコストに適用できます。

カスタム配分ルールは、[API][4] や [Terraform][5] を使用するか、以下の手順に従って Datadog で直接管理できます。

## カスタム配分ルールの作成 {#create-a-custom-allocation-rule}

### ステップ 1 - ソースの定義 {#step-1-define-the-source}

1. [{{< ui >}}Cloud Cost{{< /ui >}} > {{< ui >}}Settings{{< /ui >}} > {{< ui >}}Custom Allocation Rules{{< /ui >}}][2] に移動し、[{{< ui >}}Add New Rule{{< /ui >}}] をクリックして開始します。
2. ドロップダウンから、配分する共有コストを選択します。

   _例: タグ付けされていないサポートコスト、共有データベースコスト。_

**注:** 複数のソースフィルターを定義すると、フィルターは **AND** で結合されます。つまり、コスト項目を配分対象にするには、**すべて**のフィルター条件に一致する必要があります。単一のフィルター内では、`in`および`not in`の条件は**OR**ロジックを使用し、リストされた値の**いずれか**に一致します。例えば、`aws_product is ec2`および`aws_usage_type in [BoxUsage:m7g.16xlarge, BoxUsage:c6g.8xlarge]`でフィルタリングすると、製品がEC2であることと、使用タイプがそれらのインスタンスタイプのいずれかであることの**AND**条件に一致するコストが選択されます。異なるタグ間で OR ロジックを適用するには、個別の配分ルールを作成します。


### ステップ 2 - 配分方法の選択 {#step-2-choose-an-allocation-method}

各配分方法の仕組みと例を以下に説明します。

{{< tabs >}}

{{% tab "均等" %}}

{{< img src="cloud_cost/custom_allocation_rules/even_diagram.png" alt="均等分割戦略を示す図" style="width:70%;" >}}

均等配分では、コストが配分先のタグに均等に配分されます。[フィルターを適用](#step-4---optional-apply-filters)して、請求額のどの部分を割合の算出に使用するかを絞り込みます。

{{< img src="cloud_cost/custom_allocation_rules/ui-even.png" alt="Datadogで見られる均等分割戦略" style="width:90%;" >}}

{{% /tab %}}

{{% tab "カスタム割合" %}}

{{< img src="cloud_cost/custom_allocation_rules/custom_percentage_diagram.png" alt="均等分割戦略を示す図" style="width:70%;" >}}

カスタム割合による配分では、選択した配分先のタグに対して固定の割合を指定できます。例えば、配分先が 3 つ (`teamA`、`teamB`、`teamC`) ある場合、`teamA` に 60%、`teamB` に 30%、`teamC` に 10% を配分できます。

{{< img src="cloud_cost/custom_allocation_rules/ui-custom.png" alt="Datadogにおける均等分割戦略" style="width:90%;" >}}

{{% /tab %}}

{{% tab "比例配分" %}}

{{< img src="cloud_cost/custom_allocation_rules/proportional_diagram-2.png" alt="比例分割戦略を示す図" style="width:70%;" >}}

コストは、配分先の各値に対応する支出額の割合に基づいて配分されます。均等配分と同様に、フィルターとパーティションを設定して配分をさらにカスタマイズできます。

上の図では、ピンク色のバーがコスト配分のフィルターを表しています。このフィルターを適用すると、EC2 サポート料金は、_各チームが EC2 の総支出額に占める割合に基づいて_チーム間で配分されます。

この配分のルールを作成するには、次の操作を行います。

- 配分するコスト (ソース) を定義します: EC2 サポート料金 (`aws_product:support`)。
- 配分方法を選択します: {{< ui >}}Proportional by spend{{< /ui >}}。
- コストの配分基準となる[配分先のタグ](#step-3---define-the-destination)を選択します: ユーザー (`User A`、`User B`、`User C`)。
- [フィルター](#step-4---optional-apply-filters)を適用して配分を絞り込みます: EC2 (`aws_product:ec2`)。
- 配分ルールを[パーティション分割](#step-5---optional-apply-a-partition)して、サブ配分を作成します: 環境 (`env`)。

セグメントごとの配分を行うために、コストの割合をどのようにパーティション分割するかも指定できます。例えば、`staging`や`production`のようなタグを使用して環境ごとにコストをパーティション分割すると、割合は環境ごとに個別に計算されます。これにより、各パーティション内の割合に基づいて配分されます。

{{< img src="cloud_cost/custom_allocation_rules/ui-proportional-by-spend.png" alt="Datadogにおける比例分割戦略" style="width:90%;" >}}

{{% /tab %}}

{{% tab "メトリックに基づく動的配分" %}}

<div class="alert alert-info">メトリックに基づく動的配分方法には、<a href="https://www.datadoghq.com/pricing/?product=cloud-cost-management#products">CCM Enterprise plan</a>が必要です。</div>

{{< img src="cloud_cost/custom_allocation_rules/dynamic_diagram.png" alt="メトリックに基づく動的配分を示す図" style="width:70%;" >}}

メトリックに基づく配分では、Datadog の[メトリッククエリ][1]に基づいてコストを配分できます。パフォーマンスメトリックを使用して経費を配分することで、アプリケーションの使用パターンに基づき、より正確にコストを配分できます。

例えば、この PostgreSQL メトリッククエリ `sum:postgresql.queries.time{*} by {user}.as_count()` は、ユーザーごとの合計クエリ実行時間を追跡します。その相対値を使用して、PostgreSQL の総コストのうち、各ユーザーに配分する割合を決定します。

この配分のルールを作成するには、次の操作を行います。

- 配分するコスト (ソース) を定義します: PostgreSQL コスト (`azure_product_family:dbforpostgresql`)。
- 配分方法を選択します: {{< ui >}}Dynamic by metric{{< /ui >}}
- コストの配分基準となる[配分先のタグ](#step-3---define-the-destination)を選択します: ユーザー (`User A`、`User B`、`User C`)。
- ソースコストの配分に使用するメトリッククエリを定義します: ユーザーごとのクエリ実行時間 (`sum:postgresql.queries.time{*}` by `{user}.as_count`)。
- 割り当てルールを [パーティショニング](#step-5---optional-apply-a-partition)してサブ割り当てを作成します: 環境 (`env`)。

{{< img src="cloud_cost/custom_allocation_rules/ui-dynamic-by-metric.png" alt="Datadog におけるメトリクスによる動的分割戦略" style="width:90%;" >}}

[1]: /ja/metrics/#querying-metrics

{{% /tab %}}

{{< /tabs >}}

### ステップ 3 - 宛先の定義 {#step-3-define-the-destination}

`team`、`department`、`service`など、割り当てられたコストの配分先となるディメンションを決定します。例:

宛先タグには複数の値を選択できます。例えば、`team`タグを選択した場合は、`teamA`、`teamB`、`teamC`など、コストの配分先となる特定のチームを選択できます。

### ステップ 4 - (任意) フィルターの適用 {#step-4-optional-apply-filters}

割り当てルール全体にフィルターを適用します。フィルターを使用すると、割り当てルールの対象をクラウド支出の該当部分に絞り込めます。

_例: 環境が本番環境である場合にのみコスト割り当てを適用する。_

- {{< ui >}}Proportional by spend{{< /ui >}}: 共有コストをチームタグに割り当て、各チームの支出額に比例させる場合を考えます。フィルターを追加することで、`aws_product`が`ec2`であるものに対する各チームの支出額に比例したコスト割り当てを作成できます。
- {{< ui >}}Dynamic by metric{{< /ui >}}: PostgreSQL の共有コストをサービスタグに割り当て、各サービスのクエリ実行時間に比例させる場合を考えます。フィルターを追加することで、`environment`が`production`である場合にのみ適用されるコスト割り当てを作成できます。

### ステップ 5 - (任意) パーティショニングの適用 {#step-5-optional-apply-a-partition}

パーティショニングを使用すると、単一の割り当てルールを複数のサブ割り当てに分割できます。例えば、環境 (本番環境やステージング環境など) ごとに個別のルールを作成する代わりに、`environment`でパーティショニングしたルールを 1 つ作成できます。パーティショニングによって作成された各サブ割り当ては同じ割り当て構造を使用しますが、該当するタグ値に一致するコストにのみ適用されます。

**注**: メトリクスによる動的割り当ての場合、パーティショニングに使用するタグは、クラウドコストデータとメトリクスデータの両方に存在する必要があります。

{{< tabs >}}

{{% tab "均等割り当て" %}}

このパーティションを使用すると、同じ均等割り当てルールが各環境に適用されます。

{{< img src="cloud_cost/custom_allocation_rules/even_partition_diagram.png" alt="パーティショニングを使用した均等分割戦略を示す図" style="width:100%;" >}}

{{% /tab %}}

{{% tab "比例割り当て" %}}

このパーティションを使用すると、同じ比例割り当てルールが各環境に適用されます。

{{< img src="cloud_cost/custom_allocation_rules/proportional_partition_diagram-2.png" alt="パーティショニングを使用した比例分割戦略を示す図" style="width:100%;" >}}

{{% /tab %}}

{{% tab "メトリクスによる動的割り当て" %}}

このパーティションを使用すると、同じメトリクスによる動的割り当てルールが各環境に適用されます。

{{< img src="cloud_cost/custom_allocation_rules/dynamic_partition_diagram.png" alt="パーティショニングを使用した動的分割戦略を示す図" style="width:100%;" >}}

{{% /tab %}}

{{< /tabs >}}

## ルールの管理 {#managing-rules}
ルールは、Cloud Cost の設定ページにある [[Custom Allocation Rules](カスタム割り当てルール) セクション][2]で変更および削除できます。ルール名以外のすべてのフィールドは再設定可能です。

カスタム割り当てルールを削除すると、関連付けられた割り当ては24時間以内に当月および前月のデータから自動的に削除されます。古いデータから割り当てを削除するには、[Datadog サポート][3]に連絡してバックフィルを依頼してください。

カスタム割り当てルールを削除せずに無効にすることもできます。

ルールはリストに表示されている順序で適用されます。

## 割り当ての可視化 {#visualize-your-allocations}
カスタム割り当てルールの変更が適用されるまで、最大 24 時間かかる場合があります。適用後、新しい割り当ては Cloud Cost Management 全体で確認できます。カスタム割り当てコストには、割り当てを適用したルール名を示す `allocated_by_rule` タグも含まれます。

{{< img src="cloud_cost/custom_allocation_rules/visualize_your_allocations-1.png" alt="Datadog 全体での割り当ての確認" style="width:90%;" >}}

## 参考資料 {#further-reading}
{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/cloud_cost_management/allocation/tag_pipelines/
[2]: https://app.datadoghq.com/cost/settings/custom-allocation-rules
[3]: https://www.datadoghq.com/support/
[4]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs/resources/custom_allocation_rule
[5]: /ja/api/latest/cloud-cost-management/#create-custom-allocation-rule