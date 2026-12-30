---
description: Activez le plan de données de l'Agent, un pipeline haute performance
  qui traite le trafic DogStatsD dans le Datadog Agent avec une utilisation réduite
  du processeur et de la mémoire.
further_reading:
- link: /extend/dogstatsd/
  tag: Documentation
  text: Introduction à DogStatsD
- link: /extend/dogstatsd/high_throughput/
  tag: Documentation
  text: Envoi de grands volumes de métriques
- link: /metrics/guide/agent-side-tag-aggregation/
  tag: Documentation
  text: Agrégation de tags côté Agent
- link: /agent/architecture/
  tag: Documentation
  text: Architecture de l'Agent
title: Plan de données de l'Agent
---
{{< callout url="#" header="faux" btn_hidden="true" >}}
Le plan de données de l'Agent est en version Preview. Il est désactivé par défaut, sauf pour les déploiements listés dans <a href="#default-enablement">Activation par défaut</a>. Vous pouvez l'activer en suivant les instructions sur cette page.
{{< /callout >}}

## Présentation {#overview}

Le plan de données de l'Agent (ADP) est un pipeline de données haute performance qui s'exécute parallèlement au Datadog Agent principal. Il est conçu pour traiter des volumes élevés de télémétrie avec une utilisation du processeur et de la mémoire plus faible et plus prévisible.

L'ADP implémente uniquement le pipeline DogStatsD. Lorsque l'ADP est activé, il reçoit, agrège et transfère toutes les métriques, événements et vérifications de service DogStatsD à la place de l'Agent principal. Les métriques provenant des intégrations et des vérifications continuent d'être traitées par l'Agent principal.

L'ADP est fourni avec le Datadog Agent et ne nécessite aucune installation séparée. Vos clients, ports et sockets DogStatsD ne changent pas, et les métriques envoyées à Datadog sont les mêmes avec ou sans ADP.

## Prérequis {#prerequisites}

L'ADP nécessite la version 7.84.2 de l'Agent ou une version ultérieure.

## Activation par défaut {#default-enablement}

L'ADP est activé par défaut pour les Agents Linux déployés par le Datadog Operator lorsque le Datadog Operator est installé avec la version 2.33.0 ou ultérieure du [`datadog-operator` chart Helm][6], sur tous les sites Datadog.

L'activation par défaut s'applique uniquement lorsque `spec.features.dataPlane.enabled` n'est pas défini dans votre ressource `DatadogAgent` et que l'Agent est en version 7.84.2 ou ultérieure. Un paramètre `spec.features.dataPlane.enabled` explicite est toujours prioritaire.

Pour désactiver l'activation par défaut pour toutes les ressources `DatadogAgent` gérées par le Datadog Operator, définissez `defaultDataPlaneEnabled.linux` sur `false` dans le chart `datadog-operator`, sous `values.yaml` :

{{< code-block lang="yaml" >}}
defaultDataPlaneEnabled:
  linux: false # true (default) or false
{{< /code-block >}}

### Journal des modifications {#changelog}

| Date       | Changement | Version |
|------------|--------|---------|
| 2026-11-19 | ADP activé par défaut pour les Agents Linux gérés par le Datadog Operator sur tous les sites. | `datadog-operator` Chart Helm [2.33.0][9] |
| 2026-11-09 | ADP activé par défaut pour les Agents Linux gérés par le Datadog Operator sur les sites AP1 et AP2. | `datadog-operator` Chart Helm [2.32.0][7] |

## Activer le plan de données de l'Agent {#enable-the-agent-data-plane}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Avec la version 1.27.0 ou ultérieure du Datadog Operator, ajoutez ce qui suit à votre ressource `DatadogAgent` :

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: true
  override:
    nodeAgent:
      image:
        tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Avec la version 3.202.5 ou ultérieure du chart Helm, ajoutez ce qui suit à votre `values.yaml` :

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: true
agents:
  image:
    tag: "7.84.2" # use 7.84.2 or later
{{< /code-block >}}

{{% /tab %}}
{{% tab "Host" %}}

