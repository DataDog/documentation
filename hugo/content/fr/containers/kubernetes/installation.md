---
aliases:
- /fr/agent/kubernetes/daemonset_setup
- /fr/agent/kubernetes/helm
- /fr/agent/kubernetes/installation
description: Installer et configurer le Datadog Agent sur Kubernetes à l'aide du Datadog
  Operator, de Helm ou de kubectl
further_reading:
- link: /agent/kubernetes/configuration
  tag: Documentation
  text: Configurer davantage le Datadog Agent sur Kubernetes
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#all-configuration-options
  tag: Code source
  text: Chart Helm Datadog - toutes les options de configuration
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#upgrading
  tag: Code source
  text: Mise à niveau de Helm Datadog
title: Installer le Datadog Agent sur Kubernetes
---
## Présentation {#overview}

Cette page fournit des instructions sur l'installation du Datadog Agent dans un environnement Kubernetes.

Pour obtenir de la documentation et des exemples dédiés aux principales distributions Kubernetes, notamment AWS Elastic Kubernetes Service (EKS), Azure Kubernetes Service (AKS), Google Kubernetes Engine (GKE), Red Hat OpenShift, Rancher et Oracle Container Engine for Kubernetes (OKE), consultez [Distributions Kubernetes][1]. Pour les clusters Kubernetes à nœuds mixtes (Linux et Windows), consultez [Installer le Datadog Agent sur Kubernetes avec des nœuds Windows][27].

Pour obtenir de la documentation et des exemples dédiés à la surveillance du plan de contrôle Kubernetes, consultez [Surveillance du plan de contrôle Kubernetes][2].

### Versions minimales de Kubernetes et du Datadog Agent {#minimum-kubernetes-and-datadog-agent-versions}

Certaines fonctionnalités liées aux versions ultérieures de Kubernetes nécessitent une version minimale du Datadog Agent.

| Version Kubernetes | Version de l'Agent | Version du Cluster Agent | Raison                                                                         |
| ------------------ | ------------- | --------------------- | ------------------------------------------------------------------------------ |
| 1.16.0+            | 7.19.0+       | 1.9.0+                | Obsolescence des métriques Kubelet                                                    |
| 1.21.0+            | 7.36.0+       | 1.20.0+               | Obsolescence des ressources Kubernetes                                                |
| 1.22.0+            | 7.37.0+       | 7.37.0+               | Prend en charge le jeton de compte de service dynamique                                         |
| 1.25.0+            | 7.40.0+       | 7.40.0+               | Prend en charge le groupe d'API `v1`                                                        |
| 1.33.0+            | 7.67.0+       | 7.67.0+               | Corrige les incompatibilités avec Kubernetes `AllocatedResources` dans la sortie `/pods` |

Pour une compatibilité optimale, Datadog recommande de maintenir votre Cluster Agent et votre Agent sur des versions correspondantes.

## Installation {#installation}

Utilisez la page [Installation sur Kubernetes][16] dans Datadog pour vous guider tout au long du processus d'installation.

1. **Sélectionner la méthode d'installation**

   Choisissez l'une des méthodes d'installation suivantes :

   - [Datadog Operator][9] (recommandé) : un [opérateur][10] Kubernetes que vous pouvez utiliser pour déployer le Datadog Agent sur Kubernetes et OpenShift. Il signale le statut de déploiement, l'état de santé et les erreurs dans le statut de sa ressource personnalisée, et il limite le risque de mauvaise configuration grâce à des options de configuration de plus haut niveau.
   - [Helm][11]
   - Installation manuelle. Consultez [Installer et configurer manuellement le Datadog Agent avec un DaemonSet][12]
  
<div class="alert alert-info">Si vous prévoyez d'implémenter l'APM avec <a href="/containers/kubernetes/apm">Single Step Instrumentation (SSI)</a> dans votre environnement Kubernetes, installez le Datadog Agent dans son propre namespace. SSI n'instrumente pas les pods situés dans le même namespace que le Datadog Agent.</div>

{{< tabs >}}
{{% tab "Datadog Operator" %}}
<div class="alert alert-info">Nécessite <a href="https://helm.sh">Helm</a> et la <a href="https://kubernetes.io/docs/tasks/tools/#kubectl">CLI kubectl</a>.</div>

