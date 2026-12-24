---
description: Installez et configurez le Datadog Agent sur des clusters Kubernetes
  comportant à la fois des nœuds Linux et Windows à l'aide du Datadog Operator ou
  de Helm.
further_reading:
- link: /containers/kubernetes/installation
  tag: Documentation
  text: Installer le Datadog Agent sur Kubernetes
- link: /containers/datadog_operator/datadog_agent_profiles
  tag: Documentation
  text: Profils du Datadog Agent
- link: /containers/kubernetes/data_collected
  tag: Documentation
  text: Données Kubernetes recueillies
- link: /containers/datadog_operator/config
  tag: Documentation
  text: Options de configuration du Datadog Operator
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#all-configuration-options
  tag: Code source
  text: Chart Helm Datadog - options de configuration
title: Installer le Datadog Agent sur Kubernetes avec des nœuds Windows
---
## Présentation {#overview}

Cette page fournit des instructions sur l'installation du Datadog Agent dans un environnement Kubernetes à nœuds mixtes (Linux et Windows). Une configuration traditionnelle utilise un DaemonSet pour déployer le Node Agent une fois par nœud dans le cluster. Un cluster à nœuds mixtes nécessite deux DaemonSets, car les Node Agents Linux et Windows ont besoin de structures de pod différentes.

Dans cette configuration, vous avez toujours besoin d'un seul déploiement du Cluster Agent sur les nœuds Linux pour la surveillance au niveau du cluster. Les Node Agents Windows et Linux communiquent tous deux avec ce Cluster Agent. L'image de conteneur du Datadog Agent est une image multi-architecture ; la même image peut donc être déployée sur des nœuds Linux et Windows. Datadog recommande de conserver vos Agents Linux, Agents Windows et Cluster Agents à la même version pour une compatibilité optimale.

L'Agent sur les nœuds Windows prend en charge la surveillance de l'infrastructure, la collecte de logs et l'APM. Cependant, l'injection de bibliothèque APM avec Single Step Instrumentation (SSI) n'est pas prise en charge sur les nœuds Windows.

Pour une installation sur des clusters uniquement Linux, consultez [Installer le Datadog Agent sur Kubernetes][1].

## Installation {#installation}

Choisissez l'une des méthodes d'installation suivantes :

- [Datadog Operator][2] (recommandé) : un [opérateur][3] Kubernetes que vous pouvez utiliser pour déployer le Datadog Agent sur Kubernetes. Dans une configuration à nœuds mixtes, l'Operator utilise `DatadogAgentProfiles` (DAPs) pour gérer les ressources pour chaque type de nœud. Nécessite l'Operator `1.30.0` ou une version ultérieure.
- [Helm][4] : le chart Helm nécessite deux releases Helm distinctes qui coordonnent certains de leurs composants. Les releases reposent sur les configurations Helm `targetSystem` et `existingClusterAgent`.

### Prérequis {#prerequisites}

Nécessite [Helm][4] et la [CLI kubectl][5].

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. **Ajouter le dépôt Helm Datadog**

   Exécutez :
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Installer le Datadog Operator**

   Pour installer le Datadog Operator dans votre namespace actuel avec `DatadogAgentProfiles` activé, exécutez :
   ```shell
   helm install datadog-operator datadog/datadog-operator \
     --set datadogAgentProfile.enabled=true \
     --set datadogCRDs.crds.datadogAgentProfiles=true
   ```

