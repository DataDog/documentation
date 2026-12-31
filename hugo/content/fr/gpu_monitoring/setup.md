---
further_reading:
- link: /gpu_monitoring/summary
  tag: Documentation
  text: Page de résumé de GPU Monitoring
- link: /gpu_monitoring/explorer
  tag: Documentation
  text: GPU Monitoring Explorer
- link: https://www.datadoghq.com/blog/datadog-gpu-monitoring/
  tag: Blog
  text: Optimisez et dépannez votre infrastructure IA avec Datadog GPU Monitoring
title: Configurez GPU Monitoring
---
Cette page fournit des instructions pour configurer GPU Monitoring de Datadog sur votre infrastructure. Suivez les instructions de configuration qui correspondent à votre environnement d'exploitation ci-dessous.

### Prérequis {#prerequisites}

Pour commencer à utiliser GPU Monitoring de Datadog, votre environnement doit répondre aux critères suivants :

- Vous exécutez Datadog Agent sur les hosts accélérés par GPU que vous souhaitez surveiller. Si ce n'est pas le cas, consultez les guides suivants :
  - [Installer Datadog Agent sur Kubernetes][1]
  - [Installer Datadog Agent sur Docker][7]
  - [Installer Datadog Agent sur Linux non conteneurisé][8]
- Les pilotes NVIDIA sont installés sur les hosts. Si vous utilisez Kubernetes, le plugin d'appareil NVIDIA pour Kubernetes est installé ([directement][3], ou via [NVIDIA GPU Operator][4]). Si vos GPU sont plutôt alloués via Dynamic Resource Allocation (DRA), suivez également [Configurer GPU Monitoring avec Dynamic Resource Allocation][15].

#### Versions minimales requises {#minimum-version-requirements}

