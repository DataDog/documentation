---
description: Apprenez à surveiller les files d'attente Kafka avec le traçage APM pour
  suivre le traitement des messages, les performances et le flux de données dans vos
  systèmes de messagerie.
further_reading:
- link: /tracing/trace_collection
  tag: Documentation
  text: Configurer la collecte de traces
- link: /integrations/kafka
  tag: Documentation
  text: Intégration Kafka
- link: /data_streams/
  tag: Documentation
  text: Data Streams Monitoring
title: Surveillance des files d'attente Kafka
---
<div style="background:#f3edfa;border-left:4px solid #632ca6;padding:14px 18px;margin:24px 0;border-radius:4px;">
  <p style="margin:0;line-height:1.5;">
    <span style="display:inline-block;background:#632ca6;color:#fff;font-size:10px;font-weight:700;padding:2px 8px;border-radius:4px;letter-spacing:0.06em;text-transform:uppercase;margin-right:8px;vertical-align:middle;">New</span>
    <strong>Kafka Console</strong> suit le retard des consommateurs, le débit, les schémas et ajoute des capacités de lecture de messages. <a href="/data_streams/kafka/?utm_source=docs&utm_medium=callout&utm_campaign=DocsCTA-DSMKafka-TracingGuide">Essayer Kafka Console &rarr;</a>
  </p>
</div>

## Présentation {#overview}

Dans les pipelines pilotés par les événements, les technologies de mise en file d'attente et de streaming telles que Kafka sont essentielles au bon fonctionnement de vos systèmes. S'assurer que les messages sont transmis de manière fiable et rapide entre les services peut s'avérer difficile en raison des nombreuses technologies et équipes impliquées dans un tel environnement. L'intégration Datadog Kafka et l'APM permettent à votre équipe de surveiller la santé et l'efficacité de votre infrastructure et de vos pipelines.

### L'intégration Kafka {#the-kafka-integration}

