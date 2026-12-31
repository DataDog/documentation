---
description: Reduce プロセッサを使用して、指定されたフィールドとマージ戦略に基づいて複数のログイベントを単一のログにグループ化する方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Reduce プロセッサ
---
{{< product-availability >}}

## 概要 {#overview}

Reduce プロセッサは、指定されたフィールドと選択されたマージ戦略に基づいて、複数のログイベントを単一のログにグループ化します。ログは 10 秒間隔でグループ化されます。グループの間隔が経過すると、そのグループの集約されたログがパイプラインの次のステップに送信されます。

## セットアップ {#setup}

Reduce プロセッサをセットアップするには:
1. {{< ui >}}filter query{{< /ui >}}を定義します。指定されたフィルタークエリに一致するログのみが処理されます。集約されたログおよびフィルタークエリに一致しないログは、パイプラインの次のステップに送信されます。詳細については、[検索構文][1] を参照してください。
2. {{< ui >}}Group By{{< /ui >}}セクションで、ログのグループ化に使用するフィールドを入力します。
3. {{< ui >}}Add Group by Field{{< /ui >}}をクリックして、フィールドを追加します。
4. {{< ui >}}Merge Strategy{{< /ui >}}セクションで、次の操作を行います。
   - {{< ui >}}On Field{{< /ui >}}に、ログのマージに使用するフィールド名を入力します。
   - {{< ui >}}Apply{{< /ui >}}ドロップダウンメニューからマージ戦略を選択します。これは、イベントを結合するために使用される戦略です。利用可能な戦略の説明については、[マージ戦略](#merge-strategies)セクションを参照してください。
   - {{< ui >}}Add Merge Strategy{{< /ui >}}をクリックして、マージ戦略を追加します。

### マージ戦略 {#merge-strategies}

これらは、ログイベントを結合するために利用可能なマージ戦略です。


| 名前           | 説明                                                                                                        |
| -------------- | ------------------------------------------------------------------------------------------------------------------ |
| Array          | 各値を配列に追加します。                                                                                   |
| Concat         | 各文字列値をスペースで区切って連結します。                                                           |
| Concat newline | 各文字列値を改行で区切って連結します。                                                         |
| Concat raw     | 各文字列値を区切り文字なしで連結します。                                                              |
| Discard        | 最初に受信した値以外のすべての値を破棄します。                                                     |
| Flat unique    | 受信したすべての一意の値をフラット化した配列を作成します。                                                |
| Longest array  | 受信した中で最も長い配列を保持します。                                                                        |
| Max            | 受信した中で最大の数値を保持します。                                                                |
| Min            | 受信した中で最小の数値を保持します。                                                                |
| Retain         | 最後に受信した値以外のすべての値を破棄します。\`null\` を保持しないことで、値を統合する方法として機能します。|
| Shortest array | 受信した中で最も短い配列を保持します。                                                                       |
| Sum            | 受信したすべての数値を合計します。                                                                       |

### 集約ウィンドウの設定 {#set-the-aggregation-window}

オプションとして、`DD_OP_REDUCE_WINDOW_SECS` 環境変数を使用して、Reduce プロセッサがイベントを集約してから集約されたログを送信するまでの期間を設定します。この変数には、`1` から `300` 秒までの値を指定できます。デフォルトは `10` 秒です。

この設定は、Worker 上のすべての Reduce プロセッサに適用されます。異なる Worker で処理された、一致するイベント同士は、Worker が互いに独立して実行されるため、マージされません。たとえば、イベント A をイベント B とマージする必要があるにもかかわらず、2 つのイベントが異なる Worker に送られた場合、その 2 つのイベントはマージされません。したがって、パイプライン内の Worker 数を増やすと、マージ数が減少する可能性があります。

集約ウィンドウを長くすると、プロセッサは到着時刻がより離れたイベントもマージできるようになるため、マージされるイベントが増えます。各 Reduce プロセッサは、ウィンドウが閉じるまでイベントのグループをメモリ内に保持します。メモリ使用量は、ウィンドウサイズ、一意のグループ数、および Reduce プロセッサの数に応じて増加します。ほとんどのイベントが一意である場合、メモリ使用量が大幅に増加し、Worker のメモリが不足する可能性があります。

集約ウィンドウを短くするとメモリが早く解放されるため、高スループットのパイプラインに役立つ場合があります。ただし、マージされるイベントが減るため、より多くの類似イベントがダウンストリームに送信されます。

集約ウィンドウを段階的に増やし、Worker のメモリ使用量を監視します。Worker のメモリメトリクスについては、[Process metrics][5] を参照してください。

**注**: `DD_OP_REDUCE_WINDOW_SECS`環境変数には、Worker バージョン 2.25.0 以降が必要です。

## ヘルスメトリクス {#health-metrics}

すべてのプロセッサから出力される [コンポーネントメトリクス][2] および [プロセッサバッファメトリクス][3] については、[パイプライン使用状況メトリクス][4] のドキュメントを参照してください。

### Reduce メトリクス {#reduce-metrics}

- `component_id`タグを使用して、個々のコンポーネントでフィルタリングまたはグループ化を行います。
- `component_type`タグは、これらのメトリクスに対して`reduce`です。

`pipelines.stale_events_flushed_total`
: **説明**: プロセッサがフラッシュした期限切れのイベントの数です。
: **メトリクスの種類**: count

[1]: /ja/observability_pipelines/search_syntax/logs/
[2]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[3]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#processor-buffer-metrics
[4]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
[5]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#process-metrics