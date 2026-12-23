---
description: Utilisez le Datadog Agent pour recevoir des données OTLP de vos applications,
  ou exécutez un OpenTelemetry Collector aux côtés de l'Agent.
further_reading:
- link: /opentelemetry/setup/otlp_ingest_in_the_agent
  tag: Documentation
  text: Configurer l'endpoint OTLP de l'Agent
- link: /opentelemetry/setup/agent/collector/
  tag: Documentation
  text: Configurer le Collector de l'Agent
- link: /opentelemetry/setup/agent/custom_components
  tag: Documentation
  text: Ajouter des composants au Collector de l'Agent
- link: /opentelemetry/migrate/ddot_collector
  tag: Documentation
  text: Migrer vers le Collector de l'Agent
title: Envoyer des données OpenTelemetry via le Datadog Agent
---
## Présentation {#overview}

Si vous exécutez le Datadog Agent, vous pouvez envoyer vos données OpenTelemetry via celui-ci. L'Agent apporte des fonctionnalités Datadog qui nécessitent sa présence, telles que [{{< translate key="integration_count" >}}+ Intégrations Datadog][1], [Live Container Monitoring][3], [Cloud Network Monitoring][7] et [Universal Service Monitoring][5].

L'Agent traite les données OpenTelemetry de deux manières :

- **[Endpoint OTLP de l'Agent](#otlp-ingest-in-the-agent)** : l'Agent reçoit les données OTLP de vos applications.
- **[Collector de l'Agent](#agents-collector)** : un OpenTelemetry Collector s'exécute aux côtés de l'Agent en tant que processus distinct, ce qui vous permet de configurer vos propres pipelines.

Pour envoyer des données OpenTelemetry sans l'Agent, consultez [Envoyer des données OpenTelemetry à Datadog][9].

## Endpoint OTLP de l'Agent {#otlp-ingest-in-the-agent}

Vos applications, instrumentées avec des SDK OpenTelemetry, envoient des données de télémétrie au Datadog Agent via OTLP.

{{< img src="/opentelemetry/setup/otel-agents-otlp-endpoint.png" alt="Votre application, instrumentée avec un SDK OpenTelemetry, envoie des données OTLP à l'endpoint OTLP du Datadog Agent. Le Datadog Agent les envoie à Datadog." style="width:100%;" >}}

**Idéal pour** : les Teams qui souhaitent envoyer des données OTLP à Datadog avec peu de configuration et aucun pipeline à gérer.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/otlp_ingest_in_the_agent" >}}Configurer l'endpoint OTLP de l'Agent{{< /nextlink >}}
{{< /whatsnext >}}

## Collector de l'Agent {#agents-collector}

Le Collector de l'Agent est l'OpenTelemetry Collector qui s'exécute aux côtés du Datadog Agent en tant que processus distinct. Configurez-le à l'aide de la configuration standard d'OpenTelemetry Collector.

Pour le DDOT Collector qui s'exécute sans l'Agent, consultez [DDOT Collector][10].

{{< callout url="https://www.datadoghq.com/product-preview/remote-configuration-for-datadogs-distribution-of-opentelemetry-collector-ddot/" >}}
La Remote Configuration du Collector de l'Agent est <strong>en version préliminaire</strong>. Utilisez ce formulaire pour demander l'accès.
{{< /callout >}}

{{< img src="/opentelemetry/setup/otel-agents-collector.png" alt="Votre application, instrumentée avec un SDK OpenTelemetry, envoie des données OTLP au Collector de l'Agent, qui les transmet à Datadog. Le Datadog Agent s'exécute aux côtés du Collector de l'Agent en tant que processus distinct et envoie ses propres données à Datadog." style="width:100%;" >}}

**Idéal pour** : les Teams qui souhaitent contrôler leurs pipelines OpenTelemetry ou envoyer des données OTLP vers d'autres destinations en plus de Datadog.

{{< whatsnext desc=" " >}}
    {{< nextlink href="/opentelemetry/setup/agent/collector/" >}}Configurer le Collector de l'Agent{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/setup/agent/custom_components" >}}Ajouter des composants au Collector de l'Agent{{< /nextlink >}}
    {{< nextlink href="/opentelemetry/migrate/ddot_collector" >}}Migrer vers le Collector de l'Agent{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/integrations/
[3]: /fr/containers/
[5]: /fr/universal_service_monitoring/
[7]: /fr/network_monitoring/cloud_network_monitoring/
[9]: /fr/opentelemetry/setup/
[10]: /fr/opentelemetry/setup/ddot_collector/