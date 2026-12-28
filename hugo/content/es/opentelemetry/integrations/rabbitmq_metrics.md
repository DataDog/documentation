---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentación
  text: Configuración del OpenTelemetry Collector
title: Métricas de RabbitMQ
---
## Descripción general {#overview}

{{< img src="/opentelemetry/collector_exporter/rabbitmq_metrics.png" alt="El panel RabbitMQ Overview (Management Version), que muestra mosaicos de integración y del estado de RabbitMQ, y tablas de alarmas de disco y memoria por servicio." style="width:100%;" >}}

El [receptor de RabbitMQ][1] recopila métricas de RabbitMQ que alimentan los paneles [RabbitMQ Overview (Management Version)][3] y [RabbitMQ Overview (OpenMetrics Version)][4], y los monitores de RabbitMQ. Configure el receptor de acuerdo con las especificaciones de la última versión del `rabbitmqreceiver`.

Para obtener más información, consulte la documentación del proyecto OpenTelemetry para el [receptor de RabbitMQ][1].

## Configuración {#setup}

Para recopilar métricas de RabbitMQ con OpenTelemetry para su uso con Datadog:

1. Habilite el [complemento de administración][6] en sus intermediarios de RabbitMQ y cree un usuario para el receptor. El receptor lee la API HTTP de administración.
2. Configure el [receptor de RabbitMQ][1] en su configuración de OpenTelemetry Collector.
3. Configure los procesadores que convierten los contadores de conexión, cola y mensaje del receptor a conteos por intervalo.
4. Agregue las canalizaciones de servicio a su configuración del Collector.
5. Configure el OpenTelemetry Collector con la [configuración recomendada][5], que exporta a Datadog con el exportador OTLP HTTP (`otlp_http`).

### Usuario de RabbitMQ {#rabbitmq-user}

Habilite el complemento de administración en cada nodo de RabbitMQ, luego cree un usuario con la etiqueta `monitoring`:

```shell
rabbitmq-plugins enable rabbitmq_management
rabbitmqctl add_user <USERNAME> <PASSWORD>
rabbitmqctl set_user_tags <USERNAME> monitoring
rabbitmqctl set_permissions -p / <USERNAME> "" "" ""
```

Ejecute `set_permissions` para cada servidor virtual que desee monitorear, reemplazando `/` con su nombre.

### Receptor de RabbitMQ {#rabbitmq-receiver}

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

Configure un receptor para cada clúster, no para cada nodo. La API de administración devuelve datos para todo el clúster, por lo que un receptor en cada nodo duplica cada serie.

Consulte la [documentación del receptor de RabbitMQ][1] para obtener opciones de configuración y requisitos detallados.

### Canalizaciones de servicio {#service-pipelines}

Agregue esta canalización bajo `service.pipelines` en la configuración de su Collector. El exportador `otlp_http` proviene de la [configuración recomendada][5].

```yaml
service:
  pipelines:
    metrics/rabbitmq-cluster-1:
      receivers: [rabbitmq/rabbitmq-cluster-1]
      processors: [transform/rabbitmq-cluster-1, cumulativetodelta/rabbitmq-cluster-1]
      exporters: [otlp_http]
```

## Datos recopilados {#data-collected}

{{< mapping-table resource="rabbitmq.csv">}}

Los atributos `rabbitmq.queue.name`, `rabbitmq.vhost.name` y `rabbitmq.node.name` del receptor se asignan a las etiquetas `queue`, `vhost` y `rabbitmq_node` de Datadog.

Para ver la asignación completa entre los nombres de métricas de OpenTelemetry y Datadog, consulte [Asignación de métricas de OpenTelemetry][2].

### Limitaciones conocidas {#known-limitations}

- A partir de RabbitMQ 4.0, el intermediario informa `sockets_used` y `sockets_total` como `0` y ya no expone `process_open_tcp_sockets` o `process_max_tcp_sockets`.
- Las métricas a nivel de canal, los totales de cola y las métricas de la API de gestión `.rate` no se asignan, porque sus equivalentes en OpenTelemetry tienen un alcance o tipo diferente. Estas incluyen:
  - `rabbitmq.channels`
  - `rabbitmq.channel.messages.*`
  - `rabbitmq.global.consumers`
  - `rabbitmq.queue.messages`
  - `rabbitmq.queue.messages_ready`
  - `rabbitmq.queue.messages_unacknowledged`
  - `rabbitmq.queue.messages.published.count`
  - `rabbitmq.queue.messages.delivered.count`
  - `rabbitmq.queue.messages.*.rate`
- Las métricas de exchange no se asignan.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/rabbitmqreceiver
[2]: /es/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/237/rabbitmq-overview-management-version
[4]: https://app.datadoghq.com/dash/integration/37/rabbitmq-overview-openmetrics-version
[5]: /es/opentelemetry/setup/collector_exporter/
[6]: https://www.rabbitmq.com/docs/management