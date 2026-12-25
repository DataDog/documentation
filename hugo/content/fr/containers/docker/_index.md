---
aliases:
- /fr/guides/basic_agent_usage/docker/
- /fr/agent/docker
- /fr/agent/basic_agent_usage/docker/
- /fr/integrations/docker_daemon/
- /fr/docker/
description: Installer et configurer le Datadog Agent pour les conteneurs Docker et
  les environnements d'exécution de conteneurs
further_reading:
- link: https://app.datadoghq.com/release-notes?category=Container%20Monitoring
  tag: Notes de version
  text: Découvrez les dernières versions de Datadog Containers ! (Connexion à l'application
    requise).
- link: /agent/docker/log/
  tag: Documentation
  text: Recueillir les logs de votre application
- link: /agent/docker/apm/
  tag: Documentation
  text: Recueillir les traces de votre application
- link: /agent/docker/prometheus/
  tag: Documentation
  text: Recueillez vos métriques Prometheus
- link: /agent/docker/integrations/
  tag: Documentation
  text: Collecter automatiquement les métriques et les logs de votre application
- link: /agent/guide/autodiscovery-management/
  tag: Documentation
  text: Limitez la collecte de données à un sous-ensemble de conteneurs
- link: /agent/docker/tag/
  tag: Documentation
  text: Attribuez des tags à toutes les données envoyées par un conteneur
- link: https://learn.datadoghq.com/courses/agent-on-docker
  tag: Centre d'apprentissage
  text: L'Agent sur Docker
title: Docker Agent pour Docker, containerd et Podman
---
## Présentation {#overview}

Le Datadog Docker Agent est une version du [Datadog Agent][1] qui prend en charge les runtimes Docker, containerd et Podman. Pour les versions de Docker prises en charge, consultez [Plateformes prises en charge][2].

## Installer le Datadog Docker Agent {#install-the-datadog-docker-agent}
Suivez le [flux d'installation intégré dans Datadog][3]. Il s'agit du flux recommandé, qui vous aide à créer votre commande `docker run` avec votre clé d'API, les configurations minimales requises et des options pour diverses fonctionnalités Datadog.

{{< img src="/agent/basic_agent_usage/agent_install_docker.png" alt="Étapes d'installation intégrées à l'application pour le Datadog Agent sur Docker." style="width:90%;">}}

## Exécuter manuellement le Datadog Docker Agent {#manually-run-the-datadog-docker-agent}

Le flux Fleet Automation aide à configurer votre conteneur Datadog Agent avec les instructions recommandées par Datadog. Pour configurer cela manuellement, consultez les exemples ci-dessous.

Utilisez la commande suivante pour exécuter l'Agent en tant que conteneur Docker une fois sur chaque host que vous souhaitez surveiller. Remplacez `<DATADOG_API_KEY>` par votre clé d'API Datadog et `<DATADOG_SITE>` par {{< region-param key=dd_site code="true" >}}.

{{< tabs >}}
{{% tab "Linux" %}}

```shell
docker run -d --cgroupns host --pid host --name dd-agent \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -v /proc/:/host/proc/:ro \
  -v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
  -e DD_SITE=<DATADOG_SITE> \
  -e DD_API_KEY=<DATADOG_API_KEY> \
  registry.datadoghq.com/agent:7
```
{{% /tab %}}
{{% tab "Windows" %}}
Le Datadog Agent est pris en charge sur Windows Server 2019 (LTSC) et Windows Server 2022 (LTSC). La commande PowerShell suivante exécute le conteneur Datadog Agent :

```powershell
docker run -d --name dd-agent `
  -v \\.\pipe\docker_engine:\\.\pipe\docker_engine `
  -e DD_SITE=<DATADOG_SITE> `
  -e DD_API_KEY=<DATADOG_API_KEY> `
  registry.datadoghq.com/agent:7
```
{{% /tab %}}
{{< /tabs >}}

**Remarque** : pour Docker Compose, consultez [Compose et le Datadog Agent][4]. Pour déployer l'Agent dans Podman, consultez les instructions dans [Utilisation de l'intégration Docker avec le runtime de conteneur Podman][5].

## Intégrations {#integrations}

