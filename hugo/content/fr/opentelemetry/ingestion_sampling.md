---
aliases:
- /fr/opentelemetry/guide/ingestion_sampling_with_opentelemetry/
further_reading:
- link: /tracing/guide/trace_ingestion_volume_control
  tag: Guide
  text: Contrôle du volume d'ingestion des traces
- link: /tracing/trace_pipeline/ingestion_controls
  tag: Documentation
  text: Paramètres d'ingestion
- link: /opentelemetry/
  tag: Documentation
  text: Prise en charge d'OpenTelemetry dans Datadog
title: Échantillonnage d'ingestion avec OpenTelemetry
---
## Présentation {#overview}

Les SDK OpenTelemetry et l'OpenTelemetry Collector offrent des capacités d'échantillonnage, car l'ingestion de 100 % des traces est souvent inutile pour obtenir une visibilité sur la santé de vos applications. Configurez les taux d'échantillonnage avant d'envoyer les traces à Datadog pour ingérer les données les plus pertinentes pour vos objectifs métier et d'observabilité, tout en contrôlant et en gérant les coûts globaux.

Ce document présente deux méthodes principales pour envoyer des traces à Datadog avec OpenTelemetry :

- Envoyez les traces à l'**[OpenTelemetry Collector][1]**, et utilisez l'exportateur OTLP HTTP pour les transférer vers Datadog.
- Envoyez les traces à l'**[Ingestion OTLP du Datadog Agent][3]**, qui les transfère vers Datadog.

**Remarque** : Datadog ne prend pas en charge l'exécution de l'OpenTelemetry Collector et du Datadog Agent sur le même host.

### Utilisation de l'OpenTelemetry Collector {#using-the-opentelemetry-collector}

Avec cette méthode, l'OpenTelemetry Collector reçoit les traces des SDK OpenTelemetry et les exporte vers Datadog via OTLP HTTP :

{{< img src="/opentelemetry/setup/oss-collector.png" alt="Un SDK OpenTelemetry envoie des données OTLP à un Collector OpenTelemetry, qui les exporte vers Datadog via OTLP HTTP." style="width:100%;" >}}

Dans la configuration recommandée du Collector, le connecteur `span_metrics` calcule les [métriques de trace APM][4] avant que le Collector n'applique l'échantillonnage.

Choisissez cette méthode si vous avez besoin de fonctionnalités de traitement avancées de l'OpenTelemetry Collector, telles que l'échantillonnage basé sur le suivi des traces. Pour configurer le Collector, suivez [Configurer le Collector OpenTelemetry][1].

### Utilisation de l'ingestion OTLP du Datadog Agent {#using-datadog-agent-otlp-ingestion}

Avec cette méthode, le Datadog Agent reçoit les traces directement des SDK OpenTelemetry en utilisant le protocole OTLP. Cela vous permet d'envoyer des traces à Datadog sans exécuter un service OpenTelemetry Collector distinct. Dans ce scénario, les métriques de trace APM sont calculées par l'Agent :

{{< img src="/opentelemetry/guide/ingestion_otel/otel_apm_metrics_computation_agent.png" alt="Calcul des métriques APM OpenTelemetry à l'aide du Datadog Agent" style="width:100%;" >}}

Choisissez cette méthode si vous préférez une configuration plus simple sans avoir besoin d'un service OpenTelemetry Collector distinct. Pour configurer le Datadog Agent afin de recevoir des traces via OTLP, suivez les instructions dans [Configurer l'endpoint OTLP de l'Agent][15].

## Réduction du volume d'ingestion {#reducing-ingestion-volume}

Avec OpenTelemetry, vous pouvez configurer l'échantillonnage à la fois dans les bibliothèques OpenTelemetry et dans l'OpenTelemetry Collector :

- **Échantillonnage basé sur le début de la trace** dans les SDK OpenTelemetry
- **Échantillonnage basé sur le suivi des traces jusqu'à leur fin** dans l'OpenTelemetry Collector
- **Échantillonnage probabiliste** dans le Datadog Agent

