---
aliases:
- /ja/account_management/billing/usage_details/
description: 当月累計サマリー、使用状況の傾向、上位のカスタムメトリクス、インデックス別のログ使用量を確認し、すべての製品にわたる Datadog の使用状況を監視できます。
title: 使用状況の詳細
---
{{< callout url="" btn_hidden="true" header="新機能: [Bill Overview](請求の概要)" respect-site-support="false" >}}
新しい [Bill Overview] は現在、限定提供中で、2026 年 3 月からすべての組織に自動的に展開されます。[詳細はこちら](/account_management/plan_and_usage/bill_overview/)。
{{< /callout >}}

## 概要 {#overview}

管理者は、左下のユーザー名にカーソルを合わせ、次の場所に移動すると、[[Usage][1]](使用状況) ページにアクセスできます。
`Plan & Usage`--> `Usage`.

[Usage] ページには、製品カテゴリ別にグループ化された使用状況が表示されます。製品タブに移動してその製品カテゴリの使用状況を表示するか、[All](すべて) タブに移動してすべての製品の使用状況を表示できます。各タブでは、以下の情報を提供しています。

* 当月累計サマリー
* 全体の使用状況 (現在および過去)

一部の製品タブには、追加のツールも含まれています。

* [Custom Metrics](カスタムメトリクス) タブ: 上位のカスタムメトリクス
* [Log Management](ログ管理) タブ: インデックス別のログ使用量

## 当月累計サマリー {#month-to-date-summary}

このセクションでは、当月累計の使用状況を要約しています。[All] タブでは、インフラストラクチャホスト、コンテナ、カスタムメトリクス、APM (アプリケーションパフォーマンスモニタリング) ホスト、ログ、およびその月に使用したプラットフォームのその他の部分の当月累計使用状況を表示できます。

{{< img src="account_management/billing/usage-details-v2-01.png" alt="使用状況の概要 - [All] タブ" >}}

製品固有のタブでは、その製品カテゴリに含まれる製品の当月累計使用状況を表示できます。

{{< img src="account_management/billing/usage-details-v2-02.png" alt="使用状況の概要 - ネットワーク" >}}

上記の当月累計使用状況は [All] の使用状況であり、製品の試用など、請求対象外の使用状況も含まれています。ほとんどのアカウントでは、最終的な請求額に算入される使用状況のみを示す [Billable](請求対象) の使用状況を表示できます。[Billable] ビューでは、使用状況がコミットメント、割り当て分、オンデマンド使用分に分類されます。

{{< img src="account_management/billing/UsageTilesWithAllPills.png" alt="使用状況の概要 - [Billable]" >}}
API ユーザー向けに、[[All][2]] の使用状況および [[Billable][3]] の使用状況にアクセスするためのエンドポイントが用意されています。

各製品の当月累計の使用状況は次のように計算されます。

| 製品                   | 説明                                                                                                                |
|--------------------------|-----------------------------------------------------------------------------------------------------------------------------|
| インフラストラクチャホスト             | 当月の各時間における重複を除いたインフラストラクチャホスト数の 99 パーセンタイル値を表示します。                        |
| コンテナ               | 当月の各時間における重複を除いたコンテナ数の最大値 (ハイウォーターマーク) を表示します。                                   |
| APM ホスト                | 当月の各時間における重複を除いた APM ホスト数の 99 パーセンタイル値を表示します。                                   |
| プロファイル済みホスト           | 当月の各時間における重複を除いたプロファイル済みホスト数の 99 パーセンタイル値を表示します。                              |
| プロファイル済みコンテナ      | 当月の各時間における重複を除いたプロファイル済みコンテナ数の平均を表示します。                                 |
| カスタムメトリクス           | 当月の各時間における重複を除いた[カスタムメトリクス][4]数の平均を表示します。                              |
| 取り込まれたカスタムメトリクス  | 当月の各時間における重複を除いた取り込み済みカスタムメトリクス数の平均を表示します。                          |
| インジェストされたログ            | 当月の全時間帯においてインジェストされたログのバイト数の合計を表示します。                                               |
| インデックス化されたログ             | 当月の全時間帯においてインデックス化されたログイベントの合計を表示します。                                               |
| スキャンされたログ             | 当月の全時間帯において Sensitive Data Scanner によってスキャンされたログのバイト数の合計を表示します。                      |
| インジェストされたスパン           | 当月の全時間帯においてインジェストされたスパンの合計を表示します。                                                   |
| Indexed Spans            | 当月の全時間帯にインデックス化された Indexed Spans の合計を表示します。                                            |
| 分析対象のログ (セキュリティ) | 当月の全時間帯に取り込まれた分析対象のログのバイト数の合計を表示します。                                      |
| サーバーレス関数     | 当月の各時間帯に 1 回以上実行された関数の数の平均を表示します。             |
| サーバーレス呼び出し   | 当月の全時間帯にわたる全呼び出しの合計を表示します。                                                      |
| Fargate タスク            | 当月の全時間帯にわたるすべての Fargate タスクの合計を表示します。                                                    |
| ネットワークホスト            | 当月の各時間帯における重複を除いたネットワークホスト数の 99 パーセンタイル値を表示します。                               |
| ネットワークフロー            | 当月の全時間帯にわたってインデックスされた全ネットワークフローの合計を表示します。                                            |
| ネットワークデバイス          | 当月の各時間帯における重複を除いたネットワークデバイス数の 99 パーセンタイル値を表示します。                             |
| Synthetic API テスト      | 当月の全時間帯にわたる Synthetic API テストの合計を表示します。                                              |
| Synthetic ブラウザテスト  | 当月の全時間帯にわたる Synthetic ブラウザテストの合計を表示します。                                          |
| RUM (リアルユーザーモニタリング) セッション             | 当月の全時間帯にわたる重複を除いた RUM セッション数の合計を表示します。                                            |
| インシデント管理      | 選択した月の現時点までに、インシデントのライフサイクルおよびタイムラインを操作した重複を除いたアクティブユーザー数を表示します。    |
| IoT (モノのインターネット) デバイス              | 当月の各時間帯における重複を除いた IoT デバイス数の 99 パーセンタイル値を表示します。                                 |


