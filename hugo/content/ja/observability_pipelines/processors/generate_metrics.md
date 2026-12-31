---
description: クエリに一致するログからカウント、ゲージ、または分布メトリクスを作成するための Generate Metrics プロセッサの使用方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: ログベースのメトリクス生成プロセッサ
---
{{< product-availability >}}

## 概要 {#overview}

KPIなどの傾向を長期間にわたって追跡するために、多くの種類のログが使用されます。ログからメトリクスを生成すると、CDN ログ、VPC フローログ、ファイアウォールログ、ネットワークログなど、大量のログのデータを費用対効果の高い方法で要約できます。Generate Metrics プロセッサを使用して、クエリに一致するログからカウント、ゲージ、または分布メトリクスを生成し、送信先に送ります。

**注**: ログから生成され、Datadog にルーティングされたメトリクスは[カスタムメトリクス][1]として課金されます。詳細については、[カスタムメトリクスの課金][2]を参照してください。

## セットアップ {#setup}

プロセッサをセットアップするには: 

1. フィルタークエリを入力します。詳細については、[Logs Search Syntax][5]を参照してください。
    - フィルタークエリに一致するログのみが処理されます。
    - フィルタークエリに一致するかどうかに関係なく、すべてのログがパイプラインの次のステップに送信されます。
