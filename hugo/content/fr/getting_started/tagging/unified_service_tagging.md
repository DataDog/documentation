---
algolia:
  tags:
  - unified service tags
  - unified
  - unified service
  - service tags
description: Connectez la télémétrie entre les traces, les métriques et les logs en
  utilisant des tags d'environnement, de service et de version standardisés pour une
  surveillance cohérente.
further_reading:
- link: /getting_started/tagging/using_tags
  tag: Documentation
  text: Apprenez à utiliser les tags dans l'application Datadog
- link: /tracing/version_tracking
  tag: Documentation
  text: Utilisez les tags de version dans Datadog APM pour surveiller les déploiements
- link: https://www.datadoghq.com/blog/autodiscovery-docker-monitoring/
  tag: Blog
  text: En savoir plus sur l'Autodiscovery
title: Unified Service Tagging
---
## Présentation {#overview}

L'Unified Service Tagging relie la télémétrie Datadog en utilisant trois [tags réservés][1] : `env`, `service` et `version`.

Avec ces trois tags, vous pouvez :

- Identifier l'impact d'un déploiement avec des métriques de trace et de conteneur filtrées par version
- Naviguer de manière transparente entre les traces, les métriques et les logs avec des tags cohérents
- Afficher les données de service en fonction de l'environnement ou de la version de manière unifiée

{{< img src="tagging/unified_service_tagging/overview.mp4" alt="Unified Service Tagging" video=true >}}

**Remarques** :

- Le tag `version` est censé changer à chaque nouveau déploiement d'application. Deux versions différentes du code de votre application doivent avoir des tags `version` distincts.
- Le `service` officiel d'un log correspond par défaut au nom abrégé de l'image du conteneur si aucune configuration de logs Autodiscovery n'est présente. Pour remplacer le `service` officiel d'un log, utilisez les options d'Unified Service Tagging ci-dessous ou ajoutez une configuration de log Autodiscovery [Docker][21] ou [Kubernetes][22] personnalisée complète.
- Les informations sur le host sont exclues pour les spans de base de données et de cache, car le host associé au span n'est pas le host de la base de données ou du cache.

### Prérequis {#requirements}

- L'Unified Service Tagging nécessite l'installation d'un [Datadog Agent][3] en version 6.19.x/7.19.x ou supérieure.

- L'Unified Service Tagging nécessite une version du SDK qui prend en charge les nouvelles configurations des [tags réservés][1]. Plus d'informations sont disponibles par langage dans les [instructions de configuration][4].


| Langage         | Version minimale du SDK |
|--------------|------------|
| .NET    |  1.17.0+       |
| C++    |  0.1.0+       |
| Go         |  1.24.0+       |
| Java   |  0.50.0+      |
| Node    |  0.20.3+       |
| PHP  |  0.47.0+      |
| Python  |  0.38.0+      |
| Ruby  |  0.34.0+      |

- L'Unified Service Tagging nécessite de savoir configurer les tags. Si vous ne savez pas comment configurer les tags, lisez la documentation [Getting Started with Tagging][1] et [Assigning Tags][5] avant de procéder à la configuration.

## Configuration {#configuration}

Pour commencer à configurer l'Unified Service Tagging, choisissez votre environnement :

