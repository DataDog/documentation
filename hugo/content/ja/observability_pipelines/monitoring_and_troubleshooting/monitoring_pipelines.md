---
aliases:
- /ja/observability_pipelines/monitoring/
description: ヘルスグラフや標準モニターを使用して、パイプライン、Worker、コンポーネントのステータスを追跡する方法を学びます。
disable_toc: false
further_reading:
- link: observability_pipelines/set_up_pipelines
  tag: ドキュメント
  text: パイプラインをセットアップする
- link: /monitors/types/metric/
  tag: ドキュメント
  text: メトリックモニターを構成する
- link: /observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/
  tag: ドキュメント
  text: Observability Pipelines の使用状況メトリクス
- link: https://www.datadoghq.com/blog/otel-ai-observability-pipelines-clickhouse/
  tag: ブログ
  text: Observability Pipelines を使用して AI アプリから ClickHouse および Datadog へ OTel データをルーティングする
title: パイプラインの監視
---
## 概要 {#overview}

パイプラインは、オブザーバビリティデータを収集、処理、ルーティングするコンポーネントで構成されています。パイプラインとコンポーネントのステータスは、以下の方法で追跡できます。

- [パイプライン](#view-the-status-of-your-pipelines)、[Worker](#view-the-status-of-your-workers)、[コンポーネント](#view-the-status-of-your-pipeline-components)（ソース、プロセッサ、送信先）のヘルスグラフを表示します。
- 次のような場合に通知する[標準モニター](#enable-out-of-the-box-monitors)を有効にします。
    - Observability Pipelines Worker の CPU またはメモリ使用率が高い。
    - コンポーネントがエラーを出力している、またはデータをドロップしている。
    - 送信先のバッファがデータをドロップしている、または満杯に近づいている、あるいは送信先が HTTP エラーを受信している。
    - クォータまたはパイプラインのクォータバケット制限に達しそうになっている。
    - Spike Protection プロセッサがスパイクを検出した、またはロググループの制限に近づいている。
- 利用可能な [Observability Pipelines メトリクス][5]を使用して、独自のダッシュボード、ノートブック、モニターを作成します。

{{< img src="observability_pipelines/monitoring_and_troubleshooting/pipelines_list.png" alt="各パイプラインのステータス、イベント/秒、バイト/秒を表示するパイプライン一覧ページ。" style="width:100%;" >}}

## パイプラインのステータスを表示 {#view-the-status-of-your-pipelines}

1. [Observability Pipelines][1] に移動して、パイプラインが受信および送信しているイベント数やバイト数を確認します。このページに表示される{{< ui >}}events/s{{< /ui >}}および{{< ui >}}bytes/s{{< /ui >}}メトリクスは、15 分間の平均に基づいています。
1. パイプラインを選択します。
1. {{< ui >}}Health{{< /ui >}}タブをクリックして、パイプラインとそのコンポーネントの詳細を確認します。以下のグラフを表示できます。
    - 各コンポーネントの使用状況、およびコンポーネントが受信および送信するイベントの総数。
    - 送信先へのリクエスト数、およびそれらのリクエストで発生したエラー数。
    - 意図的または意図せずに破棄されたイベントの数。
    - 前週と比較した各コンポーネントのリクエスト数とエラー数の変化。

ヘルスグラフをダッシュボード、ノートブック、またはモニターにエクスポートできます。エクスポートされたグラフには、特定のパイプラインおよびコンポーネントタグでグループ化されたメトリクスが表示されます。

## Worker のステータスを表示 {#view-the-status-of-your-workers}

Observability Pipelines Worker のリソース使用状況と、Worker を通過するデータ量のグラフを表示するには、以下を行います。

1. [Observability Pipelines][1] に移動します。
1. パイプラインを選択します。
1. {{< ui >}}Workers{{< /ui >}}タブをクリックして、Worker のメモリと CPU の使用率、トラフィック統計、およびエラーを確認します。
    {{< img src="observability_pipelines/monitoring_and_troubleshooting/workers_tab.png" alt="各 Worker のメモリ使用率、CPU 使用率、イベント数/秒、バイト数/秒、およびエラーを表示する Worker タブ。" style="width:100%;" >}}
1. {{< ui >}}Latest Deployment & Setup{{< /ui >}}タブをクリックして、Worker のデプロイステータスを確認します。
    {{< img src="observability_pipelines/monitoring_and_troubleshooting/worker_deployment_status.png" alt="各 Worker のデプロイ済みステータスを表示する [Latest Deployment and Setup](最新のデプロイとセットアップ) タブ。" style="width:100%;" >}}

## パイプラインコンポーネントのステータスを表示する {#view-the-status-of-your-pipeline-components}

ソース、プロセッサ、または送信先のメトリクスを表示するには: 

1. [Observability Pipelines][1] に移動します。
1. パイプラインを選択します。
1. ソース、プロセッサ、または送信先の名前の横にある歯車をクリックし、{{< ui >}}View details{{< /ui >}}を選択します。サイドパネルの{{< ui >}}Metrics{{< /ui >}}タブには、選択したコンポーネントのヘルスグラフが表示されます。
1. コンポーネントの ID をコピーするには、サイドパネル上部にあるコンポーネント名の横のコピーアイコンをクリックします。そのコンポーネントの [Observability Pipelines メトリクス][5] をフィルタリングまたはグループ化するには、ID と`component_id`タグを使用します。
1. グラフを[インシデント][2]、[ダッシュボード][3]、または[ノートブック][4]にエクスポートする場合は、グラフ上のエクスポートアイコンをクリックします。エクスポートされたグラフには、特定のパイプラインおよびコンポーネントタグでグループ化されたメトリクスが表示されます。

{{< img src="observability_pipelines/monitoring_and_troubleshooting/pipeline_health_graphs.png" alt="パイプラインのイベントの入出力、バイトの入出力、エラー、破棄されたデータ、使用率、およびバッファイベントを示すヘルスグラフ。" style="width:35%;" >}}

## 標準モニターを有効にする {#enable-out-of-the-box-monitors}

標準モニターを表示して有効にするには: 

1. [Observability Pipelines][1] に移動します。
1. パイプラインの {{< ui >}}Monitors{{< /ui >}} 列にある {{< ui >}}Enable monitors{{< /ui >}} をクリックします。
1. 推奨されるユースケースのいずれかについてモニターを設定するには、{{< ui >}}Start{{< /ui >}} をクリックします。<br>
    新しいメトリクスモニターページは、選択したユースケースに基づいて構成されます。構成を更新して、さらにカスタマイズすることができます。詳細については、[メトリクスモニターのドキュメント][3]を参照してください。

### 利用可能なモニター {#available-monitors}

各パイプラインで、以下の標準モニターを利用できます。条件はデフォルト設定であり、モニター作成時に変更できます。

データがドロップされているバッファ
: **アラート条件**: 過去 15 分間に、送信先のバッファが 1 つ以上のイベントをドロップする。
: **メトリクス**: `pipelines.buffer_discarded_events_total`

データがドロップされているコンポーネント
: **アラート条件**: 15 分間に、コンポーネントが意図せず 1 つ以上のイベントをドロップする。
: **メトリクス**: `pipelines.component_discarded_events_total`

エラーが発生しているコンポーネント
: **アラート条件**: 15 分間に、コンポーネントが 1 つ以上のエラーを出力する。
: **メトリクス**: `pipelines.component_errors_total`

送信先のディスクバッファが埋まりつつある
: **アラート条件**: 過去 15 分間に、送信先のディスクバッファ使用率が容量の 90% を超えている。80%で警告します。
: **メトリクス**: `pipelines.buffer_size_bytes`, `pipelines.buffer_max_size_bytes`

送信先での HTTP エラー発生
: **アラート条件**: 15 分間に、送信先への HTTP リクエストの 10% 超が失敗する。
: **メトリクス**: `pipelines.http_client_responses_total`, `pipelines.http_client_errors_total`

クォータ使用量
: **アラート条件**: 個別のクォータの使用量が 15 分間で上限の 90% を超える。80%で警告します。
: **メトリクス**: `pipelines.quota_fill`

クォータ
: **アラート条件**: パイプラインが 15 分間で利用可能なクォータバケットの 90% を超えて使用する。80%で警告します。
: **メトリクス**: `pipelines.quotas_usage`

Spike Protection バケットの使用率 (プレビュー)
: **アラート条件**: パイプラインが 15 分間で利用可能なロググループバケットの 90% を超えて使用します。80% で警告します。
: **メトリクス**: `pipelines.spike_protection_buckets_usage`

Spike Protection の作動 (プレビュー)
: **アラート条件**: Spike Protection プロセッサが、5 分間でスパイクが発生しているロググループから 1 つ以上のイベントを受信します。
: **メトリクス**: `pipelines.spike_protection_triggered_events_total`

ワーカーの CPU(中央処理装置) 使用率が高い
: **アラート条件**: ワーカーの平均 CPU 使用率が、15 分間で割り当てられたコアの 85% を超えています。
: **メトリクス**: `pipelines.cpu_usage_seconds_total`, `pipelines.cpu_max_cores`

ワーカーのメモリ使用率が高い
: **アラート条件**: ワーカーの平均メモリ使用率が、15 分間でメモリ制限の 85% を超えています。
: **メトリクス**: `pipelines.resident_memory_used_bytes`, `pipelines.memory_max_bytes`

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com//observability-pipelines/
[2]: /ja/incident_response/incident_management/
[3]: /ja/monitors/types/metric/
[4]: /ja/notebooks/
[5]: /ja/observability_pipelines/monitoring_and_troubleshooting/pipeline_usage_metrics/