1. メトリクスを集計したくない場合は、{{< ui >}}Aggregate generated metrics{{< /ui >}}をオフにします。有効にすると、Worker は次の処理を行います: 
    - 同じ系列とタイムスタンプを持つ生成済みのメトリクスポイントを、メトリクス送信先に送信する前に結合し、過小カウントを防ぎます。
    - `worker_uuid`タグを生成されたメトリクスに追加します。メトリクスの送信先は、このタグを使用して、異なる Worker からのメトリクスを重複排除する代わりに集計します。
    - 遅れて到着したログから生成されたカウントおよびゲージポイントをドロップします。詳細については、[遅延ログとメトリクスの精度](#late-logs-and-metric-accuracy)を参照してください。
1. {{< ui >}}Manage Metrics{{< /ui >}}をクリックして、新しいメトリクスを作成するか、既存のメトリクスを編集します。これにより、サイドパネルが開きます。
    - まだメトリクスを作成していない場合は、[メトリクスの追加](#add-a-metric)セクションの説明に従ってメトリクスのパラメータを入力し、メトリクスを作成します。
    - すでにメトリクスを作成している場合は、概要テーブルでメトリクスの行をクリックして編集または削除します。検索バーを使用して名前で特定のメトリクスを検索し、そのメトリクスを選択して編集または削除します。{{< ui >}}Add Metric{{< /ui >}}をクリックして別のメトリクスを追加します。

### メトリクスの追加 {#add-a-metric}

<div class="alert alert-warning">Generate Metrics プロセッサは、 <code>timestamp</code> ログのフィールドを使用してメトリクスのタイムスタンプを設定します。ログの <code>timestamp</code> フィールドが文字列値である場合、代わりにログの処理時間が使用されます。詳細については、<a href="#convert-string-timestamp-to-timestamp-format">文字列タイムスタンプをタイムスタンプ形式に変換する</a>を参照してください。</div>

1. フィルタークエリを入力します。1 つのプロセッサで複数のメトリクスを生成できるため、メトリクスごとに異なるフィルタークエリを定義できます。クエリの作成に関する詳細については、[Logs Search Syntax][5]を参照してください。
1. メトリクスの名前を入力します。
1. {{< ui >}}Define parameters{{< /ui >}}セクションで、メトリクスタイプ (カウント、ゲージ、または分布) を選択します。[カウントメトリクスの例](#count-metric-example)および[分布メトリクスの例](#distribution-metric-example)を参照します。詳細については、[メトリクスのタイプ](#metrics-types)も参照します。
    - ゲージおよび分布メトリクスタイプの場合は、生成されるメトリクスの値として使用する、数値 (または数値として解析可能な文字列) を値に持つログフィールドを選択します。
    - 分布メトリクスタイプの場合、ログフィールドの値には数値 (または数値として解析可能な文字列) の配列を指定でき、生成されるメトリクスのサンプルセットとして使用されます。
    - {{< ui >}}Group by{{< /ui >}}フィールドは、メトリクスの値をどのようにグループ化するかを決定します。例えば、4 つのリージョンにまたがる数百のホストがある場合、リージョンごとにグループ化することで、各リージョンの線を 1 本ずつグラフに表示できます。{{< ui >}}Group by{{< /ui >}}設定にリストされているフィールドは、設定されたメトリクスのタグとして設定されます。
1. {{< ui >}}Add Metric{{< /ui >}}をクリックします。

### メトリクスの送信先の設定 {#configure-a-metrics-destination}

{{< callout url="#" btn_hidden="true" header="プレビューへの参加">}}
ログから生成されたメトリクスを Splunk HEC、Elasticsearch、または HTTP/S Client の送信先に送信する機能はプレビュー段階です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

<div class="alert alert-info">生成されたメトリクスを <a href="/observability_pipelines/destinations/datadog_metrics/">Datadog Metrics</a> 以外の送信先に送信するオプションは、Worker バージョン 2.18 以降で利用できます。<br><br>Generate Metrics プロセッサがすでにある既存のパイプラインで Worker をバージョン 2.18 以降にアップグレードし、Datadog Metrics 以外の送信先を選択する場合は、次の操作が必要です:<br>&nbsp;&nbsp;&nbsp;&nbsp;1. 以前の Generate Metrics プロセッサを削除します。<br>&nbsp;&nbsp;&nbsp;&nbsp;2. 新しい Generate Metrics プロセッサを追加して設定します。</div>

{{< img src="observability_pipelines/processors/generate_metrics_destination.png" alt="送信先の選択が強調表示された Generate Metrics プロセッサ" style="width:50%;" >}}

1. Generate Metrics プロセッサで、**[Add Metrics Destination](メトリクスの送信先を追加)**をクリックします。<br>**注**: Pipeline Simulation を使用している場合は、パイプラインページに戻ってメトリクスの送信先を設定します。[Pipeline Simulation](パイプラインシミュレーション) ページの右上にある **[Back to pipeline](パイプラインに戻る)**をクリックします。
1. [Datadog Metrics][6]がデフォルトの送信先です。別の送信先を選択するには、Datadog Metrics の送信先にある鉛筆アイコンをクリックし、**[Change metrics destination](メトリクスの送信先を変更)**を選択します。
1. 送信先を選択し、選択した[送信先][7]のセットアップ手順に従います。

## メトリクスのタイプ{#metrics-types}

ログに対してこれらのタイプのメトリクスを生成できます。詳細については、[Metrics types][3]および[Distributions][4]のドキュメントを参照してください。

| メトリクスタイプ  | 説明                                                                                                                                         | 例                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| COUNT        | 1 つの時間間隔におけるイベントの発生総数。ゼロにリセットすることはできますが、減らすことはできません。                                         | `status:error`を含むログの数をカウントする場合。                                    |
| GAUGE        | 報告された時点での値のスナップショット。                                                                                                  | ホストごとの最新の CPU 使用率を追跡する場合。                                       |
| DISTRIBUTION | Datadog に送信される生の値。これにより、パーセンタイル集計 (p95、p99 など) が、メトリクスを報告するすべてのホストを対象にサーバー側で計算されます。| API エンドポイントを提供するすべてのホストを対象に、`response_time_seconds` のグローバル p95 を求める場合。|

### カウントメトリクスの例 {#count-metric-example}

この `status:error` ログの例では: 

```
{"status": "error", "env": "prod", "host": "ip-172-25-222-111.ec2.internal"}
```

`"status":"error"` を含み、`env` および `host` でグループ化されたログの数をカウントするカウントメトリクスを作成するには、以下の情報を入力します。

| 入力パラメータ | 値               |
|------------------|---------------------|
| [Filter query](フィルタークエリ)     | `@status:error`     |
| [Metric name](メトリクス名)      | `status_error_total`|
| [Metric type](メトリクスタイプ)      | [Count](カウント)               |
| [Group by](グループ化)         | `env`、`prod`       |

### 分布メトリクスの例 {#distribution-metric-example}

この API レスポンスログの例では: 

```
{
    "timestamp": "2018-10-15T17:01:33Z",
    "method": "GET",
    "status": 200,
    "request_body": "{"information"}",
    "response_time_seconds: 10
}
```

API呼び出しにかかる平均時間を測定する分布メトリクスを作成するには、以下の情報を入力します。

| 入力パラメータ       | 値                   |
|------------------------|-------------------------|
| [Filter query]           | `@method`               |
| [Metric name]            | `status_200_response`   |
| [Metric type]            | [Distribution](分布)            |
| [Select a log attribute](ログ属性を選択) | `response_time_seconds` |
| [Group by]               | `method`                |

## 文字列のタイムスタンプをタイムスタンプ形式に変換 {#convert-string-timestamp-to-timestamp-format}

Generate Metrics プロセッサは、ログフィールドがタイムスタンプ型である場合にのみ、ログの `timestamp` フィールドを使用してメトリクスのタイムスタンプを設定できます。`timestamp` フィールドが文字列である場合、代わりにログが処理された時刻が使用されます。ログの `timestamp` を使用するには、ログを Generate Metrics プロセッサに送信する前に、文字列をタイムスタンプ型に変換する必要があります。

文字列のタイムスタンプをタイムスタンプ形式に変換するには: 

1. パイプライン内の Generate Metrics プロセッサより前に [Custom Processor][8] を追加します。
1. 次のカスタムスクリプトを含む関数を追加します: 
    ```
    .timestamp = parse_timestamp!(.timestamp, format: "%+")
    ```
    See [parse_timestamp][9] for more information.

## 遅延ログとメトリクスの精度 {#late-logs-and-metric-accuracy}

{{< ui >}}Aggregate generated metrics{{< /ui >}} が有効な場合、Worker は遅延ログから生成されたカウントおよびゲージポイントを破棄します。プロセッサがログを処理する際、その `timestamp` が Worker の現在時刻より 10 秒を超えて古い場合、そのログは遅延しているとみなされます。Worker は、タイムスタンプが現在時刻より 10 秒を超えて未来にあるカウント、ゲージ、および分布ポイントも破棄します。これはクロックスキューが原因で発生する可能性があります。

Worker は、生成されたメトリクスポイントをシリーズごと、およびログの `timestamp` ごとにグループ化します。各ポイントを送信する前に、遅延ログを最大10秒間待機します。Datadog は、カウントメトリクスとゲージメトリクスについてシリーズおよびタイムスタンプごとに 1 つの値を保持するため、後から送信された部分的な値は完全な値を上書きしてしまいます。これを防ぐため、Worker は 10 秒のウィンドウを過ぎて到着したログから生成されたカウントおよびゲージポイントを破棄します。

ログがプロセッサに到達すると、Worker はログのタイムスタンプ値と自身の時計を比較して、そのログが遅延しているかどうかを判断します。ログは、パイプラインに遅れて到着する場合や、パイプライン内で遅延する場合があります。

ログがパイプラインに入る前に古くなるのは、次のような場合です。
- 上流システムがログをバッチで書き込むか、Worker がファイルまたはオブジェクトストレージからログを読み取る場合。例えば、Elastic Load Balancing や AWS CloudTrail のログは、数分ごとに Amazon S3 に書き込まれます。
- ログの `timestamp` はログメッセージから解析されるため、Worker がログを受信した時ではなく、イベントが発生した時を反映します。結果として得られるメトリクスには、そのイベント時間が使用されます。プロセッサがログを処理する時点でログのタイムスタンプが Worker の時計より 10 秒を超えて遅れている場合、Worker はそのカウントおよびゲージポイントを破棄します。これらのソースについては、代わりに分布メトリクスを使用します。[文字列のタイムスタンプをタイムスタンプ形式に変換](#convert-string-timestamp-to-timestamp-format)セクションを参照します。
- ログのタイムスタンプを設定するシステムの時計が、Worker ホストの時計と異なっています。

ログは、次のような場合にパイプライン内で遅延する可能性があります。
- 送信先が低速であるか利用できない場合など、パイプラインにバックプレッシャーが発生しています。
- ソースがログを Worker に送信する前に、ログをバッファリングまたはバッチ処理しています。
- Worker が再起動し、ディスクバッファからログを再生します。

分布メトリクスは、遅延したログの影響を受けません。Worker バージョン 2.26 以降では、Worker は遅延した分布ポイントを転送し、Datadog はそれらを同じタイムスタンプを持つポイントとマージします。

遅延したログの影響を制限するには、次のことを行います。
- ポイントの破棄を避けるために、{{< ui >}}Aggregate generated metrics{{< /ui >}}をオフにしないでください。集計を行わないと、同じシリーズおよびタイムスタンプに対する異なる Worker からのポイントが互いに上書きされ、カウント不足がさらに発生します。
- コストよりも正確な合計値が重要な場合は、カウントメトリクスの代わりに分布メトリクスを生成し、その分布の `count` 集計をクエリします。分布メトリクスはカウントメトリクスとは異なる方法で課金されます。詳細については、[カスタムメトリクスの課金][2] を参照します。
- バックプレッシャーを検出するために、[プロセッサバッファメトリクス][11] を監視します。
- `pipelines.component_discarded_events_total` メトリクスを使用して、遅延により破棄されたポイントを監視します。`component_id:<PROCESSOR_ID>-aggregate-metrics` および `intentional:true` でフィルタリングします。ここで、`<PROCESSOR_ID>` は Generate Metrics プロセッサのコンポーネント ID です。手順については、[コンポーネント ID の検索][13] を参照します。

## ヘルスメトリクス{#health-metrics}

すべてのプロセッサから出力される [コンポーネントメトリクス][10] および [プロセッサバッファメトリクス][11] については、[パイプライン使用状況メトリクス][12] のドキュメントを参照します。

### Generate Metrics プロセッサメトリクス{#generate-metrics-processor-metrics}

- `component_id` タグを使用して、個々のコンポーネントでフィルタリングまたはグループ化します。
- `component_type` タグは、このプロセッサのメトリクスに対して `generate_metrics` です。

`pipelines.generated_metrics_from_logs_total`
: **説明**: プロセッサによってログイベントから生成されたメトリクスの数です。
: **[Metric type]**: count

[1]: /ja/metrics/custom_metrics/
[2]: /ja/account_management/billing/custom_metrics/
[3]: /ja/metrics/types/
[4]: /ja/metrics/distributions/
[5]: /ja/observability_pipelines/search_syntax/logs/
[6]: /ja/observability_pipelines/destinations/datadog_metrics/
[7]: /ja/observability_pipelines/destinations/?tab=metrics#destinations
[8]: /ja/observability_pipelines/processors/custom_processor/#setup
[9]: /ja/observability_pipelines/processors/custom_processor/#parse_timestamp
[10]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[11]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#component-metrics
[12]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[13]: /ja/observability_pipelines/monitoring_and_troubleshooting/troubleshooting/#find-the-component-id