Ajoutez ce qui suit à votre fichier [`datadog.yaml`][1], puis [redémarrez l'Agent][2] :

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: true
{{< /code-block >}}

[1]: /fr/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /fr/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker et ECS" %}}

Définissez la variable d'environnement suivante dans le conteneur de l'Agent :

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=true
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## À quoi s'attendre {#what-to-expect}

Lorsque l'ADP est activé :

- **Un nouveau conteneur ou processus s'exécute** :
  - Dans Kubernetes, le pod de l'Agent inclut un conteneur `agent-data-plane`.
  - Dans Docker et ECS, un processus `agent-data-plane` s'exécute à l'intérieur du conteneur de l'Agent existant.
  - Sur les hôtes Linux, un service systemd `datadog-agent-data-plane` s'exécute.
  - Sur les hôtes macOS, un service launchd `agent-data-plane` s'exécute.
  - Sur les hôtes Windows, un processus `agent-data-plane` s'exécute, géré par l'Agent.
- **L'utilisation des ressources bascule vers l'ADP** : le conteneur ou processus `agent-data-plane` utilise les ressources processeur et mémoire auparavant utilisées par l'Agent principal pour DogStatsD. Comparez l'utilisation des ressources sur l'ensemble de l'Agent, et non sur un seul conteneur ou processus. Pour les charges de travail DogStatsD à haut volume, l'utilisation des ressources diminue généralement dans l'ensemble.
- **L'ADP possède son propre statut et ses propres logs** : la sortie du [statut de l'Agent][2] comporte une section **Agent Data Plane**. L'ADP écrit les logs dans `agent-data-plane.log`, dans le [répertoire des logs de l'Agent][3].
- **Certaines options de réglage de DogStatsD n'ont aucun effet** : les options telles que `dogstatsd_pipeline_count`, `dogstatsd_queue_size`, `dogstatsd_mem_based_rate_limiter` et `dogstatsd_stats_enable` sont ignorées. Pour la liste complète des options prises en charge, consultez la [référence de configuration ADP][4].

### Exécuter les commandes de débogage de DogStatsD {#run-dogstatsd-debug-commands}

Lorsque l'ADP est activé, exécutez les commandes de débogage de DogStatsD avec le binaire `agent-data-plane` au lieu du binaire `agent`. Par exemple, pour afficher les métriques les plus traitées :

{{< tabs >}}
{{% tab "Kubernetes" %}}

{{< code-block lang="shell" >}}
kubectl exec -it <AGENT_POD_NAME> -c agent-data-plane -- agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Docker" %}}

{{< code-block lang="shell" >}}
docker exec -it <AGENT_CONTAINER_NAME> agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Linux et macOS" %}}

{{< code-block lang="shell" >}}
sudo -u dd-agent /opt/datadog-agent/embedded/bin/agent-data-plane dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{% tab "Windows" %}}

Exécutez la commande suivante dans PowerShell en tant qu'administrateur :

{{< code-block lang="powershell" >}}
& "$env:ProgramFiles\Datadog\Datadog Agent\bin\agent\agent-data-plane.exe" dogstatsd stats
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

Le tableau suivant fait correspondre les commandes principales de l'Agent à leurs équivalents ADP :

| Commande principale de l'Agent                | Commande ADP                                  |
|-----------------------------------|----------------------------------------------|
| `agent dogstatsd-stats`           | `agent-data-plane dogstatsd stats`           |
| `agent dogstatsd top`             | `agent-data-plane dogstatsd top`             |
| `agent dogstatsd-capture`         | `agent-data-plane dogstatsd capture`         |
| `agent dogstatsd-replay`          | `agent-data-plane dogstatsd replay`          |
| `agent dogstatsd dump-contexts`   | `agent-data-plane dogstatsd dump-contexts`   |

La commande `agent-data-plane dogstatsd stats` est toujours disponible. Vous n'avez pas besoin d'activer `dogstatsd_stats_enable` ou de redémarrer l'Agent.

### Télémétrie de l'Agent {#agent-telemetry}

Si vous surveillez les composants internes DogStatsD de l'Agent avec l'[intégration Go-Expvar][5], les compteurs DogStatsD de l'Agent principal rapportent `0` lorsque l'ADP est activé. Ceci est normal, car l'ADP gère ce trafic à la place. Les métriques internes de l'ADP sont exposées via l'endpoint de télémétrie OpenMetrics de l'Agent (`localhost:5000/telemetry`) et sont taguées avec `emitter:agent-data-plane`. Certains noms de métriques et tags diffèrent de ceux émis par l'Agent principal.

## Exigences en matière de ressources {#resource-requirements}

L'utilisation du processeur par l'ADP évolue en fonction du nombre de paquets DogStatsD reçus par seconde. Son utilisation de la mémoire évolue en fonction du nombre de contextes actifs. Un contexte est une combinaison unique d'un nom de métrique et de son ensemble de tags. Dans Kubernetes, le conteneur `agent-data-plane` n'a par défaut aucune demande ni limite de ressources.

En fonction du nombre de paquets DogStatsD reçus par seconde, utilisez le tableau suivant pour définir les ressources du conteneur `agent-data-plane` :

