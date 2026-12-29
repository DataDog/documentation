---
description: Spike Protection プロセッサを使用して、ログボリュームの予期しない急増を検出し、急増しているグループのログを破棄、保持、またはルーティングする方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Spike Protection プロセッサ
---
{{< product-availability >}}

{{< callout url="#" btn_hidden="true" header="プレビューへの参加" >}}
Spike Protection プロセッサはプレビュー版です。アクセスをリクエストするには、アカウントマネージャーにお問い合わせください。
{{< /callout >}}

## 概要 {#overview}

Spike Protection プロセッサは、ログボリュームの予期しない急増を検出し、スパイクが続いている間、ログに対してアクションを実行します。固定の制限ではなく、プロセッサは一致するログの各グループの現在のログボリュームを、そのグループの過去 24 時間のログボリュームと比較します。ボリュームが異常に高い場合、プロセッサは設定されたスパイクアクションを適用します: ログを破棄するか、保持するか、またはオーバーフロー送信先に送信します。

このプロセッサを使用して、サービスがエラーループに陥っている場合やデバッグログの設定が誤っている場合など、ログが突然急増した際に送信先を保護し、コストを管理します。ログ量に固定の 1 日あたりの上限を設けるには、代わりに [Quota プロセッサ][1] を使用します。

**注:**: Spike Protection プロセッサには、Worker バージョン 2.24.1 以降が必要です。

### 制限 {#limits}

各パイプラインは、最大 1,000 個のロググループをバケットとして追跡できます。パイプラインに複数の Spike Protection プロセッサがある場合、それらのロググループはこの制限を共有します。パイプラインがこの制限に達すると、各プロセッサは新しいロググループからのログに対してスパイクアクションを適用します。

## セットアップ {#setup}

Spike Protection プロセッサをセットアップするには: 

1. {{< ui >}}filter query{{< /ui >}}を定義します。詳細については、[Search Syntax][2] を参照してください。
    - 指定されたフィルタークエリに一致するログのみが、スパイクの評価対象となります。
    - フィルタークエリに一致しないログ、または一致してもログ量が急増しているグループに属さないログは、パイプラインの次のステップに送信されます。
