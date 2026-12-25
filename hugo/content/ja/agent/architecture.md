---
description: メインプロセス、Collector や Forwarder などのコンポーネント、ポート構成を含む Datadog Agent のアーキテクチャの概要
disable_toc: false
further_reading:
- link: /agent/supported_platforms/
  tag: ドキュメント
  text: サポートされているプラットフォーム
- link: /agent/configuration/
  tag: ドキュメント
  text: Agent の設定
title: Agent のアーキテクチャ
---
## Agent のアーキテクチャ {#agent-architecture}

Agent 6 および 7 は、インフラストラクチャのメトリクスとログを収集し、[DogStatsD メトリクス][1]を受信するメインプロセスで構成されています。このプロセスの主なコンポーネントは次のとおりです: 

* Collector: チェックを実行し、メトリクスを収集します。
* Forwarder: Datadog にペイロードを送信します。

以下のオプションのプロセスは、`datadog.yaml` 設定ファイルで有効にすると Agent によって起動されます: 

* APM Agent は、[トレース][2]を収集するプロセスです。デフォルトで有効になっています。
* Process Agent は、実行中のプロセスの情報を収集するプロセスです。デフォルトでは、Process Agent は利用可能なコンテナの情報のみを収集し、それ以外の場合は無効です。
* [Agent Data Plane][8] (プレビュー)は、メインプロセスの代わりに [DogStatsD メトリクス][1]を受信、集計、転送するプロセスです。一部の Kubernetes デプロイメントではデフォルトで有効になっています。[デフォルトの有効化][9]を参照します。

Windows では、サービスは次のように表示されます: 

| サービス               | 説明           |
|-----------------------|-----------------------|
| DatadogAgent          | Datadog Agent         |
| datadog-trace-agent   | Datadog Trace Agent   |
| datadog-process-agent | Datadog Process Agent |

デフォルトでは、Agent は Linux で 3 つ、Windows および macOS で 4 つの[ポート][3]をバインドします: 

| ポート | 説明                                                                                 |
|------|---------------------------------------------------------------------------------------------|
| 5000 | Agent のランタイムメトリクスを公開します。                                                   |
| 5001 | Agent CLI(コマンドラインインターフェイス)と GUI(グラフィカルユーザーインターフェイス)が、実行中の Agent にコマンドを送信し、情報を取得するために使用します。|
| 5002 | Windows および macOS で GUI サーバーを提供します。                                                  |
| 8125 | DogStatsD サーバーが外部メトリクスを受信するために使用します。                                 |

Agent Data Plane が有効な場合、メインプロセスに代わってポート 8125 をバインドし、さらに次のポートをバインドします: 

| ポート | 説明                                                                                           |
|------|-------------------------------------------------------------------------------------------------------|
| 5100 | Agent Data Plane のランタイムメトリクスを公開します。                                                  |
| 5101 | Agent Data Plane CLI とメインの Agent プロセスが、Agent Data Plane にコマンドを送信するために使用します。|

ポートの設定については、[Network Traffic][4]を参照します。

### Collector {#collector}

コレクターは、15 秒ごとにすべての標準メトリクスを収集します。Agent 6 には、インテグレーションおよび[カスタムチェック][5]を実行するための Python 2.7 インタープリターが組み込まれています。

### Forwarder {#forwarder}

Agent のフォワーダーは、HTTPS 経由で Datadog にメトリクスを送信します。バッファリングにより、ネットワークの分断がメトリクスの報告に影響を与えるのを防ぎます。メトリクスは、サイズまたは未処理の送信リクエスト数の制限に達するまで、メモリにバッファリングされます。その後、フォワーダーのメモリ使用量を管理可能な状態に保つため、最も古いメトリクスから破棄されます。ログは、SSL(セキュアソケットレイヤー)で暗号化された TCP(伝送制御プロトコル)接続を介して Datadog に送信されます。

### DogStatsD {#dogstatsd}

Agent 6 では、DogStatsD は [Etsy の StatsD][6]メトリクス集約デーモンの Golang 実装です。DogStatsD は、UDP(ユーザーデータグラムプロトコル)または UNIX ソケットを介して任意のメトリクスを受信・集約し、レイテンシーを増やさずにカスタムコードの計測を可能にします。[DogStatsD][7]の詳細を参照します。

[Agent Data Plane][8]が有効な場合、メインの Agent プロセスに代わって DogStatsD サーバーを実行します。チェックのメトリクスは、引き続きメインの Agent プロセスによって処理されます。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/#metrics
[2]: /ja/tracing/guide/terminology/
[3]: /ja/agent/configuration/network/#open-ports
[4]: /ja/agent/configuration/network#configure-ports
[5]: /ja/extend/custom_checks/write_agent_check/
[6]: https://github.com/etsy/statsd
[7]: /ja/metrics/custom_metrics/dogstatsd_metrics_submission/
[8]: /ja/agent/configuration/agent-data-plane/
[9]: /ja/agent/configuration/agent-data-plane/#default-enablement