| Paquets par seconde | Demande de processeur | Demande et limite de mémoire |
|--------------------|-------------|--------------------------|
| Moins de 1 000   | 150m        | 256Mi                    |
| 1 000 à 10 000    | 500m        | 2Gi                      |
| 10 000 à 50 000   | 2           | 2.5Gi                    |
| Plus de 50 000   | 2 ou plus   | 2.5Gi ou plus            |

Si vous connaissez votre nombre maximal de contextes actifs, dimensionnez la mémoire en fonction des contextes. Définissez la demande et la limite de mémoire à au moins 128 MiB plus 2,5 KiB par contexte. Par exemple, 1 000 000 de contextes nécessitent environ 2,5 Gi.

Datadog recommande de ne pas définir de limite de CPU sur le conteneur `agent-data-plane`. Le volume de trafic DogStatsD peut fluctuer, et la limitation du CPU peut entraîner la perte de paquets. Si votre cluster nécessite une limite de CPU, définissez-la bien au-dessus des pics observés.

Pour mesurer votre volume DogStatsD, utilisez les métriques suivantes provenant de l'endpoint de télémétrie [OpenMetrics](#agent-telemetry) de l'Agent (`localhost:5000/telemetry`) :

| Mesure        | Métrique                                             |
|--------------------|----------------------------------------------------|
| Paquets par seconde | `dogstatsd__udp_packets`, `dogstatsd__uds_packets` |
| Contextes actifs    | `aggregator__dogstatsd_contexts`                   |

Les métriques de paquets sont des compteurs ; représentez-les donc sous forme de taux pour obtenir le nombre de paquets par seconde. Vous pouvez également consulter le nombre de paquets dans la sortie de [Agent status][2]. Ils apparaissent dans la section **DogStatsD**, ou dans la section **Agent Data Plane** lorsque l'ADP est activé.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

{{< code-block lang="yaml" >}}
spec:
  override:
    nodeAgent:
      containers:
        agent-data-plane:
          resources:
            requests:
              cpu: 500m
              memory: 2Gi
            limits:
              memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

{{< code-block lang="yaml" >}}
agents:
  containers:
    agentDataPlane:
      resources:
        requests:
          cpu: 500m
          memory: 2Gi
        limits:
          memory: 2Gi
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

**Remarques** :
- Ces valeurs sont basées sur l'utilisation observée au sein de l'infrastructure de Datadog. Les charges de travail comportant de nombreuses métriques de distribution, une cardinalité de tags élevée ou des clients DogStatsD sans tampon peuvent nécessiter davantage de ressources.
- Ces valeurs s'appliquent uniquement au conteneur `agent-data-plane`. Dimensionnez le conteneur `agent` principal séparément.

## Désactiver Agent Data Plane {#disable-the-agent-data-plane}

La désactivation d'ADP ramène le traitement DogStatsD dans l'Agent principal. Si ADP est [activé par défaut][8] pour votre déploiement, utilisez ces paramètres pour le désactiver.

Si vous désactivez ADP en raison d'un problème, [envoyez un flare][1] au support Datadog au préalable. Le flare inclut les données de diagnostic ADP uniquement lorsque ADP est en cours d'exécution.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Définissez ce qui suit dans votre ressource `DatadogAgent` :

{{< code-block lang="yaml" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    dataPlane:
      enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "Helm" %}}

Configurez les éléments suivants dans votre `values.yaml` :

{{< code-block lang="yaml" >}}
datadog:
  dataPlane:
    enabled: false
{{< /code-block >}}

{{% /tab %}}
{{% tab "Host" %}}

Définissez les champs suivants dans votre fichier [`datadog.yaml`][1], puis [redémarrez l'Agent][2] :

{{< code-block lang="yaml" filename="datadog.yaml" >}}
data_plane:
  enabled: false
{{< /code-block >}}

[1]: /fr/agent/configuration/agent-configuration-files/#main-configuration-file
[2]: /fr/agent/configuration/agent-commands/#restart-the-agent

{{% /tab %}}
{{% tab "Docker et ECS" %}}

Définissez la variable d'environnement suivante dans le conteneur de l'Agent :

{{< code-block lang="shell" >}}
DD_DATA_PLANE_ENABLED=false
{{< /code-block >}}

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/troubleshooting/send_a_flare/
[2]: /fr/agent/configuration/agent-status-page/
[3]: /fr/agent/configuration/agent-log-files/
[4]: https://github.com/DataDog/saluki/blob/main/docs/agent-data-plane/configuration/configuration.md
[5]: /fr/integrations/go_expvar/
[6]: https://github.com/DataDog/helm-charts/tree/main/charts/datadog-operator
[7]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.32.0
[8]: #default-enablement
[9]: https://github.com/DataDog/helm-charts/releases/tag/datadog-operator-2.33.0