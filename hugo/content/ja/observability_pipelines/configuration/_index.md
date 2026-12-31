---
description: パイプラインを構成するソース、プロセッサ、送信先の各コンポーネントと、それらの構築・デプロイ方法について学習します。
disable_toc: false
further_reading:
- link: observability_pipelines/configuration/set_up_pipelines/
  tag: ドキュメント
  text: パイプラインのセットアップ
- link: observability_pipelines/configuration/install_the_worker/
  tag: ドキュメント
  text: Worker のインストール
- link: observability_pipelines/configuration/live_capture/
  tag: ドキュメント
  text: Live Capture の詳細
- link: observability_pipelines/troubleshooting
  tag: ドキュメント
  text: トラブルシューティング
title: 構成
---
## 概要 {#overview}

{{< img src="observability_pipelines/setup/pipeline_ui.png" alt="ソースから 2 つのプロセッサグループと 2 つの送信先にデータが流れるパイプラインページ" style="width:100%;" >}}

Observability Pipelines を使用すると、独自のインフラストラクチャ内でログとメトリクスを収集および処理し、それらをさまざまな送信先にルーティングできます。パイプラインは、次の 3 つの主要コンポーネントで構成されています。

- [ソース][1]: Datadog Agent などのツールからデータを受信します。
- [プロセッサ][2]: データを変換、エンリッチ、またはフィルタリングします。
- [送信先][3]: データの送信先です (Datadog、Amazon S3、Splunk、Google Security Operations、Microsoft Sentinel など)。

次のいずれかの方法を使用して、データを収集、変換、ルーティングするためのパイプラインを構築およびデプロイします。

 - [Pipeline UI][4]
 - [API][5]
 - [Terraform][6]

## パイプラインの種類 {#pipeline-types}

パイプラインには 2 つの種類があります。

{{< tabs >}}
{{% tab "ログ" %}}

[ログテンプレート][1]のいずれかを使用して、ログパイプラインを作成します。

- ログのアーカイブ
- ログの二重送信
- ログベースのメトリクスの生成
- ログのエンリッチメント
- ログボリュームの制御
- 機密データのマスキング
- ログの分割

ソース、プロセッサ、送信先の設定に関する詳細については、[パイプラインのセットアップ][2]を参照します。

[1]: /ja/observability_pipelines/configuration/explore_templates/?tab=logs#templates
[2]: /ja/observability_pipelines/configuration/set_up_pipelines/

{{% /tab %}}

{{% tab "メトリクス" %}}

[Metric Tag Governance][1]テンプレートを使用して、メトリクスパイプラインを作成します。

ソース、プロセッサ、送信先の設定に関する詳細については、[パイプラインのセットアップ][2]を参照します。

### メトリクスデータ {#metrics-data}

Observability Pipelines に送信されるメトリクスには、以下が含まれます。

- `name`: メトリクス名。
- `kind`: メトリクスには 2 種類あります。
  - `absolute` メトリクス: 報告時点での測定値を表します。
  - `incremental` メトリクス: 最後に報告された値からの測定値の変化を表し、システムが時間の経過とともに集計します。
- `value`: [メトリクスタイプ](#metric-types):
	- `counter`
	- `gauge`
	- `distribution`
	- `histogram`
- `timestamp`: メトリクスが作成された日時。
- `tags`: `host`などのタグが含まれます。

受信したメトリクスが `incremental` か `absolute` かは、ソースによって異なります。例えば、OpenTelemetry からのメトリクスは、その[時間性][4]に基づいて、インクリメンタル (増分) またはアブソリュート (絶対値) のいずれかになります。次の表は、デルタ時間性と累積時間性で送信された OTel (OpenTelemetry) カウンターメトリクスの例です。

| メトリクスタイプ | インクリメンタル                      | アブソリュート                               |
|-------------|----------------------------------|----------------------------------------|
| カウンター     | デルタとして送信: `+2`、`+4`、`+6` | 累積合計として送信: `2`、`6`、`10` |

メトリクスの例: 

```
{
  "name":"datadog.agent.retry_queue_duration.bytes_per_sec",
  "tags":{
    "agent":"core",
    "domain":"https://7-72-3-app.agent.datadoghq.com",
    "host":"COMP-YGVQDJG75L",
    "source_type_name":"System",
    "env:prod"
  },
  "timestamp":"2025-11-28T13:03:09Z",
  "kind":"absolute",
  "gauge":{"value":454.1372767857143}
}
```

### メトリクスタイプ {#metric-types}

利用可能なメトリクスタイプ: 

| メトリクスタイプ  | 説明                                                                                                                                                       | 例                                                                                       |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| COUNTER      | 1 つの時間間隔におけるイベント発生の総数です。ゼロにリセットすることはできますが、減らすことはできません。                                                       | `status:error`を含むログの数をカウントする場合です。                                    |
| GAUGE        | 報告時点での値のスナップショットです。                                                                                                                | 各ホストの最新の CPU (中央処理装置) 使用率を追跡する場合です。                                  |
| HISTOGRAM    | 1 つの時間間隔において Datadog Agent がホストごとに計算し、Datadog に送信する統計的集計 (`avg`、`min`、`max`、`count`、`median`、パーセンタイル) です。| 各 Web サーバーからのホストごとのリクエストレイテンシーの集計が必要な場合です。                         |
| DISTRIBUTION | 1 つの時間間隔にメトリクスを報告するすべてのホストを対象としてサーバー側でパーセンタイル集計を計算するために、Datadog に送信される生の値です。            | API エンドポイントを提供するすべてのホストを対象に算出した、グローバルな p95 レイテンシーを求めたいとします。 |

詳細については、[メトリクスタイプ][3]を参照します。

[1]: /ja/observability_pipelines/configuration/explore_templates/?tab=metrics#metric-tag-governance
[2]: /ja/observability_pipelines/configuration/set_up_pipelines/
[3]: /ja/metrics/types/?tab=gauge#metric-types
[4]: https://opentelemetry.io/docs/specs/otel/metrics/data-model/#temporality

{{% /tab %}}
{{< /tabs >}}

## 参考文献 {#further-reading}

 {{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/observability_pipelines/sources/
[2]: /ja/observability_pipelines/processors/
[3]: /ja/observability_pipelines/destinations/
[4]: https://app.datadoghq.com/observability-pipelines
[5]: /ja/api/latest/observability-pipelines/#create-a-new-pipeline
[6]: https://registry.terraform.io/providers/DataDog/datadog/latest/docs