---
description: Configurez le Datadog Agent et le Cluster Agent pour surveiller les GPU
  alloués via la Dynamic Resource Allocation (DRA) de Kubernetes.
further_reading:
- link: /gpu_monitoring/setup
  tag: Documentation
  text: Configurez GPU Monitoring
- link: /integrations/kubernetes_state_core/
  tag: Documentation
  text: Kubernetes State Metrics Core
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: Blog
  text: Comment la DRA de Kubernetes peut améliorer l'utilisation des GPU et réduire
    les coûts
title: Configurer la surveillance des GPU avec la Dynamic Resource Allocation
---
## Présentation {#overview}

La [Dynamic Resource Allocation][1] (DRA) permet à Kubernetes d'allouer des GPU aux charges de travail via des ResourceClaims, au lieu des ressources `nvidia.com/gpu` comptabilisées par le plugin d'appareil NVIDIA. Si vos GPU sont alloués par le [pilote NVIDIA DRA][2], effectuez les étapes de cette page en plus de la [configuration de la surveillance GPU][3].

Après la configuration, Datadog :

- Attribue les métriques GPU aux pods qui détiennent chaque appareil, afin que l'utilisation, le coût et le coût d'inactivité par pod fonctionnent sur les nœuds DRA. Cela inclut les instances MIG allouées via la DRA.
- Collecte les objets DRA depuis l'API Kubernetes (ResourceClaims, ResourceSlices et DeviceTaintRules), afin que vous puissiez suivre les demandes en attente, les appareils alloués et les appareils annoncés au planificateur.

## Prérequis {#prerequisites}

| Composant | Version minimale |
|---|---|
| Datadog Agent | 7.85.4 |
| Datadog Cluster Agent et Cluster Checks Runner | 7.85.4 |
| [Datadog Operator][4] | 1.33.0 |
| [Datadog Helm chart][5] | 3.266.0 |
| Kubernetes | 1.34 |

- La surveillance GPU est [configurée][3] sur vos nœuds GPU.
- Le pilote NVIDIA DRA est installé et alloue les GPU sur ces nœuds.
- Le [Cluster Agent][9] est activé, avec des [Cluster Checks Runners][8], pour collecter les métriques de ressources DRA (étape 2). Le Cluster Agent est activé par défaut dans le Datadog Operator et le chart Helm.

Sur Kubernetes 1.34 et versions ultérieures, le kubelet signale les allocations DRA via l'API PodResources par défaut (option d'activation de fonctionnalité `KubeletPodResourcesDynamicResources`). Aucune modification du kubelet n'est requise.

## Étape 1 : Attribuer des GPU aux pods {#step-1-attribute-gpus-to-pods}

L'Agent fait correspondre chaque appareil DRA à un GPU physique en lisant les spécifications [CDI][6] que le pilote DRA écrit dans `/var/run/cdi` sur le host.

Avec Datadog Operator 1.33.0 ou version ultérieure, ou le chart Helm Datadog 3.266.0 ou version ultérieure, l'activation de la surveillance GPU monte ce répertoire dans le conteneur de l'Agent. Aucune configuration supplémentaire n'est requise. Sur GKE Autopilot, Datadog Operator ne le monte pas, car le chemin ne figure pas dans la liste d'autorisation des charges de travail Autopilot.

Si vous déployez l'Agent avec vos propres manifestes, ou utilisez une version plus ancienne de Datadog Operator ou du chart Helm, ajoutez un volume `hostPath` en lecture seule pour `/var/run/cdi` et montez-le sur `/host/var/run/cdi` dans le conteneur `agent`.

Agent DaemonSet :

```yaml
spec:
  template:
    spec:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        - name: agent
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

Datadog Operator (surcharge `DatadogAgent`, où `containers` est une carte indexée par nom de conteneur) :

```yaml
spec:
  override:
    nodeAgent:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        agent:
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

<div class="alert alert-info">Sans accès à <code>/var/run/cdi</code>, l'Agent se rabat sur la mise en correspondance des GPU entiers à partir du nom de l'appareil DRA (<code>gpu-0</code>, <code>gpu-1</code>, ...). Dans ce mode, les instances MIG allouées via DRA ne sont pas attribuées aux pods.</div>

## Étape 2 : Collecter les métriques de ressources DRA {#step-2-collect-dra-resource-metrics}

La vérification [`kubernetes_state_core`][7] peut collecter les ResourceClaims, ResourceSlices et DeviceTaintRules. Ces collecteurs ne sont pas activés par défaut.