### Échantillonnage basé sur le début de la trace {#head-based-sampling}

Au niveau du SDK, vous pouvez implémenter _l'échantillonnage basé sur le début de la trace_. La décision d'échantillonnage est alors prise au début de la trace. Ce type d'échantillonnage est particulièrement utile pour les applications à haut débit, lorsque vous savez clairement quelles traces il est le plus important d'ingérer et souhaitez prendre des décisions d'échantillonnage tôt dans le processus de traçage.

#### Configuration {#configuring}

Pour configurer l'échantillonnage basé sur le début de la trace, utilisez les échantillonneurs [TraceIdRatioBased][5] ou [ParentBased][6] fournis par les SDK OpenTelemetry. Ils vous permettent d'implémenter un échantillonnage déterministe basé sur le début de la trace en fonction du `trace_id` au niveau du SDK.

#### Considérations {#considerations}

L'échantillonnage basé sur le début de la trace réduit le nombre de spans disponibles pour le calcul des métriques APM. Pour les SDK DDOT, consultez [l'extrapolation des métriques de trace][27].

Utilisez le [guide de contrôle du volume d'ingestion][8] pour en savoir plus sur les implications de la configuration de l'échantillonnage de traces sur les moniteurs d'analyse de traces et les métriques issues des spans.

#### Extrapolation des métriques de trace pour les SDK Datadog {#trace-metric-extrapolation-for-datadog-sdks}

Les SDK DDOT enregistrent la probabilité d'échantillonnage dans le `tracestate` des spans exportés. Les récepteurs compatibles l'utilisent pour estimer le trafic total à partir des traces échantillonnées. Pour savoir comment fonctionne l'extrapolation (suréchantillonnage), consultez la [spécification OpenTelemetry][21] et la [proposition détaillée sur le seuil d'échantillonnage (OTEP 235)][22].

Utilisez ces versions minimales pour l'extrapolation automatique :

| Composant calculant les métriques de trace | Version minimale |
| --- | --- |
| Span Metrics Connector (SMC) dans OpenTelemetry Collector Contrib | [0.148.0][24] |
| Connecteur Datadog dans OpenTelemetry Collector Contrib | [0.159.0][25] |
| Connecteur Datadog dans DDOT, ou récepteur OTLP du Datadog Agent | [7.82.0][26] |

Pour configurer les métriques de trace à partir de spans échantillonnés :

1. Utilisez une [version du SDK DDOT prise en charge][23].
2. Préservez `tracestate` et placez le connecteur de métriques avant tout processeur d'échantillonnage du Collector.

L'extrapolation est automatique lorsqu'un seuil `ot.th` valide est présent. Pour des décomptes précis, la probabilité enregistrée doit correspondre aux spans réellement exportés.

### Échantillonnage basé sur le suivi des traces jusqu'à leur fin {#tail-based-sampling}

Au niveau de l'OpenTelemetry Collector, vous pouvez effectuer un _échantillonnage basé sur le suivi des traces jusqu'à leur fin_, ce qui vous permet de définir des règles plus avancées pour conserver une visibilité sur les traces présentant des erreurs ou une latence élevée.

#### Configuration {#configuring-1}

Pour configurer l'échantillonnage basé sur le suivi des traces jusqu'à leur fin, utilisez le [Tail Sampling Processor][9] ou le [Probabilistic Sampling Processor][10] pour échantillonner les traces en fonction d'un ensemble de règles au niveau de l'OpenTelemetry Collector.

#### Considérations {#considerations-1}

L'une des limites de l'échantillonnage basé sur le suivi des traces jusqu'à leur fin est que tous les spans d'une trace donnée doivent être reçus par la même instance de l'OpenTelemetry Collector pour permettre une décision d'échantillonnage efficace. Si une trace est répartie entre plusieurs instances de l'OpenTelemetry Collector et que l'échantillonnage basé sur le suivi des traces jusqu'à leur fin est utilisé, certaines parties de cette trace peuvent ne pas être envoyées à Datadog.

