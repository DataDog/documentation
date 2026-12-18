---
aliases:
- /ja/service_management/events/guides/migrating_to_new_events_features/
further_reading:
- link: https://www.datadoghq.com/blog/datadog-events/
  tag: ブログ
  text: 改善されたDatadogイベントでトラブルシューティングを迅速化
title: 新しいイベント機能への移行
---
<div class="alert alert-danger">
Datadog のレガシーイベントストリームとイベントモニターは、<strong>2022-06-30</strong>に廃止されます。Datadogは、すべてのお客様を新しく改善されたイベントエクスペリエンスへ移行しています。このページには、この移行に関する重要な情報が記載されています。廃止日までに、このページの手順に従い、既存のイベントの可視化とモニターが引き続き適切に機能することを確認します。</div>


## イベント機能を変更する理由{#why-change-events-features}

10年以上前に開始されたDatadogのイベントストリームは、最も初期の機能の1つです。新しいイベントエクスペリエンスには、イベントからさらに多くの価値を引き出すための多くの新機能が含まれています。これには、イベント分析、イベントからメトリクスを生成する機能、イベントを後処理するパイプラインを作成する機能、Log Management や APM などの他の Datadog 製品とより整合性が高く、使いやすく直感的なクエリ構文が含まれます。

## 移行スケジュール{#what-is-the-migration-timeline}

<strong>2022-03</strong> - 新しい Events Explorer と分析が利用できるようになります。Datadogは、APIで管理されていないお客様のダッシュボードとモニターの移行を開始します。

<strong>2022-05-05</strong> - イベントストリームは廃止され、Events Explorer に置き換わります。

<strong>2022-05-19</strong> - この日以降、Datadog は移行されていないイベントモニターの評価を継続しますが、それらのモニターは編集できなくなります。新しいイベントモニターでは、新しい構文を使用する必要があります。

<strong>2022-06-30</strong> - Datadog は移行されていないイベントモニターの評価を停止します。レガシーイベントモニターは動作を停止します。

## 必要な対応{#what-action-do-i-need-to-take}

Terraformやスクリプトなどの外部APIベースのツールを使用してダッシュボードやモニターを管理して<strong>いない</strong>場合、<strong>お客様側での対応は不要です</strong>。Datadog は 2022-04-30 までにダッシュボードとモニターを移行します。古いモニターはそのまま残りますが、ミュートされ、遅くとも 2022-06-30 までに Datadog による評価が停止されます。

<strong>Terraform やその他の API ベースのスクリプトを使用して</strong>すべてまたは一部の<strong>ダッシュボード</strong>を管理している場合、Datadog はイベントウィジェットとオーバーレイのクエリを新しい構文に移行しますが、2022-06-30 までにスクリプトを更新して同期を維持する必要があります。

<strong>Terraform やその他の API ベースのスクリプトを使用して</strong>すべてまたは一部の<strong>モニター</strong>を管理している場合、2022-06-30 までにそれらを更新する必要があります。この日以降、Datadogは移行されていないモニターの新しいバージョンを作成し、既存のモニターをミュートして、アラートが継続されるようにします。

また、Datadogはモニターの更新案を提示したり、モニターに更新を適用したりすることで、移行を支援することも可能です。

## 新機能{#whats-new}

### Events Explorer{#events-explorer}

Events Explorer には、インフラストラクチャやサービス、または監視アラートによって生成された最新のイベントが表示されます。Events Streamに代わるもので、より使いやすく直感的なクエリ構文を提供します。詳細については、[Events Explorer][1]をご覧ください。

### Event Analytics{#event-analytics}

{{< img src="events/events-analytics.png" alt="'source:cloudtrail' でフィルタリングされたイベント分析の表示" >}}

エクスプローラーでイベントを表示・検索するだけでなく、特定のクエリに一致するイベントの件数をグループ化し、時系列グラフ、トップリスト、テーブルとして可視化できるようになりました。詳細については、[Event Analytics][2]をご覧ください。

また、任意のイベント検索クエリから[メトリクスを生成][3]（15ヶ月の保持期間）し、過去のイベントに基づいたモニターやアラートを作成することも可能です。