Pour activer la collecte DRA, ajoutez les collecteurs DRA en plus des collecteurs existants, en tant que seconde instance de vérification. Exécutez la vérification sur les [Cluster Checks Runners][8].

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Activez les Cluster Checks Runners et ajoutez la configuration avec `features.kubeStateMetricsCore.conf.configData`. Datadog Operator n'ajoute pas les paramètres de vérification de cluster à une `configData` personnalisée, donc `cluster_check: true` et `skip_leader_election: true` sont requis :

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    clusterChecks:
      enabled: true
      useClusterChecksRunners: true
    kubeStateMetricsCore:
      enabled: true
      conf:
        configData: |-
          cluster_check: true
          init_config:
          instances:
            - skip_leader_election: true  # Existing collectors
            - skip_leader_election: true
              collectors:
                - resourceclaims
                - resourceslices
                - devicetaintrules
              # Optional: only count claims that request these DeviceClasses.
              # dra_device_classes:
              #   - gpu.nvidia.com
```

Avec Datadog Operator 1.33.0 ou version ultérieure, Datadog Operator accorde au Cluster Checks Runner les autorisations `list` et `watch` sur `resourceclaims`, `resourceslices` et `devicetaintrules` lorsque le Cluster Checks Runner est en version 7.85.0 ou ultérieure.

{{% /tab %}}
{{% tab "Helm" %}}

Activez les Cluster Checks Runners et ajoutez un fichier `kubernetes_state_core.yaml` sous `clusterAgent.confd`. Ce fichier prévaut sur la configuration `kubernetes_state_core` par défaut du chart, donc `cluster_check: true` et `skip_leader_election: true` sont requis :

```yaml
datadog:
  kubeStateMetricsCore:
    useClusterCheckRunners: true
clusterChecksRunner:
  enabled: true
  image:
    tag: 7.85.4
clusterAgent:
  confd:
    kubernetes_state_core.yaml: |-
      cluster_check: true
      init_config:
      instances:
        - skip_leader_election: true  # Existing collectors
        - skip_leader_election: true
          collectors:
            - resourceclaims
            - resourceslices
            - devicetaintrules
          # Optional: only count claims that request these DeviceClasses.
          # dra_device_classes:
          #   - gpu.nvidia.com
```

Avec le chart Helm Datadog 3.266.0 ou version ultérieure, le chart accorde au Cluster Checks Runner les autorisations `list` et `watch` sur `resourceclaims`, `resourceslices` et `devicetaintrules` lorsque le Cluster Checks Runner est en version 7.85.0 ou ultérieure. Le chart n'ajoute pas les collecteurs. Définissez `clusterChecksRunner.image.tag` explicitement : l'image de runner par défaut du chart peut être antérieure à 7.85.0, et dans ce cas, la seconde instance échoue avec `resource devicetaintrules does not exist`.

{{% /tab %}}
{{% tab "Manuel (RBAC)" %}}

Si vous gérez vous-même le RBAC, accordez les autorisations `list` et `watch` sur les ressources DRA au compte de service du Cluster Checks Runner, puis ajoutez les collecteurs à votre configuration `kubernetes_state_core` comme indiqué dans les autres onglets.

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: datadog-cluster-checks-runner-dra
rules:
  - apiGroups: ["resource.k8s.io"]
    resources: ["resourceclaims", "resourceslices", "devicetaintrules"]
    verbs: ["list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: datadog-cluster-checks-runner-dra
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: datadog-cluster-checks-runner-dra
subjects:
  - kind: ServiceAccount
    name: <CLUSTER_CHECKS_RUNNER_SERVICE_ACCOUNT>
    namespace: <DATADOG_NAMESPACE>
```

{{% /tab %}}
{{< /tabs >}}

La vérification détecte quelle version de l'API DRA est fournie par le cluster et ignore tout collecteur dont le cluster ne fournit pas la ressource. Les DeviceTaintRules sont stables dans Kubernetes 1.37. Sur les versions antérieures, elles ne sont collectées que si l'option d'activation de fonctionnalité `DRADeviceTaints` et l'API alpha sont activées.

Définissez `dra_device_classes` pour ne compter que les demandes qui sollicitent les DeviceClasses listées, par exemple `gpu.nvidia.com`. S'il n'est pas défini, les demandes pour chaque pilote DRA du cluster sont comptabilisées.

## Étape 3 : Vérifier la configuration {#step-3-verify-the-setup}

