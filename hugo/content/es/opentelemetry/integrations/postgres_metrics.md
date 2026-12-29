---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentación
  text: Configuración del OpenTelemetry Collector
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Cómo los usuarios de OTel pueden monitorear bases de datos de forma nativa
    en Datadog
title: Métricas de PostgreSQL
---
## Descripción general {#overview}

{{< img src="/opentelemetry/collector_exporter/postgres_metrics.png" alt="El panel Postgres - Overview, que muestra mosaicos para las conexiones máximas en uso y las filas recuperadas y devueltas, y un gráfico de filas muertas." style="width:100%;" >}}

El [receptor de PostgreSQL][1] permite recopilar métricas de PostgreSQL y acceder a los paneles [PostgreSQL Overview][2] y [PostgreSQL Metrics][3]. Configure el receptor de acuerdo con las especificaciones de la última versión del `postgresqlreceiver`.

Para obtener más información, consulte la documentación del proyecto OpenTelemetry para el [receptor de PostgreSQL][1].

{{< callout url="https://www.datadoghq.com/product-preview/opentelemetry-powered-apm-database-monitoring/" >}}
Database Monitoring con OpenTelemetry está en versión preliminar. Utiliza datos de un OpenTelemetry Collector para analizar el rendimiento de las consultas, inspeccionar sesiones en vivo y correlacionar la actividad de la base de datos con las trazas de la aplicación. Si le interesa esta función, complete el formulario para solicitar acceso.
{{< /callout >}}

## Configuración {#setup}

Para recopilar métricas de PostgreSQL con OpenTelemetry para su uso con Datadog:

1. Configure el [receptor de PostgreSQL][1] en la configuración de su OpenTelemetry Collector.
2. Opcionalmente, configure el [receptor de métricas del servidor][6] si su OpenTelemetry Collector se está ejecutando en el mismo servidor que su base de datos PostgreSQL.
3. Opcionalmente, configure el [receptor de registros de archivos][7] si su OpenTelemetry Collector se está ejecutando en el mismo servidor que su base de datos PostgreSQL.
4. Configure las canalizaciones de servicio.
5. Asegúrese de que el OpenTelemetry Collector esté [configurado para exportar a Datadog][4].

### Receptor de PostgreSQL {#postgresql-receiver}

```yaml
receivers:
  postgresql/pg-host-1:
    endpoint: "<HOST>:<PORT>"
    username: "<USERNAME>"
    password: "<PASSWORD>"
    collection_interval: 15s
    metrics:
      postgresql.blks_hit:
        enabled: true
      postgresql.blks_read:
        enabled: true
      postgresql.database.locks:
        enabled: true
      postgresql.deadlocks:
        enabled: true
      postgresql.function.calls:
        enabled: true
      postgresql.sequential_scans:
        enabled: true
      postgresql.temp_files:
        enabled: true
      postgresql.temp.io:
        enabled: true
      postgresql.tup_deleted:
        enabled: true
      postgresql.tup_fetched:
        enabled: true
      postgresql.tup_inserted:
        enabled: true
      postgresql.tup_returned:
        enabled: true
      postgresql.tup_updated:
        enabled: true
      postgresql.wal.delay:
        enabled: true

processors:
  resource/pg-host-1:
    attributes:
      - action: insert
        key: datadog.host.name
        value: <HOST>
  cumulativetodelta: {}
  deltatorate:
    metrics:
      - postgresql.tup_returned
      - postgresql.tup_fetched
      - postgresql.tup_inserted
      - postgresql.tup_updated
      - postgresql.tup_deleted
      - postgresql.operations
      - postgresql.commits
      - postgresql.rollbacks
      - postgresql.blks_hit
      - postgresql.blks_read
      - postgresql.temp_files
      - postgresql.temp.io
      - postgresql.function.calls
      - postgresql.index.scans
      - postgresql.sequential_scans
      - postgresql.blocks_read
```

Consulte la [documentación del receptor de PostgreSQL][1] para conocer las opciones de configuración y los requisitos detallados.

### Receptor de métricas del servidor {#host-metrics-receiver}

```yaml
receivers:
  hostmetrics:
    scrapers:
      load:
      cpu:
        metrics:
         system.cpu.utilization:
           enabled: true
      memory:
      network:
```

### Receptor de registros de archivos {#file-log-receiver}

Este ejemplo asume PostgreSQL 15+ con `log_destination = 'jsonlog'` configurado. Si utiliza el formato de registro `stderr` predeterminado, ajuste los operadores para que coincidan con su `log_line_prefix`.

```yaml
receivers:
  filelog:
    include:
      - <PATH_TO_YOUR_POSTGRESQL_LOG>
    operators:
      - type: json_parser
        parse_from: body
        timestamp:
          parse_from: attributes.timestamp
          layout: "%Y-%m-%d %H:%M:%S.%L %Z"

processors:
  transform/logs:
    log_statements:
      - context: resource
        statements:
          - set(attributes["datadog.host.name"], "<HOST>")
          - set(attributes["datadog.log.source"], "postgresql")

  batch: {}
```

### Canalizaciones de servicio {#service-pipelines}

```yaml
service:
  pipelines:
    metrics/pg-host-1:
      receivers: [postgresql/pg-host-1]
      processors: [resource/pg-host-1, cumulativetodelta, deltatorate]
      exporters: [datadog/exporter]
```

Si configuró el receptor de métricas del servidor, agréguelo a una canalización de métricas independiente:

```yaml
    metrics/host:
      receivers: [hostmetrics]
      processors: [cumulativetodelta]
      exporters: [datadog/exporter]
```

Si configuró el receptor de registros de archivos, agregue una canalización de registros:

```yaml
    logs:
      receivers: [filelog]
      processors: [transform/logs, batch]
      exporters: [datadog/exporter]
```

## Datos recopilados {#data-collected}

{{< mapping-table resource="postgresql.csv">}}

Para ver la asignación completa entre los nombres de métricas de OpenTelemetry y Datadog, consulte [Asignación de métricas de OpenTelemetry][5].

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/postgresqlreceiver
[2]: https://app.datadoghq.com/dash/integration/235/postgres---overview
[3]: https://app.datadoghq.com/dash/integration/17/postgres---metrics
[4]: /es/opentelemetry/setup/collector_exporter/
[5]: /es/opentelemetry/guide/metrics_mapping/
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver