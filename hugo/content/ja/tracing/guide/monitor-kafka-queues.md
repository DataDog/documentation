---
description: APM トレーシングを使用して Kafka キューを監視し、メッセージ処理、パフォーマンス、メッセージングシステム内のデータフローを追跡する方法を学びます。
further_reading:
- link: /tracing/trace_collection
  tag: ドキュメント
  text: トレース収集のセットアップ
- link: /integrations/kafka
  tag: ドキュメント
  text: Kafka インテグレーション
- link: /data_streams/
  tag: ドキュメント
  text: Data Streams Monitoring
title: Kafka キューの監視
---
<div style="background:#f3edfa;border-left:4px solid #632ca6;padding:14px 18px;margin:24px 0;border-radius:4px;">
  <p style="margin:0;line-height:1.5;">
    <span style="display:inline-block;background:#632ca6;color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;letter-spacing:0.06em;text-transform:uppercase;margin-right:8px;vertical-align:middle;">新規</span>
    <strong>Kafka Console</strong> は、コンシューマーラグ、スループット、スキーマを追跡し、メッセージの読み取り機能を追加します。<a href="/data_streams/kafka/?utm_source=docs&utm_medium=callout&utm_campaign=DocsCTA-DSMKafka-TracingGuide">Kafka Console を試す &rarr;</a>
  </p>
</div>

## 概要 {#overview}

イベント駆動型パイプラインでは、Kafka などのキューイング技術やストリーミング技術が、システムの正常な運用に不可欠です。このような環境では多くの技術やチームが関与しているため、サービス間でメッセージが確実かつ迅速に伝送されていることを保証するのは困難な場合があります。Datadog の Kafka インテグレーションと APM を使用すると、チームはインフラストラクチャとパイプラインの健全性と効率を監視できます。

### Kafka インテグレーション {#the-kafka-integration}

[Datadog Kafka インテグレーション][1]を使用して、クラスターのパフォーマンスをリアルタイムで可視化し、Kafka のパフォーマンスを他のアプリケーションのパフォーマンスと関連付けます。Datadog は [MSK インテグレーション][2] も提供しています。

{{< img src="tracing/guide/monitor_kafka_queues/kafka_dashboard.png" alt="Kafka ダッシュボード">}}

### Data Streams Monitoring {#data-stream-monitoring}

[Datadog Data Streams Monitoring][3] は、チームがパイプラインの健全性と、システムを通過するイベントのエンドツーエンドのレイテンシーを測定するための標準化された方法を提供します。Data Streams Monitoring が提供する詳細な可視性により、パイプラインの遅延やラグの原因となっている問題のあるプロデューサー、コンシューマー、キューを特定できます。ブロックされたメッセージ、ホットパーティション、オフラインコンシューマーなど、デバッグが困難なパイプラインの問題を発見できます。また、関連するインフラストラクチャチームやアプリチームとシームレスに連携できます。

{{< img src="tracing/guide/monitor_kafka_queues/dash-2022-data-streams-compressed-blurb2.mp4" alt="Data Streams Monitoring デモ" video="true">}}

### 分散トレース {#distributed-traces}

APM の分散トレースでは、リクエスト量とレイテンシーを測定することで、サービスのパフォーマンスをより詳細に把握できます。グラフやアラートを作成して APM データを監視し、以下に示すようなフレームチャートで 1 件のリクエストのアクティビティを可視化することで、レイテンシーやエラーの原因をより深く理解できます。

{{< img src="tracing/guide/monitor_kafka_queues/kafka_trace.png" alt="Kafka コンシューマースパン" >}}

APM は、Kafka クライアントとの間でやり取りされるリクエストを自動的にトレースできます。つまり、ソースコードを変更することなくトレースを収集できます。Datadog は、プロデューサーからコンシューマーへトレースコンテキストを伝播させるため、Kafka メッセージにヘッダーを挿入します。

サポートされている Kafka ライブラリは、[互換性ページ][4]で確認します。

#### セットアップ {#setup}

Kafka アプリケーションをトレースするため、Datadog は Kafka SDK 内のプロデュース呼び出しとコンシューム呼び出しをトレースします。そのため、Kafka を監視するには、サービスで APM をセットアップするだけです。APM と分散トレースの開始方法については、[APM トレース収集のドキュメント][5]を参照します。

## APM でのアプリケーションの監視 {#monitor-your-application-in-apm}

標準的な Kafka のセットアップでは、プロデューサースパンと、その子スパンであるコンシューマースパンを含むトレースが表示されます。コンシューム側でトレースを生成するあらゆる作業は、コンシューマースパンの子スパンとして表現されます。各スパンには、`messaging` プレフィックスが付いたタグのセットがあります。次の表は、Kafka スパンで確認できるタグについて説明しています。

<div class="alert alert-info">
  <div class="alert-info">
    <div>Datadog のスパンメタデータについて全体像を把握するには、<a href="/tracing/trace_collection/tracing_naming_convention">Span Tags Semantics</a></strong> を参照します。</div>
  </div>
</div>

