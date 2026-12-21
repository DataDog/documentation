---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentation
  text: Configurer le Collector OpenTelemetry
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Comment les utilisateurs d'OTel peuvent surveiller nativement les bases de
    données dans Datadog
title: Métriques Redis
---
## Présentation {#overview}

{{< img src="/opentelemetry/collector_exporter/redis_metrics.png" alt="Le dashboard Redis - Overview, affichant des tuiles pour le taux de réussite, les clients bloqués, la taille de l'espace de clés, les modifications non enregistrées et le temps d'arrêt du lien principal." style="width:100%;" >}}

Le [récepteur Redis][1] collecte les métriques Redis qui alimentent le dashboard [Redis - Overview][3] et le moniteur de forte utilisation de la mémoire Redis. Configurez le récepteur conformément aux spécifications de la dernière version du `redisreceiver`.

Pour plus d'informations, consultez la documentation du projet OpenTelemetry concernant le [récepteur Redis][1].

## Configuration {#setup}

Pour collecter des métriques Redis avec OpenTelemetry pour une utilisation avec Datadog :

1. Configurez le [récepteur Redis][1] dans votre configuration d'OpenTelemetry Collector.
2. Configurez les processeurs qui convertissent les sommes cumulées du récepteur en types de métriques attendus par Datadog.
3. Ajoutez les pipelines de service à votre configuration de Collector.
4. Configurez l'OpenTelemetry Collector avec la [configuration recommandée][4], qui exporte vers Datadog avec l'exportateur OTLP HTTP (`otlp_http`).

### Récepteur Redis {#redis-receiver}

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

Remplacez `<HOST>` et `<PORT>` par l'adresse de votre serveur Redis, et `<HOSTNAME>` par le nom du host à afficher dans Datadog. Si votre serveur Redis ne nécessite pas de mot de passe, supprimez la ligne `password`.

`redis.mem.maxmemory` indique une valeur uniquement lorsque `maxmemory` est défini sur votre serveur Redis.

Consultez la [documentation du récepteur Redis][1] pour obtenir des options de configuration et des exigences détaillées.

### Pipelines de service {#service-pipelines}

Ajoutez ce pipeline sous `service.pipelines` dans votre configuration de Collector. L'exportateur `otlp_http` provient de la [configuration recommandée][4].

```yaml
service:
  pipelines:
    metrics/redis-host-1:
      receivers: [redis/redis-host-1]
      processors: [resource/redis-host-1, transform/redis-host-1, cumulativetodelta/redis-host-1, deltatorate/redis-host-1]
      exporters: [otlp_http]
```

## Données collectées {#data-collected}

{{< mapping-table resource="redis.csv">}}

L'attribut `db` sur `redis.db.keys` et `redis.db.expires` est mappé sur le tag Datadog `redis_db`.

Pour le mappage complet entre les noms de métriques OpenTelemetry et Datadog, consultez [OpenTelemetry Metrics Mapping][2].

### Limitations connues {#known-limitations}

- Le récepteur définit `db` sur l'index de base de données brut, tel que `0`, tandis que l'Agent tague `redis_db:db0`. Les séries OpenTelemetry apparaissent sous la forme `redis_db:0`, les filtres tels que `redis_db:db0` ne leur correspondent donc pas. Le dashboard Redis - Overview ne filtre ni ne regroupe les données par `redis_db`.
- Ces métriques Datadog n'ont pas d'équivalent dans le récepteur Redis :
  - `redis.info.latency_ms`
  - `redis.key.length`
  - `redis.replication.delay`
  - `redis.replication.master_link_down_since_seconds`
  - `redis.slowlog.micros.95percentile`
  - `redis.slowlog.micros.count`

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/redisreceiver
[2]: /fr/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/15/redis---overview
[4]: /fr/opentelemetry/setup/collector_exporter/