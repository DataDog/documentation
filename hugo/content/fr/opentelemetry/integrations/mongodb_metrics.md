---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentation
  text: Configurer le Collector OpenTelemetry
- link: https://www.datadoghq.com/blog/opentelemetry-native-database-metrics/
  tag: Blog
  text: Comment les utilisateurs d'OTel peuvent surveiller nativement les bases de
    données dans Datadog
title: Métriques MongoDB
---
## Présentation {#overview}

{{< img src="/opentelemetry/collector_exporter/mongodb_metrics.png" alt="Le dashboard MongoDB - Overview, affichant des tuiles pour la durée de fonctionnement moyenne, les membres opérationnels du jeu de réplicas, ainsi que le nombre de shards, de serveurs primaires, secondaires et de configuration." style="width:100%;" >}}

Le [récepteur MongoDB][1] collecte les métriques MongoDB qui alimentent le dashboard [MongoDB - Overview][3] et les moniteurs MongoDB. Configurez le récepteur conformément aux spécifications de la dernière version du `mongodbreceiver`.

Pour plus d'informations, consultez la documentation du projet OpenTelemetry concernant le [récepteur MongoDB][1].

## Configuration {#setup}

Pour collecter des métriques MongoDB avec OpenTelemetry pour une utilisation avec Datadog :

1. Créez un utilisateur MongoDB avec le [rôle `clusterMonitor`][5].
2. Configurez un [récepteur MongoDB][1] pour chaque instance `mongod` et `mongos` dans votre configuration de Collector OpenTelemetry.
3. Configurez les processeurs qui convertissent les compteurs réseau et de défauts de page du récepteur en taux par seconde.
4. Ajoutez les pipelines de service à votre configuration de Collector.
5. Configurez le Collector OpenTelemetry avec la [configuration recommandée][4], qui exporte vers Datadog avec l'exportateur OTLP HTTP (`otlp_http`).

### Utilisateur MongoDB {#mongodb-user}

Exécutez cette commande dans `mongosh` :

```javascript
db.getSiblingDB("admin").createUser({
  user: "<USERNAME>",
  pwd: "<PASSWORD>",
  roles: [{ role: "clusterMonitor", db: "admin" }]
})
```

### Récepteur MongoDB {#mongodb-receiver}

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

Si votre serveur MongoDB utilise TLS, supprimez `tls.insecure` et configurez les paramètres TLS du récepteur.

Consultez la [documentation du récepteur MongoDB][1] pour connaître les options et les exigences de configuration détaillées.

### Pipelines de service {#service-pipelines}

Ajoutez ce pipeline sous `service.pipelines` dans votre configuration de Collector. L'exportateur `otlp_http` provient de la [configuration recommandée][4].

```yaml
service:
  pipelines:
    metrics/mongodb-node-1:
      receivers: [mongodb/mongodb-node-1]
      processors: [transform/mongodb-node-1, cumulativetodelta/mongodb-node-1, deltatorate/mongodb-node-1]
      exporters: [otlp_http]
```

## Données collectées {#data-collected}

{{< mapping-table resource="mongodb.csv">}}

L'attribut `db.namespace` du récepteur est mappé sur le tag `db` Datadog.

Pour le mappage complet entre les noms de métriques OpenTelemetry et Datadog, consultez [OpenTelemetry Metrics Mapping][2].

### Limitations connues {#known-limitations}

- Les séries OpenTelemetry n'ont pas de tag `replset_name` ou `clustername`. Les widgets de dashboard et les moniteurs regroupés par ces tags affichent les données OpenTelemetry dans un seul groupe sans tag.
- `mongodb.uptime` n'est pas mappé. Le récepteur le rapporte en millisecondes, et l'Agent le rapporte en secondes sous le même nom de métrique.
- `mongodb.stats.datasize` n'est pas mappé. Le récepteur exécute `dbStats` sur chaque nœud, tandis que l'Agent l'exécute uniquement sur les nœuds autonomes, `mongos` ou les nœuds principaux non partitionnés.
- Ces métriques Datadog n'ont pas d'équivalent dans le récepteur MongoDB :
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

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/mongodbreceiver
[2]: /fr/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/13/mongodb---overview
[4]: /fr/opentelemetry/setup/collector_exporter/
[5]: https://www.mongodb.com/docs/manual/reference/built-in-roles/#mongodb-authrole-clusterMonitor