| **名前**                         | **タイプ** | **説明**                                                                                                     |
|----------------------------------|----------|---------------------------------------------------------------------------------------------------------------------|
| `messaging.system`               | `string` | `Kafka`                                                                                                             |
| `messaging.destination`          | `string` | メッセージの送信先トピック。                                                                                  |
| `messaging.destination_kind`     | `string` | `Queue`                                                                                                             |
| `messaging.protocol`             | `string` | トランスポートプロトコルの名前。                                                                                |
| `messaging.protocol_version`     | `string` | トランスポートプロトコルのバージョン。                                                                             |
| `messaging.url`                  | `string` | メッセージングシステムへの接続文字列。                                                                     |
| `messaging.message_id`           | `string` | メッセージの識別子としてメッセージングシステムによって使用される値（文字列として表現）。                    |
| `messaging.conversation_id`      | `string` | メッセージが属する会話の会話ID（文字列として表現）。            |
| `messaging.message_payload_size` | `number` | 圧縮されていないメッセージペイロードのサイズ（バイト単位）。                                                             |
| `messaging.operation`            | `string` | メッセージ消費の種類を識別する文字列。<br>例: `send` (プロデューサーに送信されたメッセージ)、`receive` (コンシューマーが受信したメッセージ)、または `process` (以前に受信したメッセージがコンシューマーによって処理される)。                                                               |
| `messaging.consumer_id`          | `string` | `{messaging.kafka.consumer_group} - {messaging.kafka.client_id}`両方が存在する場合。<br>`messaging.kafka.consumer_group`そうでない場合。                                                                                                                                                               |
| `messaging.kafka.message_key`    | `string` |  Kafka のメッセージキーは、類似したメッセージをグループ化し、同じパーティションで処理されるようにするために使用されます。<br>これらは `messaging.message_id` とは異なり、一意ではありません。                                                                                                            |
| `messaging.kafka.consumer_group` | `string` |  メッセージを処理している Kafka コンシューマーグループの名前。コンシューマーにのみ適用され、プロデューサーには適用されません。
| `messaging.kafka.client_id`      | `string` |  メッセージを処理しているコンシューマーまたはプロデューサーのクライアント ID。                                              |
| `messaging.kafka.partition`      | `string` |  メッセージが送信されるパーティション。                                                                                 |
| `messaging.kafka.tombstone`      | `string` |  メッセージがトゥームストーンである場合に true となるブール値。                                                             |
| `messaging.kafka.client_id`      | `string` |  メッセージを処理しているコンシューマーまたはプロデューサーのクライアント ID。                                              |

## 特別なユースケース{#special-use-cases}

{{< tabs >}}

{{% tab "Java" %}}

Kafka の設定については、[Java のトレーサードキュメント][7]を参照します。

[7]: /ja/tracing/trace_collection/compatibility/java/#networking-framework-compatibility

{{% /tab %}}

{{% tab ".NET" %}}

[Kafka .NET クライアントドキュメント][9]によると、一般的な Kafka コンシューマーアプリケーションは、Consume メソッドを繰り返し呼び出してレコードを 1 つずつ取得するコンシュームループを中心に構成されています。`Consume` メソッドは、システムをポーリングしてメッセージを取得します。したがって、デフォルトでは、コンシューマースパンはメッセージが返されたときに作成され、次のメッセージを消費する前に閉じられます。その場合、スパンの継続時間は、あるメッセージの消費から次のメッセージの消費までの処理時間を表します。

次のメッセージを消費する前にメッセージの処理が完了しない場合、または複数のメッセージを一度に消費する場合は、コンシューマーアプリケーションで `DD_TRACE_KAFKA_CREATE_CONSUMER_SCOPE_ENABLED` を `false` に設定できます。この設定が `false` の場合、コンシューマースパンは作成されてすぐに閉じられます。トレースする子スパンがある場合は、[.NET カスタムインスツルメンテーションのヘッダー抽出および注入に関するドキュメント][10]に従ってトレースコンテキストを抽出します。

.NET トレーサーは、[v1.27.0][11]以降、Confluent.Kafka のトレースに対応しています。トレースコンテキスト伝播 API は、[v2.7.0][12]以降で利用可能です。

[9]: https://docs.confluent.io/kafka-clients/dotnet/current/overview.html#the-consume-loop
[10]: /ja/tracing/trace_collection/custom_instrumentation/dotnet/#headers-extraction-and-injection
[11]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v1.27.0
[12]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.7.0

{{% /tab %}}

{{% tab "Ruby" %}}

Kafkaインテグレーションは、`ruby-kafka` gemのトレースを提供します。有効にするには、[Ruby のトレーサードキュメント][8]に従います。

[8]: /ja/tracing/trace_collection/dd_libraries/ruby/#kafka

{{% /tab %}}

{{< /tabs >}}

### Kafka のトレースの無効化 {#disable-tracing-for-kafka}

アプリケーションで Kafka のトレースを無効にするには、適切な[言語固有の設定][6]を行います。

## 参考資料{#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/integrations/kafka
[2]: /ja/integrations/amazon_msk/
[3]: https://app.datadoghq.com/data-streams/onboarding
[4]: /ja/tracing/trace_collection/compatibility/
[5]: /ja/tracing/trace_collection/
[6]: /ja/tracing/trace_collection/library_config/