- [Conteneurisé](#containerized-environment)
- [Non conteneurisé](#non-containerized-environment)
- [Serverless](#serverless-environment)
- [OpenTelemetry](#opentelemetry)

### Environnement conteneurisé {#containerized-environment}

Dans les environnements conteneurisés, `env`, `service` et `version` sont définis via les variables d'environnement ou les étiquettes du service (par exemple, les étiquettes de déploiement et de pod Kubernetes, les étiquettes de conteneur Docker). Le Datadog Agent détecte cette configuration de marquage et l'applique aux données qu'il collecte à partir des conteneurs.

Pour configurer l'Unified Service Tagging dans un environnement conteneurisé :

1. Activez [Autodiscovery][6]. Cela permet au Datadog Agent d'identifier automatiquement les services s'exécutant sur un conteneur spécifique et de collecter des données à partir de ces services pour mapper les variables d'environnement aux tags `env`, `service,` et `version`.

2. Si vous utilisez [Docker][2], assurez-vous que l'Agent peut accéder au [socket Docker][7] de votre conteneur. Cela permet à l'Agent de détecter les variables d'environnement et de les mapper aux tags standard.

3. Configurez votre environnement correspondant à votre service d'orchestration de conteneurs en vous basant soit sur une configuration complète, soit sur une configuration partielle, comme détaillé ci-dessous.

#### Configuration {#configuration-1}

{{< tabs >}}
{{% tab "Kubernetes" %}}

##### Configuration complète {#full-configuration}

Pour bénéficier de toutes les fonctionnalités de l'Unified Service Tagging dans Kubernetes, ajoutez les étiquettes suivantes à la charge de travail parente et au modèle de pod.

- `tags.datadoghq.com/env: "<ENV>"`
- `tags.datadoghq.com/service: "<SERVICE>"`
- `tags.datadoghq.com/version: "<VERSION>" `

Pour les applications avec APM activé, définissez également les variables d'environnement `DD_ENV`, `DD_SERVICE` et `DD_VERSION` pour les traceurs Datadog.

Vous pouvez définir ces variables d'environnement manuellement ou avec l'[API descendante de Kubernetes][2]. Si vous utilisez le [contrôleur d'admission][1] du Cluster Agent pour modifier vos pods, ces trois variables d'environnement sont automatiquement injectées pour correspondre à vos étiquettes.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    tags.datadoghq.com/env: "<ENV>"
    tags.datadoghq.com/service: "<SERVICE>"
    tags.datadoghq.com/version: "<VERSION>" 
# (...)
spec: 
  template:
    metadata:
      labels:
        tags.datadoghq.com/env: "<ENV>"
        tags.datadoghq.com/service: "<SERVICE>"
        tags.datadoghq.com/version: "<VERSION>" 
    containers:
    - # (...)
      env:
        - name: DD_ENV
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/env']
        - name: DD_SERVICE
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/service']
        - name: DD_VERSION
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/version']
```

Vous pouvez également utiliser les variables d'environnement des attributs de ressource OpenTelemetry pour définir les tags `env`, `service` et `version` :

```yaml
  containers:
  -  ...
     env:
         - name: OTEL_RESOURCE_ATTRIBUTES
           value: "service.name=<SERVICE>,service.version=<VERSION>,deployment.environment.name=<ENV>"
         - name: OTEL_SERVICE_NAME
           value: "<SERVICE>"
```
<div class="alert alert-danger">La <code>OTEL_SERVICE_NAME</code> la variable d'environnement a priorité sur le <code>service.name</code> attribut dans la <code>OTEL_RESOURCE_ATTRIBUTES</code> variable d'environnement.</div>

Ces étiquettes couvrent les métriques CPU, mémoire, réseau et disque de Kubernetes, ainsi que le taguage général des conteneurs et la collecte des logs. Ces étiquettes sont également utilisées par le Cluster Agent et pour les [Kubernetes State Metrics][3] qu'il rapporte.

##### Configuration partielle {#partial-configuration}

###### Gestion globale de l'environnement {#global-env-handling}
Si votre cluster Kubernetes est entièrement constitué d'un seul environnement, par exemple uniquement des nœuds et des charges de travail `env:production`, vous pouvez le fournir à la configuration de votre Agent plutôt que de taguer chaque charge de travail individuellement.

Avec le Datadog Operator :

```yaml
#(...)
spec:
  global:
    tags:
      - "env:<ENV>"
```

Avec le chart Helm Datadog :

```yaml
datadog:
  #(...)
  tags:
    - "env:<ENV>"
```

Cela établit ce tag au niveau du host, dont héritent toutes vos données associées à chaque host. Ceci est également appliqué à toutes les [Kubernetes State Metrics][3] et constitue le `env` par défaut sur vos spans APM. Soyez prudent avec ces tags : si un tag `env` global est défini et qu'un tag *différent* `env` est défini sur votre pod, les données de ce pod contiennent **les deux** tags `env`.

###### Métriques au niveau du pod {#pod-level-metrics}

Les variables d'environnement `DD_ENV`, `DD_SERVICE` et `DD_VERSION` ne sont requises que si vous utilisez l'APM dans vos applications ; sinon, vous pouvez les omettre. Ajoutez les étiquettes standard suivantes (`tags.datadoghq.com`) à la spécification du pod et, éventuellement, à la charge de travail parente, telle qu'un Deployment, un StatefulSet ou un Job :

```yaml
template:
  metadata:
    labels:
      tags.datadoghq.com/env: "<ENV>"
      tags.datadoghq.com/service: "<SERVICE>"
      tags.datadoghq.com/version: "<VERSION>" 
```

Si vous avez plusieurs conteneurs par pod, vous pouvez spécifier des étiquettes standard pour chaque conteneur :

```yaml
tags.datadoghq.com/<CONTAINER_NAME>.env
tags.datadoghq.com/<CONTAINER_NAME>.service
tags.datadoghq.com/<CONTAINER_NAME>.version 
```

###### SDK Datadog et client StatsD {#datadog-sdk-and-statsd-client}

Pour configurer les variables d'environnement du [SDK Datadog][5] et du [client StatsD][6], utilisez l'[API descendante de Kubernetes][2] au format ci-dessous :

```yaml
containers:
-  ...
    env:
        - name: DD_ENV
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/env']
        - name: DD_SERVICE
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/service']
        - name: DD_VERSION
          valueFrom:
            fieldRef:
              fieldPath: metadata.labels['tags.datadoghq.com/version'] 
```

[1]: /fr/agent/cluster_agent/admission_controller/
[2]: https://kubernetes.io/docs/tasks/inject-data-application/downward-api-volume-expose-pod-information/#capabilities-of-the-downward-api
[3]: /fr/integrations/kubernetes_state_core/?tab=helm#data-collected
[4]: https://github.com/DataDog/integrations-core/blob/master/kubernetes_state/datadog_checks/kubernetes_state/data/conf.yaml.example
[5]: /fr/tracing/send_traces/
[6]: /fr/integrations/statsd/

{{% /tab %}}

{{% tab "Docker" %}}
##### Configuration complète {#full-configuration-1}

Définissez les variables d'environnement `DD_ENV`, `DD_SERVICE` et `DD_VERSION` ainsi que les étiquettes Docker correspondantes pour votre conteneur afin de bénéficier de toutes les fonctionnalités de l'Unified Service Tagging.

Les valeurs pour `service` et `version` peuvent être fournies dans le Dockerfile :

```yaml
ENV DD_SERVICE <SERVICE>
ENV DD_VERSION <VERSION> 

LABEL com.datadoghq.tags.service="<SERVICE>"
LABEL com.datadoghq.tags.version="<VERSION>" 
```

Comme `env` est probablement déterminé au moment du déploiement, vous pouvez injecter la variable d'environnement et ajouter l'étiquette plus tard :

```shell
docker run -e DD_ENV=<ENV> -l com.datadoghq.tags.env=<ENV> ...
```

Vous pouvez également préférer tout définir au moment du déploiement :

```shell
docker run -e DD_ENV="<ENV>" \
           -e DD_SERVICE="<SERVICE>" \
           -e DD_VERSION="<VERSION>" \ 
           -l com.datadoghq.tags.env="<ENV>" \
           -l com.datadoghq.tags.service="<SERVICE>" \
           -l com.datadoghq.tags.version="<VERSION>" \ 
           ...
```

##### Configuration partielle {#partial-configuration-1}

Si votre service n'a pas besoin des variables d'environnement Datadog (par exemple, s'il s'agit d'un logiciel tiers comme Redis, PostgreSQL ou NGINX, ou d'une application non suivie par l'APM), vous pouvez utiliser les étiquettes Docker :

```yaml
com.datadoghq.tags.env
com.datadoghq.tags.service
com.datadoghq.tags.version 
```

Comme expliqué dans la configuration complète, ces étiquettes peuvent être définies dans un Dockerfile ou en tant qu'arguments pour lancer le conteneur.

{{% /tab %}}

{{% tab "ECS" %}}

<div class="alert alert-danger">
Sur ECS Fargate, avec Fluent Bit ou FireLens, le marquage de service unifié n'est disponible que pour les métriques et les traces, pas pour la collecte de logs.
</div>

##### Configuration complète {#full-configuration-2}

Définissez les variables d'environnement `DD_ENV`, `DD_SERVICE` et `DD_VERSION` (facultative avec le marquage de version automatique) ainsi que les étiquettes Docker correspondantes dans l'environnement d'exécution du conteneur de chaque service afin de bénéficier de l'ensemble des fonctionnalités du marquage de service unifié. Par exemple, vous pouvez définir toute cette configuration à un seul endroit via votre définition de tâche ECS :

```
"environment": [
  {
    "name": "DD_ENV",
    "value": "<ENV>"
  },
  {
    "name": "DD_SERVICE",
    "value": "<SERVICE>"
  },
  {
    "name": "DD_VERSION",
    "value": "<VERSION>"
  }
   
],
"dockerLabels": {
  "com.datadoghq.tags.env": "<ENV>",
  "com.datadoghq.tags.service": "<SERVICE>",
  "com.datadoghq.tags.version": "<VERSION>"
}
```
<div class="alert alert-danger">
Sur ECS Fargate, vous devez ajouter ces tags à votre conteneur d'application, <strong>pas</strong> au conteneur Datadog Agent.
</div>

##### Configuration partielle {#partial-configuration-2}

Si votre service n'a pas besoin des variables d'environnement Datadog (par exemple, s'il s'agit d'un logiciel tiers comme Redis, PostgreSQL ou NGINX, ou d'une application non suivie par l'APM), vous pouvez utiliser les étiquettes Docker dans votre définition de tâche ECS :

```
"dockerLabels": {
  "com.datadoghq.tags.env": "<ENV>",
  "com.datadoghq.tags.service": "<SERVICE>",
  "com.datadoghq.tags.version": "<VERSION>"
}
```

{{% /tab %}}
{{% /tabs %}}

##### Marquage de version automatique pour les données APM dans les environnements conteneurisés {#automatic-version-tagging-for-apm-data-in-containerized-environments}

<div class="alert alert-info">Cette fonctionnalité n'est activée que pour les données d'<a href="/tracing/">Application Performance Monitoring (APM)</a>.</div>

Vous pouvez utiliser le tag `version` dans l'APM pour [surveiller les déploiements][18] et identifier les déploiements de code défectueux grâce à [Automatic Faulty Deployment Detection][19].

Pour les données APM, Datadog définit le tag `version` pour vous dans l'ordre de priorité suivant. Si vous définissez manuellement `version`, Datadog ne remplace pas votre valeur `version`.

| Priorité         | Valeur de version |
|--------------|------------|
| 1    |  {your version value}       |
| 2   | {image_tag}_{first_7_digits_of_git_commit_sha}       |
| 3         |  {image_tag} ou {first_7_digits_of_git_commit_sha} si une seule est disponible      |

Prérequis : 
- Datadog Agent version 7.52.0 ou ultérieure
- Si vos services s'exécutent dans un environnement conteneurisé et que `image_tag` suffit pour suivre les déploiements de nouvelles versions, aucune configuration supplémentaire n'est nécessaire.
- Si vos services ne s'exécutent pas dans un environnement conteneurisé, ou pour inclure le SHA Git, [intégrez les informations Git dans vos artefacts de build][20].

### Environnement non conteneurisé {#non-containerized-environment}

Selon la manière dont vous construisez et déployez les binaires ou exécutables de vos services, vous pouvez disposer de plusieurs options pour définir les variables d'environnement. Comme vous pouvez exécuter un ou plusieurs services par host, Datadog recommande de limiter ces variables d'environnement à un seul processus.

Pour former un point de configuration unique pour toute la télémétrie émise directement depuis l'exécution de vos services pour les [traces][8], les [logs][9], les [ressources RUM][10], les [tests Synthetics][11], les [métriques StatsD][12] ou les métriques système, vous pouvez soit :

1. Exportez les variables d'environnement dans la commande de votre exécutable :

   ```
   DD_ENV=<env> DD_SERVICE=<service> DD_VERSION=<version> /bin/my-service
   ```

2. Ou utilisez [Chef][13], [Ansible][14] ou un autre outil d'orchestration pour remplir le fichier de configuration systemd ou initd d'un service avec les variables d'environnement `DD`. Lorsque le processus de service démarre, il a accès à ces variables.

   {{< tabs >}}
   {{% tab "Traces" %}}

   Lors de la configuration de vos traces pour le marquage de service unifié :

   1. Configurez le [SDK Datadog][1] avec `DD_ENV` pour garder la définition de `env` au plus près de l'application qui génère les traces. Cette méthode permet au tag `env` d'être extrait automatiquement d'un tag dans les métadonnées du span.

   2. Configurez les spans avec `DD_VERSION` pour ajouter la version à tous les spans qui relèvent du service appartenant au SDK (généralement `DD_SERVICE`). Cela signifie que si votre service crée des spans avec le nom d'un service externe, ces spans ne reçoivent pas `version` comme tag.

      Tant que la version est présente dans les spans, elle est ajoutée aux métriques de trace générées à partir de ces spans. La version peut être ajoutée manuellement dans le code ou automatiquement par le SDK Datadog. Une fois configurées, ces variables sont utilisées par l'APM et les [clients DogStatsD][2] pour taguer les données de trace et les métriques StatsD avec `env`, `service` et `version`. Si cette fonctionnalité est activée, le SDK Datadog injecte également les valeurs de ces variables dans vos logs.

      **Remarque** : il ne peut y avoir qu'**un seul service par span**. Les métriques de trace ont généralement un seul service également. Cependant, si vous avez un service différent défini dans les tags de vos hosts, ce tag de service configuré apparaît sur toutes les métriques de trace émises depuis ce host.

[1]: /fr/tracing/setup/
[2]: /fr/extend/dogstatsd/
   {{% /tab %}}

   {{% tab "Logs" %}}

   Si vous utilisez [les logs et les traces connectés][1], activez l'injection automatique de logs si elle est prise en charge par votre SDK Datadog. Ensuite, le SDK Datadog injecte automatiquement `env`, `service` et `version` dans vos logs, éliminant ainsi la configuration manuelle de ces champs ailleurs.

[1]: /fr/tracing/other_telemetry/connect_logs_and_traces/
   {{% /tab %}}

   {{% tab "RUM et Session Replay" %}}

   Si vous utilisez [RUM et les traces connectés][1], spécifiez l'application de navigateur dans le champ `service`, définissez l'environnement dans le champ `env` et listez les versions dans le champ `version` de votre fichier d'initialisation.

   Lorsque vous [créez une application RUM][2], confirmez les noms `env` et `service`.


[1]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[2]: /fr/real_user_monitoring/setup/install/?platform=browser
   {{% /tab %}}

   {{% tab "Modifier une variable globale" %}}

   Si vous utilisez [les tests de navigateur Synthetic et les traces connectés][1], spécifiez une URL vers laquelle envoyer les en-têtes dans la section {{< ui >}}APM Integration for Browser Tests{{< /ui >}} de la [page Integration Settings][2].

   Vous pouvez utiliser `*` pour les caractères génériques, par exemple : `https://*.datadoghq.com`.

[1]: /fr/synthetics/apm/
[2]: https://app.datadoghq.com/synthetics/settings/integrations
   {{% /tab %}}

   {{% tab "Custom Metrics" %}}

   Les tags sont ajoutés en mode ajout seul pour les [métriques StatsD personnalisées][1]. Par exemple, si vous avez deux valeurs différentes pour `env`, les métriques sont taguées avec les deux environnements. Il n'existe aucun ordre selon lequel un tag remplace un autre portant le même nom.

   Si votre service a accès à `DD_ENV`, `DD_SERVICE` et `DD_VERSION`, le client DogStatsD ajoute automatiquement les tags correspondants à vos métriques personnalisées.

   **Remarque** : les clients Datadog DogStatsD pour .NET et PHP ne prennent pas en charge cette fonctionnalité.

[1]: /fr/metrics/
   {{% /tab %}}

   {{% tab "Métriques système" %}}

   Vous pouvez ajouter des tags `env` et `service` à vos métriques d'infrastructure. Dans les contextes non conteneurisés, le taguage des métriques de service est configuré au niveau de l'Agent.

   Comme cette configuration ne change pas à chaque invocation du processus d'un service, l'ajout de `version` n'est pas recommandé.

#### Un seul service par host {#single-service-per-host}

Définissez la configuration suivante dans le [fichier de configuration principal][1] de l'Agent :

```yaml
env: <ENV>
tags:
  - service:<SERVICE>
```

Cette configuration garantit que `env` et `service` sont tagués de manière cohérente pour toutes les données émises par l'Agent.

#### Plusieurs services par host {#multiple-services-per-host}

Définissez la configuration suivante dans le [fichier de configuration principal][1] de l'Agent :

```yaml
env: <ENV>
```

Pour obtenir des tags `service` uniques sur les métriques de CPU, de mémoire et d'E/S disque au niveau du processus, configurez un [process check][2] dans le dossier de configuration de l'Agent (par exemple, dans le dossier `conf.d` sous `process.d/conf.yaml`) :

```yaml
init_config:
instances:
    - name: web-app
      search_string: ["/bin/web-app"]
      exact_match: false
      service: web-app
    - name: nginx
      search_string: ["nginx"]
      exact_match: false
      service: nginx-web-app
```

**Remarque** : Si vous avez déjà un tag `service` défini globalement dans le fichier de configuration principal de votre Agent, les métriques de processus sont taguées avec deux services. Comme cela peut prêter à confusion lors de l'interprétation des métriques, il est recommandé de configurer le tag `service` uniquement dans la configuration de la vérification des processus.

[1]: /fr/agent/configuration/agent-configuration-files
[2]: /fr/integrations/process
    {{% /tab %}}
    {{< /tabs >}}

### Environnement Serverless {#serverless-environment}

Pour plus d'informations sur les fonctions AWS Lambda, consultez [comment connecter votre télémétrie Lambda à l'aide de tags][15].

### OpenTelemetry {#opentelemetry}

Lorsque vous utilisez OpenTelemetry, associez les [attributs de ressource][16] suivants aux conventions Datadog correspondantes :

| Convention OpenTelemetry | Convention Datadog |
| --- | --- |
| `deployment.environment` <sup>1</sup>  | `env` |
| `deployment.environment.name` <sup>2</sup> | `env` |
| `service.name` | `service` |
| `service.version` | `version` |

1 : `deployment.environment` est obsolète au profit de `deployment.environment.name` dans les [conventions sémantiques OpenTelemetry v1.27.0][17].  
2 : `deployment.environment.name` est pris en charge dans Datadog Agent 7.58.0+, Datadog Exporter v0.110.0+ et l'ingestion OTLP de Datadog.

<div class="alert alert-danger">Les variables d'environnement spécifiques à Datadog telles que <code>DD_SERVICE</code>, <code>DD_ENV</code> ou <code>DD_VERSION</code> ne sont pas prises en charge nativement dans votre configuration OpenTelemetry.</div>

{{< tabs >}}
{{% tab "Avec des variables d'environnement" %}}

Pour définir des attributs de ressource à l'aide de variables d'environnement, définissez `OTEL_RESOURCE_ATTRIBUTES` avec les valeurs appropriées :

```shell
export OTEL_RESOURCE_ATTRIBUTES="service.name=my-service,deployment.environment.name=production,service.version=1.2.3"
```

{{% /tab %}}

{{% tab "SDK" %}}

Pour définir des attributs de ressource dans le code de votre application, créez un `Resource` avec les attributs souhaités et associez-le à votre `TracerProvider`.

Voici un exemple utilisant Python :

```python
from opentelemetry.sdk.resources import Resource
from opentelemetry.sdk.trace import TracerProvider

resource = Resource(attributes={
   "service.name": "<SERVICE>",
   "deployment.environment.name": "<ENV>",
   "service.version": "<VERSION>"
})
tracer_provider = TracerProvider(resource=resource)
```

{{% /tab %}}

{{% tab "Collector" %}}

Pour définir les attributs de ressource à partir de l'OpenTelemetry Collector, utilisez le [transform processor][100] dans votre fichier de configuration du Collector. Le transform processor modifie les attributs avant que le Collector n'exporte la télémétrie :

```yaml
processors:
  transform:
    trace_statements:
      - context: resource
        statements:
          - set(attributes["service.name"], "my-service")
          - set(attributes["deployment.environment.name"], "production")
          - set(attributes["service.version"], "1.2.3")
...
```

[100]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/transformprocessor

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/getting_started/tagging/
[2]: /fr/agent/docker/integrations/?tab=docker
[3]: /fr/getting_started/agent
[4]: /fr/tracing/setup
[5]: /fr/getting_started/tagging/assigning_tags?tab=noncontainerizedenvironments
[6]: /fr/getting_started/agent/autodiscovery
[7]: /fr/agent/docker/?tab=standard#optional-collection-agents
[8]: /fr/getting_started/tracing/
[9]: /fr/getting_started/logs/
[10]: /fr/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/
[11]: /fr/getting_started/synthetics/
[12]: /fr/integrations/statsd/
[13]: https://www.chef.io/
[14]: https://www.ansible.com/
[15]: /fr/serverless/configuration/#connect-telemetry-using-tags
[16]: https://opentelemetry.io/docs/languages/js/resources/
[17]: https://github.com/open-telemetry/semantic-conventions/releases/tag/v1.27.0
[18]: /fr/tracing/services/deployment_tracking/
[19]: /fr/watchdog/faulty_deployment_detection/
[20]: /fr/integrations/guide/source-code-integration/?tab=go#embed-git-information-in-your-build-artifacts
[21]: /fr/containers/docker/log
[22]: /fr/containers/kubernetes/log