Visualisez les performances de votre cluster en temps réel et corrélez les performances de Kafka avec le reste de vos applications en utilisant [l'intégration Datadog Kafka][1]. Datadog fournit également une [intégration MSK][2].

{{< img src="tracing/guide/monitor_kafka_queues/kafka_dashboard.png" alt="Dashboard Kafka">}}

### Data Streams Monitoring {#data-stream-monitoring}

[Datadog Data Streams Monitoring][3] fournit une méthode standardisée permettant à vos équipes de mesurer la santé des pipelines et les latences de bout en bout pour les événements traversant votre système. La visibilité approfondie offerte par Data Streams Monitoring vous permet d'identifier précisément les producteurs, consommateurs ou files d'attente défaillants à l'origine des délais et du retard dans le pipeline. Vous pouvez découvrir des problèmes de pipeline difficiles à déboguer, tels que des messages bloqués, des partitions surchargées ou des consommateurs hors ligne. Et vous pouvez collaborer en toute transparence avec les équipes d'infrastructure ou d'application concernées.

{{< img src="tracing/guide/monitor_kafka_queues/dash-2022-data-streams-compressed-blurb2.mp4" alt="Démo de Data Streams Monitoring" video="true">}}

### Traces distribuées {#distributed-traces}

Le traçage distribué de l'APM vous offre une visibilité étendue sur les performances de vos services en mesurant le volume et la latence des requêtes. Créez des graphiques et des alertes pour surveiller vos données APM, et visualisez l'activité d'une requête unique dans un graphique en flamme, comme celui présenté ci-dessous, pour mieux comprendre les sources de latence et d'erreurs.

{{< img src="tracing/guide/monitor_kafka_queues/kafka_trace.png" alt="Un span de consommateur Kafka" >}}

L'APM peut automatiquement tracer les requêtes vers et depuis les clients Kafka. Cela signifie que vous pouvez collecter des traces sans modifier votre code source. Datadog injecte des en-têtes dans les messages Kafka afin de propager le contexte de la trace du producteur au consommateur.

Vérifiez quelles bibliothèques Kafka sont prises en charge sur nos [pages de compatibilité][4].

#### Configuration {#setup}

Pour tracer les applications Kafka, Datadog trace les appels de production et de consommation au sein du SDK Kafka. Ainsi, pour surveiller Kafka, il vous suffit de configurer l'APM sur vos services. Consultez [la documentation sur la collecte de traces APM][5] pour obtenir des conseils sur la prise en main de l'APM et du traçage distribué.

## Surveiller votre application dans l'APM {#monitor-your-application-in-apm}

Une configuration Kafka classique présente une trace avec un span de producteur et, comme span enfant, un span de consommateur. Toute opération qui génère une trace du côté de la consommation est représentée par des spans enfants du span de consommateur. Chaque span possède un ensemble de tags avec le préfixe `messaging`. Le tableau suivant décrit les tags que vous pouvez trouver sur les spans Kafka.

<div class="alert alert-info">
  <div class="alert-info">
    <div>Pour avoir une vision plus globale des métadonnées des spans dans Datadog, lisez <a href="/tracing/trace_collection/tracing_naming_convention">Sémantique des tags de span</a></strong>.</div>
  </div>
</div>

| **Nom**                         | **Type** | **Description**                                                                                                     |
|----------------------------------|----------|---------------------------------------------------------------------------------------------------------------------|
| `messaging.system`               | `string` | `Kafka`                                                                                                             |
| `messaging.destination`          | `string` | Le topic vers lequel le message est envoyé.                                                                                   |
| `messaging.destination_kind`     | `string` | `Queue`                                                                                                             |
| `messaging.protocol`             | `string` | Le nom du protocole de transport.                                                                                 |
| `messaging.protocol_version`     | `string` | La version du protocole de transport.                                                                              |
| `messaging.url`                  | `string` | La chaîne de connexion au système de messagerie.                                                                      |
| `messaging.message_id`           | `string` | Une valeur utilisée par le système de messagerie comme identifiant du message, représentée sous forme de chaîne.                     |
| `messaging.conversation_id`      | `string` | L'identifiant de la conversation à laquelle appartient le message, représenté sous forme de chaîne.             |
| `messaging.message_payload_size` | `number` | La taille de la charge utile du message non compressé en octets.                                                              |
| `messaging.operation`            | `string` | Une chaîne identifiant le type de consommation du message. <br>Exemples : `send` (un message envoyé à un producteur), `receive` (un message est reçu par un consommateur) ou `process` (un message précédemment reçu est traité par un consommateur).                                                                |
| `messaging.consumer_id`          | `string` | `{messaging.kafka.consumer_group} - {messaging.kafka.client_id}` si les deux sont présents.<br>`messaging.kafka.consumer_group` sinon.                                                                                                                                                                |
| `messaging.kafka.message_key`    | `string` |  Les clés de message dans Kafka sont utilisées pour regrouper des messages similaires afin de garantir qu'ils sont traités sur la même partition.<br> Elles diffèrent de `messaging.message_id` en ce qu'elles ne sont pas uniques.                                                                                                             |
| `messaging.kafka.consumer_group` | `string` |  Nom du groupe de consommateurs Kafka qui traite le message. S'applique uniquement aux consommateurs, pas aux producteurs.
| `messaging.kafka.client_id`      | `string` |  ID client du consommateur ou du producteur qui traite le message.                                               |
| `messaging.kafka.partition`      | `string` |  Partition vers laquelle le message est envoyé.                                                                                  |
| `messaging.kafka.tombstone`      | `string` |  Un booléen qui est vrai si le message est un tombstone.                                                              |
| `messaging.kafka.client_id`      | `string` |  ID client du consommateur ou du producteur qui traite le message.                                               |

## Cas d'utilisation spéciaux {#special-use-cases}

{{< tabs >}}

{{% tab "Java" %}}

Consultez [la documentation du traceur Java][7] pour la configuration de Kafka.

[7]: /fr/tracing/trace_collection/compatibility/java/#networking-framework-compatibility

{{% /tab %}}

{{% tab ".NET" %}}

La [documentation du client Kafka .NET][9] indique qu'une application de consommation Kafka typique est centrée sur une boucle de consommation, qui appelle de manière répétée la méthode Consume pour récupérer les enregistrements un par un. La méthode `Consume` interroge le système pour obtenir des messages. Ainsi, par défaut, le span du consommateur est créé lorsqu'un message est renvoyé et fermé avant la consommation du message suivant. La durée du span est alors représentative du calcul entre la consommation d'un message et la suivante.

Lorsqu'un message n'est pas traité complètement avant la consommation du suivant, ou lorsque plusieurs messages sont consommés à la fois, vous pouvez définir `DD_TRACE_KAFKA_CREATE_CONSUMER_SCOPE_ENABLED` sur `false` dans votre application de consommation. Lorsque ce paramètre est `false`, le span du consommateur est créé et immédiatement fermé. Si vous avez des spans enfants à tracer, suivez [la documentation sur l'extraction et l'injection d'en-têtes pour l'instrumentation personnalisée .NET][10] pour extraire le contexte de trace.

Le traceur .NET permet de tracer Confluent.Kafka depuis la version [v1.27.0][11]. L'API de propagation du contexte de trace est disponible depuis la version [v2.7.0][12].

[9]: https://docs.confluent.io/kafka-clients/dotnet/current/overview.html#the-consume-loop
[10]: /fr/tracing/trace_collection/custom_instrumentation/dotnet/#headers-extraction-and-injection
[11]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v1.27.0
[12]: https://github.com/DataDog/dd-trace-dotnet/releases/tag/v2.7.0

{{% /tab %}}

{{% tab "Ruby" %}}

L'intégration Kafka fournit le traçage de la gemme `ruby-kafka`. Suivez [la documentation du traceur Ruby][8] pour l'activer.

[8]: /fr/tracing/trace_collection/dd_libraries/ruby/#kafka

{{% /tab %}}

{{< /tabs >}}

### Désactiver le traçage pour Kafka {#disable-tracing-for-kafka}

Si vous souhaitez désactiver le traçage Kafka sur une application, définissez la [configuration spécifique au langage][6] appropriée.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/kafka
[2]: /fr/integrations/amazon_msk/
[3]: https://app.datadoghq.com/data-streams/onboarding
[4]: /fr/tracing/trace_collection/compatibility/
[5]: /fr/tracing/trace_collection/
[6]: /fr/tracing/trace_collection/library_config/