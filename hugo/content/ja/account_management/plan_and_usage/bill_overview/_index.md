---
description: Datadogのコスト、使用状況の傾向、月末の予測コストを、日次内訳、製品レベルの詳細、マルチ組織フィルタリングを備えた単一のページで確認できます。
further_reading:
- link: account_management/plan_and_usage/cost_details/
  tag: ドキュメント
  text: コストの詳細
- link: account_management/plan_and_usage/usage_details/
  tag: ドキュメント
  text: 使用状況の詳細
- link: account_management/billing/usage_attribution/
  tag: ドキュメント
  text: 使用状況のアトリビューション
- link: cloud_cost_management/datadog_costs/
  tag: ドキュメント
  text: Datadogのコスト
- link: account_management/plan_and_usage/bill_overview/partner_purchased_cost_visibility/
  tag: ドキュメント
  text: パートナー経由で購入する顧客向けのコスト可視化
title: '[Bill Overview](請求の概要)'
---
Datadogのコスト、使用状況の傾向、月末の予測コストを、日次内訳、製品レベルの詳細、マルチ組織フィルタリングを備えた単一のページで確認できます。

[**Bill Overview**][1] ページでは、管理者が Datadog のコストと使用状況を 1 つのビューで確認できます。2026年3月から開始される段階的なロールアウト中に自動的に有効になります。

## グローバルフィルター {#global-filters}

以下のフィルターが {{< ui >}}Bill Overview{{< /ui >}} ページに適用されます。

- {{< ui >}}Product Category{{< /ui >}}: インフラストラクチャ、APM、ログ、セキュリティ、AI/MLなどのより広範な製品ファミリーで、すべてのビューをフィルタリングします。
- {{< ui >}}Billing Dimension{{< /ui >}}: 特定の請求または計測ディメンション(例: Infra Hosts、Indexed Logs、Synthetic Browser Tests)に絞り込みます。
- {{< ui >}}Sub-Org{{< /ui >}}: 特定の子組織にフィルタリングします。
- {{< ui >}}Group by Sub-Org{{< /ui >}}: 切り替えて、コストをサブ組織ごとにグループ化します。
- {{< ui >}}Time range{{< /ui >}}: 請求期間を選択します。前後の矢印を使用して、月を移動します。

## コストの概要 {#cost-summary}

ページ上部のコストの概要には、次の項目が表示されます。

- {{< ui >}}Estimated cost to date{{< /ui >}}: 現在の請求期間の経過日数に対する推定合計コスト
- {{< ui >}}Projected total{{< /ui >}}: 現在の使用パターンが月末まで続いた場合の推定合計コスト（前月比のパーセンテージ変化を含む）

## 日次コストの内訳 {#daily-cost-breakdown}

コストの概要の下にある{{< ui >}}Daily Cost Breakdown{{< /ui >}}積み上げ棒グラフは、選択した期間の各日について、請求ディメンション別に内訳されたコストを示しています。グラフ内の各色は、異なる請求ディメンションを表しています。展開アイコンをクリックして、グラフを全画面表示します。

{{< img src="account_management/plan_and_usage/bill-overview-main-light.png" alt="コスト概要のヘッダー、[Daily Cost Breakdown](日次コストの内訳) の積み上げ棒グラフ、[Trends](トレンド) タブが表示されている [Bill Overview] ページ" >}}

## [Trends] タブ {#trends-tab}

{{< ui >}}Trends{{< /ui >}}タブには、4つの並べ替えオプションに基づいて調査すべき製品が表示されます。

- {{< ui >}}Highest % Cost Change{{< /ui >}}
- {{< ui >}}Highest Cost Change ($){{< /ui >}}
- {{< ui >}}Highest Total Cost{{< /ui >}}
- {{< ui >}}Highest % Usage Change{{< /ui >}}

並べ替えオプションを選択して、表示されるカードを更新します。各製品カードには以下が表示されます。

期間の- {{< ui >}}Total Cost{{< /ui >}}
- {{< ui >}}Projected EOM{{< /ui >}}コスト
- {{< ui >}}Month-over-month change{{< /ui >}}（パーセンテージバッジとして表示）
前月と当月を対象とする- {{< ui >}}Daily Cost{{< /ui >}}棒グラフ
- {{< ui >}}Usage{{< /ui >}}。自然単位で表した合計使用量として表示されます。例: スキャンしたデータの PB(ペタバイト)、Custom Metrics。合計コストと使用量に関連するカードにのみ表示されます。

カードの{{< ui >}}View Details{{< /ui >}}をクリックすると、[製品詳細ページ][2]が開きます。