La configuration recommandée du Collector utilise le modèle de déploiement d'agent et ne fournit pas de routage tenant compte des traces entre plusieurs Collectors. Pour l'échantillonnage distribué basé sur le suivi des traces jusqu'à leur fin, utilisez un [déploiement de passerelle][19] et configurez le routage de sorte que tous les spans d'une trace atteignent la même instance de l'OpenTelemetry Collector servant de passerelle.

Configurez le [connecteur `span_metrics`][20] avant le processeur d'échantillonnage. Pour les SDK DDOT qui échantillonnent les traces avant l'exportation, suivez les [exigences d'extrapolation des métriques de trace][27].

Consultez le [guide de contrôle du volume d'ingestion][8] pour plus d'informations sur les implications de la configuration de l'échantillonnage de traces sur les moniteurs d'analyse de traces et les métriques issues des spans.

### Échantillonnage probabiliste {#probabilistic-sampling}

Lors de l'utilisation de l'ingestion OTLP du Datadog Agent, un échantillonneur probabiliste est disponible à partir de la version 7.70.0 de l'Agent.

<div class="alert alert-danger">L'échantillonnage probabiliste a été introduit avec l'Agent v7.54.0, mais les versions de l'Agent antérieures à la v7.70.0 peuvent supprimer toutes les données de trace OTLP entrantes lorsque l'échantillonneur est activé. Mettez à niveau vers la v7.70.0 ou une version ultérieure avant d'utiliser l'échantillonnage probabiliste avec l'ingestion OTLP.</div>

#### Configuration {#configuring-2}

Pour configurer l'échantillonnage probabiliste, effectuez l'une des opérations suivantes :

- Définissez `DD_APM_PROBABILISTIC_SAMPLER_ENABLED` sur `true` et `DD_APM_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE` sur le pourcentage de traces que vous souhaitez échantillonner (entre `0` et `100`).
- Ajoutez le YAML suivant au fichier de configuration de votre Agent :

  ```yaml
  apm_config:
    # ...
    # features: ["probabilistic_sampler_full_trace_id"] #Uncomment if you also sample with the OTel Collector.
    probabilistic_sampler:
        enabled: true
        sampling_percentage: 51 #In this example, 51% of traces are captured.
        hash_seed: 22 #A seed used for the hash algorithm. This must match other agents and OTel
  ```

**Si vous utilisez une configuration mixte de SDK Datadog et de SDK OTel** :

- L'échantillonnage probabiliste s'applique aux spans provenant à la fois des SDK Datadog et OTel.
- Si vous envoyez des spans à la fois au Datadog Agent **et** à des instances d'OTel Collector, configurez l'Agent pour qu'il prenne les mêmes décisions d'échantillonnage que le Collector :
  1. Définissez la même valeur de départ dans l'Agent (`DD_APM_PROBABILISTIC_SAMPLER_HASH_SEED`) et dans le Collector (`hash_seed`).
  2. Ajoutez `probabilistic_sampler_full_trace_id` aux fonctionnalités APM de l'Agent. Définissez `DD_APM_FEATURES` sur `probabilistic_sampler_full_trace_id`, ou ajoutez `features: ["probabilistic_sampler_full_trace_id"]` sous `apm_config`. Si vous avez déjà défini des fonctionnalités APM, ajoutez l'indicateur à la liste existante.

  Par défaut, l'Agent hache uniquement les 64 bits inférieurs de l'ID de trace, tandis que le Collector hache les 128 bits. Sans cet indicateur, les deux prennent des décisions différentes pour une même trace, même avec la même valeur de départ. L'Agent prend les mêmes décisions que le Collector uniquement lorsque ce dernier utilise le mode `hash_seed`, qui est le mode par défaut.

<div class="alert alert-danger"><code>DD_OTLP_CONFIG_TRACES_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE</code> est obsolète et a été remplacé par <code>DD_APM_PROBABILISTIC_SAMPLER_SAMPLING_PERCENTAGE</code>.</div>

#### Considérations {#considerations-2}

- L'échantillonneur probabiliste ignore la priorité d'échantillonnage des spans définis au niveau du SDK. Par conséquent, l'échantillonnage probabiliste est **incompatible avec [l'échantillonnage en tête][16]**. Cela signifie que les traces échantillonnées en tête peuvent tout de même être abandonnées par l'échantillonnage probabiliste.
- Les spans non capturés par l'échantillonneur probabiliste peuvent tout de même être capturés par les [échantillonneurs d'erreurs et de traces rares][12] du Datadog Agent.
- Si vous activez `probabilistic_sampler_full_trace_id`, tous les SDK doivent générer et propager des [ID de trace 128 bits][17]. Si un SDK supprime les 64 bits supérieurs de l'ID de trace, l'Agent prend une décision d'échantillonnage différente pour les spans de ce SDK, et les traces sont incomplètes.

