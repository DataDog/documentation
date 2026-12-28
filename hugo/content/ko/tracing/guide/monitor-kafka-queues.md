---
description: APM 추적을 사용하여 Kafka 큐를 모니터링하고 메시지 처리, 성능 및 메시징 시스템을 통한 데이터 흐름을 추적하는 방법을
  알아보세요.
further_reading:
- link: /tracing/trace_collection
  tag: 설명서
  text: 추적 수집 설정
- link: /integrations/kafka
  tag: 설명서
  text: Kafka 통합
- link: /data_streams/
  tag: 설명서
  text: Data Streams Monitoring
title: Kafka 큐 모니터링
---
<div style="background:#f3edfa;border-left:4px solid #632ca6;padding:14px 18px;margin:24px 0;border-radius:4px;">
  <p style="margin:0;line-height:1.5;">
    <span style="display:inline-block;background:#632ca6;color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;letter-spacing:0.06em;text-transform:uppercase;margin-right:8px;vertical-align:middle;">신규</span>
    <strong>Kafka Console</strong>은 컨슈머 랙, 처리량, 스키마를 추적하고 메시지 읽기 기능을 추가합니다. <a href="/data_streams/kafka/?utm_source=docs&utm_medium=callout&utm_campaign=DocsCTA-DSMKafka-TracingGuide">Kafka Console 사용해 보기 &rarr;</a>
  </p>
</div>

## Overview {#overview}

이벤트 기반 파이프라인에서 Kafka와 같은 큐 및 스트리밍 기술은 시스템의 성공적인 운영에 필수적입니다. 이러한 환경에는 많은 기술과 팀이 관여하기 때문에 서비스 간에 메시지가 안정적이고 빠르게 전달되도록 보장하는 것은 어려울 수 있습니다. Datadog Kafka 통합 및 APM을 사용하면 팀에서 인프라와 파이프라인의 상태 및 효율성을 모니터링할 수 있습니다.

### Kafka 통합 {#the-kafka-integration}

[Datadog Kafka 통합][1]을 사용하여 클러스터 성능을 실시간으로 시각화하고 Kafka 성능을 나머지 애플리케이션과 연관시키세요. Datadog은 [MSK 통합][2]도 제공합니다.

{{< img src="tracing/guide/monitor_kafka_queues/kafka_dashboard.png" alt="Kafka Dashboard">}}

### Data Stream Monitoring {#data-stream-monitoring}

[Datadog Data Streams Monitoring][3]은 팀이 시스템을 통과하는 이벤트의 파이프라인 상태와 종단 간 지연 시간을 측정할 수 있는 표준화된 방법을 제공합니다. Data Streams Monitoring에서 제공하는 심층적인 가시성을 통해 파이프라인의 지연 및 랙을 유발하는 결함이 있는 프로듀서, 컨슈머 또는 큐를 정확히 찾아낼 수 있습니다. 차단된 메시지, 핫 파티션 또는 오프라인 컨슈머와 같이 디버깅하기 어려운 파이프라인 문제를 발견할 수 있습니다. 또한 관련 인프라 또는 앱 팀과 원활하게 협업할 수 있습니다.

{{< img src="tracing/guide/monitor_kafka_queues/dash-2022-data-streams-compressed-blurb2.mp4" alt="Data Streams Monitoring 데모" video="true">}}

### 분산 추적 {#distributed-traces}

APM의 분산 추적은 요청 볼륨과 지연 시간을 측정하여 서비스 성능에 대한 확장된 가시성을 제공합니다. 그래프와 알림을 생성하여 APM 데이터를 모니터링하고, 아래와 같은 플레임 차트에서 단일 요청의 활동을 시각화하여 지연 시간과 오류의 원인을 더 잘 파악해 보세요.

{{< img src="tracing/guide/monitor_kafka_queues/kafka_trace.png" alt="Kafka 컨슈머 스팬" >}}

APM은 Kafka 클라이언트와 주고받는 요청을 자동으로 추적할 수 있습니다. 즉, 소스 코드를 수정하지 않고도 추적을 수집할 수 있습니다. Datadog은 프로듀서에서 컨슈머로 추적 컨텍스트를 전파하기 위해 Kafka 메시지에 헤더를 삽입합니다.

[호환성 페이지][4]에서 지원되는 Kafka 라이브러리를 확인하세요.

#### 설정 {#setup}

Kafka 애플리케이션을 추적하기 위해 Datadog은 Kafka SDK 내의 프로듀싱 및 컨슈밍 호출을 추적합니다. 따라서 Kafka를 모니터링하려면 서비스에 APM을 설정하기만 하면 됩니다. APM 및 분산 추적을 시작하는 방법에 대한 지침은 [APM 추적 수집 문서][5]를 참조하세요.

## APM에서 애플리케이션 모니터링 {#monitor-your-application-in-apm}

일반적인 Kafka 설정은 프로듀서 스팬과 그 자식인 컨슈머 스팬이 포함된 추적을 보여줍니다. 소비 측면에서 추적을 생성하는 모든 작업은 컨슈머 스팬의 자식 스팬으로 표시됩니다. 각 스팬에는 `messaging` 접두사가 붙은 태그 세트가 있습니다. 다음 표는 Kafka 스팬에서 찾을 수 있는 태그를 설명합니다.

<div class="alert alert-info">
  <div class="alert-info">
    <div>Datadog의 스팬 메타데이터를 더 포괄적으로 이해하려면 <a href="/tracing/trace_collection/tracing_naming_convention">Span Tags Semantics</a></strong>을 읽어보세요.</div>
  </div>
</div>

