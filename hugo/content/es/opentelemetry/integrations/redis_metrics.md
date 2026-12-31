---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentación
  text: Configuración del OpenTelemetry Collector
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Cómo los usuarios de OTel pueden monitorear bases de datos de forma nativa
    en Datadog
title: Métricas de Redis
---
## Descripción general {#overview}

{{< img src="/opentelemetry/collector_exporter/redis_metrics.png" alt="El panel Redis - Overview, que muestra recuadros para la tasa de aciertos, clientes bloqueados, tamaño del espacio de claves, cambios no guardados y tiempo de inactividad del enlace principal." style="width:100%;" >}}

El [receptor de Redis][1] recopila métricas de Redis que alimentan el panel [Redis - Overview][3] y el monitor de memoria alta de Redis. Configure el receptor de acuerdo con las especificaciones de la última versión del `redisreceiver`.

Para obtener más información, consulte la documentación del proyecto OpenTelemetry para el [receptor de Redis][1].

## Configuración {#setup}

Para recopilar métricas de Redis con OpenTelemetry para su uso con Datadog:

1. Configure el [receptor de Redis][1] en su configuración de OpenTelemetry Collector.
2. Configure los procesadores que convierten las sumas acumulativas del receptor a los tipos de métricas que espera Datadog.
3. Agregue las canalizaciones de servicio a su configuración de Collector.
4. Configure el OpenTelemetry Collector con la [configuración recomendada][4], que exporta a Datadog con el exportador OTLP HTTP (`otlp_http`).

### Receptor de Redis {#redis-receiver}

```yaml
receivers:
  redis/redis-host-1:
    endpoint: "<HOST>:<PORT>"
    password: "<PASSWORD>"
    collection_interval: 10s
    metrics:
      redis.maxmemory:
        enabled: true

processors:
  resource/redis-host-1:
    attributes:
      - action: insert
        key: datadog.host.name
        value: <HOSTNAME>
  transform/redis-host-1:
    metric_statements:
      - context: metric
        statements:
          - convert_sum_to_gauge() where metric.name == "redis.keys.evicted"
          - convert_sum_to_gauge() where metric.name == "redis.keys.expired"
          - convert_sum_to_gauge() where metric.name == "redis.connections.rejected"
  cumulativetodelta/redis-host-1:
    include:
      match_type: strict
      metrics:
        - redis.commands.processed
        - redis.cpu.time
        - redis.keyspace.hits
        - redis.keyspace.misses
  deltatorate/redis-host-1:
    metrics:
      - redis.commands.processed
      - redis.cpu.time
      - redis.keyspace.hits
      - redis.keyspace.misses
```

Reemplace `<HOST>` y `<PORT>` con la dirección de su servidor Redis, y `<HOSTNAME>` con el nombre del servidor que se mostrará en Datadog. Si su servidor Redis no requiere una contraseña, elimine la línea `password`.

`redis.mem.maxmemory` solo muestra un valor cuando `maxmemory` está configurado en su servidor Redis.

Consulte la [documentación del receptor de Redis][1] para obtener opciones de configuración y requisitos detallados.

### Canalizaciones de servicio {#service-pipelines}

Agregue esta canalización bajo `service.pipelines` en su configuración de Collector. El exportador `otlp_http` proviene de la [configuración recomendada][4].

```yaml
service:
  pipelines:
    metrics/redis-host-1:
      receivers: [redis/redis-host-1]
      processors: [resource/redis-host-1, transform/redis-host-1, cumulativetodelta/redis-host-1, deltatorate/redis-host-1]
      exporters: [otlp_http]
```

## Datos recopilados {#data-collected}

{{< mapping-table resource="redis.csv">}}

El atributo `db` en `redis.db.keys` y `redis.db.expires` se asigna a la etiqueta `redis_db` de Datadog.

Para ver la asignación completa entre los nombres de métricas de OpenTelemetry y Datadog, consulte [Asignación de métricas de OpenTelemetry][2].

### Limitaciones conocidas {#known-limitations}

- El receptor establece `db` en el índice de base de datos sin formato, como `0`, mientras que el Agent etiqueta `redis_db:db0`. Las series de OpenTelemetry aparecen como `redis_db:0`, por lo que los filtros como `redis_db:db0` no coinciden con ellas. El panel Redis - Overview no filtra ni agrupa por `redis_db`.
- Estas métricas de Datadog no tienen un equivalente en el receptor de Redis:
  - `redis.info.latency_ms`
  - `redis.key.length`
  - `redis.replication.delay`
  - `redis.replication.master_link_down_since_seconds`
  - `redis.slowlog.micros.95percentile`
  - `redis.slowlog.micros.count`

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/redisreceiver
[2]: /es/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/15/redis---overview
[4]: /es/opentelemetry/setup/collector_exporter/