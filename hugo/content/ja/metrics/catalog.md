---
aliases:
- /ja/graphing/faq/how-can-i-set-up-custom-units-for-custom-metrics
- /ja/graphing/metrics/summary/
- /ja/metrics/summary/
- /ja/metrics/volume/
description: Datadog に報告されるすべてのメトリクスを検索、フィルタリング、管理し、カスタムメトリクスのボリュームを監視します。
further_reading:
- link: /metrics/explorer/
  tag: ドキュメント
  text: Metrics Explorer
- link: /metrics/distributions/
  tag: ドキュメント
  text: Metrics Distributions
- link: /metrics/metrics-without-limits/
  tag: ドキュメント
  text: Metrics without Limits™
- link: /metrics/custom_metrics/
  tag: ドキュメント
  text: カスタムメトリクス
title: メトリクスカタログ
---
## 概要 {#overview}

[Metrics Catalog](メトリクスカタログ) ページには、指定した期間に Datadog に報告されたすべてのカスタムメトリクスと標準メトリクスが一覧表示されます。デフォルトの期間は過去 4 時間です。

{{< img src="metrics/catalog/catalog_overview_2026-11-04.png" alt="カスタムメトリクスの使用状況グラフ、[Metric](メトリクス) と [Tag](タグ) の検索フィールド、ファセットパネル、メトリクス表が表示された [Metrics Catalog] ページ。" style="width:100%;" >}}

[Metrics Catalog] ページを使用して、メトリクスを見つけて把握し、カスタムメトリクスのボリュームを管理します。

メトリクスを検出および把握するには、以下の操作が可能です。
- あいまい一致やブールタグフィルタを使用して、メトリクス名またはタグでメトリクスを検索します。
- メトリクスタイプ、メトリクスの発生元、クエリのアクティビティなどのファセットを使用してメトリクスをフィルタリングします。
- メトリクスのメタデータ、タグ、ソースコード、およびそれを使用しているアセットを表示します。

カスタムメトリクスのボリュームを管理するには、以下の操作が可能です。
- アカウントでインデックス化および取り込みされたカスタムメトリクスの推定使用量をリアルタイムで監視します。
- ボリュームが最大のメトリクス名と、ボリュームの変化が最も大きいメトリクス名を特定します。
- クエリされていない、またはどのアセットでも使用されていないメトリクスを特定します。
- メトリクスのタグ、パーセンタイル、および履歴メトリクスの取り込みを設定します。

## メトリクスを検索する {#discover-metrics}

検索、ファセット、メトリクス表、およびメトリクス詳細サイドパネルを使用して、メトリクスを検索し、それらがどのように構成および使用されているかを把握します。

### 検索とフィルタリング{#search-and-filter}

{{< ui >}}Metric{{< /ui >}}または{{< ui >}}Tag{{< /ui >}}検索フィールドを使用して、メトリクス名またはタグでメトリクスを検索します。

{{< img src="metrics/catalog/tag_advanced_filtering_2026-11-12.png" alt="メトリクス検索フィールドに「shopist」、タグ検索フィールドに「NOT team:*」と入力したメトリクスカタログページ（「!」として表示）。team:*." style="width:100%;">}}

**注**: タグ値は {{< ui >}}Tag{{< /ui >}} 検索フィールドに 28 時間保持されます。過去 28 時間以内に送信されなかった値は、メトリクス詳細サイドパネルで引き続き表示される場合でも、検索オプションとしては表示されません。

[Metrics](メトリクス) 検索フィールドの高度なあいまい一致機能を使用して、関連するメトリクスを見つけることもできます: 

{{< img src="metrics/catalog/metric_advanced_filtering_fuzzy_2026-11-12.png" alt="[Metric] 検索フィールドで shopist checkout をあいまい検索した状態の [Metrics Catalog] ページ。" style="width:100%;">}}

タグフィルタリングではブール演算子とワイルドカード構文を使用できるため、次のメトリクスを特定できます: 
* 特定のタグキーが付与されたメトリクス（例: `team`: `team:*`）
* 特定のタグキーが欠落しているメトリクス（例: `team`: `NOT team:*`）

**注**: {{< ui >}}Tag{{< /ui >}} 検索フィールドには、`NOT` が `!` として表示されます。例えば、`NOT team:*` は `! team:*` として表示されます。

### ファセットパネル {#facet-panel}