Une fois le Datadog Docker Agent opérationnel, vous pouvez [configurer les intégrations Datadog][6] pour collecter automatiquement les métriques et les logs de vos conteneurs d'application. Le [Container Autodiscovery][7] de Datadog vous permet de définir une configuration de monitoring pour les ressources dynamiques dans les systèmes conteneurisés.

## Options de configuration pour le Datadog Docker Agent {#configuration-options-for-the-datadog-docker-agent}

### Registres de conteneurs {#container-registries}

Les images sont disponibles pour les architectures x86 64 bits et Arm v8. Datadog publie des images de conteneur sur le Datadog Container Registry, Google Artifact Registry (GAR), Amazon ECR, Azure ACR et Docker Hub :

{{% container-images-table %}}

Par défaut, les instructions ci-dessus récupèrent l'image depuis le Datadog Container Registry (`registry.datadoghq.com`). Si vous utilisez ce registre, assurez-vous que votre pare-feu autorise le trafic vers `us-docker.pkg.dev/datadog-prod/public-images`, car le registre peut rediriger les requêtes vers cette URL.

<div class="alert alert-warning">Docker Hub est soumis à des limites de taux de pull d'images. Si vous n'êtes pas client Docker Hub, Datadog vous recommande de mettre à jour votre configuration pour récupérer l'image depuis un autre registre. Pour obtenir des instructions, consultez <a href="/agent/guide/changing_container_registry">Modification de votre registre de conteneur</a>.</div>

### Variables d'environnement {#environment-variables}

Dans un environnement non conteneurisé, les options de configuration du Datadog Agent sont définies dans [`datadog.yaml`][8]. Pour le Datadog Docker Agent, vous pouvez définir des options de configuration `datadog.yaml` via des variables d'environnement.

#### Options globales {#global-options}

`DD_API_KEY`
: Votre clé d'API Datadog (**requise**).

`DD_ENV`
: Définit le tag `env` global pour toutes les données émises.

`DD_HOSTNAME`
: Nom de host à utiliser pour les métriques (si l'autodétection échoue).

`DD_HOSTNAME_FILE`
: Dans certains environnements, l'autodétection du nom de host n'est pas adéquate et vous ne pouvez pas définir la valeur avec des variables d'environnement. Dans ces cas, vous pouvez utiliser un fichier sur le host pour fournir une valeur appropriée. Si `DD_HOSTNAME` est défini sur une valeur non vide, cette option est ignorée.

`DD_TAGS`
: Tags de host séparés par des espaces. Par exemple: `key1:value1 key2:value2`.

`DD_SITE`
: site Datadog de destination pour vos métriques, traces et logs. Définissez votre site Datadog sur : `{{< region-param key="dd_site" >}}`. Defaults to `datadoghq.com`.

`DD_DD_URL`
: Paramètre optionnel pour remplacer l'URL de soumission des métriques.

`DD_URL` (6.36+/7.36+)
: Alias pour `DD_DD_URL`. Ignoré si `DD_DD_URL` est déjà défini.

`DD_CHECK_RUNNERS`
: L'Agent exécute toutes les vérifications simultanément par défaut (valeur par défaut = `4` exécuteurs). Pour exécuter les vérifications séquentiellement, réglez la valeur sur `1`. Si vous devez effectuer un nombre élevé de vérifications (ou des vérifications lentes), le composant `collector-queue` peut prendre du retard et échouer au contrôle de santé. Vous pouvez augmenter le nombre d'exécuteurs pour effectuer des vérifications en parallèle.

`DD_APM_ENABLED`
: Active la collecte de traces. La valeur par défaut est `true`. Pour plus d'informations sur les autres variables d'environnement liées à la collecte de traces, consultez [Tracer les applications Docker][9].

`DD_LOGS_CONFIG_EXPECTED_TAGS_DURATION`
: Dans certains environnements, les premiers logs provenant des hosts peuvent ne pas inclure les tags appropriés. Si des tags manquent dans les logs des nouveaux hosts, ajoutez cette variable d'environnement et définissez-la sur `"10m"`.

#### Paramètres de proxy {#proxy-settings}

À partir de l'Agent v6.4.0 (et de la v6.5.0 pour le Trace Agent), vous pouvez remplacer les paramètres de proxy de l'Agent avec les variables d'environnement suivantes :

`DD_PROXY_HTTP`
: Une URL HTTP à utiliser comme proxy pour les requêtes `http`.

`DD_PROXY_HTTPS`
: Une URL HTTPS à utiliser comme proxy pour les requêtes `https`.

`DD_PROXY_NO_PROXY`
: Une liste d'URL séparées par des espaces pour lesquelles aucun proxy ne doit être utilisé.

Pour plus d'informations sur les paramètres de proxy, consultez la [documentation du proxy de l'Agent v6][10].

