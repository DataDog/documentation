---
aliases:
- /fr/tracing/languages
- /fr/tracing/setup_overview/setup/undefined
- /fr/tracing/setup_overview/setup/
- /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/
title: Ajouter le SDK Datadog
---
## Présentation {#overview}

Pour instrumenter automatiquement votre application avec les bibliothèques Datadog :

1. [Installez et configurez l'Agent](#install-and-configure-the-agent).
2. [Ajoutez le SDK Datadog à votre code](#instrument-your-application).

Pour exporter des traces via OTLP vers un OpenTelemetry Collector au lieu du Datadog Agent, consultez [Utilisation des SDK DDOT][16].

## Installez et configurez l'Agent {#install-and-configure-the-agent}

Installez et configurez le Datadog Agent pour recevoir les traces de votre application instrumentée. Par défaut, le Datadog Agent est configuré pour recevoir des traces dans votre fichier `datadog.yaml` sous `apm_config` avec `enabled: true` et écoute les données de trace sur `http://localhost:8126`.

Pour les environnements conteneurisés, suivez les liens ci-dessous pour activer la collecte de traces au sein du Datadog Agent.

### Containers {#containers}

1. Définissez `apm_non_local_traffic: true` dans la section `apm_config` de votre [`datadog.yaml` fichier de configuration][8] principal.
2. Consultez les instructions de configuration spécifiques pour vous assurer que l'Agent est configuré pour recevoir des traces dans un environnement conteneurisé :

{{< card-grid card_width="170px" >}}
  {{< image-card href="/agent/docker/apm/?tab=java" src="integrations_logos/docker.png" alt="Docker" >}}
  {{< image-card href="/agent/kubernetes/apm/?tab=helm" src="integrations_logos/kubernetes.png" alt="Kubernetes" >}}
  {{< image-card href="/agent/amazon_ecs/apm/?tab=python" src="integrations_logos/amazon_ecs.png" alt="Amazon ECS" >}}
  {{< image-card href="/integrations/ecs_fargate/#trace-collection" src="integrations_logos/ecs_fargate.png" alt="ECS Fargate" >}}
{{< /card-grid >}}

3. Le client de trace tente par défaut d'envoyer les traces vers le socket de domaine Unix `/var/run/datadog/apm.socket`. Si le socket n'existe pas, les traces sont envoyées vers `http://localhost:8126`.

   Si un autre socket, host ou port est requis, utilisez la variable d'environnement `DD_TRACE_AGENT_URL`. Par exemple :

   ```
   DD_TRACE_AGENT_URL=http://custom-hostname:1234
   DD_TRACE_AGENT_URL=unix:///var/run/datadog/apm.socket

   ```

   De même, le client de trace tente d'envoyer les statistiques vers le socket de domaine Unix `/var/run/datadog/dsd.socket`. Si le socket n'existe pas, les statistiques sont envoyées vers `http://localhost:8125`.

{{< site-region region="us3,us5,eu,gov,gov2,ap1,ap2,uk1" >}}

4. Définissez `DD_SITE` dans le Datadog Agent pour {{< region-param key="dd_site" code="true" >}} pour vous assurer que l'Agent envoie les données au bon emplacement Datadog.

{{< /site-region >}}

### AWS Lambda {#aws-lambda}

Pour configurer Datadog APM dans AWS Lambda, consultez la documentation [Traçage des fonctions Serverless][9].

### Autres environnements {#other-environments}

Le traçage est disponible pour plusieurs autres environnements, tels que [Heroku][10], [Cloud Foundry][11], [AWS Elastic Beanstalk][12] et [Azure App Service][13].

Pour les autres environnements, consultez la documentation [Integrations][14] correspondante et [contactez le support][15] si vous rencontrez des problèmes de configuration.

## Instrumentez votre application {#instrument-your-application}

Configurez votre application pour envoyer des [traces][2] en utilisant l'un des SDK Datadog officiels suivants :

{{< card-grid card_width="225px" image_width="200">}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/java" src="integrations_logos/java.png" alt="Java" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/python" src="integrations_logos/python.png" alt="Python" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ruby" src="integrations_logos/ruby.png" alt="Ruby" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/go" src="integrations_logos/go-metro.png" alt="go" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/nodejs" src="integrations_logos/nodejs.png" alt="Node.js" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/php" src="integrations_logos/php.png" alt="PHP" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/cpp" src="integrations_logos/cpp.png" alt="C++" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/rust/" src="integrations_logos/rust.png" alt="Rust" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-core" src="integrations_logos/dotnet-core.png" alt=".Net" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/dotnet-framework" src="integrations_logos/dotnet-framework.png" alt=".Net" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/android" src="integrations_logos/android.png" alt="Android" >}}
  {{< image-card href="/tracing/trace_collection/dd_libraries/ios" src="integrations_logos/ios_large.svg" alt="iOS" >}}
{{< /card-grid >}}

Pour instrumenter une application écrite dans un langage ne disposant pas d'une bibliothèque officielle, consultez la liste des [SDK communautaires][1].


[1]: /fr/extend/community/libraries/#apm-tracing-client-libraries
[2]: /fr/tracing/glossary/#trace
[8]: /fr/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[9]: /fr/tracing/serverless_functions/
[10]: /fr/agent/basic_agent_usage/heroku/#installation
[11]: /fr/integrations/cloud_foundry/#trace-collection
[12]: /fr/integrations/amazon_elasticbeanstalk/
[13]: /fr/infrastructure/serverless/azure_app_services/#overview
[14]: /fr/integrations/
[15]: /fr/help/
[16]: /fr/opentelemetry/instrument/ddot_sdks/