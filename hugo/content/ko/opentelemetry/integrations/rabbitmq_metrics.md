---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: 설명서
  text: OpenTelemetry Collector 설정
title: RabbitMQ Metrics
---
## 개요 {#overview}

{{< img src="/opentelemetry/collector_exporter/rabbitmq_metrics.png" alt="통합 및 RabbitMQ 상태 타일과 서비스별 디스크 및 메모리 알람 표를 보여주는 RabbitMQ 개요(관리 버전) 대시보드." style="width:100%;" >}}

[RabbitMQ 수신기][1]는 [RabbitMQ 개요(관리 버전)][3] 및 [RabbitMQ 개요(OpenMetrics 버전)][4] 대시보드와 RabbitMQ 모니터에 표시되는 RabbitMQ 메트릭을 수집합니다. `rabbitmqreceiver`의 최신 버전 사양에 따라 수신기를 구성하세요.

자세한 내용은 [RabbitMQ 수신기][1]에 대한 OpenTelemetry 프로젝트 설명서를 참조하세요.

## 설정 {#setup}

Datadog에서 사용하기 위한 OpenTelemetry 기반 RabbitMQ 메트릭 수집:

1. RabbitMQ 브로커에서 [관리 플러그인][6]을 활성화하고 수신기를 위한 사용자를 만드세요. 수신기는 관리 HTTP API에서 데이터를 읽습니다.
2. OpenTelemetry Collector 구성에서 [RabbitMQ 수신기][1]를 구성하세요.
3. 수신기의 연결, 큐 및 메시지 카운터를 간격별 카운트로 변환하는 프로세서를 구성하세요.
4. Collector 구성에 서비스 파이프라인을 추가하세요.
5. OTLP HTTP 내보내기(`otlp_http`)를 사용하여 Datadog으로 내보내는 [권장 구성][5]으로 OpenTelemetry Collector를 설정하세요.

### RabbitMQ user {#rabbitmq-user}

각 RabbitMQ 노드에서 관리 플러그인을 활성화한 다음 `monitoring` 태그가 있는 사용자를 만드세요.

```shell
rabbitmq-plugins enable rabbitmq_management
rabbitmqctl add_user <USERNAME> <PASSWORD>
rabbitmqctl set_user_tags <USERNAME> monitoring
rabbitmqctl set_permissions -p / <USERNAME> "" "" ""
```

모니터링하려는 각 가상 호스트에 대해 `set_permissions` 명령을 실행하고 `/` 부분을 해당 호스트의 이름으로 바꾸세요.

### RabbitMQ receiver {#rabbitmq-receiver}

```yaml
receivers:
  rabbitmq/rabbitmq-cluster-1:
    endpoint: "http://<HOST>:15672"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    collection_interval: 10s
    metrics:
      rabbitmq.node.connection_closed:
        enabled: true
      rabbitmq.node.connection_created:
        enabled: true
      rabbitmq.node.disk_free:
        enabled: true
      rabbitmq.node.disk_free_alarm:
        enabled: true
      rabbitmq.node.fd_total:
        enabled: true
      rabbitmq.node.fd_used:
        enabled: true
      rabbitmq.node.mem_alarm:
        enabled: true
      rabbitmq.node.mem_limit:
        enabled: true
      rabbitmq.node.mem_used:
        enabled: true
      rabbitmq.node.proc_total:
        enabled: true
      rabbitmq.node.proc_used:
        enabled: true
      rabbitmq.node.queue_created:
        enabled: true
      rabbitmq.node.queue_declared:
        enabled: true
      rabbitmq.node.queue_deleted:
        enabled: true
      rabbitmq.node.run_queue:
        enabled: true
      rabbitmq.node.sockets_total:
        enabled: true
      rabbitmq.node.sockets_used:
        enabled: true

processors:
  transform/rabbitmq-cluster-1:
    metric_statements:
      - context: metric
        statements:
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.connection_closed"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.connection_created"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.queue_created"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.queue_declared"
          - set(metric.is_monotonic, true) where metric.name == "rabbitmq.node.queue_deleted"
  cumulativetodelta/rabbitmq-cluster-1:
    initial_value: drop
    include:
      match_type: strict
      metrics:
        - rabbitmq.node.connection_closed
        - rabbitmq.node.connection_created
        - rabbitmq.node.queue_created
        - rabbitmq.node.queue_declared
        - rabbitmq.node.queue_deleted
        - rabbitmq.message.acknowledged
```

노드별로 구성하지 말고 클러스터당 하나의 수신기를 구성하세요. 관리 API는 전체 클러스터에 대한 데이터를 반환하므로 각 노드에 수신기를 구성하면 모든 시계열이 중복됩니다.

자세한 구성 옵션 및 요구 사항은 [RabbitMQ 수신기 설명서][1]를 참조하세요.

### 서비스 파이프라인 {#service-pipelines}

Collector 구성의 `service.pipelines` 아래에 이 파이프라인을 추가하세요. `otlp_http` 내보내기는 [권장 구성][5]에서 가져옵니다.

```yaml
service:
  pipelines:
    metrics/rabbitmq-cluster-1:
      receivers: [rabbitmq/rabbitmq-cluster-1]
      processors: [transform/rabbitmq-cluster-1, cumulativetodelta/rabbitmq-cluster-1]
      exporters: [otlp_http]
```

## 수집되는 데이터 {#data-collected}

{{< mapping-table resource="rabbitmq.csv">}}

수신기의 `rabbitmq.queue.name`, `rabbitmq.vhost.name` 및 `rabbitmq.node.name` 속성은 Datadog `queue`, `vhost` 및 `rabbitmq_node` 태그에 매핑됩니다.

OpenTelemetry와 Datadog 메트릭 이름 간의 전체 매핑은 [OpenTelemetry 메트릭 매핑][2]을 참조하세요.

### 알려진 제한 사항 {#known-limitations}

- RabbitMQ 4.0부터 브로커는 `sockets_used` 및 `sockets_total`을 `0`로 보고하며 더 이상 `process_open_tcp_sockets` 또는 `process_max_tcp_sockets`을 노출하지 않습니다.
- 채널 수준 메트릭, 큐 합계 및 관리 API `.rate` 메트릭은 OpenTelemetry 대응 항목의 범위나 유형이 다르기 때문에 매핑되지 않습니다. 여기에는 다음이 포함됩니다.
  - `rabbitmq.channels`
  - `rabbitmq.channel.messages.*`
  - `rabbitmq.global.consumers`
  - `rabbitmq.queue.messages`
  - `rabbitmq.queue.messages_ready`
  - `rabbitmq.queue.messages_unacknowledged`
  - `rabbitmq.queue.messages.published.count`
  - `rabbitmq.queue.messages.delivered.count`
  - `rabbitmq.queue.messages.*.rate`
- 교환기 메트릭은 매핑되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/rabbitmqreceiver
[2]: /ko/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/237/rabbitmq-overview-management-version
[4]: https://app.datadoghq.com/dash/integration/37/rabbitmq-overview-openmetrics-version
[5]: /ko/opentelemetry/setup/collector_exporter/
[6]: https://www.rabbitmq.com/docs/management