#### Agents de collecte optionnels {#optional-collection-agents}

Les Agents de collecte optionnels sont désactivés par défaut pour des raisons de sécurité ou de performance. Utilisez ces variables d'environnement pour les activer :

`DD_APM_NON_LOCAL_TRAFFIC`
: Autorisez le trafic non local lors du [traçage depuis d'autres conteneurs][11].

`DD_LOGS_ENABLED`
: Activez la [collecte de logs][12] avec l'Agent de logs.

`DD_PROCESS_CONFIG_PROCESS_COLLECTION_ENABLED`
: Activez la [collecte de processus en temps réel][13] avec le Process Agent. La [vue des conteneurs en temps réel][14] est déjà activée par défaut si le socket Docker est disponible.

#### DogStatsD (métriques personnalisées) {#dogstatsd-custom-metrics}

Envoyez des métriques personnalisées avec [le protocole StatsD][15] :

`DD_DOGSTATSD_NON_LOCAL_TRAFFIC`
: Écoutez les paquets DogStatsD provenant d'autres conteneurs (requis pour envoyer des métriques personnalisées).

`DD_HISTOGRAM_PERCENTILES`
: Les percentiles d'histogramme à calculer (séparés par des espaces). La valeur par défaut est `0.95`.

`DD_HISTOGRAM_AGGREGATES`
: Les agrégats d'histogramme à calculer (séparés par des espaces). La valeur par défaut est `"max median avg count"`.

`DD_DOGSTATSD_SOCKET`
: Chemin vers le socket Unix à écouter. Doit se trouver dans un volume monté `rw`.

`DD_DOGSTATSD_ORIGIN_DETECTION`
: Activez la détection des conteneurs et l'attribution de tags à ceux-ci pour les métriques des sockets UNIX.

`DD_DOGSTATSD_TAGS`
: Tags supplémentaires à ajouter à toutes les métriques, tous les événements et tous les checks de service reçus par ce serveur DogStatsD. Par exemple: `"env:golden group:retrievers"`.

`DD_USE_DOGSTATSD`
: Activez ou désactivez l'envoi de métriques personnalisées depuis la bibliothèque DogStatsD.
En savoir plus sur [DogStatsD via des sockets de domaine Unix][16].

#### Attribution de tags {#tagging}

Pour suivre les bonnes pratiques, Datadog recommande d'utiliser le [tagging unifié des services][17] pour attribuer des tags.

Datadog collecte automatiquement les tags courants depuis Docker, Kubernetes, ECS, Swarm, Mesos, Nomad et Rancher. Pour extraire encore plus de tags, utilisez les options suivantes :

`DD_CONTAINER_LABELS_AS_TAGS`
: Extraire les labels de conteneur. Cette variable d'environnement équivaut à `DD_DOCKER_LABELS_AS_TAGS`.

`DD_CONTAINER_ENV_AS_TAGS`
: Extraire les variables d'environnement de conteneur. Cette variable d'environnement équivaut à `DD_DOCKER_ENV_AS_TAGS`.

`DD_COLLECT_EC2_TAGS`
: Extraire des tags EC2 personnalisés sans utiliser l'intégration AWS.

Consultez la documentation sur l'[extraction de tags Docker][18] pour en savoir plus.

#### Utilisation de fichiers secrets {#using-secret-files}

Les identifiants d'intégration peuvent être stockés dans des secrets Docker ou Kubernetes et utilisés dans les modèles d'Autodiscovery. Pour en savoir plus, consultez la documentation sur la [gestion des secrets][19].

#### Ignorer les conteneurs {#ignore-containers}

Exclure les conteneurs de la collecte de logs, de la collecte de métriques et de l'Autodiscovery. Datadog exclut les conteneurs Kubernetes et OpenShift `pause` par défaut. Ces listes d'inclusion et d'exclusion s'appliquent uniquement à l'Autodiscovery ; les traces et DogStatsD ne sont pas affectés. La valeur de ces variables d'environnement prend en charge les expressions régulières.

`DD_CONTAINER_INCLUDE`
: Liste d'autorisation des conteneurs à inclure (séparés par des espaces). Utilisez `.*` pour tout inclure. Par exemple: `"image:image_name_1 image:image_name_2"`, `image:.*`  Lorsque vous utilisez des ImageStreams dans des environnements OpenShift, utilisez le nom du conteneur au lieu de l'image. Par exemple: `"name:container_name_1 name:container_name_2"`, `name:.*`

`DD_CONTAINER_EXCLUDE`
: Liste de blocage des conteneurs à exclure (séparés par des espaces). Utilisez `.*` pour tout exclure. Par exemple: `"image:image_name_3 image:image_name_4"`, `image:.*` (**Remarque**: Cette variable n'est prise en compte que pour l'Autodiscovery.)

`DD_CONTAINER_INCLUDE_METRICS`
: Liste d'autorisation des conteneurs dont vous souhaitez inclure les métriques.

`DD_CONTAINER_EXCLUDE_METRICS`
: Liste de blocage des conteneurs dont vous souhaitez exclure les métriques.

`DD_CONTAINER_INCLUDE_LOGS`
: Liste d'autorisation des conteneurs dont vous souhaitez inclure les logs.

`DD_CONTAINER_EXCLUDE_LOGS`
: Liste de blocage des conteneurs dont vous souhaitez exclure les logs.

`DD_AC_INCLUDE`
: **Obsolète**. Liste d'autorisation des conteneurs à inclure (séparés par des espaces). Utilisez `.*` pour tout inclure. Par exemple: `"image:image_name_1 image:image_name_2"`, `image:.*`

`DD_AC_EXCLUDE`
: **Obsolète**. Liste de blocage des conteneurs à exclure (séparés par des espaces). Utilisez `.*` pour tout exclure. Par exemple : `"image:image_name_3 image:image_name_4"`, `image:.*` (**Remarque** : cette variable n'est prise en compte que pour l'Autodiscovery.)

Des exemples supplémentaires sont disponibles sur la page [Gestion de la découverte de conteneurs][20].

**Remarque** : les métriques `kubernetes.containers.running`, `kubernetes.pods.running`, `docker.containers.running`, `.stopped`, `.running.total` et `.stopped.total` ne sont pas affectées par ces paramètres. Tous les conteneurs sont comptabilisés. Cela n'affecte pas votre facturation par conteneur.

**Remarque** : lors de l'utilisation de containerd, il est possible d'ignorer des conteneurs par espace de noms en utilisant `DD_CONTAINERD_NAMESPACES` et `DD_CONTAINERD_EXCLUDE_NAMESPACES`. Il s'agit dans les deux cas d'une liste d'espaces de noms séparés par des espaces. Lorsque `DD_CONTAINERD_NAMESPACES` est défini, l'Agent rapporte les données des conteneurs appartenant à un espace de noms présent dans la liste. Lorsque `DD_CONTAINERD_EXCLUDE_NAMESPACES` est défini, l'Agent rapporte les données de tous les conteneurs à l'exception de ceux appartenant à un espace de noms de la liste.

#### Autodiscovery {#autodiscovery}

`DD_LISTENERS`
: écouteurs d'Autodiscovery à exécuter.

`DD_EXTRA_LISTENERS`
: écouteurs d'Autodiscovery supplémentaires à exécuter. Ils sont ajoutés en plus des variables définies dans la section `listeners` du fichier de configuration `datadog.yaml`.

`DD_CONFIG_PROVIDERS`
: fournisseurs que l'Agent doit appeler pour collecter les configurations des checks. Le fournisseur par défaut est `docker`. Le fournisseur Docker gère les modèles intégrés dans les labels de conteneur.

`DD_EXTRA_CONFIG_PROVIDERS`
: fournisseurs de configuration d'Autodiscovery supplémentaires à utiliser. Ils sont ajoutés en plus des variables définies dans la section `config_providers` du fichier de configuration `datadog.yaml`.

#### Divers {#miscellaneous}

`DD_PROCESS_AGENT_CONTAINER_SOURCE`
: remplace la détection automatique de la source du conteneur pour forcer une source unique. par ex. `"docker"`, `"ecs_fargate"`, `"kubelet"`. Ceci n'est plus nécessaire depuis l'Agent v7.35.0.

`DD_HEALTH_PORT`
: Définissez cette valeur sur `5555` pour exposer la vérification de l'état de santé de l'Agent sur le port `5555`.

## Commandes{#commands}

Consultez les [guides des commandes de l'Agent][21] pour découvrir toutes les commandes du Docker Agent.

## Données collectées {#data-collected}

### Métriques {#metrics}

Par défaut, le Docker Agent collecte des métriques à l'aide des checks de base suivants. Pour recueillir des métriques provenant d'autres technologies, consultez la section [Integrations](#integrations).

| Check       | Métriques       |
| ----------- | ------------- |
| Conteneur   | [Métriques][22] |
| CPU         | [Système][23]  |
| Disque      | [Disque][24]    |
| Docker      | [Docker][25]  |
| Descripteur de fichier | [Système][23]  |
| E/S         | [Système][23]  |
| Charge      | [Système][23]  |
| Mémoire     | [Système][23]  |
| Réseau      | [Réseau][26] |
| NTP         | [NTP][27]     |
| Durée de fonctionnement | [Système][23]  |

### Événements {#events}

Le Docker Agent envoie des événements à Datadog lorsqu'un Agent est démarré ou redémarré.

### Checks de service {#service-checks}

**datadog.agent.up** <br>
Renvoie `CRITICAL` si l'Agent ne parvient pas à se connecter à Datadog ; sinon, renvoie `OK`.

**datadog.agent.check_status** <br>
Renvoie `CRITICAL` si un check de l'Agent ne parvient pas à envoyer des métriques à Datadog ; sinon, renvoie `OK`.

## Désinstaller l'instrumentation APM en une étape {#uninstall-single-step-apm-instrumentation}

Si vous avez installé le Docker Agent de Datadog avec l'instrumentation APM en une étape et que vous souhaitez désinstaller l'Agent, vous devez [exécuter des commandes supplémentaires][28] pour désinstaller l'instrumentation APM.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/
[2]: /fr/agent/supported_platforms/?tab=cloudandcontainers
[3]: https://app.datadoghq.com/account/settings/agent/latest?platform=docker
[4]: /fr/containers/guide/compose-and-the-datadog-agent/
[5]: /fr/containers/guide/podman-support-with-docker-integration/
[6]: /fr/containers/docker/integrations/
[7]: /fr/getting_started/containers/autodiscovery
[8]: /fr/agent/configuration/agent-configuration-files/#agent-main-configuration-file
[9]: /fr/containers/docker/apm/
[10]: /fr/agent/configuration/proxy/#agent-v6
[11]: /fr/containers/docker/apm/?tab=linux#tracing-from-other-containers
[12]: /fr/containers/docker/log/
[13]: /fr/infrastructure/process/
[14]: /fr/infrastructure/livecontainers/
[15]: /fr/extend/dogstatsd/
[16]: /fr/extend/dogstatsd/unix_socket/
[17]: /fr/getting_started/tagging/unified_service_tagging/?tab=docker
[18]: /fr/containers/docker/tag
[19]: /fr/agent/configuration/secrets-management/?tab=linux
[20]: /fr/containers/guide/container-discovery-management/?tab=containerizedagent
[21]: /fr/agent/configuration/agent-commands/
[22]: /fr/integrations/container/
[23]: /fr/integrations/system/#metrics
[24]: /fr/integrations/disk/#metrics
[25]: /fr/containers/docker/data_collected/#metrics
[26]: /fr/integrations/network/#metrics
[27]: /fr/integrations/ntp/#metrics
[28]: /fr/tracing/trace_collection/automatic_instrumentation/single-step-apm/docker/#remove-single-step-apm-instrumentation-from-your-agent