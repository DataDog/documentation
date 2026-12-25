---
aliases:
- /fr/data_streams/php
further_reading:
- link: /integrations/kafka/
  tag: Documentation
  text: Intégration Kafka
- link: /integrations/rabbitmq/
  tag: Documentation
  text: Intégration RabbitMQ
- link: /internal_developer_portal/catalog/
  tag: Documentation
  text: Catalog
- link: https://www.datadoghq.com/blog/confluent-connector-dsm-autodiscovery/
  tag: Blog
  text: Découvrez automatiquement les connecteurs Confluent Cloud et surveillez facilement
    leurs performances dans Data Streams Monitoring
title: Configurer Data Streams Monitoring pour PHP
---
### Prérequis {#prerequisites}

-   [Datadog Agent v7.34.0 ou version ultérieure][1]

### Bibliothèques prises en charge {#supported-libraries}

| Technologie | Bibliothèque          | Version minimale de la bibliothèque | Version minimale du traceur                                                 | Version recommandée du traceur                                                 |
| ---------- | ---------------- | ----------------------- | ---------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Kafka      | [php-rdkafka][2] | 6.0.0                   | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-rdkafka" type="recommended" >}} |
| RabbitMQ   | [php-amqplib][3] | 2.6.2                   | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="minimal" >}} | {{< dsm-tracer-version lang="php" lib="php-amqplib" type="recommended" >}} |

### Installation {#installation}

PHP utilise l'auto-instrumentation pour injecter et extraire les métadonnées dont Data Streams Monitoring a besoin pour mesurer les latences de bout en bout et la relation entre les files d'attente et les services. Pour activer Data Streams Monitoring, définissez la variable d'environnement `DD_DATA_STREAMS_ENABLED` sur `true` pour les services qui envoient des messages à Kafka ou RabbitMQ, ou qui en consomment. Datadog recommande également de définir `DD_TRACE_STATS_COMPUTATION_ENABLED` sur `true`.

{{< tabs >}}
{{% tab "Avec des variables d'environnement" %}}

```yaml
environment:
  - DD_DATA_STREAMS_ENABLED: "true"
  - DD_TRACE_STATS_COMPUTATION_ENABLED: "true"
```

{{% /tab %}}
{{% tab "Fichier INI" %}}

```ini
datadog.data_streams_enabled = On
datadog.trace.stats_computation_enabled = On
```

{{% /tab %}}
{{< /tabs >}}

Comme pour les autres paramètres du SDK PHP, définissez-les au niveau du serveur afin qu'ils prennent effet avant l'exécution de votre code. Pour les définir sur votre serveur Web ou pour la CLI, consultez [Configuration du SDK PHP][4].

Data Streams Monitoring identifie votre service via `DD_SERVICE`. Si `DD_SERVICE` n'est pas défini, le SDK utilise un nom de service par défaut : `web.request` pour les requêtes Web, et le nom de fichier du script pour les scripts CLI. Définissez `DD_SERVICE` sur chaque service afin qu'il apparaisse sous son propre nom dans Data Streams Monitoring.

{{% data_streams/monitoring-kafka-pipelines %}}

{{% data_streams/monitoring-rabbitmq-pipelines %}}

### Surveillance des connecteurs {#monitoring-connectors}

#### Connecteurs Confluent Cloud {#confluent-cloud-connectors}

{{% data_streams/dsm-confluent-connectors %}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent
[2]: https://github.com/arnaud-lb/php-rdkafka
[3]: https://github.com/php-amqplib/php-amqplib
[4]: /fr/tracing/trace_collection/library_config/php/