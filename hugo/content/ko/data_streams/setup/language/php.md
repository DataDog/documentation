---
aliases:
- /ko/data_streams/php
further_reading:
- link: /integrations/kafka/
  tag: 설명서
  text: Kafka 통합
- link: /integrations/rabbitmq/
  tag: 설명서
  text: RabbitMQ Integration
- link: /internal_developer_portal/catalog/
  tag: 설명서
  text: 카탈로그
- link: https://www.datadoghq.com/blog/confluent-connector-dsm-autodiscovery/
  tag: 블로그
  text: Confluent Cloud 커넥터를 자동 탐지하고 Data Streams Monitoring에서 쉽게 성능 모니터링하기
title: PHP용 Data Streams Monitoring 설정
---
### 전제 조건 {#prerequisites}

-   [Datadog Agent v7.34.0 이상][1]

### 지원되는 라이브러리 {#supported-libraries}

| 기술 | 라이브러리          | 최소 라이브러리 버전 | 최소 트레이서 버전                                                 | 권장 트레이서 버전                                                 |
| ---------- | ---------------- | ----------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Kafka      | [php-rdkafka][2] | 6.0.0                   | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="recommended" >}} |
| RabbitMQ   | [php-amqplib][3] | 2.6.2                   | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="recommended" >}} |

### 설치 {#installation}

PHP는 자동 계측을 사용하여 Data Streams Monitoring이 종단 간 지연 시간과 큐 및 서비스 간의 관계를 측정하는 데 필요한 메타데이터를 주입하고 추출합니다. Data Streams Monitoring을 활성화하려면 Kafka 또는 RabbitMQ로 메시지를 보내거나 Kafka 또는 RabbitMQ에서 메시지를 소비하는 서비스에서 `DD_DATA_STREAMS_ENABLED` 환경 변수를 `true`로 설정합니다. Datadog은 `DD_TRACE_STATS_COMPUTATION_ENABLED`를 `true`로 설정할 것도 권장합니다.

{{< tabs >}}
{{% tab "환경 변수" %}}

```yaml
environment:
  - DD_DATA_STREAMS_ENABLED: "true"
  - DD_TRACE_STATS_COMPUTATION_ENABLED: "true"
```

{{% /tab %}}
{{% tab "INI 파일" %}}

```ini
datadog.data_streams_enabled = On
datadog.trace.stats_computation_enabled = On
```

{{% /tab %}}
{{< /tabs >}}

다른 PHP SDK 설정과 마찬가지로 코드가 실행되기 전에 적용되도록 서버 수준에서 설정합니다. 웹 서버 또는 CLI에 대해 설정하려면 [PHP SDK 구성][4]을 참조하세요.

Data Streams Monitoring은 `DD_SERVICE`로 서비스를 식별합니다. `DD_SERVICE`가 설정되지 않은 경우, SDK는 웹 요청의 경우 `web.request`, CLI 스크립트의 경우 스크립트 파일 이름을 기본 서비스 이름으로 사용합니다. Data Streams Monitoring에서 각 서비스가 고유한 이름으로 표시되도록 `DD_SERVICE`를 설정합니다.

{{% data_streams/monitoring-kafka-pipelines %}}

{{% data_streams/monitoring-rabbitmq-pipelines %}}

### 모니터링 커넥터 {#monitoring-connectors}

#### Confluent Cloud 커넥터 {#confluent-cloud-connectors}

{{% data_streams/dsm-confluent-connectors %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/agent
[2]: https://github.com/arnaud-lb/php-rdkafka
[3]: https://github.com/php-amqplib/php-amqplib
[4]: /ko/tracing/trace_collection/library_config/php/