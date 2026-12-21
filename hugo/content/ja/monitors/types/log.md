---
aliases:
- /ja/monitors/monitor_types/log
- /ja/monitors/create/types/log/
description: インデックス化されたログを監視して、セキュリティの脅威を検出し、問題のトラブルシューティングを行い、ログのパターンが定義されたしきい値を超えた場合にアラートを発します。
further_reading:
- link: /logs/
  tag: ドキュメント
  text: ログ管理の概要
- link: /monitors/notify/
  tag: ドキュメント
  text: モニター通知の設定
- link: /monitors/downtimes/
  tag: ドキュメント
  text: ダウンタイムをスケジュールしてモニターをミュートする
- link: /monitors/status/
  tag: ドキュメント
  text: モニターの状態を確認する
- link: https://www.datadoghq.com/blog/cidr-queries-datadog-log-management/
  tag: ブログ
  text: CIDR(クラスレスドメイン間ルーティング) 表記のクエリを使用してネットワークトラフィックログをフィルタリングする
- link: https://learn.datadoghq.com/courses/log-investigations
  tag: ラーニングセンター
  text: アラートと調査のためのログ追跡
title: ログモニター
---
## 概要 {#overview}

ログはセキュリティ調査に不可欠であり、脅威の検出、コンプライアンスの追跡、セキュリティ監視を支援します。ログ管理システムは、迅速な根本原因検出のために、ログを可観測性データと関連付けます。ログ管理は、効率的なトラブルシューティング、問題解決、およびセキュリティ監査も可能にします。

組織で[ログ管理が有効][1]になると、指定された種類のログが一定期間内にユーザー定義のしきい値を超えた場合にアラートを発するログモニターを作成できます。ログモニターは、[インデックス化されたログ][2]のみを評価します。

**注**：ログモニターのローリング時間枠の上限は`2 days`です。

## モニターの作成 {#monitor-creation}

Datadogでログモニターを作成するには、メインナビゲーションを使用します：[{{< ui >}}Monitors{{< /ui >}} > {{< ui >}}New Monitor{{< /ui >}} > {{< ui >}}Logs{{< /ui >}}][3]。

<div class="alert alert-info">ログモニターの数には、アカウントごとにデフォルトで1,000個の上限があります。この制限に達している場合は、<a href="/monitors/configuration/?tab=thresholdalert#alert-grouping">マルチアラート</a>の使用を検討するか、<a href="/help/">サポートにお問い合わせ</a>ください。</div>

### 検索クエリの定義{#define-the-search-query}

検索クエリを定義すると、検索フィールドの上のグラフが更新されます。

1. [Log Explorer での検索][4]と同じロジックを使用して検索クエリを作成します。Log Explorer に表示できる [Flex Tier のログ][10]は、モニターではサポートされていません。Standard Tier のログのみがサポートされています。
2. ログ数、[ファセット][5]、属性、[メジャー][6]のいずれを監視するか選択します：
    * {{< ui >}}Monitor over a log count{{< /ui >}}: 必要に応じて検索バーを使用し、属性やメジャーは **選択しない**ようにします。Datadogは、選択された期間のログ数を評価し、それをしきい値条件と比較します。
    * {{< ui >}}Monitor over a facet or an attribute{{< /ui >}}: 属性が選択されている場合、モニターはその属性の {{< ui >}}Unique value count{{< /ui >}} に基づいてアラートを発します。例えば、`user.email`のような属性がある場合、一意の値の数は一意のユーザーメールアドレスの数になります。どの属性もモニターで使用できますが、オートコンプリートにはファセットのみが表示されます。
    * {{< ui >}}Monitor over measure{{< /ui >}}: [メジャー][6]が選択されている場合、モニターはログファセットの数値に基づいてアラートを発し(メトリックモニターと同様)、集計を選択する必要があります(`min`、`avg`、`sum`、`median`、`pc75`、`pc90`、`pc95`、`pc98`、`pc99`、または `max`)。
