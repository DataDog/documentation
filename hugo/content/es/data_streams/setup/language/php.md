---
aliases:
- /es/data_streams/php
further_reading:
- link: /integrations/kafka/
  tag: Documentación
  text: Integración con Kafka
- link: /integrations/rabbitmq/
  tag: Documentación
  text: Integración de RabbitMQ
- link: /internal_developer_portal/catalog/
  tag: Documentación
  text: Catalog
- link: https://www.datadoghq.com/blog/confluent-connector-dsm-autodiscovery/
  tag: Blog
  text: Descubra automáticamente los conectores de Confluent Cloud y haga un seguimiento
    fácilmente del rendimiento en Data Streams Monitoring
title: Configurar Data Streams Monitoring para PHP
---
### Requisitos previos {#prerequisites}

-   [Datadog Agent v7.34.0 o superior][1]

### Bibliotecas compatibles {#supported-libraries}

| Tecnología | Biblioteca          | Versión mínima de la biblioteca | Versión mínima del tracer                                                 | Versión recomendada del tracer                                                 |
| ---------- | ---------------- | ----------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Kafka      | [php-rdkafka][2] | 6.0.0                   | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="recommended" >}} |
| RabbitMQ   | [php-amqplib][3] | 2.6.2                   | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="recommended" >}} |

### Instalación {#installation}

PHP utiliza instrumentación automática para inyectar y extraer los metadatos que Data Streams Monitoring necesita para medir las latencias de extremo a extremo y la relación entre colas y servicios. Para habilitar Data Streams Monitoring, configure la variable de entorno `DD_DATA_STREAMS_ENABLED` en `true` en los servicios que envían mensajes a Kafka o RabbitMQ, o que consumen mensajes de ellos. Datadog también recomienda configurar `DD_TRACE_STATS_COMPUTATION_ENABLED` en `true`.

{{< tabs >}}
{{% tab "Variables de entorno" %}}

```yaml
environment:
  - DD_DATA_STREAMS_ENABLED: "true"
  - DD_TRACE_STATS_COMPUTATION_ENABLED: "true"
```

{{% /tab %}}
{{% tab "Archivo INI" %}}

```ini
datadog.data_streams_enabled = On
datadog.trace.stats_computation_enabled = On
```

{{% /tab %}}
{{< /tabs >}}

Al igual que con otras configuraciones del SDK de PHP, establézcalas a nivel de servidor para que surtan efecto antes de que se ejecute cualquier parte de su código. Para configurarlas en su servidor web o en la CLI, consulte [Configuración del SDK de PHP][4].

Data Streams Monitoring identifica su servicio mediante `DD_SERVICE`. Si `DD_SERVICE` no está configurado, el SDK utiliza un nombre de servicio predeterminado: `web.request` para solicitudes web y el nombre de archivo del script para scripts de CLI. Configure `DD_SERVICE` en cada servicio para que aparezca bajo su propio nombre en Data Streams Monitoring.

{{% data_streams/monitoring-kafka-pipelines %}}

{{% data_streams/monitoring-rabbitmq-pipelines %}}

### Monitoreo de conectores {#monitoring-connectors}

#### Conectores de Confluent Cloud {#confluent-cloud-connectors}

{{% data_streams/dsm-confluent-connectors %}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /es/agent
[2]: https://github.com/arnaud-lb/php-rdkafka
[3]: https://github.com/php-amqplib/php-amqplib
[4]: /es/tracing/trace_collection/library_config/php/