検索フィールドでは、メトリクスのリストを絞り込むための最も幅広い操作を行えます。ファセットを使用してメトリクスをフィルタリングすることもでき、ファセットは {{< ui >}}Core{{< /ui >}}、{{< ui >}}Usage{{< /ui >}}、{{< ui >}}Configuration{{< /ui >}} のセクションにグループ化されています。

#### コアファセット {#core-facets}

- {{< ui >}}Metric Category{{< /ui >}}: メトリクスがカスタムメトリクスか標準統合メトリクスか。
- {{< ui >}}Metric Type{{< /ui >}}: メトリクスが分布メトリクスか非分布メトリクス（カウント、ゲージ、またはレート）か。
- {{< ui >}}Metric Origin{{< /ui >}}: メトリクスの生成元となった製品(例: ログや APM スパンから生成されたメトリクス)。さまざまなメトリクス生成元タイプの詳細については、[メトリクス生成元の定義](#metric-origin-definitions) セクションを参照してください。

#### 使用状況ファセット {#usage-facets}

- {{< ui >}}Query Activity{{< /ui >}}: 過去 30 日、60 日、または 90 日間に Datadog 上または API 経由でクエリされていないメトリクス。
- {{< ui >}}Related Assets{{< /ui >}}: ダッシュボード、ノートブック、モニター、SLO で使用されているメトリクス。
- {{< ui >}}First Submitted{{< /ui >}}: メトリクスが最初に Datadog に送信されてからの期間({{< ui >}}Less than 1 week ago{{< /ui >}} から {{< ui >}}Over 1 year ago{{< /ui >}} まで)。

過去 30 日、60 日、または 90 日間に、モニター、SLO、実行されたノートブック、開かれたダッシュボード、Metrics Explorer のクエリ、API 呼び出しのいずれからもアクセスされていない場合、そのメトリクスは **クエリされていない** と見なされます。

メトリクスは、実際にクエリされているかどうかにかかわらず、アセット上に存在する限り **使用されている** と見なされます。

#### 構成ファセット {#configuration-facets}

- {{< ui >}}Tag Configuration{{< /ui >}}: タグ構成を持つメトリクス。
- {{< ui >}}Percentiles{{< /ui >}}: パーセンタイルと高度なクエリ機能が有効になっている分布メトリクス。
- {{< ui >}}Historical Metrics{{< /ui >}}: 履歴メトリクスの取り込みが有効になっているメトリクス。

{{< img src="metrics/catalog/facet_panel_2026-11-03.png" alt="[Core](コア)、[Usage](使用状況)、[Configuration](構成) の各ファセットグループが展開されたファセットパネル。" style="width:40%;" >}}

### メトリクス表 {#metrics-table}

メトリクス表には、メトリクスとその構成およびボリュームの詳細が一覧表示されます。{{< ui >}}Metric Name{{< /ui >}}以外の列は非表示にできます。デフォルトでは、表には次の列が表示されます: 

| 列| 説明|
|--------|-------------|
| {{< ui >}}Metric Name{{< /ui >}} | メトリクスの名前。メトリクス名をクリックすると、詳細サイドパネルが開きます。詳細については、[メトリクス詳細サイドパネル](#metric-details-sidepanel) セクションを参照してください。|
| {{< ui >}}First Submitted{{< /ui >}} | メトリクスが最初に送信されてからの経過時間。|
| {{< ui >}}Last Tag Configuration{{< /ui >}} | メトリクスのタグ構成が最後に変更された日時。|
| {{< ui >}}Est. Ingested Metrics{{< /ui >}} | そのメトリクス名が発行する、取り込まれたカスタムメトリクスの推定数。|
| {{< ui >}}Est. Indexed Metrics{{< /ui >}} | そのメトリクス名が発行する、インデックス化されたカスタムメトリクスの推定数。|
| {{< ui >}}Change in Volume{{< /ui >}} | 選択した期間における、そのメトリクス名のインデックス化されたカスタムメトリクスのボリュームの変化。|

ボリューム列はカスタムメトリクスにのみ適用されます。標準メトリクスの場合、{{< ui >}}Est. Ingested Metrics{{< /ui >}}、{{< ui >}}Est. Indexed Metrics{{< /ui >}}、{{< ui >}}Change in Volume{{< /ui >}} の各列にはダッシュ(—)が表示されます。

**注**: Metric Name Pricing モデルを利用しているお客様の場合、ボリューム列の名前では "Metrics" が "Points" に置き換わります。

リストを並べ替えるには、列ヘッダーをクリックします。

#### 列のカスタマイズ {#customize-columns}

メトリクス表の列を表示、非表示、並べ替え、サイズ変更できます。Datadogは、選択した列の設定をユーザーアカウントに保存します。

列を表示、非表示、または並べ替えるには: 
1. メトリクス表の上にある {{< ui >}}Columns{{< /ui >}} をクリックします。
2. {{< ui >}}Manage Columns{{< /ui >}} メニューで、トグルを使用して列の表示と非表示を切り替えます。{{< ui >}}Metric Name{{< /ui >}} 列は常に表示されます。
3. メニュー内の列をドラッグして並べ替えます。

列のサイズを変更するには、メトリックテーブルのヘッダーの端をドラッグします。

デフォルトの列を復元するには、{{< ui >}}Reset default columns{{< /ui >}}をクリックします。

{{< img src="metrics/catalog/manage_columns_2026-11-04.png" alt="各列の表示と非表示を切り替えるトグルと [Reset default columns](デフォルトの列をリセット) オプションがある [Manage Columns](列の管理) メニュー" style="width:40%;" >}}

#### [Download as CSV](CSV としてダウンロード) {#download-as-csv}

メトリックテーブルをダウンロードするには、{{< ui >}}Columns{{< /ui >}} の横にあるダウンロードアイコン ({{< ui >}}Download as CSV{{< /ui >}}) をクリックします。CSV ファイルには、テーブルに表示されている列のみが含まれます。

### メトリック詳細サイドパネル {#metric-details-sidepanel}

メトリック名をクリックすると、そのメトリックのメタデータとタグが表示される詳細サイドパネルが開きます。

{{< img src="metrics/summary/mwl_sidepanel.jpg" alt="取り込まれたカスタムメトリック、インデックス化されたカスタムメトリック、ホスト、タグ値、メタデータ、タグテーブルを表示するメトリック詳細サイドパネル" style="width:75%;">}}

サイドパネルには、メトリックに関する以下の詳細が表示されます。

| フィールド | 説明 |
|-------|-------------|
| メトリック名 | [Metrics Explorer][2] や [ダッシュボード][3] などで使用されるメトリックの名前です。 |
| 取り込まれたカスタムメトリック | メトリック名は、関連付けられたタグ値の組み合わせに応じて、複数の取り込まれたカスタムメトリックを出力する場合があります。取り込まれたカスタムメトリックは、コードから最初に送信されたすべてのデータを表します。詳細については、[カスタムメトリック][4] のドキュメントを参照してください。|
| インデックス化されたカスタムメトリック | 取り込まれたカスタムメトリックとは異なり、インデックス化されたカスタムメトリックは、Datadogプラットフォーム全体でクエリ可能なメトリックを表します。この数値は、パーセンタイル集計の追加や削除、または Metrics without Limits™ の使用によって変わる場合があります。詳細については、[Metrics without Limits™][0] のドキュメントを参照してください。|
| ホスト | メトリックを報告しているホストの総数です。|
| タグ値 | メトリックに付加されている一意のタグ値の総数です。[タグ付けの詳細はこちら][5]。|

#### メトリックのメタデータ {#metrics-metadata}

メトリックに付随するメタデータです。ほとんどのメタデータは、[Metrics Catalog](メトリックカタログ) ページまたは [Datadog API][6] で編集できます。

##### メトリックの単位 {#metric-unit}

メトリックの単位 (バイト、秒、リクエスト、クエリなど) です。詳細については、[メトリックの単位][7] のページを参照してください。

カスタムメトリックを Datadog に送信する際、グラフ内のメトリックにカーソルを合わせたときに表示される [測定単位][7] を変更できます。

**注**: メトリックのグラフの表示方法は変わりません。メトリックにカーソルを合わせたときに、生の値に適用される測定単位が変わるだけです。読みやすくするために、フォーマットが自動的に適用されます。例えば、バイト (`B`) がキロバイト (`KiB`) として表示される場合があります。

##### メトリックタイプ {#metric-type}

メトリックのタイプ (ゲージ、レート、カウント、ディストリビューション) です。詳細については、[メトリックタイプ][8] のページを参照してください。

**警告**: メトリックタイプを編集すると、**すべて**のダッシュボードとモニターで、そのメトリックの動作が変わります。

##### インテグレーション名 {#integration-name}

メトリックがサポート対象の [インテグレーション][9] から取得される場合、メタデータにインテグレーション名が表示されます。この情報は編集できません。

##### 間隔 {#interval}

メトリックの収集間隔 (秒)

##### メトリックの説明 {#metric-description}

メトリックの説明は、そのメトリックが何を表し、なぜ存在し、通常どのように使用されるかを理解するのに役立ちます。このフィールドを使用して、[カスタムメトリック][4] の説明を表示および更新します。サポート対象の [インテグレーション][9] から取得されるメトリックについては、説明があらかじめ入力されています。

##### AI 生成の説明 {#ai-generated-description}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">選択した Datadog サイトでは、AI 生成のメトリック説明を利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

カスタムメトリックの場合、Datadog はメトリック名、意味のあるタグ、クエリのアクティビティ、接続されたソースコードなど、利用可能なコンテキストを使用して説明を自動生成できます。ソースコードを追加のコンテキストとして使用するには、Datadog の [GitHub][36]、[GitLab][37]、または [Azure DevOps][38] インテグレーションをインストールし、[リポジトリ][39] を接続します。

{{< img src="metrics/summary/metric_ai_generated_descriptions_03062026.png" alt="メトリック詳細サイドパネルに表示された AI 生成のメトリック説明" style="width:80%;">}}


#### Source Code {#source-code}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-info">選択した Datadog サイトでは、Metric Source Code を利用できません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

メトリックサイドパネルの [Source Code](ソースコード) セクションでは、すべてのカスタムメトリックとその基盤となるコンテキストを一元的に表示できます。

メトリックサイドパネルの [Source Code] セクションを使用して、メトリックのソースコードを特定し、その生成方法を理解し、所有者を判断します。これにより、コンテキストと所有権が可視化され、メトリックのソースファイル、コミット履歴、blameデータに直接リンクすることで、トラブルシューティングと最適化を迅速化できます。

{{< img src="metrics/summary/metric_source_code_03262026.png" alt="メトリックのソースファイルにリンクする、メトリック詳細サイドパネルの [Source Code] セクション" style="width:80%;">}}

##### 欠落しているメトリックのトラブルシューティング {#troubleshooting-missing-metrics}

メトリックが [Source Code] に表示されない場合は、メトリックの定義方法が原因である可能性があります。

Datadogは、名前が明示的な文字列として記述されている場合にメトリックを最も適切に検出します。変数、定数、またはカスタムヘルパーを使用して構築されたメトリックは、検出されない場合があります。

メトリックが見つからない主な理由: 
- メトリック名が動的に生成されている  
- メトリックがカスタムラッパーを通じて出力されている  
- リポジトリが完全にインデックス化されていない  

ベストプラクティス: 
- 可能な限り、メトリック名を明示的な文字列として定義する  

例: 

変数を使用したメトリックの送信 (非推奨)

```java
public static final String METRIC_NAME = "my.metric.name";
statsEmitter.distribution(METRIC_NAME, value, tags);
```

明示的な文字列としてのメトリックの送信 (推奨): 

```java
timer = meterRegistry.timer("my.metric.name");
```

メトリックのソースコードをできるだけ網羅するには、Datadog の [GitHub][36]、[GitLab][37]、または [Azure DevOps][38] インテグレーションをインストールし、すべての [リポジトリ][39] を接続します。

#### タグテーブル {#tags-table}

タグテーブルでは、メトリックのデータで現在報告されているすべてのタグキーとタグ値を、さまざまな方法で調べられます。

タグテーブルを使用して、以下の操作ができます: 

- {{< ui >}}Count{{< /ui >}}列（一意のタグ値の数）でタグキーを並べ替えます。
- ページ分割されたタグテーブルから特定のタグキーを検索します。
- タグテーブルをダウンロード可能な CSV としてエクスポートします。
- メトリックに設定したタグと、メトリックとともに最初に送信されたタグを切り替えます。

特定のタグキーに対して、以下の操作ができます: 

- そのタグキーのすべてのタグ値を調査します。
- 特定のタグ `key:value` を使用して、[Metrics Catalog] ページに表示されるメトリックの一覧をさらに絞り込みます。
- Metrics Explorer で、タグ `key:value` ペアで絞り込んだこのメトリックのグラフを開きます。
- アプリケーション全体での絞り込みに使用するタグ `key:value` をコピーします。

{{< img src="metrics/summary/updated_tags_table.mp4" alt="タグテーブル" video=true style="width:75%;">}}

[タグ付けの詳細はこちら][5]。

#### メトリクス関連資産 {#metrics-related-assets}

{{< img src="metrics/summary/related_assets_dashboards_08_05_2025.png" alt="指定されたメトリクス名の関連資産" style="width:80%;">}}

組織にとってのメトリクス名の価値を判断するには、メトリクス関連資産を使用します。メトリクス関連資産とは、特定のメトリクスをクエリするダッシュボード、ノートブック、モニター、または SLO(サービスレベル目標)を指します。

1. メトリクスの詳細サイドパネルの一番下までスクロールし、[{{< ui >}}Related Assets{{< /ui >}}] セクションに移動します。
2. ドロップダウンボタンをクリックして、関心のある関連資産のタイプ（ダッシュボード、モニター、ノートブック、SLO）を表示します。検索バーを使用して、特定の資産を確認することもできます。
3. [{{< ui >}}Tags{{< /ui >}}] 列には、各資産で使用されているタグが正確に表示されます。
   
## カスタムメトリクスのボリュームの管理 {#manage-custom-metrics-volume}

以下のツールを使用して、カスタムメトリクスの使用状況を監視し、その要因となっているメトリクスを特定して、ボリュームを削減します。

カスタムメトリクスのみを表示するには、[{{< ui >}}Metric Category{{< /ui >}}] ファセットを使用してリストを絞り込みます。

<div class="alert alert-info"><a href="/account_management/billing/metric_name_pricing/">メトリクス名課金モデル</a>をご利用のお客様は、<a href="/metrics/guide/metric_name_pricing_experience/">メトリクス名課金におけるメトリクスエクスペリエンスの変更ガイド</a>を参照し、メトリクスの使用量を最適化します。</div>

### カスタムメトリクスの使用状況グラフ {#custom-metrics-usage-graphs}

[Metrics Catalog](メトリクスカタログ)ページの上部にある使用状況グラフには、アカウントの推定カスタムメトリクス使用量がリアルタイムで表示されます。グラフには、料金モデルに応じて異なる課金ディメンションが表示されます。

- **カーディナリティ課金**: {{< ui >}}Total Estimated Indexed Custom Metrics{{< /ui >}}(Datadog で引き続きクエリ可能なメトリクスとタグ)および {{< ui >}}Total Estimated Ingested Custom Metrics{{< /ui >}}(Metrics without Limits™ で構成されたすべてのメトリクスの元のボリューム)。
- **メトリクス名課金**: アカウントの推定ユニークメトリクス名数、課金対象のインデックスポイントボリューム、および取り込みポイントに対するインデックスポイントの比率。詳細については、「[Metrics Experience Changes for Metric Name Pricing][41]」ガイドを参照してください。

グラフの背後にあるクエリを調査するには、[{{< ui >}}Open in Metrics Explorer{{< /ui >}}] をクリックします。

{{< img src="metrics/catalog/usage_graphs_2026-11-04.png" alt="カーディナリティ課金用の [Total Estimated Indexed Custom Metrics](推定インデックス済みカスタムメトリクス合計)および [Total Estimated Ingested Custom Metrics](推定取り込み済みカスタムメトリクス合計)の使用状況グラフ。" style="width:100%;" >}}

### ボリュームによるメトリクスの並べ替え {#sort-metrics-by-volume}

メトリクス表をボリューム列で並べ替えます。例:
- [{{< ui >}}Est. Indexed Metrics{{< /ui >}}] で並べ替え、インデックス付きカスタムメトリクスのボリュームが大きいメトリクス名を見つけます。
- [{{< ui >}}Change in Volume{{< /ui >}}] で並べ替え、ボリュームの変化が最も大きいメトリクス名を見つけます。これらのメトリクスは、選択した期間中に意図せず急増した可能性があります。アカウントの推定リアルタイムカスタムメトリクス使用量に関するアラートを受け取った場合は、このビューを使用して急増の原因を調査します。

### メトリクスのボリュームの経時比較 {#compare-a-metrics-volume-over-time}

{{< img src="metrics/catalog/change_in_volume_popover_2026-11-03.png" alt="[Change in Volume](ボリュームの変化)ポップオーバー。メトリクスのインデックス付きカスタムメトリクスの経時変化と、選択した期間のボリュームの変化を示すグラフが表示されます。" style="width:70%;" >}}

[{{< ui >}}Change in Volume{{< /ui >}}] 列を使用して、メトリクス名のインデックス付きカスタムメトリクスの数(カーディナリティ)の経時変化を比較します。1つのメトリクス名で、複数のインデックス付きカスタムメトリクスを出力できます。詳細については、「[Custom Metrics Billing][42]」を参照してください。

急増しているメトリクスのカーディナリティの経時的な変化を比較するには、次の手順を実行します。
1. ページの右上隅で期間を選択します。Datadogでは、{{< ui >}}Past 1 Day{{< /ui >}}または{{< ui >}}Past 4 Weeks{{< /ui >}}を推奨しています。
2. カーディナリティを表示するメトリクスの行で、[{{< ui >}}Change in Volume{{< /ui >}}] 列の値をクリックします。メトリクスのカーディナリティの経時的な比較グラフと、急増の増加率を示すポップオーバーが開きます。
3. (任意) [`% change`] の Change モニターを作成し、このメトリクスの急増を通知します。詳細については、「[変更アラートモニター][43]」のドキュメントを参照してください。

### クエリされていないメトリクスの特定 {#identify-unqueried-metrics}

カスタムメトリクスのコストを削減するには、アクティブにクエリされていない、ボリュームの大きいメトリクス名から着手します。これらのメトリクスを見つけるには、[{{< ui >}}Query Activity{{< /ui >}}] ファセットで期間を選択します。リストには、ダッシュボード、ノートブック、モニター、SLO、Metrics Explorer、または API(アプリケーションプログラミングインターフェース)でクエリされていないメトリクス名だけが表示されます。[{{< ui >}}Est. Indexed Metrics{{< /ui >}}] で並べ替え、これらのメトリクスのうちボリュームが最も大きいものから表示します。

これらのメトリクスの量とコストを削減するには、それらのタグを一括で構成します。詳細については、「[複数のメトリクスの設定](#configuration-of-multiple-metrics)」セクションを参照してください。コスト最適化の完全なワークフローについては、「[カスタムメトリクスのガバナンスに関するベストプラクティス][44]」を参照してください。

### カスタムメトリクスタグのカーディナリティエクスプローラー{#custom-metrics-tags-cardinality-explorer}

{{< img src="metrics/tagsexplorer.png" alt="急増しているメトリクス名のカスタムメトリクスタグのカーディナリティエクスプローラー" style="width:80%;">}}
特定のメトリクス名が大量のカスタムメトリクスを出力している理由や、急増している理由を特定するには、カスタムメトリクスタグのカーディナリティエクスプローラーを使用します。これにより、急増の原因となっているタグキーを特定できます。Metrics without Limits™ を使用してそれらをすぐに除外し、コストを削減できます。

### 複数のメトリクスの設定 {#configuration-of-multiple-metrics}

メトリクス表の上にある [{{< ui >}}Actions{{< /ui >}}] をクリックして、一度に複数のメトリクスを設定します。

{{< img src="metrics/catalog/actions_menu_2026-11-04.png" alt="[Manage Metric Name Filtering Rules](メトリクス名のフィルタリングルールの管理)、[Manage Agent-Side Tag Aggregation Rules](Agent 側のタグ集計ルールの管理)、[Manage Percentile Aggregations](パーセンタイル集計の管理)、[Manage Historical Metrics](履歴メトリクスの管理)の各オプションを含む [Actions](アクション)メニュー。" style="width:60%;" >}}

* [{{< ui >}}Manage Metric Name Filtering Rules{{< /ui >}}](プレビュー): 取り込み前に Datadog Agent で名前を指定してカスタムメトリクスを破棄します。詳細については、「[カスタムメトリクスのエージェント側フィルタリング][47]」ガイドを参照してください。
* {{< ui >}}Manage Agent-Side Tag Aggregation Rules{{< /ui >}}(プレビュー): Datadog に送信される前に、Datadog Agent でタグを削除し、カスタムメトリクスを再集計します。詳細については、[エージェント側のタグ集計][48]ガイドを参照してください。
* [{{< ui >}}Manage Percentile Aggregations{{< /ui >}}]: 複数のディストリビューションメトリクスにわたるパーセンタイル、しきい値、および標準偏差のクエリを有効または無効にします。詳細については、[ディストリビューションのページ][31]を参照してください。

{{< img src="metrics/summary/percentile_aggregations_toggle_2025-04-16.png" alt="パーセンタイル集計の管理の切り替え" style="width:100%;">}}

* [{{< ui >}}Manage Historical Metrics{{< /ui >}}]: 過去のメトリクスデータのバックフィルや修正を行うために、履歴メトリクスの取り込みを有効または無効にします。詳細については、[履歴メトリクスの取り込みページ][30]を参照してください。

複数のメトリクスでタグを設定するには、[タグインデックス作成ルール][45]を使用します。ルールはメトリクス名、名前空間、またはすべてのカスタムメトリクスに適用され、一致する新しいメトリクスに自動的に適用されます。たとえば、ルールを使用して、クエリや関連資産で使用されていないタグのインデックスを解除できます。インデックス化されていないタグはクエリできなくなりますが、Datadogは引き続きそれらを取り込みます。Metrics without Limits™ の既存の設定は、タグインデックス作成ルールよりも優先されます。

ルールを作成するには、[{{< ui >}}Metrics → Settings{{< /ui >}}][46] に移動し、[{{< ui >}}+ Create Rule{{< /ui >}}] をクリックします。単一のメトリクスでタグを設定するには、[Metrics without Limits™](#metrics-without-limits) セクションを参照してください。

### Metrics without Limits™ {#metrics-without-limits}
Metrics without Limits™ を使用すると、エージェントやコードレベルの変更を必要とせずに、カスタムメトリクスのサイズを制御できます。

**注**: Metrics without Limits™ は、カスタムメトリクスでのみ利用可能です。

単一のメトリクスでタグを設定するには、以下の手順に従います。複数のメトリクスでタグを設定するには、[複数のメトリクスを設定する](#configuration-of-multiple-metrics) セクションを参照します。

{{< img src="metrics/distributions/managetags.png" alt="ディストリビューションでのタグの設定" style="width:80%;">}}

1. メトリクス表でカスタムメトリクス名をクリックし、メトリクスの詳細サイドパネルを開きます。
2. [{{< ui >}}Manage Tags{{< /ui >}}] ボタンをクリックして、タグ設定モーダルを開きます。
3. [{{< ui >}}Include tags...{{< /ui >}}] または [{{< ui >}}Exclude tags...{{< /ui >}}] を選択し、クエリ対象に含めるタグと含めないタグを設定します。タグ設定の詳細については、[Metrics without Limits][0] のドキュメントを参照してください。
4. [{{< ui >}}Save{{< /ui >}}] を選択する前に、カーディナリティ推定ツールで設定予定のタグ構成による影響をプレビューします。

**注**: カーディナリティ推定ツールを使用するには、メトリクスの作成から 48 時間を超えている必要があります。

#### クエリ可能なタグ {#queryable-tags}

Metrics without Limits™ でメトリクスを設定すると、どのタグが引き続きクエリ可能かを確認できます。これらは、_インデックス付きカスタムメトリクス_ のボリュームに寄与するタグです。また、_取り込み済みカスタムメトリクス_ のボリュームに寄与する、元々送信および取り込まれたすべてのタグに切り替えることもできます。

## メトリクスの発生源の定義 {#metric-origin-definitions}

この表は、ファセットに表示されるメトリクスの発生源と、それがどこから送信されたかとのマッピングを示しています。

| [Metric Origin](メトリクスの発生源)           | 送信元                                                                |
| ------------------------| ----------------------------------------------------------------------------- |
| API Catalog             | Datadog の [Catalog][13] 製品が APIM エンドポイントから送信した時系列データ。
| APM                     | トレースおよびスパンメトリクスから生成されたメトリクスについて、Datadog APM 製品が送信した時系列データ。
| Agent                   | [Agent integrations][10]、[built-in integrations][9]、[DogStatsD][32]、または [custom Agent checks][33] から収集され、Datadog Agent によって送信された時系列データ。
| Cloud Security                     | Datadog [Cloud Security][14] 製品によって送信された時系列データ。
| Cloud Integrations      | AWS、Azure、Google Cloud などのクラウドプロバイダーから、それぞれのインテグレーションを通じて収集された時系列データ。
| DBM                     | MySQL、Oracle、Postgres のアクティビティ、クエリ、ロックに関するインサイトを含む、Datadog [Database Monitoring][15] 製品によって送信された時系列データ。
| DSM                     | DSM のスパンおよびトレースから生成されたメトリクスについて、Datadog [Data Streams Monitoring][16] 製品が送信した時系列データ。
| Datadog Exporter        | [OpenTelemetry Collector][17] または [Datadog Exporter][18] によって送信された時系列データ。
| Datadog Platform        | メトリクスインテークによって送信され、[メトリクスの使用状況の報告][11] に使用される時系列データ。
| Events                  | Datadog Events プラットフォームから生成される時系列データ。
| Agent Observability       | `llmobs_to_metrics` サービスを使用して Agent Observability 製品から出力される時系列データ。
| Logs                    | Datadog [Logs][28] プラットフォームから生成される時系列データ。
| Metrics API             | Datadog の [OTLP Ingestion endpoint][21]、対応する Datadog インテグレーションがある OTel レシーバー、推定使用量メトリクス用のポイント、または Datadog API Client を使用して送信される時系列データ。
| CNM                     | Datadog [Cloud Network Monitoring][19] 製品によって送信される時系列データ。
| Observability Pipelines | エラーメトリクスやパフォーマンスメトリクスを含む、Datadog [Observability Pipelines][20] によって送信される時系列データ。
| Other                   | 対応する DD インテグレーションがない時系列データ。
| Processes               | Datadog [Processes][22] 製品から生成される時系列データ。
| RUM                     | Datadog [Real User Monitoring][23] 製品から生成される時系列データ。
| SAAS Integrations       | Slack、Docker、PagerDuty などの広く使われている SaaS プラットフォームから収集される時系列データ。
| Serverless              | Function、App Services、Cloud Run、Container App のメトリクスを含む、Datadog [Serverless][24] プラットフォームによって送信される時系列データ。
| Catalog         | [Scorecard][29] メトリクスを含む、Datadog [Catalog][25] 製品によって送信される時系列データ。
| Synthetic Monitoring    | Datadog [Synthetic Monitoring][26] 製品から生成されるシンセティックモニタリングおよび継続的テストのメトリクス。
| USM                     | Datadog [Universal Service Monitoring][27] 製品から生成される時系列データ。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[0]: /ja/metrics/metrics-without-limits
[1]: https://app.datadoghq.com/metric/catalog
[2]: /ja/metrics/explorer/
[3]: /ja/dashboards/
[4]: /ja/metrics/custom_metrics/
[5]: /ja/getting_started/tagging/
[6]: /ja/api/latest/metrics/#edit-metric-metadata
[7]: /ja/metrics/units/
[8]: /ja/metrics/types/
[9]: /ja/integrations/
[10]: /ja/integrations/agent_metrics/
[11]: /ja/account_management/billing/usage_metrics/
[13]: /ja/internal_developer_portal/catalog/endpoints/
[14]: /ja/security/cloud_security_management/
[15]: /ja/database_monitoring/
[16]: /ja/data_streams/
[17]: /ja/opentelemetry/setup/collector_exporter/
[18]: /ja/opentelemetry/collector_exporter/
[19]: /ja/network_monitoring/cloud_network_monitoring/
[20]: /ja/observability_pipelines/
[21]: /ja/opentelemetry/setup/otlp_ingest_in_the_agent/
[22]: /ja/integrations/process/
[23]: /ja/monitors/types/real_user_monitoring/
[24]: /ja/serverless/
[25]: /ja/internal_developer_portal/catalog/
[26]: /ja/synthetics/
[27]: /ja/universal_service_monitoring/
[28]: /ja/logs/
[29]: /ja/internal_developer_portal/scorecards/
[30]: /ja/metrics/custom_metrics/historical_metrics/#bulk-configuration-for-multiple-metrics
[31]: /ja/metrics/distributions/#bulk-configuration-for-multiple-metrics
[32]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/
[33]: /ja/metrics/custom_metrics/agent_metrics_submission/
[36]: https://app.datadoghq.com/integrations/github/configuration
[37]: https://app.datadoghq.com/integrations/gitlab-source-code
[38]: https://app.datadoghq.com/integrations/azure-devops-source-code?subPath=configuration
[39]: https://app.datadoghq.com/source-code/repositories
[41]: /ja/metrics/guide/metric_name_pricing_experience/
[42]: /ja/account_management/billing/custom_metrics/
[43]: /ja/monitors/types/change-alert/
[44]: /ja/metrics/guide/custom_metrics_governance/
[45]: /ja/metrics/guide/tag-indexing-rules/
[46]: https://app.datadoghq.com/metric/settings
[47]: /ja/metrics/guide/agent-filtering-for-custom-metrics/
[48]: /ja/metrics/guide/agent-side-tag-aggregation/