{{< img src="account_management/plan_and_usage/bill-overview-trends-light.png" alt="[Highest Total Cost](合計コストが最大) の順に製品カードを表示した [Trends] タブ" >}}

## [Product List](製品リスト) タブ {#product-list-tab}

{{< ui >}}Product List{{< /ui >}}タブには、すべての請求ディメンションが、コストと使用量を並べて表形式で表示されます。

製品行の任意の場所をクリックすると、[製品詳細ページ][2]が開きます。行の末尾にカーソルを合わせると、その請求ディメンションのコストモニターをすばやく作成できます。

#### 表の列 {#table-columns}

| 列 | 説明 |
|---|---|
| 請求ディメンション | 製品または請求ディメンションの名前 |
| コスト — 合計 | 対象期間中に現時点までに請求されたコスト |
| コスト — 予測EOM | 月末の予測合計コスト |
| コスト — 変化 | 前の期間と比較した金額（ドル）および割合の変化 |
| 使用量 — 合計 | 自然単位での合計使用量 |
| 使用量 — 変化 | 比較期間に対する使用量の変化 |

表の上のコントロールを使用して、{{< ui >}}Monthly{{< /ui >}}ビューと{{< ui >}}Daily{{< /ui >}}ビューを切り替えます。{{< ui >}}Download as CSV{{< /ui >}}ボタンを使用して、表全体を`.csv`ファイルとしてダウンロードします。表はページ分割されており、デフォルトで1ページあたり10行が表示されます。

{{< img src="account_management/plan_and_usage/bill-overview-product-list-light.png" alt="請求ディメンションの表に [Cost](コスト) 列と [Usage](使用量) 列を表示した [Product List] タブ" >}}

## 製品詳細ページ {#product-detail-page}

トレンドカードの{{< ui >}}View Details{{< /ui >}}をクリックするか、{{< ui >}}Product List{{< /ui >}}表の任意の行をクリックして、単一の課金ディメンションの製品詳細ページを開きます。

{{< img src="account_management/plan_and_usage/bill-overview-detail-light-3.png" alt="ホストタイプ別の内訳と [Usage Types](使用タイプ) の積み上げ棒グラフを含む [Usage Overview](使用量の概要) セクションを、[Resource Drilldown](リソースのドリルダウン) の表と [Download Billable Resources as CSV](課金対象リソースを CSV としてダウンロード) ボタンの上に表示した Infra Hosts の製品詳細ページ" >}}

### コストの概要 {#cost-overview}

- {{< ui >}}Total Cost{{< /ui >}}: 選択した期間の現在までの合計請求コスト
- {{< ui >}}Projected Cost Change{{< /ui >}}: 前期比の予測変化額（ドル）と変化率（パーセント）
- {{< ui >}}Projected EOM{{< /ui >}}: 月末時点の推定総コスト
- {{< ui >}}Daily Cost{{< /ui >}} 棒グラフ: 前月と当月の日次コスト。当月がハイライト表示されます。バーにカーソルを合わせると、その日のコストが表示されます。{{< ui >}}Show Usage Charges Only{{< /ui >}}を切り替えて、オンデマンド料金のみを表示します。
- {{< ui >}}Drilldown in Cloud Cost{{< /ui >}}: クリックすると、選択した請求ディメンションで事前フィルタリングされたCloud Cost Managementが開きます。

### [Usage Overview] {#usage-overview}

- {{< ui >}}Total Usage{{< /ui >}}: 選択した期間の合計消費ユニット数
- {{< ui >}}Usage Change{{< /ui >}}: 前期比の使用量の変化（数量およびパーセンテージ）
- {{< ui >}}Usage breakdown by sub-dimension{{< /ui >}}: 各サブディメンションの個別使用量合計。例えば、Sensitive Data Scanner では、[Scanned Events](スキャンされたイベント)、[Scanned Logs](スキャンされたログ)、[Scanned RUM Sessions](スキャンされた RUM セッション)、[Scanned Spans](スキャンされたスパン) が個別に表示されます。
- {{< ui >}}Usage Types{{< /ui >}}棒グラフ: サブディメンション別の日次使用量の積み上げ表示
- {{< ui >}}Allotment Usage{{< /ui >}}: 消費量と契約上の割り当て量を比較する進捗バー。使用量が割り当て量を超えると「>100%」と表示されます
- {{< ui >}}Drilldown in Usage Attribution{{< /ui >}}: クリックすると、選択した請求ディメンションで事前フィルタリングされた{{< ui >}}Usage Attribution{{< /ui >}}が開きます。