3. **Créer un Secret Kubernetes**

   Exécutez :
   ```shell
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```
   - Remplacez `<DATADOG_API_KEY>` par votre [clé d'API Datadog][1].

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Helm" %}}

1. **Ajouter le dépôt Helm Datadog**

   Exécutez :
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Créer un Secret Kubernetes**

   Comme cette configuration utilise deux releases Helm, stockez un jeton alphanumérique de 32 caractères dans le Secret. Les Agents partagent ce jeton commun pour communiquer avec le Cluster Agent.

   Exécutez :
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal "api-key=<DATADOG_API_KEY>" \
     --from-literal "token=<32_ALPHANUMERIC_CHARACTERS>"
   ```
   - Remplacez `<DATADOG_API_KEY>` par votre [clé d'API Datadog][1].
   - Remplacez `<32_ALPHANUMERIC_CHARACTERS>` par un jeton alphanumérique de 32 caractères de votre choix.

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

### Déployer l'Agent {#deploy-the-agent}

Les exemples suivants utilisent le Secret `datadog-secret` créé dans la section précédente pour la clé d'API. Dans les exemples, remplacez :

- `<CLUSTER_NAME>` par un nom pour votre cluster, ou omettez-le pour utiliser la [détection automatique du nom de cluster Kubernetes][6].
- `<DATADOG_SITE>` par votre [site Datadog][7]. Votre site est {{< region-param key="dd_site" code="true" >}}. (Assurez-vous que le bon SITE est sélectionné à droite.)

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Avec le Datadog Operator, vous utilisez la ressource `DatadogAgentProfile` pour gérer plusieurs configurations `DaemonSet` pour vos nœuds distincts. Vous gérez deux fichiers : une configuration de base `DatadogAgent` (`datadog-agent.yaml`) pour les nœuds Linux, et une `DatadogAgentProfile` pour les nœuds Windows (`datadog-agent-windows.yaml`).

1. **Configurer `datadog-agent.yaml`**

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
     override:
       clusterAgent:
         nodeSelector:
           kubernetes.io/os: linux
   ```

2. **Déployer l'Agent avec `datadog-agent.yaml`**

   Exécutez :
   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

   Cette commande déploie la configuration `DatadogAgent`, que le Datadog Operator utilise pour déployer votre Cluster Agent, l'Agent de base et toutes leurs dépendances.

3. **Configurer `datadog-agent-windows.yaml`**

   Créez un fichier, `datadog-agent-windows.yaml`, qui contient :
   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: datadog-windows
     annotations:
       agent.datadoghq.com/cluster-provider: windows
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: kubernetes.io/os
           operator: In
           values:
             - windows
     config: {}
   ```

   Le profil reflète les configurations telles que la clé d'API, le nom du cluster et d'autres paramètres globaux, fonctionnalités et remplacements de la `DatadogAgent` de base. Le profil définit également le [fournisseur de cluster Datadog Operator][1] sur `windows` pour déployer les pods à partir de ce profil avec la syntaxe Windows. Enfin, il utilise l'affinité de nœud Kubernetes pour cibler les nœuds Windows en fonction de l'étiquette de nœud `kubernetes.io/os: windows`.
   
   Pour fournir des remplacements spécifiques à l'Agent Windows, utilisez les champs `config.override.nodeAgent.*`. Pour obtenir la liste des options, consultez les [paramètres pris en charge][2]. Sinon, laissez `config` sous forme d'objet vide (`{}`).

4. **Déployer le profil avec `datadog-agent-windows.yaml`**

   Exécutez :
   ```shell
   kubectl apply -f datadog-agent-windows.yaml
   ```

   Cette commande déploie la configuration `DatadogAgentProfile`, que le Datadog Operator utilise pour mettre à jour l'affinité de nœud des ressources précédentes et déployer l'Agent Windows avec sa configuration.

Vous pouvez apporter des modifications à la `DatadogAgent` de base, comme l'ajout de règles de marquage ou l'activation de la collecte de logs. L'Operator applique automatiquement ces modifications aux pods Windows. Effectuez tous les remplacements propres aux pods Windows dans le `DatadogAgentProfile`.

[1]: /fr/containers/datadog_operator/providers/
[2]: /fr/containers/datadog_operator/datadog_agent_profiles/#supported-settings
{{% /tab %}}
{{% tab "Helm" %}}

Avec Helm, vous gérez deux fichiers de configuration Helm et deux releases. Les étapes suivantes utilisent les noms de fichier `datadog-values-linux.yaml` et `datadog-values-windows.yaml`, ainsi que les noms de release `datadog-agent` et `datadog-windows-agent`.

1. **Configurer `datadog-values-linux.yaml`**

   Créez un fichier, `datadog-values-linux.yaml`, contenant :
   ```yaml
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>

   clusterAgent:
     tokenExistingSecret: datadog-secret
   ```

2. **Déployer l'Agent Linux avec `datadog-values-linux.yaml`**

   Exécutez :
   ```shell
   helm install datadog-agent -f datadog-values-linux.yaml datadog/datadog
   ```

   Cette commande déploie votre Agent pour les nœuds Linux, le Cluster Agent et toute définition de ressource personnalisée (CRD) supplémentaire pour la configuration Datadog.

3. **Configurer `datadog-values-windows.yaml`**

   Créez un fichier, `datadog-values-windows.yaml`, contenant :
   ```yaml
   targetSystem: windows
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>
     operator:
       enabled: false
       
   existingClusterAgent:
     join: true
     serviceName: "datadog-agent-cluster-agent"
     tokenSecretName: "datadog-secret"

   datadog-instrumentation-crd:
     crds:
       datadogInstrumentations: false
   ```

   Cette configuration définit `targetSystem: windows` et utilise les paramètres `existingClusterAgent` pour correspondre au même jeton et au même Service créés par la release Helm Linux. Ajustez ces valeurs si votre Secret de jeton ou le nom de votre release Helm diffère. Elle désactive également l'Operator et la CRD `DatadogInstrumentation` dans la release Windows.

4. **Déployer l'Agent Windows avec `datadog-values-windows.yaml`**

   Exécutez :
   ```shell
   helm install datadog-windows-agent -f datadog-values-windows.yaml datadog/datadog
   ```

   Cette commande déploie votre Agent pour les nœuds Windows et le lie à la release Helm existante.

Apportez toute modification supplémentaire dans le fichier de configuration Helm respectif et mettez à niveau la release Helm correspondante.

{{% /tab %}}
{{< /tabs >}}

#### Confirmer l'installation de l'Agent {#confirm-agent-installation}

Vérifiez que les pods d'Agent corrects apparaissent sur vos nœuds respectifs avec la commande `kubectl get pods -o wide` pour obtenir un résultat tel que :

```shell
NAME                                           READY   STATUS    RESTARTS   AGE   IP               NODE
datadog-agent-48fls                            3/3     Running   0          5m    192.168.83.3     example-linux-0001
datadog-agent-9nxzl                            3/3     Running   0          5m    192.168.49.126   example-linux-0002
datadog-agent-cluster-agent-7c65cf7744-vfghx   1/1     Running   0          5m    192.168.91.210   example-linux-0001
datadog-agent-operator-85c6899c5c-mpfhr        1/1     Running   0          5m    192.168.73.108   example-linux-0002
datadog-windows-agent-5pl4c                    2/2     Running   0          4m    192.168.159.24   example-windows-0001
```

Exécutez `kubectl exec <AGENT_POD> -- agent status` pour afficher les informations de diagnostic de vos pods Linux et Windows. Dans la sortie, confirmez les éléments suivants :
- Les vérifications du collecteur `kubelet` et `orchestrator_pod` indiquent `[OK]`.
- La connexion au `Datadog Cluster Agent` est réussie.
- Le Forwarder `API Keys status` est valide.

Vous pouvez également vérifier que les pods de l'Agent apparaissent sur la page [Containers][8] dans Datadog.

### Désinstallation {#uninstall}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```shell
kubectl delete datadogagentprofile datadog-windows
kubectl delete datadogagent datadog
helm delete datadog-operator
```

Ces commandes suppriment toutes les ressources Kubernetes créées par l'installation du Datadog Operator et le déploiement du Datadog Agent.
{{% /tab %}}
{{% tab "Helm" %}}
```shell
helm uninstall datadog-agent
helm uninstall datadog-windows-agent
{{% /tab %}}
{{< /tabs >}}

## Options de configuration limitées pour les déploiements Windows {#limited-configuration-options-for-windows-deployments}

Le déploiement de l'Agent sur les nœuds Windows avec la seule ressource `DatadogAgent` n'est pas pris en charge.

Certaines options de configuration ne sont pas disponibles sur Windows. Les options suivantes ne sont pas prises en charge :

| Fonctionnalité | Raison |
| ------- | ------ |
| PID du host dans le Node Agent | Les conteneurs Windows ne prennent pas en charge le PID du host. |
| Mise en réseau du host dans le Node Agent | Les conteneurs Windows ne prennent pas en charge la mise en réseau du host. |
| Sockets de domaine Unix (UDS) pour DogStatsD et APM | Windows ne prend pas en charge les sockets Unix. Utilisez plutôt les ports du host. |
| Collecte de processus en direct | L'Agent ne peut pas accéder aux processus du host ou d'autres conteneurs. |
| Fonctionnalités de System Probe, telles que la définition de profils seccomp, OOM Kill, Universal Service Monitoring et les vérifications basées sur eBPF | System Probe n'est pas disponible pour Windows. |
| Admission Controller et injection de bibliothèque (SSI) | Single Step Instrumentation et l'APM Admission Controller ne sont pas pris en charge sur les pods Windows. Pour les pods Windows avec APM activé, installez le traceur et [configurez-le manuellement via TCP ou l'adresse IP du host][9], ou utilisez la [communication basée sur les services Kubernetes][10]. |

