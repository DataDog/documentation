---
description: Suivez l'utilisation du quota GPU par équipes et files d'attente, identifiez
  les types de GPU sursouscrits et comprenez pourquoi certaines charges de travail
  sont en attente ou expulsées.
further_reading:
- link: /gpu_monitoring/setup
  tag: Documentation
  text: Configurez GPU Monitoring
- link: /gpu_monitoring/explorer
  tag: Documentation
  text: Analysez votre parc de GPU avec GPU Monitoring Explorer
- link: /gpu_monitoring
  tag: Documentation
  text: En savoir plus sur ce que propose GPU Monitoring
title: Planifiez la capacité GPU avec la surveillance GPU
---
{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-capacity-planning/" >}}
La planification de la capacité dans la surveillance GPU est en accès anticipé. Remplissez le formulaire pour demander l'accès.
{{< /callout >}}

## Présentation {#overview}

Lorsque de nombreuses équipes partagent des pools de GPU coûteux, il est difficile de voir quelles équipes sous-utilisent leurs appareils. Il est également difficile de repérer la contention des ressources et de savoir pourquoi les jobs restent en attente. La page Planification de la capacité dans la surveillance GPU offre aux équipes de plateforme et aux propriétaires de charges de travail une vue partagée du provisionnement des GPU entre les files d'attente. Aucun filtrage ou requête manuel n'est requis. Utilisez-la pour exécuter des charges de travail de manière fiable et tirer le meilleur parti de votre parc de GPU.

Avec la page Planification de la capacité, vous pouvez répondre à des questions telles que :

- **Quelles équipes ou quels projets utilisent leur quota de manière excessive ou insuffisante ?** Trouvez le quota inutilisé et réallouez la capacité de calcul de manière équitable dans toute votre organisation.
- **Quels types de GPU sont sursouscrits ?** Identifiez où la demande dépasse le quota afin de pouvoir ajouter de la capacité.
- **Quel est l'état actuel d'une charge de travail ?** Découvrez si chaque charge de travail est admise, en attente ou expulsée, et combien de GPU elle utilise.
- **Pourquoi une charge de travail est-elle retardée ou expulsée ?** Corrélez les charges de travail en attente et préemptées avec le quota et la contention dans leur file d'attente.

{{< img src="gpu_monitoring/capacity-planning-page-3.png" alt="Page Capacity Planning de GPU Monitoring affichant des graphiques sur le quota de GPU, les GPU alloués inactifs, la préemption, la couverture du parc et la saturation au-dessus d'une liste de charges de travail." style="width:100%;" >}}

## Prérequis {#prerequisites}

Pour utiliser la page Planification de la capacité, vous devez remplir les critères suivants :
- Vous avez [activé GPU Monitoring][1].
- Vous exécutez le Datadog Agent et le Cluster Agent en version 7.84.1 ou ultérieure. Pour effectuer une mise à niveau, consultez [Mettre à niveau l'Agent avec Fleet Automation][2].
- Vos charges de travail GPU s'exécutent sur Kubernetes et sont gérées par Kueue.

## Configuration {#setup}

La page Capacity Planning combine deux sources de données :

- **Métriques Kueue**, telles que le quota de GPU et l'utilisation pour chaque ClusterQueue. L'intégration Kueue collecte ces métriques.
- **Métriques de GPU Monitoring associées à des métadonnées Kueue**, telles que la charge de travail Kueue et la variante de ressource à laquelle chaque GPU est alloué. Le Cluster Agent collecte ces métadonnées.

Suivez les étapes suivantes pour collecter les deux.

### Collecter les métriques Kueue {#collect-kueue-metrics}

1. Dans la configuration de Kueue, définissez `metrics.enableClusterQueueResources: true` et redémarrez le gestionnaire de contrôleur Kueue. Kueue rapporte les métriques de quota et d'utilisation de ClusterQueue, telles que `kueue.cluster_queue.nominal_quota.gpu` et `kueue.cluster_queue.resource_usage.gpu`, uniquement lorsque ce paramètre est activé. Les graphiques de la page Capacity Planning nécessitent ces métriques.
2. Installez l'[intégration Kueue][3] et configurez la vérification Kueue en tant que vérification de cluster. Pour connaître la procédure, consultez [la documentation de l'intégration Kueue][4].
3. Confirmez que la vérification Kueue s'exécute correctement sur l'Agent assigné et rapporte les métriques de quota et d'utilisation avant de continuer. Pour connaître les étapes permettant de vérifier la découverte, la répartition et le statut de l'Agent, consultez [Dépannage des vérifications de cluster et d'endpoint][7].

### Collecter les métadonnées Kueue dans le Cluster Agent {#collect-kueue-metadata-in-the-cluster-agent}

Le Cluster Agent lit les ressources Kueue ClusterQueue, LocalQueue, ResourceFlavor et Workload. Il marque les métriques GPU avec la charge de travail, la file d'attente et la variante de ressource Kueue auxquelles chaque GPU est alloué. Pour collecter ces métadonnées, accordez au Cluster Agent un accès en lecture aux ressources Kueue, puis activez la collecte des métadonnées Kueue.

#### Accorder au Cluster Agent l'accès aux ressources Kueue {#grant-the-cluster-agent-access-to-kueue-resources}

1. Trouvez le nom du compte de service du Cluster Agent. Le nom du déploiement du Cluster Agent se termine par `-cluster-agent` :

   ```shell
   kubectl get deployments -n <DATADOG_NAMESPACE> -o custom-columns=NAME:.metadata.name,SERVICE_ACCOUNT:.spec.template.spec.serviceAccountName
   ```

2. Créez un fichier nommé `datadog-cluster-agent-kueue-rbac.yaml` avec le contenu suivant. Remplacez `<CLUSTER_AGENT_SERVICE_ACCOUNT>` par le nom du compte de service de l'étape précédente, et `<DATADOG_NAMESPACE>` par l'espace de noms où le Datadog Agent est installé.

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-cluster-agent-kueue
   rules:
     - apiGroups:
         - kueue.x-k8s.io
       resources:
         - clusterqueues
         - localqueues
         - resourceflavors
         - workloads
       verbs:
         - list
         - watch
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-cluster-agent-kueue
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-cluster-agent-kueue
   subjects:
     - kind: ServiceAccount
       name: <CLUSTER_AGENT_SERVICE_ACCOUNT>
       namespace: <DATADOG_NAMESPACE>
   ```

3. Appliquez le fichier :

   ```shell
   kubectl apply -f datadog-cluster-agent-kueue-rbac.yaml
   ```

#### Activer la collecte des métadonnées Kueue {#enable-kueue-metadata-collection}

Ces exemples activent `cluster_agent.kueue.enabled` via la variable d'environnement `DD_CLUSTER_AGENT_KUEUE_ENABLED` équivalente.

Choisissez l'onglet qui correspond à la façon dont vous gérez le Cluster Agent. Fusionnez l'exemple dans votre configuration existante, en préservant ses autres paramètres.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. Dans votre ressource `DatadogAgent`, définissez la variable d'environnement `DD_CLUSTER_AGENT_KUEUE_ENABLED` sur le Cluster Agent :

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     override:
       clusterAgent:
         env:
           - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
             value: "true"
   ```

2. Appliquez vos modifications. Le Datadog Operator redéploie le Cluster Agent avec la nouvelle configuration.

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f datadog-agent.yaml
   ```

{{% /tab %}}
{{% tab "Helm" %}}

1. Dans votre fichier `datadog-values.yaml`, définissez la variable d'environnement `DD_CLUSTER_AGENT_KUEUE_ENABLED` sur le Cluster Agent :

   ```yaml
   clusterAgent:
     env:
       - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
         value: "true"
   ```

2. Mettez à jour votre release Helm. Helm redéploie le Cluster Agent avec la nouvelle configuration.

   ```shell
   helm upgrade -n <DATADOG_NAMESPACE> -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
   ```

{{% /tab %}}
{{% tab "Manifestes Kubernetes" %}}

1. Dans votre manifeste de déploiement du Cluster Agent existant, ajoutez l'entrée suivante à la liste `env` du conteneur du Cluster Agent sous `spec.template.spec.containers` :

   ```yaml
   - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
     value: "true"
   ```

2. Appliquez le manifeste mis à jour. Remplacez `cluster-agent-deployment.yaml` par le nom de fichier de votre manifeste. Kubernetes déploie les pods du Cluster Agent mis à jour.

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f cluster-agent-deployment.yaml
   ```

{{% /tab %}}
{{< /tabs >}}

### Vérifiez la configuration {#verify-the-setup}

Une fois que les charges de travail gérées par Kueue commencent à s'exécuter sur des GPU :

1. Dans le [Metrics Explorer][6], filtrez par `kube_cluster_name` et `kueue_cluster_queue` pour le cluster et la ClusterQueue que vous avez configurés. Interrogez `kueue.cluster_queue.nominal_quota.gpu` et `kueue.cluster_queue.resource_usage.gpu`. Si l'une ou l'autre métrique ne contient aucune donnée, vérifiez la configuration de la vérification Kueue et le paramètre `metrics.enableClusterQueueResources`.
2. En utilisant les mêmes filtres, interrogez `gpu.gr_engine_active` groupé par `kueue_workload` et `kueue_resource_flavor`. Vérifiez que votre charge de travail en cours d'exécution et sa variante de ressource apparaissent. Si l'un ou l'autre est manquant, vérifiez que la collecte de métadonnées Kueue est activée. Inspectez également les logs du Cluster Agent pour détecter des erreurs d'autorisation sur les ressources `kueue.x-k8s.io`.
3. Ouvrez la [page Capacity Planning][5] et filtrez sur le même cluster et la même ClusterQueue. Vérifiez que la file d'attente et la charge de travail en cours d'exécution apparaissent.

## Explorez la page Capacity Planning {#explore-the-capacity-planning-page}

Pour commencer, accédez à la [page Capacity Planning][5] dans GPU Monitoring.

### Filtrer par équipe et par file d'attente {#filter-by-team-and-queue}

Utilisez les filtres en haut de la page pour définir le périmètre de la vue. Vous pouvez filtrer par {{< ui >}}Team{{< /ui >}}, {{< ui >}}Cluster Name{{< /ui >}}, {{< ui >}}Cluster Queue{{< /ui >}}, {{< ui >}}Resource Flavor{{< /ui >}}, {{< ui >}}Provider{{< /ui >}}, {{< ui >}}Datacenter{{< /ui >}} et {{< ui >}}Environment{{< /ui >}}. Enregistrez une vue filtrée pour y revenir plus tard.

### Quota et utilisation {#quota-and-utilization}

Les graphiques en haut de la page montrent comment le quota GPU est utilisé dans votre parc :

| Graphique | Description |
|-------|-------------|
| Quota GPU non alloué - Nombre | Nombre de GPU dans le quota qui ne sont pas utilisés, regroupés par ClusterQueue. |
| Quota GPU non alloué - Pourcentage | Pourcentage du quota GPU qui n'est pas utilisé, regroupés par ClusterQueue. |
| GPU alloués inactifs | Nombre de GPU alloués qui n'effectuent pas de travail moteur, regroupés par ClusterQueue. |
| Taux de préemption | Charges de travail expulsées par préemption par charge de travail admise, regroupées par ClusterQueue. |
| Couverture GPU du parc | Quota GPU alloué divisé en périphériques actifs, inactifs et non attribués dans tout le parc. |
| Saturation - GPU au-delà du quota | Paires ClusterQueue et ResourceFlavor classées par le nombre de GPU utilisés au-delà de leur quota nominal. |

Les files d'attente avec un quota non alloué élevé ou de nombreux GPU alloués inactifs sont des candidates à la réallocation. Les files d'attente qui dépassent systématiquement leur quota, ou qui ont un taux de préemption élevé, peuvent avoir besoin de plus de capacité.

### Files d'attente et charges de travail {#queues-and-workloads}

Le tableau en bas de page comporte deux onglets :

- {{< ui >}}Queues{{< /ui >}} : Liste chaque file d'attente avec son quota et son utilisation.
- {{< ui >}}Workloads{{< /ui >}} : Liste chaque charge de travail avec son équipe, son cluster, sa ClusterQueue, son utilisation de GPU par type de ressource et son dernier état, tel que {{< ui >}}Admitted{{< /ui >}}.

Utilisez l'onglet {{< ui >}}Workloads{{< /ui >}} pour vérifier l'état actuel d'une charge de travail et pour examiner les charges de travail en attente ou ayant été expulsées.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/gpu_monitoring/setup
[2]: /fr/agent/guide/upgrade_agent_fleet_automation/
[3]: https://app.datadoghq.com/integrations?search=kueue
[4]: /fr/integrations/kueue/
[5]: https://app.datadoghq.com/gpu-monitoring?mConfigure=false&mPage=capacity-planning
[6]: /fr/metrics/explorer/
[7]: /fr/containers/troubleshooting/cluster-and-endpoint-checks/