1. {{< ui >}}Configure spike groups{{< /ui >}}をクリックします。
1. {{< ui >}}Group by attributes{{< /ui >}}フィールドで、ログをグループ化するための属性を最大 5 つまで選択または入力します。デフォルトの属性は`service`と`status`です。
    - 属性を選択しない場合、プロセッサは一致するすべてのログを単一のグループとして追跡します。詳細については、[グループ化の例](#group-by-example)セクションを参照してください。
1. {{< ui >}}Always keep error logs{{< /ui >}}を有効のままにすると、スパイク発生時であっても、以下のステータス値を持つログが破棄または再ルーティングされることはありません。
    - `error`
    - `critical`
    - `alert`
    - `emergency`
    - **注:**: このオプションを使用するには、`status` がグループ化属性の 1 つである必要があります。
1. (オプション) {{< ui >}}Spike threshold{{< /ui >}}フィールドに、平均値を何標準偏差上回るとスパイクとみなすかを入力します。デフォルトは 5 です。より小さなスパイクを検出するには、より低い値を設定します。
1. (オプション) {{< ui >}}Minimum threshold{{< /ui >}}フィールドに、これを下回るとスパイクが検出されないボリュームのしきい値を入力し、単位を選択します。デフォルトは 100 GB です。
1. グループ化属性を使用する場合、{{< ui >}}Logs missing a group-by attribute{{< /ui >}}ドロップダウンメニューから、属性が欠落しているログの処理方法を選択します。
    - {{< ui >}}Group logs into a single default bucket{{< /ui >}}: 1 つ以上の属性が欠落しているログを単一のロググループとして追跡し、そのグループをベースラインと比較して評価します。
    - {{< ui >}}Ignore (never treated as a spike){{< /ui >}}: 1 つ以上の属性が欠落しているログを、評価せずにパイプラインの次のステップに送信します。
1. {{< ui >}}Where to route a spike{{< /ui >}}ドロップダウンメニューで、スパイクが発生しているグループのログの処理方法を選択します。
    - {{< ui >}}Drop events{{< /ui >}}: ログを破棄します。
    - {{< ui >}}Keep (route to destination){{< /ui >}}: ログをパイプラインの次のステップに送信します。このオプションを使用して、スパイクに対してアクションを実行せずに監視します。
    - {{< ui >}}Send to overflow destination{{< /ui >}}: ログをオーバーフロー送信先に送信します。[Amazon S3][3]、[Azure Blob Storage][4]、または [Google Cloud Storage][5] のセットアップ手順を参照してください。
1. {{< ui >}}Done{{< /ui >}}をクリックします。

### グループ化の例{#group-by-example}

ログを `service`、`status`、および `env` でグループ化すると、プロセッサは値の組み合わせごとに個別のベースラインを追跡します。たとえば: 

- `service:checkout`と`env:prod`および`status:info`
- `service:checkout`と`env:prod`および`status:error`
- `service:checkout`と`env:dev`および`status:info`
- `service:checkout`と`env:dev`および`status:error`

`prod` 環境の `checkout` サービスが通常の 50 倍の `info` ログを送信し始めた場合、急増するのは `service:checkout`、`env:prod`、および `status:info` のグループのみです。プロセッサは、他のすべてのグループからのログをパイプラインの次のステップに送信し続けます。これには、以下のグループからのログも含まれます。

- `service:checkout`と`env:prod`および`status:error`
- `service:checkout`と`env:dev`および`status:info`
- `service:checkout`と`env:dev`および`status:error`

{{< ui >}}Logs missing a group-by attribute{{< /ui >}} オプションは、フィルタークエリに一致するものの、設定されたグループ化属性が 1 つ以上欠落しているログをプロセッサがどのように処理するかを決定します。

## スパイクの管理{#manage-spikes}

パイプラインをデプロイした後、各グループのスパイクを表示および管理できます。

1. [Observability Pipelines][7]に移動します。
1. パイプラインを選択し、{{< ui >}}Edit Pipeline{{< /ui >}}をクリックします。
1. Spike Protection プロセッサの下矢印をクリックして展開します。
1. {{< ui >}}Manage spikes{{< /ui >}}をクリックします。
1. {{< ui >}}Spike Details{{< /ui >}}タブをクリックして、追跡されているロググループ、そのステータス、および現在のスパイクが開始された時刻を確認します。詳細については、[ロググループのステータス](#log-group-status)セクションを参照してください。
1. ロググループをクリックして、そのグラフを表示します。
    - {{< ui >}}Bucket volume{{< /ui >}}: グループが受信するログのボリューム(バイト単位)。これを使用して、グループがスパイクにどれだけ近いかを確認します。
    - {{< ui >}}Events spike protected{{< /ui >}}: グループがスパイクしている間にプロセッサが処理したログの数。
1. ミュートアイコンをクリックしてスパイクを解除するか、ゴミ箱アイコンをクリックして削除します。詳細については、[スパイクの解除または削除](#dismiss-or-delete-a-spike)セクションを参照してください。

### ロググループのステータス {#log-group-status}

各ロググループには、次のいずれかのステータスがあります。

- {{< ui >}}Active{{< /ui >}}: ロググループがスパイクしており、スパイクアクションがそのログに適用されています。
- {{< ui >}}Dismissed{{< /ui >}}: スパイクが解除されたため、スパイクが続く間、スパイクアクションはグループのログに適用されません。詳細については、[プロセッサの仕組み](#how-the-processor-works)セクションを参照してください。
- {{< ui >}}Not triggered{{< /ui >}}: ロググループはスパイクしていません。

### スパイクの解除または削除 {#dismiss-or-delete-a-spike}

スパイクしているグループに対して、次のアクションを実行できます。

- {{< ui >}}Dismiss{{< /ui >}}: ロググループへのスパイクアクションの適用を直ちに停止します。ボリュームの増加が想定される場合など、誤検知にはこのアクションを使用します。グループのボリュームがベースラインを超えたままであっても、スパイクがトリガーされてから 12 時間後に期限切れになるまで、スパイクアクションはオフのままです。
- {{< ui >}}Delete{{< /ui >}}: スパイクイベントを削除します。プロセッサはロググループをベースラインに対して再度評価し、ボリュームがしきい値を超えるとすぐにグループは再びスパイクする可能性があります。

## スパイクとロググループの使用状況の監視 {#monitor-spikes-and-log-group-usage}

Spike Protection プロセッサには、以下の標準搭載モニターが含まれています。

- **Observability Pipelines Spike Protection Bucket Usage**: ロググループに使用されているバケット数を追跡し、使用量が 1,000 バケットの上限に近づくとアラートを出します。詳細については、[制限](#limits)セクションを参照してください。
- **Observability Pipelines Spike Protection Triggered**: ロググループが設定されたスパイクしきい値を超えるとアラートを出します。

標準搭載モニターを有効にするには、次の手順を実行します。

1. [Observability Pipelines][7] に移動します。
1. パイプラインの {{< ui >}}Enable monitors{{< /ui >}} をクリックします。
1. {{< ui >}}Start{{< /ui >}} をクリックして、推奨されるユースケースのいずれかに対応するモニターを設定します。<br>
    新しいメトリックモニターページは、選択したユースケースに基づいて構成されます。構成を更新して、さらにカスタマイズすることができます。詳細については、[メトリックモニターのドキュメント][8] を参照してください。

## ヘルスメトリック {#health-metrics}

すべてのプロセッサが出力するメトリックの詳細については、[プロセッサバッファメトリック][6] を参照してください。

### Spike Protection メトリック {#spike-protection-metrics}

以下のメトリックは、Spike Protection プロセッサ固有のものです。

`pipelines.spike_protection_triggered_events_total`
: **説明**: グループがスパイク状態の間に受信されたイベントの数。`spike_name` タグと `partition` タグを使用して、Spike Protection プロセッサとグループでフィルタリングまたはグループ化します。`partition` タグの値は、`service:checkout_and_status:_info_and_env:_prod` など、ロググループのグループ化属性に対応します。
: **メトリックタイプ**: count

`pipelines.spike_protection_bucket_event_bytes_total`
: **説明**: 各グループについて評価されたイベントのサイズ(バイト単位)。`spike_name` タグと `partition` タグを使用して、Spike Protection プロセッサとグループでフィルタリングまたはグループ化します。`partition` タグの値は、`service:checkout_and_status:_info_and_env:_prod` など、ロググループのグループ化属性に対応します。
: **メトリックタイプ**: count

`pipelines.spike_protection_overflow_destination_sent_events_total`
: **説明**: オーバーフロー送信先にルーティングされたイベントの数です。`reason` タグには、次のいずれかの値が入ります: <br>- `spike_active`: スパイク状態のグループからのイベント。<br>- `too_many_buckets`: パイプラインがロググループ数の上限に達した後に作成された新しいロググループからのイベント。
: **メトリックタイプ**: count

`pipelines.spike_protection_buckets_count`
: **説明**: パイプラインで追跡されているロググループの数です。
: **メトリックタイプ**: gauge

`pipelines.spike_protection_buckets_usage`
: **説明**: パイプラインで追跡されているロググループの数が、グループ数の上限に占める割合です。値の範囲は `0` から `100` までです。詳細については、[制限](#limits)セクションを参照してください。
: **メトリックタイプ**: gauge

## プロセッサの仕組み {#how-the-processor-works}

Spike Protection プロセッサは、ログボリュームの急増を次のように検出して対応します。

1. プロセッサは、フィルタクエリに一致するログを、`service` や `status` など、設定されたグループ化属性に基づいてグループ化します。属性値の各一意の組み合わせは、独自のベースラインを使用して個別に追跡されます。
1. プロセッサは、各ロググループについて、過去 24 時間の 1 時間ごとの平均ログボリュームと標準偏差を計算します。
1. 次の両方の条件を満たす場合、そのグループはスパイク状態です: 
    - グループのログボリュームが、平均値に設定された数の標準偏差(スパイクしきい値)を加えた値を超えている。デフォルトのしきい値は 5 標準偏差です。
    - グループのログボリュームが、設定された最小しきい値より高い場合。デフォルトの最小しきい値は 100 GB です。
1. ロググループがスパイク状態になると、プロセッサは {{< ui >}}Where to route a spike{{< /ui >}} で選択されたアクションをそのグループのログに適用します。スパイク状態ではないグループのログは影響を受けません。詳細については、[グループ化の例](#group-by-example)セクションを参照してください。
1. スパイクがトリガーされると、グループのボリュームがベースラインに戻った場合でも、12 時間アクティブな状態が続きます。スパイクの有効期限が切れると、プロセッサはグループをベースラインと照らし合わせて再評価し、ボリュームが依然として異常に高い場合は新しいスパイクをトリガーします。スパイクアクションを早期に停止するには、スパイクを解除します。詳細については、[スパイクの解除または削除](#dismiss-or-delete-a-spike)セクションを参照してください。

{{< img src="observability_pipelines/processors/spike_protection_flow.png" alt="Spike Protectionプロセッサがログをフィルタリングし、グループのスパイクを確認し、スパイクアクションを適用する仕組みのフローチャートです。" style="width:60%;" >}}

**注**: 

- 新しいロググループでスパイクを検出できるようになるには、約 5 時間分の履歴が必要です。
- Workers は、約 15 秒ごとにログボリュームとスパイク状態を同期します。その結果、検出されたスパイクがすべての Workers に適用されるまでに最大 15 秒かかる場合があります。

[1]: /ja/observability_pipelines/processors/quota/
[2]: /ja/observability_pipelines/search_syntax/logs/
[3]: /ja/observability_pipelines/destinations/datadog_archives/
[4]: /ja/observability_pipelines/destinations/azure_storage/
[5]: /ja/observability_pipelines/destinations/google_cloud_storage/
[6]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/?tab=processors#component-metrics
[7]: https://app.datadoghq.com/observability-pipelines
[8]: /ja/monitors/types/metric/