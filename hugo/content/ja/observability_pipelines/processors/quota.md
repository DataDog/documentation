---
description: Quota プロセッサを使用してログトラフィックを測定し、1 日のクォータに達した後のログを保持、破棄、またはルーティングする方法を学びます。
disable_toc: false
products:
- icon: logs
  name: ログ
  url: /observability_pipelines/configuration/?tab=logs#pipeline-types
title: Quota プロセッサ
---
{{< product-availability >}}

## 概要 {#overview}

Quota プロセッサは、指定したフィルターに一致するログのログトラフィックを測定します。UTC の深夜 0 時にリセットされる固定の 24 時間ウィンドウを使用します。ウィンドウ内で設定された 1 日のクォータに達すると、プロセッサは追加のログを保持または破棄するか、ストレージバケットに送信することができます。たとえば、特定のサービスから過去 24 時間に 1,000 万件のイベントを受信した後、新しいログを破棄するか、またはログを破棄せずにアラートをトリガーするように、このプロセッサを設定できます。

`service`、`env`、`status` などのフィールドベースのパーティション分割を使用することもできます。各一意のフィールドは、独自の 1 日のクォータ制限を持つ個別のクォータバケットを使用します。詳細については、[パーティションの例](#partition-example)を参照してください。

**注**: パイプラインは、クォータの名前を使用して、Worker の複数の Remote Configuration デプロイメント間で同じクォータを識別します。

### 制限{#limits}

- 各パイプラインは最大 1,000 個のバケットを持つことができます。バケットの制限を増やす必要がある場合は、[サポートにお問い合わせください][5]。
- Quota プロセッサは、Datadog 組織内のすべての Worker 間で同期されます。同期のために、組織ごとに 100 Worker (Worker バージョン 2.16 以降の場合は 300) のデフォルトのレート制限があります。組織の Worker 数がこの制限を超えた場合、
    - プロセッサは実行を継続しますが、他の Worker と正しく同期されません。その結果、クォータ制限に達した後もログが送信される可能性があります。
    - Worker は `Failed to sync quota state`エラーを出力します。
    - 組織あたりのデフォルトの Worker 数を増やしたい場合は、[サポートにお問い合わせください][5]。
- クォータプロセッサは、1 分間に数回、Worker 間でカウントを定期的に同期します。そのため、Worker の数やログのスループットによっては、プロセッサに設定された制限を超える可能性があります。Datadog では、プロセッサが 1 分間に受信すると予想されるログの量よりも少なくとも 1 桁大きい制限を設定することを推奨しています。スロットルプロセッサをクォータプロセッサと併用することで、1 分間に許可されるログの数を制限し、こうした短時間のバーストを制御できます。

## セットアップ {#setup}

クォータプロセッサを設定するには、
1. クォータプロセッサの名前を入力します。
1. {{< ui >}}filter query{{< /ui >}} を定義します。指定されたフィルタークエリに一致するログのみが、1 日の制限数としてカウントされます。詳細については、[検索構文][6]を参照してください。
    - クォータフィルターに一致し、かつ 1 日のクォータ内にあるログは、パイプラインの次のステップに送信されます。
    - クォータフィルターに一致しないログは、パイプラインの次のステップに送信されます。
1. {{< ui >}}Unit for quota{{< /ui >}} ドロップダウンメニューで、クォータを `Events` の数で測定するか、バイト単位の `Volume` で測定するかを選択します。
1. 1 日のクォータ制限を設定し、希望するクォータの単位を選択します。
1. オプション: 特定のサービスまたはリージョンフィールドにクォータを設定したい場合は、{{< ui >}}Add Field{{< /ui >}} をクリックします。
   1. パーティション分割に使用するフィールド名を入力します。詳細については、[パーティションの例](#partition-example)を参照してください。
      1. クォータをパーティションに一致するイベントのみに適用したい場合は、{{< ui >}}Ignore when missing{{< /ui >}} を選択します。詳細については、[欠落時に無視する例](#example-for-the-ignore-when-missing-option)を参照してください。
      1. 任意: パーティション化されたフィールドに異なるクォータを設定する場合は、{{< ui >}}Overrides{{< /ui >}} をクリックします。
         - CSV の構成例については、{{< ui >}}Download as CSV{{< /ui >}} をクリックします。
         - オーバーライド CSV をドラッグ＆ドロップしてアップロードします。{{< ui >}}Browse{{< /ui >}} をクリックして、アップロードするファイルを選択することもできます。詳細については、[オーバーライドの例](#overrides-example)を参照してください。
   1. 別のパーティションを追加する場合は、{{< ui >}}Add Field{{< /ui >}} をクリックします。
1. {{< ui >}}When quota is met{{< /ui >}} ドロップダウンメニューで、クォータに達したときに {{< ui >}}drop events{{< /ui >}}、{{< ui >}}keep events{{< /ui >}}、または {{< ui >}}send events to overflow destination{{< /ui >}} のいずれを行うかを選択します。
   1. {{< ui >}}send events to overflow destination{{< /ui >}} を選択すると、オーバーフロー送信先が追加され、次のクラウドストレージオプション : **Amazon S3**、**Azure Blob**、および **Google Cloud** が利用可能になります。
   1. オーバーフローログの送信先となるクラウドストレージを選択します。クラウドストレージのセットアップ手順 :  ([Amazon S3][2]、[Azure Blob Storage][3]、または [Google Cloud Storage][4]) を参照してください。

### 例 {#examples}

#### パーティションの例 {#partition-example}

特定のサービスやリージョンにクォータを設定する場合は、{{< ui >}}Partition by{{< /ui >}} を使用します。たとえば、1 日あたり 10 イベントのクォータを設定し、イベントを `service` フィールドでグループ化する場合は、{{< ui >}}Partition by{{< /ui >}} フィールドに `service` と入力します。

#### 「欠落時に無視」オプションの例 {#example-for-the-ignore-when-missing-option}

クォータをパーティションに一致するイベントのみに適用する場合は、{{< ui >}}Ignore when missing{{< /ui >}} を選択します。たとえば、Worker が次の一連のイベントを受信した場合、

```
{"service":"a", "source":"foo", "message": "..."}
{"service":"b", "source":"bar", "message": "..."}
{"service":"b", "message": "..."}
{"source":"redis", "message": "..."}
{"message": "..."}
```

そして {{< ui >}}Ignore when missing{{< /ui >}} が選択されている場合、Worker は次のようになります。
- `service:a` と `source:foo` を含むログのセットを作成します。
- `service:b` と `source:bar` を含むログのセットを作成します。
-  は最後の 3 つのイベントを無視します。

クォータは 2 つのログセットに適用され、最後の 3 つのイベントには適用されません。

{{< ui >}}Ignore when missing{{< /ui >}} が選択されていない場合、クォータは 5 つのイベントすべてに適用されます。

#### オーバーライドの例{#overrides-example}

`service` でパーティション分割しており、2 つのサービス : `a` と `b` がある場合、オーバーライドを使用してそれらに異なるクォータを適用できます。たとえば、`service:a` のクォータ制限を 5,000 バイトにし、`service:b` の制限を 50 イベントにする場合、オーバーライドルールは次のようになります。

| サービス | タイプ   | 制限 |
| ------- | ------ | ----- |
|  `a`    | バイト  | 5,000 |
|  `b`    | イベント | 50    |

## Health メトリクス {#health-metrics}

すべてのプロセッサから出力される[コンポーネントメトリクス][7]および[プロセッサバッファメトリクス][8]については、[Pipelines 使用量メトリクス][9]のドキュメントを参照してください。

### クォータメトリクス{#quota-metrics}

- `component_id` タグを使用して、個々のコンポーネントごとにフィルタリングまたはグループ化します。
- `component_type` タグは、これらのメトリクスに対して `quota` です。

`pipelines.quota_reached_events_total`
: **説明**: 設定されたクォータ制限に達した後に受信されたために破棄されたイベントの数。
: **メトリクスタイプ**: カウント

`pipelines.quota_reached_event_bytes_total`
: **説明**: 設定されたクォータ制限に達した後に受信されたために破棄されたイベントのサイズ (バイト単位)。
: **メトリクスタイプ**: カウント

`pipelines.quota_overflow_destination_sent_events_total`
: **説明**: クォータ制限に達したときにセカンダリのオーバーフロー先にルーティングされたイベントの数。
: **メトリクスタイプ**: カウント

`pipelines.quota_fill`
: **説明**: レート制限クォータバケットの現在の充填レベル。値の範囲は `0` から `100` です。
: **メトリクスタイプ**: ゲージ

`pipelines.quotas_usage`
: **説明**: すべてのクォータバケットにわたる合計充填レベル。値の範囲は `0` から `100` です。
: **メトリクスタイプ**: ゲージ

`pipelines.quota_limit_events`
: **説明**: クォータルールに対して間隔ごとに設定された最大イベントスループット。
: **メトリクスタイプ**: ゲージ

`pipelines.quota_limit_bytes`
: **説明**: クォータルールに対して間隔ごとに設定された最大バイトスループット。
: **メトリクスタイプ**: ゲージ

`pipelines.quotas_count`
: **説明**: 現在追跡されているアクティブなレート制限クォータバケットの数。
: **メトリクスタイプ**: ゲージ

[1]: /ja/monitors/types/metric/?tab=threshold
[2]: /ja/observability_pipelines/destinations/datadog_archives/
[3]: /ja/observability_pipelines/destinations/azure_storage/
[4]: /ja/observability_pipelines/destinations/google_cloud_storage/
[5]: /ja/help/
[6]: /ja/observability_pipelines/search_syntax/logs/
[7]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#component-metrics
[8]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/#processor-buffer-metrics
[9]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/