1. Confirmez que l'Agent peut lire les spécifications CDI. La sortie doit lister les fichiers CDI du pilote DRA :

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <AGENT_POD_ON_A_GPU_NODE> -c agent -- ls /host/var/run/cdi
   ```

2. Confirmez que les deux instances `kubernetes_state_core` s'exécutent sans erreur. Les deux instances peuvent être réparties sur différents Cluster Checks Runners. Trouvez le runner qui héberge chaque instance :

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_AGENT_POD> -- datadog-cluster-agent clusterchecks
   ```

   Ensuite, sur chaque runner qui héberge une instance, vérifiez son état :

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_CHECKS_RUNNER_POD> -- agent status
   ```

   Dans la section `kubernetes_state_core`, chaque instance rapporte `[OK]` sans erreur.

3. Dans Datadog, confirmez que les données arrivent :

   - **Attribution aux pods** : tracez `avg:gpu.gr_engine_active{kube_cluster_name:<CLUSTER>} by {pod_name}`. Les pods qui détiennent des GPU alloués par DRA apparaissent avec leurs noms.
   - **Métriques DRA** : tracez `sum:kubernetes_state.resourceclaim.count{kube_cluster_name:<CLUSTER>} by {state}`. Les demandes apparaissent sous la forme `pending`, `allocated` ou `in_use`.

## DRA avec MIG {#dra-with-mig}

Les instances MIG allouées via DRA sont attribuées aux pods une fois l'étape 1 terminée. Chaque instance MIG indique son profil dans le tag `gpu_mig_profile`, par exemple `1g.18gb` ou `3g.71gb`. Les GPU entiers indiquent `none`.

Pour vérifier que les instances MIG sont attribuées, représentez `avg:gpu.gr_engine_active{gpu_mig_profile:*,!gpu_mig_profile:none} by {pod_name,gpu_mig_profile}` sous forme de graphique.

## Métriques DRA collectées {#collected-dra-metrics}

| Métrique | Description | Tags |
|---|---|---|
| `kubernetes_state.resourceclaim.count` | Nombre de ResourceClaims, par état. | `kube_namespace`, `resourceclaim`, `state` (`pending`, `allocated`, `in_use`) |
| `kubernetes_state.resourceclaim.pending.age` | Temps écoulé depuis la création d'une ResourceClaim en attente, en secondes. | `kube_namespace`, `resourceclaim` |
| `kubernetes_state.resourceclaim.devices.allocated` | Nombre d'appareils alloués à une ResourceClaim. | `kube_namespace`, `resourceclaim` |
| `kubernetes_state.resourceslice.devices` | Nombre d'appareils annoncés dans une ResourceSlice. | `resourceslice`, `driver`, `pool`, `node` |
| `kubernetes_state.resourceslice.capacity` | Capacité annoncée dans une ResourceSlice, par nom de capacité. | `resourceslice`, `driver`, `pool`, `node`, `capacity` |
| `kubernetes_state.dra.device_taint_rule` | DeviceTaintRules appliquées aux appareils DRA. | `devicetaintrule`, `driver`, `taint_key`, `taint_effect` |

<div class="alert alert-info"><code>kubernetes_state.resourceslice.devices</code> compte les appareils annoncés au planificateur, et non les GPU physiques. Lorsqu'un pilote annonce plusieurs partitions alternatives du même GPU, comme un GPU entier et ses profils MIG, chaque alternative est comptée.</div>

## Dépannage {#troubleshooting}

Les métriques GPU sur les nœuds DRA n'ont pas de tags de pod
: Confirmez que `/var/run/cdi` est monté (étape 1) et que l'Agent est en version 7.85.4 ou ultérieure.

La vérification `kubernetes_state_core` échoue après l'ajout des collecteurs DRA
: Le Cluster Checks Runner est antérieur à la version 7.85.0. Mettez-le à niveau ou supprimez les collecteurs DRA.

Aucune métrique `kubernetes_state.resourceclaim.*` ou `kubernetes_state.resourceslice.*`
: Vérifiez que le cluster exécute Kubernetes 1.34 ou une version ultérieure, et que le Cluster Checks Runner dispose des autorisations `list` et `watch` sur les ressources DRA. Le runner enregistre une erreur d'autorisation si ces autorisations sont manquantes.

D'autres métriques Kubernetes State ont disparu
: Une liste `collectors` personnalisée remplace la liste par défaut. Ajoutez à nouveau les collecteurs par défaut manquants à la liste.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/
[2]: https://github.com/NVIDIA/k8s-dra-driver-gpu
[3]: /fr/gpu_monitoring/setup/
[4]: https://github.com/DataDog/datadog-operator
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[6]: https://github.com/cncf-tags/container-device-interface
[7]: /fr/integrations/kubernetes_state_core/
[8]: /fr/containers/cluster_agent/clusterchecks/#cluster-check-runners
[9]: /fr/containers/cluster_agent/