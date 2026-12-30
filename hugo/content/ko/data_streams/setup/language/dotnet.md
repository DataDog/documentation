---
aliases:
- /ko/data_streams/dotnet
further_reading:
- link: https://www.datadoghq.com/blog/confluent-connector-dsm-autodiscovery/
  tag: 블로그
  text: Confluent Cloud 커넥터를 자동 탐지하고 Data Streams Monitoring에서 쉽게 성능 모니터링하기
title: .NET용 Data Streams Monitoring 설정
---
### 전제 조건 {#prerequisites}

* [Datadog Agent v7.34.0 이상][10]

### 지원되는 라이브러리 {#supported-libraries}

| 기술                                                  | 라이브러리                          | 최소 트레이서 버전                                                                   | 권장 트레이서 버전                                                                   |
|-------------------------------------------------------------|----------------------------------|------------------------------------------------------------------------------------------|----------------------------------------------------------------------------------------------|
| Kafka                                                       | [Confluent.Kafka][3]             | {{< dsm-tracer-version lang="dotnet" lib="confluent-kafka" type="minimal" >}}            | {{< dsm-tracer-version lang="dotnet" lib="confluent-kafka" type="recommended" >}}            |
| RabbitMQ                                                    | [RabbitMQ.Client][4]             | {{< dsm-tracer-version lang="dotnet" lib="rabbitmq-client" type="minimal" >}}            | {{< dsm-tracer-version lang="dotnet" lib="rabbitmq-client" type="recommended" >}}            |
| Amazon SQS                                                  | [Amazon SQS SDK][5]              | {{< dsm-tracer-version lang="dotnet" lib="amazon-sqs-sdk" type="minimal" >}}             | {{< dsm-tracer-version lang="dotnet" lib="amazon-sqs-sdk" type="recommended" >}}             |
| Amazon SNS                                                  | [Amazon SNS SDK][6]              | {{< dsm-tracer-version lang="dotnet" lib="amazon-sns-sdk" type="minimal" >}}             | {{< dsm-tracer-version lang="dotnet" lib="amazon-sns-sdk" type="recommended" >}}             |
| Amazon Kinesis                                              | [Amazon Kinesis SDK][7]          | {{< dsm-tracer-version lang="dotnet" lib="amazon-kinesis-sdk" type="minimal" >}}         | {{< dsm-tracer-version lang="dotnet" lib="amazon-kinesis-sdk" type="recommended" >}}         |
| IBM MQ                                                      | [IBMMQDotnetClient][8]           | {{< dsm-tracer-version lang="dotnet" lib="ibmmqdotnetclient" type="minimal" >}}          | {{< dsm-tracer-version lang="dotnet" lib="ibmmqdotnetclient" type="recommended" >}}          |
| Azure Service Bus <br><br> ([추가 설정][9] 필요) | [Azure.Messaging.ServiceBus][10] | {{< dsm-tracer-version lang="dotnet" lib="azure-messaging-servicebus" type="minimal" >}} | {{< dsm-tracer-version lang="dotnet" lib="azure-messaging-servicebus" type="recommended" >}} |

### 설치 {#installation}

.NET은 자동 계측을 사용해 Data Streams Monitoring에서 종단 간 지연 시간과 큐 및 서비스 간의 관계를 측정하는 데 필요한 추가 메타데이터를 주입하고 추출합니다. 

{{< tabs >}}
{{% tab ".NET 트레이서 >= v3.22.0 (권장)" %}}

.NET 트레이서 버전 3.22.0부터 Data Streams Monitoring이 기본적으로 활성화됩니다. Datadog SDK를 사용하는 애플리케이션은 DSM 텔레메트리를 자동으로 전송하므로, 팀에서 추가 계측 단계 없이 DSM을 사용해 볼 수 있습니다. 조직의 계약에 APM Enterprise, APM Pro 또는 DSM이 포함된 경우 데이터가 처리 및 저장되어 DSM 뷰와 메트릭이 자동으로 활성화됩니다.

`DD_DATA_STREAMS_ENABLED` 설정이 없는 경우:

* 서버리스 환경에서 실행할 때는 Data Streams가 활성화되지 않습니다.
* 너무 작거나 너무 큰 특정 메시지에 대해서는 Data Streams 정보가 전파되지 않습니다. 자세한 내용은 [메시지 크기](#message-sizes)를 참조하세요.
* 메시지 크기는 추적되지 않습니다.

`DD_DATA_STREAMS_ENABLED`의 값이 `true`인 경우:

* 서버리스 환경에서 Data Streams가 활성화됩니다.
* Data Streams 정보가 **모든** 메시지에 대해 전송됩니다.
* 메시지 크기가 추적됩니다.

`DD_DATA_STREAMS_ENABLED`의 값을 `false`로 설정하면 Data Streams Manager의 모든 기능이 비활성화됩니다.

기본 활성화 동작과 관련하여 질문이 있으면 고객 성공 관리자에게 문의하세요.

{{% /tab %}}
{{% tab ".NET 트레이서 < v3.22.0 (레거시)" %}}

Data Streams Monitoring을 활성화하려면 스트리밍 애플리케이션에 메시지를 보내거나 스트리밍 애플리케이션에서 메시지를 소비하는 서비스에서 `DD_DATA_STREAMS_ENABLED` 환경 변수를 `true`로 설정합니다.

예를 들면 다음과 같습니다.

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

### 커넥터 모니터링{#monitoring-connectors}

#### Confluent Cloud 커넥터{#confluent-cloud-connectors}
{{% data_streams/dsm-confluent-connectors %}}

### 메시지 크기{#message-sizes}

Data Streams Monitoring이 기본 모드로 활성화된 경우, 너무 작거나 너무 큰 일부 메시지는 계측되지 않습니다.

Data Streams Monitoring이 기본 모드로 활성화된 경우 다음 크기 임계값이 적용됩니다.

- **Kafka**
  - 34바이트 미만의 메시지는 기본적으로 계측되지 않습니다.

- **RabbitMQ**
  - 128킬로바이트를 초과하는 메시지는 기본적으로 계측되지 않습니다.

- **Amazon Kinesis**
  - 34바이트 미만의 메시지는 기본적으로 계측되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[10]: /ko/agent
[3]: https://www.nuget.org/packages/Confluent.Kafka
[4]: https://www.nuget.org/packages/RabbitMQ.Client
[5]: https://www.nuget.org/packages/AWSSDK.SQS
[6]: https://www.nuget.org/packages/AWSSDK.SimpleNotificationService
[7]: https://www.nuget.org/packages/AWSSDK.Kinesis
[8]: https://www.nuget.org/packages/IBMMQDotnetClient
[9]: #monitoring-azure-service-bus
[10]: https://www.nuget.org/packages/Azure.Messaging.ServiceBus
[11]: https://github.com/Azure/azure-sdk-for-net/blob/main/sdk/core/Azure.Core/samples/Diagnostics.md#enabling-experimental-tracing-features