## 使用状況の傾向 {#usage-trends}

[使用状況の傾向][5] セクションには、アカウント内の全組織における合計使用状況を表示する製品使用状況グラフが含まれています。使用状況レポートは、{{< ui >}}Download as CSV{{< /ui >}} ボタンからダウンロードできます。各組織について、これらのレポートには製品ごとの時間単位の使用状況の内訳が含まれています。

{{< img src="account_management/billing/UsageTrendsOverviewAndCSV.png" alt="Datadog アプリケーションの使用状況の傾向グラフページで、CSV としてダウンロードするオプションが強調表示されています。" style="width:100%; align:left" >}}

サブタイプを持つ製品については、各カテゴリがその製品のグラフ上で区別されます。

{{< img src="account_management/billing/UsageGraphsByProductTab.png" alt="インフラストラクチャタブが選択され、インフラストラクチャホスト、エージェントホスト、コンテナなどのサブタイプ別使用状況を示す複数のグラフが表示された使用状況の概要" style="width:100%; align:left" >}}

より詳細な製品サブタイプのグラフは、各製品のタブで確認できます。例えば、ホストタイプ別の内訳は [Infrastructure](インフラストラクチャ) タブで確認できます。

{{< img src="account_management/billing/UsageBreakdownByProductSubtype.png" alt="[Infrastructure] タブの [Usage trends](使用状況の傾向) セクションにあり、Agent hosts と AWS hosts を示す [Infra Hosts](インフラストラクチャホスト) グラフ、および Daily Indexed Live Logs と Cumulative Indexed Live Logs を示す [Indexed Logs](インデックス化されたログ) グラフ" style="width:100%; align:left" >}}
 
合計ベースの製品については、経時的な累積使用量を確認できます。

{{< img src="account_management/billing/CumulativeUsageLine.png" alt="[Ingested Spans](取り込まれたスパン) と [Indexed Spans] のグラフ。それぞれのスパンの日次合計と累積合計のデータがプロットされています。" style="width:100%; align:left" >}}

期間の選択では、使用量グラフを日次、週次、月次、年次の間隔で表示できます。

{{< img src="account_management/billing/TimeGranularity.png" alt="使用量グラフの時間間隔" style="width:100%; align:left" >}}

## 請求対象のオンデマンド表示とコミットメントのライン {#billable-on-demand-pills-and-committed-lines}

<div class="alert alert-danger">この機能はベータ版です。アクセスをリクエストし、組織がこの機能の利用条件を満たしていることを確認するには、アカウント担当者または <a href="https://docs.datadoghq.com/help/">Customer Support</a> にお問い合わせください。</div>

紫色のオンデマンドピルは、課金対象の使用量のうち、オンデマンド使用量である部分を強調表示します。青色のコミット済みおよび割り当て済みピルは、コミットメントおよび親製品からの<a href="https://www.datadoghq.com/pricing/allotments/">割り当て</a>によってカバーされている使用量の部分を強調表示します。破線の `Committed` は、親製品からの割り当てを含まない、製品ごとのコミットメント(Custom Metrics や Containers など)を示します。

カードにコミット済みおよび割り当て済みのピルを表示するには、{{< ui >}}See included usage{{< /ui >}} トグルがオンになっていることを確認します。
1.  コミット済みおよび割り当て済みの使用量データを表示する合計使用量カードで、目のアイコン({{< ui >}}See included usage{{< /ui >}})をクリックします。
1. アイコンが斜線の入った目のマークに変わります。コミット済みおよび割り当て済みのピルがカードに表示されます。

{{< img src="account_management/billing/UsageTilesWithPillsUsageTrendsWithCommittedLine.png" alt="トレンドグラフ上の課金対象オンデマンドピルとコミット済み使用量の線" style="width:100%; align:left" >}}


## 上位カスタムメトリクス{#top-custom-metrics}

