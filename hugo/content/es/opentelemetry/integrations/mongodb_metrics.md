---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentación
  text: Configuración del OpenTelemetry Collector
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Cómo los usuarios de OTel pueden monitorear bases de datos de forma nativa
    en Datadog
title: Métricas de MongoDB
---
## Descripción general {#overview}

{{< img src="/opentelemetry/collector_exporter/mongodb_metrics.png" alt="El panel MongoDB - Overview, que muestra mosaicos para el tiempo de actividad promedio, los miembros saludables del conjunto de réplicas y los conteos de fragmentos, servidores primarios, secundarios y de configuración." style="width:100%;" >}}

El [receptor de MongoDB][1] recopila métricas de MongoDB que alimentan el panel [MongoDB - Overview][3] y los monitores de MongoDB. Configure el receptor de acuerdo con las especificaciones de la última versión del `mongodbreceiver`.

Para obtener más información, consulte la documentación del proyecto OpenTelemetry para el [receptor de MongoDB][1].

## Configuración {#setup}

Para recopilar métricas de MongoDB con OpenTelemetry para su uso con Datadog:

1. Cree un usuario de MongoDB con el [rol `clusterMonitor`][5].
2. Configure un [receptor de MongoDB][1] para cada instancia de `mongod` y `mongos` en su configuración de OpenTelemetry Collector.
3. Configure los procesadores que convierten los contadores de red y de fallos de página del receptor a tasas por segundo.
4. Agregue las canalizaciones de servicio a su configuración de Collector.
5. Configure el OpenTelemetry Collector con la [configuración recomendada][4], que exporta a Datadog con el exportador OTLP HTTP (`otlp_http`).

### Usuario de MongoDB {#mongodb-user}

Ejecute este comando en `mongosh`:

```javascript
db.getSiblingDB("admin").createUser({
  user: "<USERNAME>",
  pwd: "<PASSWORD>",
  roles: [{ role: "clusterMonitor", db: "admin" }]
})
```

### Receptor de MongoDB {#mongodb-receiver}

```yaml
receivers:
  mongodb/mongodb-node-1:
    hosts:
      - endpoint: "<HOST>:<PORT>"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    direct_connection: true
    tls:
      insecure: true
    collection_interval: 10s
    metrics:
      mongodb.operation.latency.time:
        enabled: true
      mongodb.commands.rate:
        enabled: true
      mongodb.deletes.rate:
        enabled: true
      mongodb.getmores.rate:
        enabled: true
      mongodb.inserts.rate:
        enabled: true
      mongodb.queries.rate:
        enabled: true
      mongodb.updates.rate:
        enabled: true
      mongodb.page_faults:
        enabled: true

processors:
  transform/mongodb-node-1:
    metric_statements:
      - context: metric
        statements:
          - set(metric.is_monotonic, true) where metric.name == "mongodb.network.io.receive"
          - set(metric.is_monotonic, true) where metric.name == "mongodb.network.io.transmit"
  cumulativetodelta/mongodb-node-1:
    initial_value: drop
    include:
      match_type: strict
      metrics:
        - mongodb.network.io.receive
        - mongodb.network.io.transmit
        - mongodb.page_faults
  deltatorate/mongodb-node-1:
    metrics:
      - mongodb.network.io.receive
      - mongodb.network.io.transmit
      - mongodb.page_faults
```

Si su servidor MongoDB utiliza TLS, elimine `tls.insecure` y configure los ajustes de TLS del receptor.

Consulte la [documentación del receptor de MongoDB][1] para obtener opciones de configuración y requisitos detallados.

### Canalizaciones de servicio {#service-pipelines}

Agregue esta canalización en `service.pipelines` de su configuración de Collector. El exportador `otlp_http` proviene de la [configuración recomendada][4].

```yaml
service:
  pipelines:
    metrics/mongodb-node-1:
      receivers: [mongodb/mongodb-node-1]
      processors: [transform/mongodb-node-1, cumulativetodelta/mongodb-node-1, deltatorate/mongodb-node-1]
      exporters: [otlp_http]
```

## Datos recopilados {#data-collected}

{{< mapping-table resource="mongodb.csv">}}

El atributo `db.namespace` del receptor se asigna a la etiqueta `db` de Datadog.

Para ver la asignación completa entre los nombres de métricas de OpenTelemetry y Datadog, consulte [Asignación de métricas de OpenTelemetry][2].

### Limitaciones conocidas {#known-limitations}

- Las series de OpenTelemetry no tienen las etiquetas `replset_name` ni `clustername`. Los widgets del panel y los monitores agrupados por estas etiquetas muestran los datos de OpenTelemetry en un único grupo sin etiquetas.
- `mongodb.uptime` no está asignado. El receptor lo informa en milisegundos y el Agent lo informa en segundos con el mismo nombre de métrica.
- `mongodb.stats.datasize` no está asignado. El receptor ejecuta `dbStats` en cada nodo, mientras que el Agent lo ejecuta solo en nodos independientes, `mongos` o primarios sin fragmentar.
- Estas métricas de Datadog no tienen un equivalente en el receptor de MongoDB:
  - `mongodb.chunks.jumbo`
  - `mongodb.chunks.total`
  - `mongodb.globallock.currentqueue.readers`
  - `mongodb.globallock.currentqueue.writers`
  - `mongodb.oplog.logsizemb`
  - `mongodb.oplog.timediff`
  - `mongodb.oplog.usedsizemb`
  - `mongodb.replset.health`
  - `mongodb.replset.optime_lag`
  - `mongodb.sessions.count`
  - `mongodb.stats.fstotalsize`
  - `mongodb.stats.fsusedsize`

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/mongodbreceiver
[2]: /es/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/13/mongodb---overview
[4]: /es/opentelemetry/setup/collector_exporter/
[5]: https://www.mongodb.com/docs/manual/reference/built-in-roles/#mongodb-authrole-clusterMonitor