### [Resource Drilldown] {#resource-drilldown}

InfraおよびAPMホストの場合、{{< ui >}}Resource Drilldown{{< /ui >}}には、選択した月の課金対象合計を構成する個々のホストがリストされます。

表の上にあるフィールドを使用して、名前、タイプ、または組織で検索します。表はページ分割されており、デフォルトで1ページあたり10行が表示されます。リスト全体をエクスポートするには、{{< ui >}}Download Billable Resources as CSV{{< /ui >}} をクリックします。

### [Download Billable Resources as CSV] {#download-billable-resources-as-csv}

{{< site-region region="gov,gov2" >}}
<div class="alert alert-warning">選択した<a href="/getting_started/site">Datadogサイト</a>では、課金対象リソースをCSVとしてダウンロードすることはサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

指定した月の課金対象リソースのCSVをダウンロードします。これを使用して、[Bill Overview] ページに表示される合計を照合し、使用量の大部分を占めるリソースを特定し、タグに基づいて使用量をチームに割り当て、月ごとの比較で予期しない変化を見つけることができます。

リストをエクスポートするには:

1. サイドパネルで、右上の月セレクターを使用して月を選択します。終了した暦月のデータのみエクスポートできます。
2. {{< ui >}}Resource Drilldown{{< /ui >}}で、{{< ui >}}Download Billable Resources as CSV{{< /ui >}}をクリックします。

CSVには、ホストごとに1行ずつ、以下の列が含まれています。

| 列| 説明|
|---|---|
| `Org Name` | 組織名。|
| `Public ID` | 組織の公開識別子。|
| `Timestamp` | 99 パーセンタイルで課金される組織の場合、その月に使用量が 99 パーセンタイルとして測定された時間。合計ベースで課金される組織の場合、その月の初日。|
| `Resource Type` | リソースのタイプ（例: `agent`、`aws`、`vsphere`）。|
| `Resource Name` | リソース名または識別子（例: ホスト名やインスタンスID）。|
| `Usage Value` | 99パーセンタイルで課金される組織の場合、ホストごとの`1`。合計ベースで課金される組織の場合、その月のホスト時間（例: 30 日間の月を通して存在したホストでは `720`）。|
| `Tags` | ホストのキーと値のペアからなるタグのJSONオブジェクト。ホストにタグがない場合は空（`{}`）になります。|

すべての行の `Usage Value` の合計は、[Bill Overview](請求概要) ページに表示される [Infra Hosts](インフラストラクチャホスト) または [APM Hosts](APM ホスト) の合計と一致し、99 パーセンタイルで課金される組織ではホスト数、合計ベースで課金される組織ではホスト時間を表します。

**注**: UI の [Resource Drilldown](リソースドリルダウン) テーブルには、`Resource Name`、`Resource Type`、`Usage Value`、`Organization` (CSV の `Org Name` に相当) の 4 列のみが表示されます。

## 権限 {#permissions}

[Bill Overview] の各セクションにアクセスするには、以下の権限が必要です。

| セクション | 必要な権限 |
|---|---|
| [Bill Overview] (コストデータ) | `BILLING_READ` |
| [Usage Tab](使用状況タブ) | `USAGE_READ` |
| [Plan Details](プラン詳細) | `BILLING_READ` + `CONTRACT_READ` |
| [Billing History](請求履歴) | `BILLING_READ` + `CONTRACT_READ` |
| Usage Attribution | `USAGE_READ` + Enterprise または Pro プラン |
| サブ組織のコスト傾向 | 親組織で`suborg_cost_trends`が有効になっている必要があります |

### 契約情報 {#contract-information}

`CONTRACT_READ`は2026年10月に導入され、その時点で`BILLING_READ`を保持していたすべてのロールに自動的に付与されました。Datadog Adminロールを持つユーザーには、デフォルトで`CONTRACT_READ`が付与されています。契約情報には、[プラン]ページおよび[請求履歴]ページのすべての情報と、[請求概要]ページのドローダウン合計が含まれます。

契約情報を閲覧できるユーザーを制限するには、そのアクセス権を持たせないロールから `CONTRACT_READ` を削除し、`BILLING_READ` はそのまま残します。これらのユーザーはコストおよび使用状況データへのアクセス権は保持しますが、{{< ui >}}Plan Details{{< /ui >}}および{{< ui >}}Billing History{{< /ui >}}へのアクセス権は失います。

権限の管理については、[ロールベースのアクセス制御][3]を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/billing/bill-overview
[2]: /ja/account_management/plan_and_usage/bill_overview/#product-detail-page
[3]: /ja/account_management/rbac/