{{< img src="events/guides/usage/generate-metrics.png" alt="イベント検索クエリを使用したメトリクスの画像。" >}}


### ダッシュボードでのイベントのグラフ化{#graph-events-in-dashboards}

{{< img src="events/graph-events.png" alt="イベント分析">}}

ダッシュボード内で特定のクエリに対するイベントを、時系列グラフ、クエリ値、トップリスト、テーブルなどでグラフ化できるようになりました。

たとえば、[Monitor Notifications Overview][4] ダッシュボードを確認すると、モニターのアラートイベントの傾向を分析して、設定の改善やアラート疲れの軽減に役立てることができます。

### イベントモニターの新しい利用体験{#new-event-monitors-experience}

イベントモニターは、他の製品 (Logs、RUM、APM) と同じ標準化された機能セットを使用するように移行され、追加の機能も備えています。

イベントモニターを作成する際、新しいクエリ検索フィールドでは、従来の空欄補充形式のクエリではなく、オートコンプリートが使用されます。

{{< img src="events/guides/events-migration-monitor-new.png" alt="モニタークエリ構文の新しいUI" style="width:100%;" >}}

新しいクエリ検索では、ブール演算子やワイルドカードなどの新しい機能を使用して、イベントモニターで複雑なクエリを使用できます。

### パイプライン{#pipelines}

Datadogは、JSON形式のイベントを自動的に解析します。イベントがJSON形式でない場合、処理パイプラインを順番に通過することで解析され、情報が付加されます。プロセッサは、半構造化テキストから意味のある情報や属性を抽出し、ファセットとして再利用できるようにします。パイプラインを通過する各イベントは、すべてのパイプラインフィルターに対してテストされます。フィルターに一致した場合、すべてのプロセッサが順番に適用され、次のパイプラインに移動します。

## 予約済み属性{#reserved-attributes}

このリストでは、イベントとともに自動的に取り込まれる予約済み属性について説明します。

| 属性| 説明                                                                                                                                                                                                                                |
|-----------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| `host`    | メトリクスで定義されている送信元ホストの名前です。Datadogは、Datadog内の一致するホストから対応するホストタグを自動的に取得し、イベントに適用します。この値はAgentによって自動的に設定されます。                         |
| `source`  | これは、インテグレーション名、またはイベントの発生元であるテクノロジーに対応しています。インテグレーション名と一致すると、Datadogは対応するパーサーとファセットを自動的にインストールします。例えば: `nginx`、`postgresql`、などがあります。|
| `status`  | これは、イベントのレベルまたは重大度に対応しています。     |
| `service` | イベントを生成するアプリケーションまたはサービスの名前です。|
| `message` | デフォルトでは、Datadogは`message`属性の値をイベントエントリの本文として取り込みます。|                     

## 変更点{#what-changed}

**注:** イベントを送信するプロセスはこれまでと同じです。これまで通り、API、Agent、またはメール経由でイベントを送信する機能を使用して、イベントの送信を継続できます。

### イベント集約は実行されなくなり、UIにも表示されなくなりました{#event-aggregations-are-no-longer-performed-or-displayed-in-the-ui}
Datadogはイベント集約を自動的に実行しなくなり、`aggregation_key`属性によるイベントのグループ化も行わなくなりました。UIにはイベント集約が表示されなくなりました。

### イベントコメントはサポートされなくなり、UIにも表示されなくなりました{#event-comments-are-no-longer-supported-or-displayed-in-the-ui}
`user_update`イベントタイプを使用してAPIで作成されたコメントは、通常のイベントとして表示されます。

### クエリにおけるステータスのリマッピング{#status-remapping-in-queries}
一部のステータス値が変更されました。

| 従来のステータス | 新しいステータス |
|---------------|------------|
| success       | ok         |
| warning       | warn       |
| info          | info       |
| error         | error      |

### クエリにおけるソースのリマッピング {#source-remapping-in-queries}
多くのイベントソース名が変更されました。影響を受ける[ソース名][5]の全リストを参照します。

### モニターの評価ウィンドウは 48 時間に制限されています。{#the-monitor-evaluation-window-is-limited-to-48-hours}
モニターは 48 時間を超えるウィンドウでは評価されません。より長い評価ウィンドウが必要な場合は、イベントから[カスタムメトリクスを生成][3]してメトリクスモニターを使用すると、評価ウィンドウを最大 1 か月に設定できます。

