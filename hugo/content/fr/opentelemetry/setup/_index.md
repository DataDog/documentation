---
description: Comparez les méthodes d'envoi de données OpenTelemetry à Datadog, via
  le collecteur DDOT, un collecteur OpenTelemetry amont, l'ingestion OTLP directe
  ou le Datadog Agent.
further_reading:
- link: /opentelemetry/instrument/
  tag: Documentation
  text: Instrumenter vos applications
- link: https://www.datadoghq.com/blog/otel-deployments/
  tag: Blog
  text: Comment choisir votre déploiement OpenTelemetry
- link: https://learn.datadoghq.com/courses/otel-with-datadog
  tag: Centre d'apprentissage
  text: Introduction à OpenTelemetry avec Datadog
- link: https://learn.datadoghq.com/courses/using-ddot
  tag: Centre d'apprentissage
  text: Utilisation du collecteur DDOT
title: Envoyer des données OpenTelemetry à Datadog
---
## Présentation {#overview}

Envoyez des traces, des métriques et des logs OpenTelemetry à Datadog via un collecteur, via le Datadog Agent ou directement depuis vos applications. Ces options décrivent comment vous envoyez de la télémétrie. Pour l'instrumentation d'applications, consultez [Instrumenter vos applications][1].

Votre SDK et votre collecteur sont des choix distincts. Un SDK DDOT ou un SDK OpenTelemetry amont peut envoyer des données OTLP au collecteur DDOT ou à un collecteur OpenTelemetry amont.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/getting_started/kubernetes/" >}}Démarrez sur Kubernetes avec le guide de démarrage rapide{{< /nextlink >}}
{{< /whatsnext >}}

## Comparer les options {#compare-the-options}

| Option | Quand l'utiliser | Datadog Agent | Plateformes |
|---|---|---|---|
| [Collecteur DDOT](#ddot-collector) (recommandé, en préversion) | Vous souhaitez un collecteur pris en charge par Datadog sur Kubernetes | Recommandé | Kubernetes |
| [Collecteur OpenTelemetry amont](#upstream-opentelemetry-collector) | Vous utilisez un collecteur amont ou votre propre version | Recommandé avec les SDK DDOT | Hôtes, VM, Docker et Kubernetes |
| [Ingestion OTLP directe](#direct-otlp-ingest) | Vous ne pouvez pas exécuter de collecteur | Non utilisé | Fonctions Serverless, plateformes gérées et toute application pouvant atteindre Datadog |
| [Datadog Agent](#datadog-agent) | Vous exécutez déjà le Datadog Agent | Requis | [Plateformes prises en charge par le Datadog Agent][7] |

Pour vérifier les fonctionnalités Datadog prises en charge par chaque option, consultez [Compatibilité des fonctionnalités][8].

## Collecteur DDOT (recommandé) {#ddot-collector}

{{< img src="/opentelemetry/setup/otel-ddot-collector.png" alt="Un SDK OpenTelemetry envoie des données OTLP au collecteur DDOT, qui les exporte vers Datadog. Un Datadog Agent recommandé fournit la Remote Configuration." style="width:100%;" >}}

Déployez le collecteur Datadog OpenTelemetry (DDOT) sur Kubernetes avec les outils OpenTelemetry : l'opérateur OpenTelemetry, que Datadog recommande mais n'exige pas, ou les charts Helm. Il reçoit, traite et envoie votre télémétrie à Datadog. Datadog recommande d'[exécuter le Datadog Agent en parallèle][3] pour bénéficier des fonctionnalités spécifiques aux SDK DDOT et des fonctionnalités basées sur le Datadog Agent, telles que Cloud Network Monitoring. Les traces, les métriques et les logs sont toujours envoyés via OTLP au Collector.

**Idéal pour** : les équipes sur Kubernetes qui souhaitent que Datadog développe et prenne en charge leur collecteur.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/kubernetes/" >}}Installer le collecteur DDOT sur Kubernetes{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/ddot_collector/" >}}En savoir plus sur le collecteur DDOT{{< /nextlink >}}
{{< /whatsnext >}}

## Collecteur OpenTelemetry amont {#upstream-opentelemetry-collector}

{{< img src="/opentelemetry/setup/otel-route-upstream-collector.png" alt="Un SDK OpenTelemetry envoie des données OTLP au collecteur OpenTelemetry amont, qui envoie les données OTLP via HTTP au point d'ingestion OTLP de Datadog." style="width:100%;" >}}

Votre collecteur OpenTelemetry amont envoie des données OTLP via HTTP au point d'ingestion OTLP de Datadog. Si votre collecteur utilise l'exportateur Datadog, consultez [Datadog Exporter][4].

**Idéal pour** : les équipes qui souhaitent utiliser un collecteur OpenTelemetry amont et envoyer de la télémétrie à Datadog via OTLP.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/collector_exporter/" >}}Configurer le collecteur OpenTelemetry amont{{< /nextlink >}}
{{< /whatsnext >}}

## Ingestion OTLP directe {#direct-otlp-ingest}

{{< img src="/opentelemetry/setup/otel-route-direct-otlp.png" alt="Un SDK OpenTelemetry envoie des données OTLP directement au point d'ingestion OTLP de Datadog, sans collecteur ni Datadog Agent." style="width:100%;" >}}

Vos applications envoient des données OTLP directement à Datadog, sans collecteur ni Datadog Agent. Cette option omet l'enrichissement, le traitement et l'échantillonnage centralisé fournis par ces composants.

**Idéal pour** : les charges de travail qui ne peuvent pas exécuter de collecteur, comme les fonctions Serverless et les plateformes gérées.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/otlp_ingest/" >}}Envoyer des données au point d'ingestion OTLP de Datadog{{< /nextlink >}}
{{< /whatsnext >}}

## Datadog Agent {#datadog-agent}

{{< img src="/opentelemetry/setup/otel-route-datadog-agent.png" alt="Un SDK OpenTelemetry envoie des données OTLP au Datadog Agent, qui les transfère à Datadog." style="width:100%;" >}}

Le Datadog Agent reçoit les données OTLP de vos applications via l'[endpoint OTLP du Datadog Agent][5], ou exécute le [collecteur de l'Agent][6], un collecteur OpenTelemetry qui fonctionne parallèlement au Datadog Agent. Vous bénéficiez également des fonctionnalités basées sur le Datadog Agent, telles que les intégrations et Live Container Monitoring.

**Idéal pour** : les équipes qui utilisent déjà le Datadog Agent.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/agent/" >}}Envoyer des données OpenTelemetry via le Datadog Agent{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/opentelemetry/instrument/
[3]: /fr/opentelemetry/setup/ddot_collector/kubernetes/#install-the-core-datadog-agent-alongside-ddot
[4]: /fr/opentelemetry/setup/collector_exporter/datadog_exporter/
[5]: /fr/opentelemetry/setup/otlp_ingest_in_the_agent/
[6]: /fr/opentelemetry/setup/agent/collector/
[7]: /fr/agent/supported_platforms/
[8]: /fr/opentelemetry/compatibility/#feature-compatibility