## Surveillance des volumes ingérés dans Datadog {#monitoring-ingested-volumes-in-datadog}

Utilisez le [dashboard APM Estimated Usage][13] et la métrique `datadog.estimated_usage.apm.ingested_bytes` pour obtenir une visibilité sur vos volumes ingérés sur une période donnée. Filtrez le dashboard par environnements et services spécifiques pour voir quels services sont responsables des plus grandes parts du volume ingéré.

Si le volume d'ingestion est plus élevé que prévu, envisagez d'ajuster vos taux d'échantillonnage.

## Étiquetage unifié des services {#unified-service-tagging}

Lors de l'envoi de données d'OpenTelemetry vers Datadog, il est important de relier les données de trace grâce à l'étiquetage unifié des services.

La définition de tags de service unifiés garantit que les traces sont liées avec précision à leurs services et environnements correspondants. Cela évite que les hôtes ne soient mal attribués, ce qui peut entraîner des augmentations inattendues de l'utilisation et des coûts.

Pour plus d'informations, consultez [Unified Service Tagging][18].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/setup/collector_exporter/
[3]: /fr/opentelemetry/otlp_ingest_in_the_agent
[4]: /fr/tracing/metrics/metrics_namespace/
[5]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#traceidratiobased
[6]: https://github.com/open-telemetry/opentelemetry-specification/blob/main/specification/trace/sdk.md#parentbased
[8]: /fr/tracing/guide/trace_ingestion_volume_control/#effects-of-reducing-trace-ingestion-volume
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/probabilisticsamplerprocessor/README.md
[12]: /fr/tracing/trace_pipeline/ingestion_mechanisms/#error-and-rare-traces
[13]: https://app.datadoghq.com/dash/integration/apm_estimated_usage
[15]: /fr/opentelemetry/interoperability/otlp_ingest_in_the_agent/?tab=host
[16]: /fr/tracing/trace_pipeline/ingestion_mechanisms#head-based-sampling
[17]: /fr/tracing/guide/span_and_trace_id_format/#128-bit-trace-ids
[18]: /fr/getting_started/tagging/unified_service_tagging/#opentelemetry
[19]: https://opentelemetry.io/docs/collector/deploy/gateway/
[20]: /fr/opentelemetry/setup/collector_exporter/#span-metrics-connector
[21]: https://opentelemetry.io/docs/specs/otel/trace/tracestate-handling/#sampling-threshold-value-th
[22]: https://github.com/open-telemetry/oteps/blob/main/text/trace/0235-sampling-threshold-in-trace-state.md
[23]: /fr/opentelemetry/instrument/configuration/#sampling-and-trace-metrics
[24]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.148.0
[25]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.159.0
[26]: https://github.com/DataDog/datadog-agent/releases/tag/7.82.0
[27]: /fr/opentelemetry/ingestion_sampling/#trace-metric-extrapolation-for-datadog-sdks