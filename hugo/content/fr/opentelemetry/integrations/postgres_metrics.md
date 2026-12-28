---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentation
  text: Configurer le Collector OpenTelemetry
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Comment les utilisateurs d'OTel peuvent surveiller nativement les bases de
    données dans Datadog
title: Métriques PostgreSQL
---
## Présentation {#overview}

{{< img src="/opentelemetry/collector_exporter/postgres_metrics.png" alt="Le dashboard Postgres - Overview, affichant des tuiles pour le nombre maximal de connexions utilisées et les lignes extraites et renvoyées, ainsi qu'un graphique des lignes mortes." style="width:100%;" >}}

Le [récepteur PostgreSQL][1] permet la collecte de métriques PostgreSQL et l'accès aux dashboards [PostgreSQL Overview][2] et [PostgreSQL Metrics][3]. Configurez le récepteur selon les spécifications de la dernière version du `postgresqlreceiver`.

Pour plus d'informations, consultez la documentation du projet OpenTelemetry concernant le [récepteur PostgreSQL][1].

{{< callout url="https://www.datadoghq.com/product-preview/opentelemetry-powered-apm-database-monitoring/" >}}
Database Monitoring avec OpenTelemetry est en Preview. Il utilise les données d'un collecteur OpenTelemetry pour analyser les performances des requêtes, inspecter les sessions actives et corréler l'activité de la base de données avec les traces de l'application. Si cette fonctionnalité vous intéresse, remplissez le formulaire pour demander l'accès.
{{< /callout >}}

## Configuration {#setup}

Pour collecter des métriques PostgreSQL avec OpenTelemetry pour une utilisation avec Datadog :

1. Configurez le [récepteur PostgreSQL][1] dans la configuration de votre collecteur OpenTelemetry.
2. Configurez éventuellement le [récepteur de métriques de host][6] si votre collecteur OpenTelemetry s'exécute sur le même serveur que votre base de données PostgreSQL.
3. Configurez éventuellement le [récepteur de logs de fichiers][7] si votre collecteur OpenTelemetry s'exécute sur le même serveur que votre base de données PostgreSQL.
4. Configurez les pipelines de service.
5. Assurez-vous que le collecteur OpenTelemetry est [configuré pour exporter vers Datadog][4].

### Récepteur PostgreSQL {#postgresql-receiver}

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

Consultez la [documentation du récepteur PostgreSQL][1] pour connaître les options de configuration détaillées et les prérequis.

### Récepteur de métriques de host {#host-metrics-receiver}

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

### Récepteur de logs de fichiers {#file-log-receiver}

Cet exemple suppose l'utilisation de PostgreSQL 15+ avec `log_destination = 'jsonlog'` configuré. Si vous utilisez le format de log `stderr` par défaut, ajustez les opérateurs pour qu'ils correspondent à votre `log_line_prefix`.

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

### Pipelines de service {#service-pipelines}

```yaml
service:
  pipelines:
    metrics/pg-host-1:
      receivers: [postgresql/pg-host-1]
      processors: [resource/pg-host-1, cumulativetodelta, deltatorate]
      exporters: [datadog/exporter]
```

Si vous avez configuré le récepteur de métriques de host, ajoutez-le à un pipeline de métriques distinct :

```yaml
    metrics/host:
      receivers: [hostmetrics]
      processors: [cumulativetodelta]
      exporters: [datadog/exporter]
```

Si vous avez configuré le récepteur de logs de fichiers, ajoutez un pipeline de logs :

```yaml
    logs:
      receivers: [filelog]
      processors: [transform/logs, batch]
      exporters: [datadog/exporter]
```

## Données collectées {#data-collected}

{{< mapping-table resource="postgresql.csv">}}

Pour le mappage complet entre les noms de métriques OpenTelemetry et Datadog, consultez [OpenTelemetry Metrics Mapping][5].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/postgresqlreceiver
[2]: https://app.datadoghq.com/dash/integration/235/postgres---overview
[3]: https://app.datadoghq.com/dash/integration/17/postgres---metrics
[4]: /fr/opentelemetry/setup/collector_exporter/
[5]: /fr/opentelemetry/guide/metrics_mapping/
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/hostmetricsreceiver
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/filelogreceiver