3. ログを複数のディメンションでグループ化する（オプション）：

   Datadogは、クエリに一致するすべてのログを、タグ、属性、および最大4つのファセットの値に基づいてグループに集計します。複数のディメンションがある場合、上位の値は最初のディメンションに従って決定され、次に最初のディメンションの上位値内で2番目のディメンションに従って決定され、以下最後のディメンションまで同様に決定されます。ディメンションの制限は、ディメンションの合計数によって異なります: 
   * **1 つのファセット**: 上位 1000 個の値
   * **2 つのファセット**: ファセットごとに上位 30 個の値(最大 900 グループ)
   * **3 つのファセット**: ファセットごとに上位 10 個の値(最大 1000 グループ)
   * **4 つのファセット**: ファセットごとに上位 5 個の値(最大 625 グループ)

   ログモニターで複数のクエリや数式が定義されている場合、各ディメンションの上位または下位の値の数を選択できます。

   ファセットの数に関係なく、合計制限は上位 1000 個の値です。これを 1000 より大きく増やすと、Datadog は他のディメンションの上位値を調整し、結果として得られる組み合わせの数が 1000 未満になるようにします。すべてのグループ化のデフォルトの上位値は 10 ですが、4 番目のグループ化のみデフォルトで上位 5 個の値になります。

   例として、検索クエリに 4 つのグループ化を設定したログモニターには、次のようなものがあります: 
   * **最初のファセット**：上位10個の値
   * **2番目のファセット**：上位10個の値
   * **3番目のファセット**：上位5個の値
   * **4番目のファセット**：上位2個の値

4. オプションで、{{< ui >}}Σ Modify Query{{< /ui >}}メニューを使用してクエリを絞り込むことができます：
   * **関数と数式**: クエリ結果を変換および結合します。[関数][11]および[数式][12]を参照します。
   * **高度な検索**: エンティティリスト、顧客層、相関イベントなどのキュレーションされたデータセットにアラートの範囲を限定します。[サブクエリ][13]および[参照テーブル][14]を参照します。

   [Log Explorer][4]の高度な検索から直接モニターを作成することもできます。

5. アラートのグループ化戦略を設定します（オプション）：
    * {{< ui >}}Simple-Alert{{< /ui >}}：単純なアラートでは、すべての報告元からのデータを集計します。集計値が設定された条件を満たすと、アラートが1件送信されます。これは、単一ホストからのメトリクスや、多数のホストにわたるメトリクスの合計を監視する場合に最適です。通知のノイズを減らすために、この戦略を選択できます。
    * {{< ui >}}Multi Alert{{< /ui >}}：マルチアラートは、グループパラメーターに従って各ソースにアラートを適用します。設定された条件を満たすグループごとに、アラートイベントが生成されます。たとえば、`system.disk.in_use`を`device`でグループ化して、容量が不足しているデバイスごとに個別のアラートを受け取ることができます。

### アラート条件の設定{#set-alert-conditions}

クエリの結果がしきい値に対して次のいずれかの条件を満たしたときにトリガーします：
- `above`
- `above or equal to`
- `below`
- `below or equal to`
- `equal to`
- `not equal to`

オプションで、{{< ui >}}Advanced Options{{< /ui >}}にアラート復旧しきい値と警告復旧しきい値を設定して、復旧の条件を追加できます。APIを使用する場合は、`options.thresholds`で`critical_recovery`と`warning_recovery`を使用します。詳細については、[復旧しきい値][15]を参照してください。

#### データなしおよびしきい値未満のアラート{#no-data-and-below-alerts}

デフォルトでは、ログモニターは [NO DATA](データなし)状態になりません。カウントクエリは欠落データをしきい値に対してゼロとして評価し、平均などの他の集計は最後に確認されたステータスを表示します。クエリに一致するログがない場合、または以前にデータを報告していたグループが報告を停止した場合に [NO DATA] を表示するには、欠落データオプションを {{< ui >}}Show NO DATA{{< /ui >}} または {{< ui >}}Show NO DATA and notify{{< /ui >}} に設定します。

特定のクエリに一致するすべてのグループがログの送信を停止したときに通知を受け取るには、条件を`below 1`に設定します。これは、指定された時間枠内で、すべての集計グループ全体でモニタークエリに一致するログがない場合に通知します。

モニターを任意のディメンション (タグまたはファセット) で分割し、`below`条件を使用する場合、アラートは特定のグループにログがあり、その件数がしきい値を下回る場合、または**すべて**のグループにログがない場合**に限り**トリガーされます。

**例**: 

* このモニターは、すべてのサービスにログがない場合に限りトリガーされます: 
  {{< img src="monitors/monitor_types/log/log_monitor_below_by_service.png" alt="サービス別に分割した「下回る」条件のモニター" style="width:60%;" >}}
* このモニターは、サービス `backend` のログがない場合にトリガーされます: 
  {{< img src="monitors/monitor_types/log/log_monitor_below_condition.png" alt="バックエンドサービスの「下回る」条件のモニター" style="width:60%;" >}}

#### 高度なアラート条件 {#advanced-alert-conditions}

高度なアラートオプション (評価遅延、新規グループ遅延など) の詳細な手順については、[モニター設定][7]ページを参照します。

### 通知 {#notifications}

{{< ui >}}Configure notifications and automations{{< /ui >}}セクションの詳細な手順については、[通知][8]ページを参照します。

#### ログサンプルと違反値のトップリスト {#log-samples-and-breaching-values-toplist}

ログモニターがトリガーされると、サンプルや値を通知メッセージに追加できます。メッセージのないログはサンプルに含まれません。ログ属性の内容をモニターのメッセージに追加するには、モニターのメッセージ本文でログモニターの[テンプレート変数][9]を直接使用します。

| モニター設定                    | 通知メッセージに追加可能 |
|----------------------------------|--------------------------------------|
| グループ化されていないシンプルアラートのログ数 | 最大 10 件のログサンプル。               |
| グループ化されたシンプルアラートのログ数   | 最大 10 件のファセットまたはメジャー値。   |
| グループ化されたマルチアラートのログ数    | 最大 10 件のログサンプル。               |
| グループ化されていないシンプルアラートのメジャー   | 最大 10 件のログサンプル。               |
| グループ化されたシンプルアラートのメジャー     | 最大 10 件のファセットまたはメジャー値。   |
| グループ化されたマルチアラートのログメジャー  | 最大 10 件のファセットまたはメジャー値。   |

これらは、Slack、Jira、webhooks、Microsoft Teams、Pagerduty、およびメールに送信される通知で利用できます。**注**: サンプルは復旧通知には表示されません。

ログサンプルを無効にするには、{{< ui >}}Configure notification & automations{{< /ui >}}セクションの下部にあるチェックボックスをオフにします。チェックボックスの横にあるテキストは、モニターのグループ化 (上記参照) に基づいています。

#### 例 {#examples}

上位 10 件の違反値の表を含めます: 
{{< img src="monitors/monitor_types/log/top_10_breaching_values.png" alt="上位 10 件の違反値" style="width:60%;" >}}

アラート通知に 10 件のログのサンプルを含めます: 
{{< img src="monitors/monitor_types/log/10_sample_logs.png" alt="上位 10 件の違反値" style="width:60%;" >}}

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/logs/
[2]: /ja/logs/log_configuration/indexes/
[3]: https://app.datadoghq.com/monitors/create/log
[4]: /ja/logs/explorer/search/
[5]: /ja/logs/explorer/facets/
[6]: /ja/logs/explorer/facets/#measures
[7]: /ja/monitors/configuration/#advanced-alert-conditions
[8]: /ja/monitors/notify/
[9]: /ja/monitors/notify/variables/?tab=is_alert#matching-attributetag-variables
[10]: /ja/logs/log_configuration/flex_logs/
[11]: /ja/logs/explorer/analytics/#functions
[12]: /ja/logs/explorer/analytics/#formulas
[13]: /ja/logs/explorer/advanced_search/#filter-logs-with-subqueries
[14]: /ja/logs/explorer/advanced_search/#filter-logs-based-on-reference-tables
[15]: /ja/monitors/guide/recovery-thresholds/