| **이름**                         | **유형** | **설명**                                                                                                     |
|----------------------------------|----------|---------------------------------------------------------------------------------------------------------------------|
| `messaging.system`               | `string` | `Kafka`                                                                                                             |
| `messaging.destination`          | `string` | 메시지가 전송되는 토픽입니다.                                                                                   |
| `messaging.destination_kind`     | `string` | `Queue`                                                                                                             |
| `messaging.protocol`             | `string` | 전송 프로토콜의 이름입니다.                                                                                 |
| `messaging.protocol_version`     | `string` | 전송 프로토콜의 버전입니다.                                                                              |
| `messaging.url`                  | `string` | 메시징 시스템에 대한 연결 문자열입니다.                                                                      |
| `messaging.message_id`           | `string` | 메시징 시스템에서 메시지 식별자로 사용하는 값으로, 문자열로 표시됩니다.                     |
| `messaging.conversation_id`      | `string` | 메시지가 속한 대화의 대화 ID로, 문자열로 표시됩니다.             |
| `messaging.message_payload_size` | `number` | 압축되지 않은 메시지 페이로드의 크기(바이트)입니다.                                                              |
| `messaging.operation`            | `string` | 메시지 소비 유형을 식별하는 문자열입니다. <br>예: `send` (프로듀서에게 전송된 메시지), `receive` (컨슈머가 메시지를 수신함) 또는 `process` (컨슈머가 이전에 수신한 메시지를 처리함).                                                                |
| `messaging.consumer_id`          | `string` | `{messaging.kafka.consumer_group} - {messaging.kafka.client_id}` 둘 다 존재하는 경우입니다.<br>`messaging.kafka.consumer_group` 그렇지 않은 경우입니다.                                                                                                                                                                |
| `messaging.kafka.message_key`    | `string` |  Kafka의 메시지 키는 유사한 메시지를 그룹화하여 동일한 파티션에서 처리되도록 하는 데 사용됩니다.<br> 이 키는 고유하지 않다는 점에서 `messaging.message_id`와 다릅니다.                                                                                                             |
| `messaging.kafka.consumer_group` | `string` |  메시지를 처리하는 Kafka 컨슈머 그룹의 이름입니다. 프로듀서가 아닌 컨슈머에게만 적용됩니다.
| `messaging.kafka.client_id`      | `string` |  메시지를 처리하는 컨슈머 또는 프로듀서의 클라이언트 ID입니다.                                               |
| `messaging.kafka.partition`      | `string` |  메시지가 전송되는 파티션입니다.                                                                                  |
| `messaging.kafka.tombstone`      | `string` |  메시지가 툼스톤(tombstone)인 경우 true인 부울 값입니다.                                                              |
| `messaging.kafka.client_id`      | `string` |  메시지를 처리하는 컨슈머 또는 프로듀서의 클라이언트 ID입니다.                                               |

## 특수 사용 사례 {#special-use-cases}

{{< tabs >}}

{{% tab "Java" %}}

Kafka 구성에 대해서는 [Java의 추적기 문서][7]를 참조하세요.

[7]: /ko/tracing/trace_collection/compatibility/java/#networking-framework-compatibility

{{% /tab %}}

{{% tab ".NET" %}}

[Kafka .NET Client 문서][9]에 따르면, 일반적인 Kafka 컨슈머 애플리케이션은 Consume 메서드를 반복적으로 호출하여 레코드를 하나씩 가져오는 소비 루프를 중심으로 구성됩니다. `Consume` 메서드는 시스템에서 메시지를 폴링합니다. 따라서 기본적으로 컨슈머 스팬은 메시지가 반환될 때 생성되고 다음 메시지를 소비하기 전에 닫힙니다. 그러면 스팬 지속 시간은 한 메시지 소비와 다음 메시지 소비 사이의 계산을 나타냅니다.

다음 메시지를 소비하기 전에 메시지가 완전히 처리되지 않거나 여러 메시지가 한 번에 소비되는 경우, 소비 애플리케이션에서 `DD_TRACE_KAFKA_CREATE_CONSUMER_SCOPE_ENABLED` 값을 `false`로 설정할 수 있습니다. 이 설정이 `false`인 경우, 컨슈머 스팬은 생성된 후 즉시 닫힙니다. 추적할 하위 스팬이 있는 경우, [.NET 사용자 지정 계측을 위한 헤더 추출 및 주입 문서][10]에 따라 추적 컨텍스트를 추출합니다.

.NET 추적기는 [v1.27.0][11]부터 Confluent.Kafka 추적을 지원합니다. 트레이스 컨텍스트 전파 API는 [v2.7.0][12]부터 사용할 수 있습니다.

[9]: https://docs.confluent.io/kafka-clients/dotnet/current/overview.html#the-consume-loop
[10]: /ko/tracing/trace_collection/custom_instrumentation/dotnet/#headers-extraction-and-injection
[11]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v1.27.0
[12]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.7.0

{{% /tab %}}

{{% tab "Ruby" %}}

Kafka 통합은 `ruby-kafka` 젬(gem)의 추적 기능을 제공합니다. [Ruby 추적기 문서][8]에 따라 활성화합니다.

[8]: /ko/tracing/trace_collection/dd_libraries/ruby/#kafka

{{% /tab %}}

{{< /tabs >}}

### Kafka 추적 비활성화 {#disable-tracing-for-kafka}

애플리케이션에서 Kafka 추적을 비활성화하려면 적절한 [언어별 구성][6]을 설정합니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/kafka
[2]: /ko/integrations/amazon_msk/
[3]: https://app.datadoghq.com/data-streams/onboarding
[4]: /ko/tracing/trace_collection/compatibility/
[5]: /ko/tracing/trace_collection/
[6]: /ko/tracing/trace_collection/library_config/