### グループ化できるファセットは最大 4 つです。{#you-can-group-by-only-up-to-4-facets}
(以前は :  グループ数に制限なし) グループ内で出現頻度が最も高い値であるトップ値は、グループの総数に応じて制限されます。例えば、モニターのトリガー数がファセットの上限を超えた場合、上位のグループ順に並べ替え、上位 N グループのみを表示します。例えば、2 つのファセットでグループ化し、そのうち 1 つが `host` の場合、結果として得られるホストは N = 30 個です。
  * 1 つのファセットの場合、上位 1000 個の値に制限されます。
  * 2 つのファセットの場合、ファセットごとに上位 30 個の値に制限されます (最大 900 グループ)
  * 3 つのファセットの場合、ファセットごとに上位 10 個の値に制限されます (最大 1000 グループ)
  * 4 つのファセットの場合、グループごとに上位 5 個の値に制限されます (最大 625 グループ)

## 例 {#examples}

### イベントクエリ構文の変更前後の例 {#event-query-syntax-examples-before-and-after}

GitHub または Chef のイベントの表示
: レガシー構文</br>
`sources:github,chef`
: 新しい構文 </br>
`source:(github OR chef)`

`env-prod` でタグ付けされたイベントの表示
: レガシー構文</br>
`tags:env-prod`
: 新しい構文 </br>
`tags:env-prod`

`#env-prod` または `#db` でタグ付けされたイベントの表示
: レガシー構文</br>
`tags:env-prod,db`, `tags:env-prod OR db`
: 新しい構文 </br>
`tags:(env-prod OR db)`

`#security-group:sg-123` および `#role:common-node` でタグ付けされたイベントの表示
: レガシー構文</br>
`tags:security-group:sg-123 AND role:common-node`
: 新しい構文 </br>
`tags:(security-group:sg-123 AND role:common-node)`

ワイルドカードによるプレフィックスとサフィックスの検索
: レガシー構文</br>
利用不可
: 新しい構文 </br>
`*web` は、`web`</br> で終わるすべてのイベントメッセージに一致します
`source:amazon*` は、ソースが `amazon` で始まるすべてのイベントに一致します

### イベントモニター API 構文の変更前後の例 {#event-monitors-api-syntax-examples-before-and-after}

[Event monitors API][7] には、平均とカーディナリティのロールアップメソッドを備え、必須属性が少ない新しいモニタークエリ構文が導入されました (「Event V2 Alert Query」セクションを参照)。

過去 24 時間に Slack イベントなし
: レガシー構文 </br>
`events('priority:all sources:slack').rollup('count').last('1d') < 1`
: 新しい構文 </br>
`events("source:slack").rollup("count").last("1d") < 1`

メンテナンス対象としてマークされた EC2 インスタンス
: レガシー構文 </br>
`events('priority:all "Upcoming AWS maintenance event"').by('name,host').rollup('count').last('2d') >= 1`
: 新しい構文 </br>
`events("Upcoming AWS maintenance event").rollup("count").by("name,host").last("2d") >= 1`

本日、Zabbix または Prometheus がサービスのアラートをトリガーしました
: レガシー構文 </br>
`events('tags:service priority:all status:error sources:prometheus sources:zabbix).rollup('count').last('1d') > 0`
: 新しい構文 </br>
`events("source:(prometheus OR zabbix) status:error tags:service").rollup("count").last("1d") > 0`

データセンターでサービス `datadog-agent` のイベントを受信していない
: レガシー構文 </br>
レガシーイベントモニターはカーディナリティのロールアップをサポートしていません。
: 新しい構文 </br>
`events("service:datadog-agent").rollup("cardinality", "datacenter").by("service").last("15m") < 1`

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}


[1]: /ja/events/explorer
[2]: /ja/events/explorer/analytics
[3]: /ja/events/usage/#custom-metrics
[4]: https://app.datadoghq.com/dash/integration/30532/monitor-notifications-overview
[5]: /ja/events/guides/new_events_sources/
[7]: /ja/api/latest/monitors/#create-a-monitor