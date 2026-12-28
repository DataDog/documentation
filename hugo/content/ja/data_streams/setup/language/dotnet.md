---
aliases:
- /ja/data_streams/dotnet
further_reading:
- link: https://www.datadoghq.com/blog/confluent-connector-dsm-autodiscovery/
  tag: ブログ
  text: Confluent Cloud コネクタを自動検出し、Data Streams Monitoring でパフォーマンスを簡単に監視する
title: .NET 向け Data Streams Monitoring のセットアップ
---
### 前提条件{#prerequisites}

* [Datadog Agent v7.34.0 以降][10]

### サポートされているライブラリ{#supported-libraries}

| テクノロジー| ライブラリ| トレーサーの最小バージョン| トレーサーの推奨バージョン|
|-------------------------------------------------------------|----------------------------------|------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| Kafka| [Confluent.Kafka][3]| {{< dsm-tracer-version lang="dotnet" lib="confluent-kafka" type="minimal" >}}            | {{< dsm-tracer-version lang="dotnet" lib="confluent-kafka" type="recommended" >}}            |
| RabbitMQ                                                    | [RabbitMQ.Client][4]             | {{< dsm-tracer-version lang="dotnet" lib="rabbitmq-client" type="minimal" >}}            | {{< dsm-tracer-version lang="dotnet" lib="rabbitmq-client" type="recommended" >}}            |
| Amazon SQS                                                  | [Amazon SQS SDK][5]              | {{< dsm-tracer-version lang="dotnet" lib="amazon-sqs-sdk" type="minimal" >}}             | {{< dsm-tracer-version lang="dotnet" lib="amazon-sqs-sdk" type="recommended" >}}             |
| Amazon SNS | [Amazon SNS SDK][6] | {{< dsm-tracer-version lang="dotnet" lib="amazon-sns-sdk" type="minimal" >}}             | {{< dsm-tracer-version lang="dotnet" lib="amazon-sns-sdk" type="recommended" >}}             |
| Amazon Kinesis                                              | [Amazon Kinesis SDK][7]          | {{< dsm-tracer-version lang="dotnet" lib="amazon-kinesis-sdk" type="minimal" >}}         | {{< dsm-tracer-version lang="dotnet" lib="amazon-kinesis-sdk" type="recommended" >}}         |
| IBM MQ | [IBMMQDotnetClient][8] | {{< dsm-tracer-version lang="dotnet" lib="ibmmqdotnetclient" type="minimal" >}}          | {{< dsm-tracer-version lang="dotnet" lib="ibmmqdotnetclient" type="recommended" >}}          |
| Azure Service Bus <br><br> ([追加設定][9] が必要) | [Azure.Messaging.ServiceBus][10] | {{< dsm-tracer-version lang="dotnet" lib="azure-messaging-servicebus" type="minimal" >}} | {{< dsm-tracer-version lang="dotnet" lib="azure-messaging-servicebus" type="recommended" >}} |

### インストール{#installation}

.NET は自動インスツルメンテーションを使用して、Data Streams Monitoring がエンドツーエンドのレイテンシーやキューとサービス間の関係を測定するために必要な追加のメタデータを注入・抽出します。

{{< tabs >}}
{{% tab ".NET Tracer >= v3.22.0 (推奨)" %}}

.NET トレーサーのバージョン 3.22.0 以降、Data Streams Monitoring はデフォルトで有効になっています。Datadog SDK を使用するアプリケーションは自動的に DSM (Data Streams Monitoring) テレメトリーを送信するため、チームは追加のインスツルメンテーションなしで DSM を試すことができます。組織の契約に APM Enterprise、APM Pro、または DSM が含まれている場合、データが処理・保存され、DSM のビューとメトリクスが自動的に有効になります。

`DD_DATA_STREAMS_ENABLED` が設定されていない場合、以下のようになります。

* サーバーレス環境で実行している場合、Data Streams は有効になりません。
* 小さすぎる、または大きすぎる特定のメッセージについては、Data Streams 情報が伝播されません。詳細については、[メッセージサイズ](#message-sizes)を参照します。
* メッセージサイズは追跡されません。

`DD_DATA_STREAMS_ENABLED` が `true` に設定されている場合、以下のようになります。

* サーバーレス環境で Data Streams が有効になります。
* Data Streams 情報は **すべて**のメッセージに対して送信されます。
* メッセージサイズが追跡されます。

`DD_DATA_STREAMS_ENABLED` が `false` に設定されている場合、Data Streams Manager のすべての機能が無効になります。

デフォルトで有効になっている動作に関してご質問がある場合は、カスタマーサクセスマネージャーにお問い合わせください。

{{% /tab %}}
{{% tab ".NET Tracer < v3.22.0 (レガシー)" %}}

Data Streams Monitoring を有効にするには、ストリーミングアプリケーションにメッセージを送信する (またはストリーミングアプリケーションからメッセージを受信する) サービスで、環境変数 `DD_DATA_STREAMS_ENABLED` を `true` に設定します。

例: 

```yaml
environment:
  - DD_DATA_STREAMS_ENABLED: "true"
  - DD_TRACE_REMOVE_INTEGRATION_SERVICE_NAMES_ENABLED: "true"
```

{{% /tab %}}
{{< /tabs >}}

{{% data_streams/monitoring-kafka-pipelines %}}

{{% data_streams/monitoring-sqs-pipelines %}}

{{% data_streams/monitoring-rabbitmq-pipelines %}}

{{% data_streams/monitoring-sns-to-sqs-pipelines %}}

{{% data_streams/monitoring-azure-service-bus %}}

### コネクタの監視 {#monitoring-connectors}

#### Confluent Cloud コネクタ {#confluent-cloud-connectors}
{{% data_streams/dsm-confluent-connectors %}}

### メッセージサイズ {#message-sizes}

Data Streams Monitoring がデフォルトモードで有効になっている場合、メッセージが小さすぎるか大きすぎると、一部のメッセージは計測されません。

Data Streams Monitoring がデフォルトモードで有効になっている場合、以下のサイズしきい値が適用されます。

- **Kafka**
  - 34 バイト未満のメッセージは、デフォルトでは計測されません。

- **RabbitMQ**
  - 128 kB を超えるメッセージは、デフォルトでは計測されません。

- **Amazon Kinesis**
  - 34 バイト未満のメッセージは、デフォルトでは計測されません。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[10]: /ja/agent
[3]: https://www.nuget.org/packages/Confluent.Kafka
[4]: https://www.nuget.org/packages/RabbitMQ.Client
[5]: https://www.nuget.org/packages/AWSSDK.SQS
[6]: https://www.nuget.org/packages/AWSSDK.SimpleNotificationService
[7]: https://www.nuget.org/packages/AWSSDK.Kinesis
[8]: https://www.nuget.org/packages/IBMMQDotnetClient
[9]: #monitoring-azure-service-bus
[10]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[11]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features