[Custom Metrics](カスタムメトリクス)タブの [Top Custom Metrics](上位カスタムメトリクス)テーブルでは、月間累計使用量と直近の日の使用量(最終更新日の使用量など)について、2 つのビューを提供します。

[Top 5000](上位 5000 件)ビューでは、上位 5000 件のカスタムメトリクスについて、以下の情報を提供します。
* メトリクス名
* 1時間あたりの平均カスタムメトリクス数
* 1時間あたりの最大カスタムメトリクス数
* 全体のカスタムメトリクス使用量に対するそのメトリクスの寄与率
*  上位 5000 件のカスタムメトリクスからメトリクスを検索
*  このデータは CSV(カンマ区切り値)ファイルとしてダウンロードできます。

[All](すべて)ビューでは、すべてのカスタムメトリクスについて、以下の情報を提供します。
* メトリクス名
* 1時間あたりの平均カスタムメトリクス数
* 1時間あたりの最大カスタムメトリクス数
* すべてのカスタムメトリクスからメトリクスを検索
*  このデータは CSV ファイルとしてダウンロードできます。ただし、ダウンロードできるカスタムメトリクスは最大 300,000 件です。[API(アプリケーションプログラミングインターフェース)エンドポイント][6]を使用すると、300,000 件を超えるカスタムメトリクスをダウンロードできます。


メトリクスの詳細を確認するには、その行にカーソルを合わせ、右側のメーターアイコンをクリックして [Metrics Catalog](メトリクスカタログ)ページでメトリクスを開きます。詳細については、[Metrics Catalog のドキュメント][7]を参照します。

{{< img src="account_management/billing/usage-metrics-05.png" alt="上位カスタムメトリクス表の概要" >}}

## インデックス別のログ使用量 {#logs-usage-by-index}

[Log Management](ログ管理)タブにあるこの表には、インデックス名と保持期間別に、1 時間、1 日、1 か月、1 年ごとのインデックス済みログ使用量が表示されます。また、ライブログと[リハイドレートされたログ][8]の内訳も表示されます。以下の情報が提供されます。

* インデックス名
* 保持期間（日数）
* インデックス済みログ数
* 選択した期間のインデックス済みログ使用量全体に対する、そのインデックスの寄与率

このデータは CSV ファイルとしてダウンロードできます。

{{< img src="account_management/billing/usage-details-v3-03.png" alt="インデックス別のログ使用量" >}}

## 初回使用通知 {#first-time-usage-notifications}

初回使用通知機能は、現在の契約に含まれていない新しい製品で初めて課金対象の使用が発生した際に、メール通知を送信します。メールは、その月に初めて使用が発生してから約48時間後に送信されます。

この機能を有効にすると、親組織の{{< ui >}}Plan and Usage{{< /ui >}}ページに新しい{{< ui >}}Usage Notifications{{< /ui >}}タブが追加されます。このタブには、この機能の対象となるすべての製品のリストが表示されます。チェックボックスをオフにすると、アカウント内のすべてのユーザーに対して、その製品の通知が停止されます。直近の有効な契約外で初めての使用が検出された場合、チェックが外されている製品については、ユーザーに通知が送信されません。

{{< img src="account_management/plan_and_usage/usage-notifications.png" alt="チェック済みおよび未チェックの項目を含む製品リストが表示された「初回使用通知」ページ" style="width:100%; align:left" >}}

_[Usage Notifications Read](使用通知の読み取り)_ または _[Write](書き込み)_ 権限を持つすべてのユーザーがメールを受信します。ほとんどの組織では、これはすべての管理者を意味します。

Datadogアカウントがマルチ組織である場合、権限を持つ親組織のユーザーは、子組織での使用に関するメール通知を受け取ります。これらのメールには、どの子組織でその使用が発生したか、およびどの製品の使用が発生したかが示されます。この権限を持つ子組織のユーザーは、自身の組織に関するメールのみを受け取ります。

{{< img src="account_management/plan_and_usage/usage-notifications-email.png" alt="初回使用のサンプルの詳細を含む初回使用通知メール" style="width:100%; align:left" >}}

## トラブルシューティング {#troubleshooting}

技術的なご質問は、[Datadog support][9]にお問い合わせください。

請求に関するご質問は、担当の [Customer Success][10] Manager にお問い合わせください。


[1]: https://app.datadoghq.com/account/usage/hourly
[2]: https://docs.datadoghq.com/ja/api/latest/usage-metering/#get-usage-across-your-multi-org-account
[3]: https://docs.datadoghq.com/ja/api/latest/usage-metering/#get-billable-usage-across-your-account
[4]: /ja/metrics/custom_metrics/
[5]: https://app.datadoghq.com/billing/usage
[6]: https://docs.datadoghq.com/ja/api/latest/usage-metering/#get-all-custom-metrics-by-hourly-average
[7]: /ja/metrics/catalog/#overview
[8]: https://docs.datadoghq.com/ja/logs/archives/rehydrating/?tab=awss3#overview
[9]: /ja/help/
[10]: mailto:success@datadoghq.com
[11]: /ja/account_management/plan_and_usage/bill_overview/