## Données collectées {#data-collected}

Sur les nœuds Windows, l'Agent rapporte un sous-ensemble des métriques Kubernetes et de conteneur. Pour la liste complète des métriques Kubernetes et des métriques de conteneur génériques, consultez [Données Kubernetes collectées][11] et [Métriques de conteneur][12]. L'Agent rapporte les métriques suivantes pour les conteneurs Windows.

### Métriques de conteneur {#container-metrics}

- `container.cpu.limit`
- `container.cpu.system`
- `container.cpu.usage`
- `container.cpu.user`
- `container.io.read`
- `container.io.read.operations`
- `container.io.write`
- `container.io.write.operations`
- `container.memory.commit`
- `container.memory.commit.peak`
- `container.memory.limit`
- `container.memory.usage`
- `container.memory.working_set`
- `container.net.rcvd`
- `container.net.sent`
- `container.uptime`

### Métriques du Kubelet {#kubelet-metrics}

- `kubernetes.apiserver.certificate.expiration.count`
- `kubernetes.apiserver.certificate.expiration.sum`
- `kubernetes.containers.restarts`
- `kubernetes.containers.running`
- `kubernetes.cpu.requests`
- `kubernetes.ephemeral_storage.usage`
- `kubernetes.filesystem.usage`
- `kubernetes.filesystem.usage_pct`
- `kubernetes.go_goroutines`
- `kubernetes.go_threads`
- `kubernetes.kubelet.check`
- `kubernetes.kubelet.check.device-plugin`
- `kubernetes.kubelet.check.log`
- `kubernetes.kubelet.check.ping`
- `kubernetes.kubelet.check.syncloop`
- `kubernetes.kubelet.container.log_filesystem.used_bytes`
- `kubernetes.kubelet.containers_per_pod.count`
- `kubernetes.kubelet.containers_per_pod.sum`
- `kubernetes.kubelet.cpu_manager.pinning_errors_total`
- `kubernetes.kubelet.cpu_manager.pinning_requests_total`
- `kubernetes.kubelet.pleg.discard_events`
- `kubernetes.kubelet.pleg.last_seen`
- `kubernetes.kubelet.pleg.relist_duration.count`
- `kubernetes.kubelet.pleg.relist_duration.sum`
- `kubernetes.kubelet.pleg.relist_interval.count`
- `kubernetes.kubelet.pleg.relist_interval.sum`
- `kubernetes.kubelet.pod.start.duration.count`
- `kubernetes.kubelet.pod.start.duration.sum`
- `kubernetes.kubelet.pod.worker.duration.count`
- `kubernetes.kubelet.pod.worker.duration.sum`
- `kubernetes.kubelet.pod.worker.start.duration.count`
- `kubernetes.kubelet.pod.worker.start.duration.sum`
- `kubernetes.kubelet.runtime.errors`
- `kubernetes.kubelet.runtime.operations`
- `kubernetes.kubelet.runtime.operations.duration.count`
- `kubernetes.kubelet.runtime.operations.duration.sum`
- `kubernetes.liveness_probe.failure.total`
- `kubernetes.liveness_probe.success.total`
- `kubernetes.memory.limits`
- `kubernetes.memory.requests`
- `kubernetes.memory.working_set`
- `kubernetes.node.filesystem.usage`
- `kubernetes.node.filesystem.usage_pct`
- `kubernetes.node.image.filesystem.usage`
- `kubernetes.node.image.filesystem.usage_pct`
- `kubernetes.pod.scheduled_time_to_ready`
- `kubernetes.pod.scheduled_time_to_running`
- `kubernetes.pods.expired`
- `kubernetes.pods.running`
- `kubernetes.readiness_probe.failure.total`
- `kubernetes.readiness_probe.success.total`
- `kubernetes.rest.client.latency.count`
- `kubernetes.rest.client.latency.sum`
- `kubernetes.rest.client.requests`
- `kubernetes.slis.kubernetes_healthcheck`
- `kubernetes.slis.kubernetes_healthchecks_total`
- `kubernetes.startup_probe.failure.total`
- `kubernetes.startup_probe.success.total`

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/containers/kubernetes/installation
[2]: /fr/containers/datadog_operator
[3]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[4]: https://helm.sh
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[6]: /fr/containers/guide/kubernetes-cluster-name-detection
[7]: /fr/getting_started/site
[8]: https://app.datadoghq.com/containers
[9]: /fr/containers/kubernetes/apm/?tab=tcp#configure-your-application-pods-to-submit-traces-to-datadog-agent
[10]: /fr/tracing/guide/setting_up_apm_with_kubernetes_service/
[11]: /fr/containers/kubernetes/data_collected/
[12]: /fr/integrations/container/#data-collected