- **Datadog Agent** : v7.80
  - (Version recommandée : la [version la plus récente de l'Agent][2]). Datadog déconseille d'utiliser la version 7.82.0 en raison d'un bug provoquant des paniques inattendues du noyau.
- **Système d'exploitation** : Linux
- **Noyau Linux** : version 5.8 ou ultérieure
- **Pilote NVIDIA** : version 450.51

Si vous utilisez Kubernetes, les exigences supplémentaires suivantes doivent être remplies :

- [**Datadog Operator**][5] : version 1.18, _ou_ [**Datadog Helm chart**][6] : version 3.137.3
- **Kubernetes** : 1.22 avec l'API PodResources active

Si vous utilisez Google Kubernetes Engine (GKE) avec des nœuds Container-Optimized OS (COS), les exigences supplémentaires suivantes doivent être remplies :

- [**Datadog Operator**][5] : version 1.29, _ou_ [**Datadog Helm chart**][6] : version 3.231.4
- Le [provider][14] GKE COS est défini, comme indiqué dans les exemples GKE sur cette page. Ce paramètre monte les bibliothèques de pilotes NVIDIA que GKE installe sur les nœuds COS dans les conteneurs de l'Agent.

## Configuration de GPU Monitoring {#setting-up-gpu-monitoring}

La configuration de GPU Monitoring ne nécessite pas DCGM. Vous devez activer explicitement la collecte des métriques de GPU Monitoring au niveau de l'Agent. La configuration dépend de votre environnement : environnement non Kubernetes uniforme, cluster Kubernetes ou cluster mixte.

L'Agent principal collecte les métriques GPU NVIDIA standard, telles que la température et l'utilisation de la mémoire, via NVIDIA Management Library (NVML). Le module GPU Monitoring de System Probe prend en charge la correction des autorisations des appareils GPU sur GKE et collecte certaines métriques NVLink avancées.

Une fois que vous avez activé la collecte des métriques de GPU Monitoring, vous pouvez activer plusieurs intégrations pour obtenir des informations plus avancées :
- Pour les coûts cloud et les informations sur les types d'instances cloud : activez les intégrations cloud [AWS][9], [Google Cloud][10], [Azure][11] ou [Oracle][12] dans votre interface utilisateur Datadog.
- Pour des informations au niveau des processus, configurez les [Live Processes][13] de Datadog.

### Configurer GPU Monitoring dans un environnement non Kubernetes ou un cluster Kubernetes uniforme {#set-up-gpu-monitoring-on-a-non-kubernetes-environment-or-uniform-kubernetes-cluster}

Les instructions suivantes décrivent les étapes de base pour configurer GPU Monitoring dans les environnements suivants :
- Dans un cluster Kubernetes où **tous** les nœuds possèdent des périphériques GPU
- Dans un environnement non-Kubernetes, tel que Docker ou Linux non conteneurisé.

{{< tabs >}}
{{% tab "Datadog Operator" %}}
1. Assurez-vous que la [dernière version de Datadog Agent][2] est [installée et déployée][1] sur chaque host GPU que vous souhaitez surveiller.
2. Modifiez votre ressource `DatadogAgent` avec les paramètres suivants :

   `gpu.enabled: true`
   : Active GPU Monitoring.

   `gpu.privilegedMode: true`
   : _Requis pour GKE_. Active le module GPU Monitoring dans `system-probe`. Requis par `gpu.patchCgroupPermissions`.

   `gpu.patchCgroupPermissions: true`
   : _Uniquement pour GKE_. Active un chemin de code dans `system-probe` qui aide l'Agent à accéder aux périphériques GPU.

   `gpu.requiredRuntimeClassName:<runtime-name>`
   : _Optionnel_. Spécifie le runtime de conteneur pour les pods qui ont besoin d'accéder aux périphériques GPU, par exemple : `nvidia`, `nvidia-cdi`, `nvidia-legacy`. La valeur par défaut est `nvidia`, car il s'agit du runtime par défaut défini par NVIDIA GPU Operator. Dans EKS, Oracle Cloud et GKE avec des pilotes GPU gérés par GKE, cette valeur doit être définie sur une chaîne vide, car la classe de runtime par défaut autorise déjà l'accès aux appareils GPU.

   Si les nœuds GKE utilisent Container-Optimized OS, ajoutez également l'annotation [provider][3] suivante aux métadonnées `DatadogAgent` :

   `agent.datadoghq.com/cluster-provider: gke-cos`
   : Monte les bibliothèques de pilotes NVIDIA du host COS dans les conteneurs de l'Agent.

   Exemple de `datadog-agent.yaml` exécuté sur GKE :

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     annotations:
       agent.datadoghq.com/cluster-provider: gke-cos # Only for GKE with Container-Optimized OS nodes
   spec:
     features:
       gpu:
         enabled: true
         privilegedMode: true # Required for GKE
         patchCgroupPermissions: true # Only for GKE
         requiredRuntimeClassName: "" # Only for AWS EKS, Oracle Cloud, or GKE-managed GPU drivers
   ```

3. Appliquez vos modifications et redémarrez Datadog Agent.

[1]: /fr/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-agent/releases
[3]: /fr/containers/datadog_operator/providers/#on-a-datadogagent

{{% /tab %}}

{{% tab "Helm" %}}
1. Assurez-vous que la [dernière version de Datadog Agent][2] est [installée et déployée][1] sur chaque host GPU que vous souhaitez surveiller.

2. Modifiez votre fichier de configuration `datadog-values.yaml` avec les paramètres suivants :

   `gpuMonitoring.enabled: true`
   : Active GPU Monitoring.

   `gpuMonitoring.privilegedMode: true`
   : _Requis pour GKE_. Active le module GPU Monitoring dans `system-probe`. Requis par `gpuMonitoring.configureCgroupPerms`.

   `gpuMonitoring.configureCgroupPerms: true`
   : _Uniquement pour GKE_. Active un chemin de code dans `system-probe` qui aide l'Agent à accéder aux périphériques GPU.

   `gpuMonitoring.runtimeClassName:<runtime-name>`
   : _Optionnel_. Spécifie le runtime de conteneur pour les pods qui ont besoin d'accéder aux périphériques GPU, par exemple : `nvidia`, `nvidia-cdi`, `nvidia-legacy`. La valeur par défaut est `nvidia`, car il s'agit du runtime par défaut défini par NVIDIA GPU Operator. Dans EKS, Oracle Cloud et GKE avec des pilotes GPU gérés par GKE, cette valeur doit être définie sur une chaîne vide, car la classe de runtime par défaut autorise déjà l'accès aux appareils GPU.

   `providers.gke.cos: true`
   : _Uniquement pour GKE avec des nœuds Container-Optimized OS_. Monte les bibliothèques de pilotes NVIDIA du host COS dans les conteneurs de l'Agent.

   Exemple de `datadog-values.yaml` exécuté sur GKE :

   ```yaml
   datadog:
     gpuMonitoring:
       enabled: true
       privilegedMode: true        # Required for GKE
       configureCgroupPerms: true  # Only for GKE
       runtimeClassName: ""        # Only for AWS EKS, Oracle Cloud, or GKE-managed GPU drivers

   providers:
     gke:
       cos: true                   # Only for GKE with Container-Optimized OS nodes
   ```

3. Mettez à jour votre chart Helm et redémarrez Datadog Agent.

[1]: /fr/containers/kubernetes/installation/?tab=helm
[2]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}

{{% tab "Docker" %}}

Pour activer GPU Monitoring dans Docker, utilisez la configuration suivante lors du démarrage du conteneur Agent :

```shell
docker run \
--pid host \
--gpus all \
-e DD_API_KEY="<DATADOG_API_KEY>" \
-e DD_GPU_ENABLED=true \
-v /var/run/docker.sock:/var/run/docker.sock:ro \
-v /proc/:/host/proc/:ro \
-v /sys/fs/cgroup/:/host/sys/fs/cgroup:ro \
registry.datadoghq.com/agent:latest
```

Remplacez `<DATADOG_API_KEY>` par votre [clé d'API Datadog][1].

[1]: https://app.datadoghq.com/organization-settings/api-keys

{{% /tab %}}
{{% tab "Docker Compose" %}}

Si vous utilisez `docker-compose`, effectuez les ajouts suivants au service Datadog Agent.

```yaml
version: '3'
services:
  datadog:
    image: "registry.datadoghq.com/agent:latest"
    environment:
      - DD_GPU_ENABLED=true
      - DD_API_KEY=<DATADOG_API_KEY>
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock:ro
      - /proc/:/host/proc/:ro
      - /sys/fs/cgroup/:/host/sys/fs/cgroup:ro
    deploy:
      resources:
        reservations:
          devices:
          - driver: nvidia
            count: all
            capabilities: [gpu]
```

{{% /tab %}}
{{% tab "Linux (non conteneurisé)" %}}

Activez la vérification GPU dans l'Agent principal pour collecter des métriques GPU NVIDIA standard sur un host Linux.

1. Définissez `gpu.enabled: true` dans `/etc/datadog-agent/datadog.yaml` :

    ```yaml
    gpu:
      enabled: true
    ```

2. Redémarrez l'Agent et vérifiez son statut :

    ```shell
    sudo systemctl restart datadog-agent
    sudo datadog-agent status
    ```

    Under **Running Checks**, confirm the `gpu` check reports metric samples.

3. Dans [Metrics Explorer][16], filtrez sur le host et confirmez qu'une métrique GPU standard, telle que `gpu.device.total`, possède des points de données récents.

[16]: /fr/metrics/explorer/

{{% /tab %}}

{{< /tabs >}}

## Configurez GPU Monitoring sur un cluster Kubernetes mixte {#set-up-gpu-monitoring-on-a-mixed-kubernetes-cluster}

Dans un cluster Kubernetes mixte, certains nœuds possèdent des périphériques GPU tandis que d'autres n'en ont pas. Deux DaemonSets distincts sont nécessaires : un pour la classe de runtime sur les nœuds dotés de GPU et un autre pour les nœuds sans GPU. Cette séparation est due aux exigences de classe de runtime du plugin de périphérique NVIDIA pour Kubernetes.

La méthode recommandée consiste à utiliser Datadog Operator, version 1.20 ou ultérieure. Cette version fournit des fonctionnalités qui facilitent la configuration. Pour des raisons de compatibilité, des instructions sont également fournies pour les installations Helm et les anciennes versions de Datadog Operator.

{{< tabs >}}
{{% tab "Datadog Operator (1.20 ou version ultérieure)" %}}

Pour configurer GPU Monitoring sur un cluster mixte, utilisez la fonctionnalité [Agent Profiles][2] de l'Operator. Cela active GPU Monitoring uniquement sur les nœuds dotés de GPU.

1. Configurez Datadog Operator pour activer la fonctionnalité Datadog Agent Profile en mode DatadogAgentInternal.

   Si Datadog Operator a été déployé directement avec Helm sans fichier de valeurs, la fonctionnalité peut être activée depuis la ligne de commande :

   ```shell
   helm upgrade --set datadogAgentProfile.enabled=true --set datadogAgentInternal.enabled=true --set datadogCRDs.crds.datadogAgentProfiles=true --set datadogCRDs.crds.datadogAgentInternal=true <release-name> datadog/datadog-operator
   ```

   Si Datadog Operator a été déployé avec un fichier de valeurs, la fonctionnalité peut être activée en ajoutant les paramètres suivants à ce fichier :

   ```yaml
   datadogAgentProfile:
     enabled: true

   datadogAgentInternal:
     enabled: true

   datadogCRDs:
     crds:
       datadogAgentProfiles: true
       datadogAgentInternal: true
   ```

   Redéployez ensuite Datadog Operator avec : `helm upgrade --install <release-name> datadog/datadog-operator -f datadog-operator.yaml`.

2. Modifiez votre ressource `DatadogAgent` en ajoutant l'annotation `agent.datadoghq.com/update-metadata` à la ressource `DatadogAgent`.

   Si tous les nœuds du cluster utilisent GKE Container-Optimized OS, ajoutez également l'annotation [provider][5] `agent.datadoghq.com/cluster-provider: gke-cos`. Si seuls certains nœuds utilisent Container-Optimized OS, définissez plutôt l'annotation sur un [Datadog Agent Profile ciblant ces nœuds][6].

   Les ajouts au fichier `datadog-agent.yaml` devraient ressembler à ceci :

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     annotations:
       agent.datadoghq.com/update-metadata: "true"  # Required for the Datadog Agent Internal mode to work.
       agent.datadoghq.com/cluster-provider: gke-cos # Only when every node in the cluster uses Container-Optimized OS
   ```

3. Appliquez vos modifications à la ressource `DatadogAgent`. Ces modifications peuvent être appliquées en toute sécurité à tous les Datadog Agents, qu'ils s'exécutent ou non sur des nœuds GPU.

4. Créez un [Datadog Agent Profile][2] qui cible les nœuds GPU et active GPU Monitoring sur ces nœuds.

   Dans l'exemple suivant, le sélecteur `profileNodeAffinity` cible les nœuds avec le label [`nvidia.com/gpu.present=true`][3], car ce label est couramment présent sur les nœuds sur lesquels NVIDIA GPU Operator est installé. Vous pouvez utiliser un autre label si vous le souhaitez.

   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: gpu-nodes
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: nvidia.com/gpu.present
           operator: In
           values:
             - "true"
     config:
       features:
         gpu:
           enabled: true
           privilegedMode: true # Required for GKE
           patchCgroupPermissions: true # Only for GKE
   ```

5. Après avoir appliqué ce nouveau [Datadog Agent Profile][2], le Datadog Operator crée un nouveau DaemonSet, `gpu-nodes-agent`.

[1]: /fr/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md
[3]: http://nvidia.com/gpu.present
[4]: https://github.com/DataDog/datadog-agent/releases
[5]: /fr/containers/datadog_operator/providers/#on-a-datadogagent
[6]: /fr/containers/datadog_operator/providers/#on-a-datadogagentprofile

{{% /tab %}}
{{% tab "Datadog Operator (1.18 ou 1.19)" %}}
Pour configurer GPU Monitoring sur un cluster mixte, utilisez la fonctionnalité [Agent Profiles][2] de l'Operator. Cela active GPU Monitoring uniquement sur les nœuds dotés de GPU.

1. Assurez-vous que la [dernière version du Datadog Agent][4] est [installée et déployée][1] sur chaque host GPU que vous souhaitez surveiller.

2. Ajoutez les surcharges suivantes sous `spec` dans votre ressource `DatadogAgent` :

   ```yaml
   spec:
     override:
       nodeAgent:
         volumes:
           - name: nvidia-devices
             hostPath:
               path: /dev/null
           - name: pod-resources
             hostPath:
               path: /var/lib/kubelet/pod-resources
         containers:
           agent:
             env:
               - name: NVIDIA_VISIBLE_DEVICES
                 value: "all"
             volumeMounts:
               - name: nvidia-devices
                 mountPath: /dev/nvidia-visible-devices
               - name: pod-resources
                 mountPath: /var/lib/kubelet/pod-resources
   ```

   Sur GKE, ajoutez également la surcharge de conteneur suivante pour donner à System Probe accès aux appareils GPU. Si aucune autre fonctionnalité activée ne démarre le conteneur System Probe, définissez `spec.features.oomKill.enabled: true` dans la même ressource.

   ```yaml
   spec:
     override:
       nodeAgent:
         containers:
           system-probe:
             env:
               - name: NVIDIA_VISIBLE_DEVICES
                 value: "all"
             volumeMounts:
               - name: nvidia-devices
                 mountPath: /dev/nvidia-visible-devices
               - name: pod-resources
                 mountPath: /var/lib/kubelet/pod-resources
   ```

   Appliquez vos modifications à la ressource `DatadogAgent`. Ces modifications peuvent être appliquées en toute sécurité à tous les Datadog Agents, qu'ils s'exécutent ou non sur des nœuds GPU.

3. Créez un [Datadog Agent Profile][2] qui cible les nœuds GPU et active GPU Monitoring sur ces nœuds.

   Dans l'exemple suivant, le sélecteur `profileNodeAffinity` cible les nœuds avec le label [`nvidia.com/gpu.present=true`][3], car ce label est couramment présent sur les nœuds sur lesquels NVIDIA GPU Operator est installé. Vous pouvez utiliser un autre label si vous le souhaitez.

   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: gpu-nodes
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: nvidia.com/gpu.present
           operator: In
           values:
             - "true"
     config:
       override:
         nodeAgent:
           runtimeClassName: nvidia  # Only if not in AWS EKS or Oracle Cloud
           containers:
             agent:
               env:
                 - name: DD_GPU_ENABLED
                   value: "true"
   ```

   Sur GKE, ajoutez également ces variables d'environnement à `config.override.nodeAgent.containers.system-probe.env` dans le profil pour activer la correction des autorisations des appareils GPU :

   ```yaml
   - name: DD_GPU_MONITORING_ENABLED
     value: "true"
   - name: DD_GPU_MONITORING_CONFIGURE_CGROUP_PERMS
     value: "true"
   ```

4. Après avoir appliqué ce nouveau Datadog Agent Profile, le Datadog Operator crée un nouveau DaemonSet, `datadog-agent-with-profile-<namespace>-gpu-nodes`.

[1]: /fr/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md
[3]: http://nvidia.com/gpu.present
[4]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}

{{% tab "Helm" %}}

Pour configurer GPU Monitoring sur un cluster mixte avec Helm, créez deux déploiements Helm. Un déploiement cible les nœuds GPU et l'autre cible les nœuds sans GPU.

1. Assurez-vous que la [dernière version du Datadog Agent][3] est [installée et déployée][1] sur chaque host GPU que vous souhaitez surveiller.

2. Modifiez votre fichier de configuration `datadog-values.yaml` pour cibler les nœuds sans GPU.

   L'exemple suivant cible les nœuds qui **n'ont pas** le label `nvidia.com/gpu.present=true`, car ce label est couramment présent sur les nœuds sur lesquels NVIDIA GPU Operator est installé. Si vous le souhaitez, vous pouvez utiliser un autre label pour exclure les nœuds GPU.

   ```yaml
   agents:
     affinity:
       nodeAffinity:
         requiredDuringSchedulingIgnoredDuringExecution:
           nodeSelectorTerms:
           - matchExpressions:
             - key: nvidia.com/gpu.present
               operator: NotIn
               values:
                 - "true"
   ```

3. Créez un fichier de valeurs, `datadog-gpu-values.yaml`. Configurez ce fichier pour :
   - Cibler uniquement les nœuds GPU
   - [Rejoindre les Datadog Cluster Agents existants][2]
   - Activer GPU Monitoring avec les paramètres suivants :

   `gpuMonitoring.enabled: true`
   : Active GPU Monitoring.

   `gpuMonitoring.privilegedMode: true`
   : _Requis pour GKE_. Active le module GPU Monitoring dans `system-probe`. Requis par `gpuMonitoring.configureCgroupPerms`.

   `gpuMonitoring.configureCgroupPerms: true`
   : _Uniquement pour GKE_. Active un chemin de code dans `system-probe` qui aide l'Agent à accéder aux périphériques GPU.

   `gpuMonitoring.runtimeClassName:<runtime-name>`
   : _Optionnel_. Spécifie le runtime de conteneur pour les pods qui ont besoin d'accéder aux périphériques GPU, par exemple : `nvidia`, `nvidia-cdi`, `nvidia-legacy`. La valeur par défaut est `nvidia`, car il s'agit du runtime par défaut défini par NVIDIA GPU Operator. Dans EKS, Oracle Cloud et GKE avec des pilotes GPU gérés par GKE, cette valeur doit être définie sur une chaîne vide, car la classe de runtime par défaut autorise déjà l'accès aux appareils GPU.

   `providers.gke.cos: true`
   : _Uniquement pour GKE avec des nœuds Container-Optimized OS_. Monte les bibliothèques de pilotes NVIDIA du host COS dans les conteneurs de l'Agent.

   Exemple `datadog-gpu-values.yaml` :

   ```
   # GPU-specific datadog-gpu-values.yaml (for GPU nodes)
   datadog:
     kubeStateMetricsEnabled: false # Disabled, as you're joining an existing Cluster Agent
     gpuMonitoring:
       enabled: true
       privilegedMode: true        # Required for GKE
       configureCgroupPerms: true  # Only for GKE
       runtimeClassName: ""        # Only for AWS EKS, Oracle Cloud, or GKE-managed GPU drivers

   providers:
     gke:
       cos: true                   # Only for GKE with Container-Optimized OS nodes

   agents:
     affinity:
       nodeAffinity:
         requiredDuringSchedulingIgnoredDuringExecution:
           nodeSelectorTerms:
           - matchExpressions:
             - key: nvidia.com/gpu.present
               operator: In
               values:
                 - "true"

   # Join with existing Cluster Agent
   existingClusterAgent:
     join: true

   # Disabled datadogMetrics deployment, since it should have been already deployed with the other chart release.
   datadog-crds:
     crds:
       datadogMetrics: false
   ```

4. Déployez le chart Helm avec votre `datadog-values.yaml` modifié.

   ```shell
   helm install -f datadog-values.yaml datadog datadog
   ```

5. Déployez à nouveau le chart Helm avec des valeurs de surcharge spécifiques aux GPU.

   ```shell
   helm install -f datadog-values.yaml -f datadog-gpu-values.yaml datadog-gpu datadog
   ```
[1]: /fr/containers/kubernetes/installation/?tab=helm
[2]: https://github.com/DataDog/helm-charts/tree/main/charts/datadog#how-to-join-a-cluster-agent-from-another-helm-chart-deployment-linux
[3]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-agent/releases
[3]: https://github.com/NVIDIA/k8s-device-plugin
[4]: https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/getting-started.html
[5]: https://github.com/DataDog/datadog-operator
[6]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[7]: /fr/containers/docker/
[8]: /fr/agent/supported_platforms/linux/
[9]: /fr/getting_started/integrations/aws/
[10]: /fr/getting_started/integrations/google_cloud/?tab=orglevel
[11]: /fr/getting_started/integrations/azure/?tab=createanappregistration
[12]: /fr/getting_started/integrations/oci/
[13]: /fr/infrastructure/process?tab=linuxwindows#installation
[14]: /fr/containers/datadog_operator/providers/
[15]: /fr/gpu_monitoring/dra/