2. **Installer le Datadog Operator**

   Pour installer le Datadog Operator dans votre namespace actuel, exécutez :
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm install datadog-operator datadog/datadog-operator
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```
   - Remplacez `<DATADOG_API_KEY>` par votre [clé d'API Datadog][1].

3. **Configurer `datadog-agent.yaml`**

   Créez un fichier, `datadog-agent.yaml`, qui contient :
   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     global:
       clusterName: <CLUSTER_NAME>
       site: <DATADOG_SITE>
       credentials:
         apiSecret:
           secretName: datadog-secret
           keyName: api-key
   ```
   - Remplacez `<CLUSTER_NAME>` par un nom pour votre cluster. 
   - Remplacez `<DATADOG_SITE>` par votre [site Datadog][2]. Votre site est {{< region-param key="dd_site" code="true" >}}. (Assurez-vous que le SITE correct est sélectionné sur la droite.)

4. **Déployer l'Agent avec le fichier de configuration ci-dessus**

   Exécutez :
   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /fr/getting_started/site
{{% /tab %}}
{{% tab "Helm" %}}
<div class="alert alert-info">Nécessite <a href="https://helm.sh">Helm</a>.</div>

2. **Ajouter le dépôt Helm Datadog**

   Exécutez :
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```

   - Remplacez `<DATADOG_API_KEY>` par votre [clé d'API Datadog][1].

3. **Configurer `datadog-values.yaml`**

   Créez un fichier, `datadog-values.yaml`, qui contient :
   ```yaml
   datadog:
    apiKeyExistingSecret: datadog-secret
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
   ```
   
   - Remplacez `<CLUSTER_NAME>` par un nom pour votre cluster.
   - Remplacez `<DATADOG_SITE>` par votre [site Datadog][2]. Votre site est {{< region-param key="dd_site" code="true" >}}. (Assurez-vous que le bon SITE est sélectionné à droite.)

4. **Déployer l'Agent avec le fichier de configuration ci-dessus**

   Exécutez :

   ```shell
   helm install datadog-agent -f datadog-values.yaml datadog/datadog
   ```

[1]: https://app.datadoghq.com/organization-settings/api-keys
[2]: /fr/getting_started/site

{{% /tab %}}
{{< /tabs >}}

5. **Confirmer l'installation de l'Agent**

   Vérifiez que les pods de l'Agent (marqués avec `app.kubernetes.io/component:agent`) apparaissent sur la page [Containers][13] dans Datadog. Les pods de l'Agent sont détectés quelques minutes après le déploiement.

<div class="alert alert-info">

<code>&lt;CLUSTER_NAME&gt;</code> vous permet de définir le périmètre des hôtes et des Cluster Checks. Ce nom unique doit être composé de jetons séparés par des points et respecter les restrictions suivantes :
<ul>
  <li/>Doit uniquement contenir des lettres minuscules, des chiffres et des traits d'union
  <li/>Doit commencer par une lettre
  <li/>Doit se terminer par un chiffre ou une lettre
  <li/>Doit comporter 80 caractères ou moins
</ul>
</div>

### Installation sans privilèges {#unprivileged-installation}

Pour effectuer une installation sans privilèges, ajoutez le `securityContext` suivant à votre configuration en fonction des `<USER_ID>` et `<GROUP ID>` souhaités :

- Remplacez `<USER_ID>` par l'UID pour exécuter le Datadog Agent. Datadog recommande de définir cette valeur sur `100` pour l'utilisateur `dd-agent` préexistant [pour Datadog Agent v7.48+][26].
- Remplacez `<GROUP_ID>` par l'ID de groupe qui possède le socket Docker ou containerd.

Cela définit le `securityContext` au niveau du pod pour l'Agent.

{{< tabs >}}
{{% tab "Datadog Operator" %}}
Pour effectuer une installation sans privilèges, ajoutez ce qui suit dans `datadog-agent.yaml` :

{{< highlight yaml "hl_lines=14-19" >}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  override:
    nodeAgent:
      securityContext:
        runAsUser:  <USER_ID>
        supplementalGroups:
          - <GROUP_ID>
{{< /highlight >}}

Ensuite, déployez l'Agent :

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}
Pour effectuer une installation sans privilèges, ajoutez ce qui suit dans votre fichier `datadog-values.yaml` :

{{< highlight yaml "hl_lines=5-8" >}}
datadog:
  apiKeyExistingSecret: datadog-secret
  clusterName: <CLUSTER_NAME>
  site: <DATADOG_SITE>
  securityContext:
    runAsUser: <USER_ID>
    supplementalGroups:
      - <GROUP_ID>
{{< /highlight >}}

Ensuite, déployez l'Agent :

```shell
helm install datadog-agent -f datadog-values.yaml datadog/datadog
```

{{% /tab %}}
{{< /tabs >}}

### Registres de conteneurs {#container-registries}

Datadog publie des images de conteneur sur le Datadog Container Registry, Google Artifact Registry (GAR), Amazon ECR, Azure ACR et Docker Hub :

{{% container-images-table %}}

Par défaut, le chart Datadog Agent Helm détermine le registre d'images de l'Agent à partir de votre site Datadog, du type de cluster et de `registryMigrationMode`. Selon ces valeurs et les exclusions d'environnement, les images de l'Agent peuvent être extraites du Datadog Container Registry (`registry.datadoghq.com`) ou d'un registre spécifique au site. Le chart Datadog Operator est inclus par défaut en tant que dépendance du chart Datadog Agent Helm. À partir de la version 2.19.0 du chart Datadog Operator, lorsque vous installez l'Operator via cette dépendance, le `registryMigrationMode` du chart Datadog Agent Helm s'applique aux images de l'Agent gérées par l'Operator. Le chart Helm de l'Operator lui-même ne définit pas `registryMigrationMode` ; l'image du pod de l'Operator est contrôlée séparément par la valeur `image.repository` du chart de l'Operator.

<div class="alert alert-warning">Docker Hub est soumis à des limites de taux de pull d'images. Si vous n'êtes pas client Docker Hub, Datadog vous recommande de mettre à jour la configuration de votre Datadog Agent et de votre Cluster Agent pour effectuer le pull depuis un autre registre. Pour obtenir des instructions, consultez <a href="/agent/guide/changing_container_registry">Modification de votre registre de conteneur</a>.</div>

{{< tabs >}}
{{% tab "Datadog Operator" %}}

À partir de la version 2.19.0 du chart Datadog Operator, lorsque le Datadog Operator est installé via la dépendance du chart Datadog Agent Helm, le `registryMigrationMode` du chart Datadog Agent Helm peut utiliser `registry.datadoghq.com` pour les images de l'Agent gérées par le Datadog Operator. Les versions précédentes extrayaient les images d'Agent à partir de registres spécifiques au site (`gcr.io/datadoghq`, `eu.gcr.io/datadoghq`, `asia.gcr.io/datadoghq` ou `datadoghq.azurecr.io`). Pour continuer à utiliser les anciens registres spécifiques au site pour les images de l'Agent dans ce mode de déploiement, définissez `registryMigrationMode: ""` dans le fichier `values.yaml` de votre chart Datadog Agent Helm. Ce paramètre n'a aucun effet lorsque vous définissez explicitement un registre, et il ne s'agit pas d'un paramètre du chart Helm autonome du Datadog Operator. Pour utiliser un registre différent pour l'image du pod Operator, définissez `image.repository` dans votre `values.yaml` du chart Helm Operator.

Pour utiliser un registre de conteneurs différent, modifiez `global.registry` dans `datadog-agent.yaml`.

Par exemple, pour utiliser Amazon ECR :

{{< highlight yaml "hl_lines=8">}}
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    registry: public.ecr.aws/datadog
    site: <DATADOG_SITE>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
{{< /highlight >}}

{{% /tab %}}
{{% tab "Helm" %}}

Pour utiliser un registre de conteneurs différent, modifiez `registry` dans `datadog-values.yaml`.

Par exemple, pour utiliser Amazon ECR :

{{< highlight yaml "hl_lines=1">}}
registry: public.ecr.aws/datadog
datadog:
  apiKeyExistingSecret: datadog-secret
  site: <DATADOG_SITE>
{{< /highlight >}}

{{% /tab %}}
{{< /tabs >}}

Pour plus d'informations, consultez [Modifier votre registre de conteneurs][17].

### Désinstaller {#uninstall}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```shell
kubectl delete datadogagent datadog
helm delete datadog-operator
```

Cette commande supprime toutes les ressources Kubernetes créées par l'installation de Datadog Operator et le déploiement de Datadog Agent.
{{% /tab %}}
{{% tab "Helm" %}}

```shell
helm uninstall datadog-agent
```
{{% /tab %}}
{{< /tabs >}}

## Étapes suivantes {#next-steps}

### Surveiller votre infrastructure dans Datadog {#monitor-your-infrastructure-in-datadog}
Utilisez la page [Containers][13] pour obtenir une visibilité sur votre infrastructure de conteneurs, avec des métriques de ressources et une recherche à facettes. Pour plus d'informations sur l'utilisation de la page Containers, consultez [Containers View][14].

Utilisez la page [Container Images][18] pour obtenir des informations sur chaque image utilisée dans votre environnement. Cette page affiche également les vulnérabilités détectées dans vos images de conteneurs par [Cloud Security][19]. Pour plus d'informations sur l'utilisation de la page Container Images, consultez la [Containers Images View][20].

La section [Kubernetes][21] présente une vue d'ensemble de toutes vos ressources Kubernetes. [Orchestrator Explorer][22] vous permet de surveiller l'état des pods, des déploiements et d'autres concepts Kubernetes dans un espace de noms ou une zone de disponibilité spécifique, d'afficher les spécifications de ressources pour les pods ayant échoué au sein d'un déploiement, de corréler l'activité des nœuds avec les logs associés, et plus encore. La page [Resource Utilization][23] fournit des informations sur la manière dont vos charges de travail Kubernetes utilisent vos ressources informatiques dans l'ensemble de votre infrastructure. Pour plus d'informations sur l'utilisation de ces pages, consultez [Orchestrator Explorer][24] et [Kubernetes Resource Utilization][25].

### Activer les fonctionnalités {#enable-features}

{{< whatsnext >}}
  {{< nextlink href="/containers/kubernetes/apm">}}<u>APM pour Kubernetes</u> : Mettez en place et configurez la collecte de traces pour votre application Kubernetes.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/log">}}<u>Collecte de logs dans Kubernetes</u> : Configurez la collecte de logs dans un environnement Kubernetes.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/prometheus">}}<u>Prometheus et OpenMetrics</u> : Collectez vos métriques Prometheus et OpenMetrics exposées depuis votre application exécutée dans Kubernetes.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/control_plane">}}<u>Surveillance du plan de contrôle</u> : Surveillez le serveur API Kubernetes, le gestionnaire de contrôleur, le planificateur et etcd.{{< /nextlink >}}
  {{< nextlink href="/agent/kubernetes/configuration">}}<u>Configuration supplémentaire</u> : Collectez des événements, remplacez les paramètres de proxy, envoyez des métriques personnalisées avec DogStatsD, configurez les listes d'autorisation et de blocage de conteneurs, et consultez la liste complète des variables d'environnement disponibles.{{< /nextlink >}}
{{< /whatsnext >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/kubernetes/distributions
[2]: /fr/agent/kubernetes/control_plane
[3]: /fr/infrastructure/livecontainers/configuration/
[4]: /fr/agent/kubernetes/configuration/
[5]: /fr/agent/kubernetes/integrations/
[6]: /fr/agent/kubernetes/apm/
[7]: /fr/agent/kubernetes/log/
[9]: /fr/containers/datadog_operator
[10]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[11]: https://helm.sh
[12]: /fr/containers/guide/kubernetes_daemonset/
[13]: https://app.datadoghq.com/containers
[14]: /fr/infrastructure/containers
[15]: /fr/containers/kubernetes/apm
[16]: https://app.datadoghq.com/account/settings/agent/latest?platform=kubernetes
[17]: /fr/containers/guide/changing_container_registry/
[18]: https://app.datadoghq.com/containers/images
[19]: /fr/security/cloud_security_management
[20]: /fr/infrastructure/containers/container_images
[21]: https://app.datadoghq.com/kubernetes
[22]: https://app.datadoghq.com/orchestration/overview
[23]: https://app.datadoghq.com/orchestration/resource/pod
[24]: /fr/infrastructure/containers/orchestrator_explorer
[25]: /fr/infrastructure/containers/kubernetes_resource_utilization
[26]: /fr/data_security/kubernetes/#running-container-as-root-user
[27]: /fr/containers/guide/kubernetes-windows-deployments