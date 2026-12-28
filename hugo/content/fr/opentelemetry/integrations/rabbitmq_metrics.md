---
further_reading:
- link: /opentelemetry/setup/collector_exporter/
  tag: Documentation
  text: Configurer le Collector OpenTelemetry
title: Métriques RabbitMQ
---
## Présentation {#overview}

{{< img src="/opentelemetry/collector_exporter/rabbitmq_metrics.png" alt="Le dashboard RabbitMQ Overview (Management Version), affichant des tuiles d'intégration et d'état de RabbitMQ, ainsi que des tableaux d'alarmes de disque et de mémoire par service." style="width:100%;" >}}

Le [récepteur RabbitMQ][1] collecte les métriques RabbitMQ qui alimentent les dashboards [RabbitMQ Overview (Management Version)][3] et [RabbitMQ Overview (OpenMetrics Version)][4] ainsi que les moniteurs RabbitMQ. Configurez le récepteur conformément aux spécifications de la dernière version du `rabbitmqreceiver`.

Pour plus d'informations, consultez la documentation du projet OpenTelemetry concernant le [récepteur RabbitMQ][1].

## Configuration {#setup}

Pour collecter des métriques RabbitMQ avec OpenTelemetry pour une utilisation avec Datadog :

1. Activez le [plugin de gestion][6] sur vos brokers RabbitMQ et créez un utilisateur pour le récepteur. Le récepteur lit l'API HTTP de gestion.
2. Configurez le [récepteur RabbitMQ][1] dans votre configuration de collecteur OpenTelemetry.
3. Configurez les processeurs qui convertissent les compteurs de connexions, de files d'attente et de messages du récepteur en comptages par intervalle.
4. Ajoutez les pipelines de service à votre configuration de collecteur.
5. Configurez le collecteur OpenTelemetry avec la [configuration recommandée][5], qui exporte vers Datadog avec l'exportateur HTTP OTLP (`otlp_http`).

### Utilisateur RabbitMQ {#rabbitmq-user}

Activez le plugin de gestion sur chaque nœud RabbitMQ, puis créez un utilisateur avec le tag `monitoring` :

```shell
rabbitmq-plugins enable rabbitmq_management
rabbitmqctl add_user <USERNAME> <PASSWORD>
rabbitmqctl set_user_tags <USERNAME> monitoring
rabbitmqctl set_permissions -p / <USERNAME> "" "" ""
```

Exécutez `set_permissions` pour chaque host virtuel que vous souhaitez surveiller, en remplaçant `/` par son nom.

### Récepteur RabbitMQ {#rabbitmq-receiver}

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

Configurez un récepteur par cluster, et non par nœud. L'API de gestion renvoie des données pour l'ensemble du cluster ; par conséquent, un récepteur sur chaque nœud duplique chaque série.

Consultez la [documentation du récepteur RabbitMQ][1] pour obtenir des options de configuration et des exigences détaillées.

### Pipelines de service {#service-pipelines}

Ajoutez ce pipeline sous `service.pipelines` dans la configuration de votre Collector. L'exportateur `otlp_http` provient de la [configuration recommandée][5].

```yaml
service:
  pipelines:
    metrics/rabbitmq-cluster-1:
      receivers: [rabbitmq/rabbitmq-cluster-1]
      processors: [transform/rabbitmq-cluster-1, cumulativetodelta/rabbitmq-cluster-1]
      exporters: [otlp_http]
```

## Données collectées {#data-collected}

{{< mapping-table resource="rabbitmq.csv">}}

Les attributs `rabbitmq.queue.name`, `rabbitmq.vhost.name` et `rabbitmq.node.name` du récepteur sont mappés vers les tags Datadog `queue`, `vhost` et `rabbitmq_node`.

Pour le mappage complet entre les noms de métriques OpenTelemetry et Datadog, consultez [OpenTelemetry Metrics Mapping][2].

### Limitations connues {#known-limitations}

- À partir de RabbitMQ 4.0, le broker signale `sockets_used` et `sockets_total` comme `0` et n'expose plus `process_open_tcp_sockets` ni `process_max_tcp_sockets`.
- Les métriques au niveau des canaux, les totaux des files d'attente et les métriques `.rate` de l'API de gestion ne sont pas mises en correspondance, car leurs équivalents OpenTelemetry ont une portée ou un type différent. Celles-ci incluent :
  - `rabbitmq.channels`
  - `rabbitmq.channel.messages.*`
  - `rabbitmq.global.consumers`
  - `rabbitmq.queue.messages`
  - `rabbitmq.queue.messages_ready`
  - `rabbitmq.queue.messages_unacknowledged`
  - `rabbitmq.queue.messages.published.count`
  - `rabbitmq.queue.messages.delivered.count`
  - `rabbitmq.queue.messages.*.rate`
- Les métriques des échanges ne sont pas mises en correspondance.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/rabbitmqreceiver
[2]: /fr/opentelemetry/mapping/metrics_mapping/
[3]: https://app.datadoghq.com/dash/integration/237/rabbitmq-overview-management-version
[4]: https://app.datadoghq.com/dash/integration/37/rabbitmq-overview-openmetrics-version
[5]: /fr/opentelemetry/setup/collector_exporter/
[6]: https://www.rabbitmq.com/docs/management