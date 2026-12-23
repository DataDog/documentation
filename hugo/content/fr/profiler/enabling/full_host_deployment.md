---
further_reading:
- link: profiler/enabling/full_host
  tag: Documentation
  text: Activation du Full-Host Profiler
private: true
title: Déploiement du Full-Host Profiler
---
{{< callout url="#" btn_hidden="true" header="Disponibilité limitée" >}}
Le Full-Host Profiler est en disponibilité limitée. Essayez-le gratuitement pendant 14 jours, à partir du moment où le profiler envoie des données pour la première fois. Pour continuer à l'utiliser après la fin de l'essai, contactez l'équipe Datadog chargée de votre compte.
{{< /callout >}}

Avant de continuer, consultez les [environnements pris en charge][1] pour le Full-Host Profiler.

Sélectionnez l'onglet qui correspond à la façon dont votre cluster Kubernetes est géré. Si le Datadog Agent est déjà installé, y compris avec le Collector de l'Agent, utilisez un onglet Datadog Agent afin que l'Agent puisse enrichir les profils avec des métadonnées d'infrastructure. Sinon, utilisez un onglet OpenTelemetry.

{{< tabs >}}

{{% tab "Datadog Helm chart" %}}

Utilisez ce chemin lorsque le Datadog Agent est déjà installé avec Helm, y compris avec le Collector de l'Agent. Si votre Agent est géré par le Datadog Operator, utilisez plutôt l'onglet **Datadog Operator**.

Le Full-Host Profiler s'exécute en tant que sidecar dans l'Agent DaemonSet du Datadog Agent, et l'Agent enrichit les profils avec les métadonnées d'infrastructure Datadog.

**Prérequis** : chart Datadog Agent Helm version `3.240.2` ou ultérieure. Voir [Installer le Datadog Agent][1].

**Déploiement** :

1. Ajoutez la configuration du Full-Host Profiler au fichier `values.yaml` pour votre release Helm du Datadog Agent :

   ```yaml
   datadog:
     hostProfiler:
       enabled: true
       image: "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"
   agents:
     containers:
       hostProfiler:
         # Explicit zero requests avoid reserving CPU or memory on every node,
         # while limits cap runaway usage.
         resources:
           requests:
             cpu: "0"
             memory: "0"
           limits:
             cpu: "500m"
             memory: "1Gi"
   ```

   L'image de prévisualisation est disponible dans les registres de conteneurs de Datadog. Si votre cluster télécharge des images depuis un autre registre Datadog, remplacez le préfixe `registry.datadoghq.com` par celui du registre de votre choix. Voir [Modifier votre registre de conteneurs][2].

2. Mettez à niveau votre release Helm Datadog Agent existante avec les valeurs mises à jour. Adaptez cette commande à votre workflow Helm ou GitOps, et incluez tous les fichiers de valeurs existants que vous utilisez déjà pour la release :

   ```shell
   helm upgrade <RELEASE_NAME> datadog/datadog \
     --namespace <NAMESPACE> \
     --values values.yaml
   ```

Le chart Helm Datadog configure automatiquement les capacités requises et le profil seccomp.

Le Full-Host Profiler déduit la majeure partie de sa configuration de celle du Datadog Agent. Pour les remplacements facultatifs, consultez [Configuration pour les déploiements Datadog Agent](#configuration-for-datadog-agent-deployments).

Après avoir appliqué les valeurs mises à jour, Helm déploie une nouvelle révision de l'Agent DaemonSet avec le sidecar Full-Host Profiler. Attendez que ce déploiement soit terminé avant de vérifier les profils.

**SELinux** : Le chart Helm Datadog configure le Full-Host Profiler avec le type SELinux `spc_t` par défaut. Si `spc_t` n'est pas disponible dans votre environnement, définissez `agents.containers.hostProfiler.securityContext.seLinuxOptions.type` sur un type équivalent pris en charge par votre distribution et votre politique de sécurité :

```yaml
agents:
  containers:
    hostProfiler:
      securityContext:
        seLinuxOptions:
          type: <SELINUX_TYPE>
```

Le type SELinux s'applique au Full-Host Profiler et à son conteneur d'initialisation de configuration seccomp. Le remplacement doit fournir les accès au host et aux processus requis par le Full-Host Profiler.

**AppArmor (facultatif)** : AppArmor offre un renforcement supplémentaire sur les distributions Linux et les clusters Kubernetes où il est disponible. Le Full-Host Profiler ne nécessite pas AppArmor pour fonctionner.

Activez AppArmor uniquement si vos nœuds le prennent en charge et que vous gérez déjà des profils AppArmor locaux aux nœuds, qui doivent être chargés sur chaque nœud avant que Kubernetes puisse les appliquer à un pod.

Pour activer le profil fourni, chargez [`apparmor-profile`][3] sur chaque nœud, puis définissez :

```yaml
datadog:
  hostProfiler:
    apparmor: localhost/host-profiler
```

Le profil fourni limite ce que le conteneur Full-Host Profiler peut exécuter. Il autorise `objcopy`, qui est utilisé pour l'extraction des symboles de débogage.

[1]: /fr/containers/kubernetes/installation
[2]: /fr/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "Datadog Operator" %}}

Utilisez cette méthode lorsque le Datadog Agent est déjà installé avec le Datadog Operator, y compris avec le Collector de l'Agent. Si votre Agent est installé avec Helm, utilisez plutôt l'onglet **Datadog Helm chart**.

Le Full-Host Profiler s'exécute en tant que sidecar dans l'Agent DaemonSet du Datadog Agent, et l'Agent enrichit les profils avec les métadonnées d'infrastructure Datadog.

**Prérequis** : Datadog Operator version `1.25.0` ou ultérieure. Voir [Installer le Datadog Agent][1].

**Déploiement** :

Mettez à jour votre ressource personnalisée `DatadogAgent` existante avec les annotations suivantes et la substitution de conteneur `host-profiler`. Fusionnez cet extrait dans votre ressource existante plutôt que de remplacer des champs non liés :

```yaml
metadata:
  annotations:
    # Enable the Full-Host Profiler sidecar and set the preview image.
    agent.datadoghq.com/host-profiler-enabled: "true"
    experimental.agent.datadoghq.com/image-override-config: |
      {"host-profiler": {"name": "registry.datadoghq.com/ddot-ebpf:7.81.0-preview-host-profiler-1.0"}}
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          # Required because the Datadog Operator doesn't configure the
          # Full-Host Profiler security context automatically.
          securityContext:
            allowPrivilegeEscalation: false
            readOnlyRootFilesystem: true
            capabilities:
              # Drop default capabilities and add only the ones the Full-Host Profiler needs.
              drop: ["ALL"]
              add: ["BPF", "PERFMON", "SYS_PTRACE", "SYS_RESOURCE", "DAC_READ_SEARCH", "SYSLOG", "CHECKPOINT_RESTORE", "IPC_LOCK"]
            # Keep AppArmor unconfined so it doesn't block cross-process access.
            appArmorProfile:
              type: Unconfined
            # Use spc_t, or an equivalent type, so SELinux permits the required host and process access.
            seLinuxOptions:
              type: spc_t
          # Explicit zero requests avoid reserving CPU or memory on every node,
          # while limits cap runaway usage.
          resources:
            requests:
              cpu: "0"
              memory: "0"
            limits:
              cpu: "500m"
              memory: "1Gi"
```

L'image de prévisualisation est disponible dans les registres de conteneurs de Datadog. Si votre cluster extrait des images d'un autre registre Datadog, remplacez le préfixe `registry.datadoghq.com` dans la substitution d'image par votre préfixe de registre préféré. Voir [Modifier votre registre de conteneurs][2].

Appliquez la ressource personnalisée `DatadogAgent` mise à jour via votre workflow habituel.

Le Full-Host Profiler déduit la plupart de la configuration de celle du Datadog Agent. Pour les substitutions facultatives, consultez [Configuration pour les déploiements du Datadog Agent](#configuration-for-datadog-agent-deployments).

Une fois la ressource personnalisée mise à jour appliquée, le Datadog Operator déploie une nouvelle révision de l'Agent DaemonSet avec le sidecar Full-Host Profiler. Attendez que ce déploiement soit terminé avant de vérifier les profils.

**Seccomp (facultatif)** : Seccomp offre un renforcement supplémentaire en limitant les appels système disponibles pour le conteneur Full-Host Profiler. Seccomp n'est pas nécessaire au fonctionnement du Full-Host Profiler dans cette version préliminaire.

Le Datadog Operator n'installe ni ne configure le profil seccomp du Full-Host Profiler.

Activez seccomp uniquement si vous gérez déjà des profils seccomp locaux au nœud ou si vous souhaitez ajouter manuellement ce renforcement supplémentaire. Le profil est disponible à l'emplacement `/etc/dd-host-profiler/seccomp.json` dans l'image du Full-Host Profiler et doit être copié vers `/var/lib/kubelet/seccomp/host-profiler.json` sur chaque nœud.

Ajoutez ensuite `seccompProfile` à la même substitution de conteneur `host-profiler` dans votre ressource personnalisée `DatadogAgent` :

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          securityContext:
            seccompProfile:
              type: Localhost
              localhostProfile: host-profiler.json
```

**AppArmor (facultatif)** : AppArmor offre un renforcement supplémentaire sur les distributions Linux et les clusters Kubernetes où il est disponible. Le Full-Host Profiler ne nécessite pas AppArmor pour fonctionner.

Activez AppArmor uniquement si vos nœuds le prennent en charge et que vous gérez déjà des profils AppArmor locaux aux nœuds, qui doivent être chargés sur chaque nœud avant que Kubernetes puisse les appliquer à un pod.

Pour activer le profil fourni, chargez [`apparmor-profile`][3] sur chaque nœud, puis ajoutez `appArmorProfileName` à la substitution de conteneur `host-profiler` dans votre ressource personnalisée `DatadogAgent` :

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          appArmorProfileName: localhost/host-profiler
```

Le profil fourni limite ce que le conteneur Full-Host Profiler peut exécuter. Il permet `objcopy`, qui est utilisé pour l'extraction des symboles de débogage.

[1]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes
[2]: /fr/containers/guide/changing_container_registry/
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "OpenTelemetry Helm chart" %}}

Utilisez ce chemin lorsque votre cluster n'exécute pas le Datadog Agent et que vous gérez les déploiements avec Helm. Si le Datadog Agent est déjà installé, y compris avec le Collector de l'Agent, utilisez plutôt un onglet Datadog Agent.

Le Full-Host Profiler s'exécute indépendamment et envoie les profils directement à Datadog. Ce chemin déploie l'OpenTelemetry Collector en tant que DaemonSet, ce qui est le mode recommandé.

**Prérequis** :

- [Chart Helm de l'OpenTelemetry Collector][1] version `0.152.1` ou version ultérieure.
- Un espace de noms pour le Full-Host Profiler. Vous pouvez réutiliser un espace de noms existant ou en créer un dédié.
- Une clé d'API Datadog disponible pour le Collector en tant que `DD_API_KEY`.

Les valeurs d'exemple lisent `DD_API_KEY` à partir d'un Secret Kubernetes nommé `datadog-secret`, en utilisant la clé `api-key`, dans le même espace de noms que la release Helm. Si vous utilisez un autre mécanisme de gestion des secrets, adaptez les fichiers de configuration en conséquence.

**Remarque** : ne placez pas la clé d'API brute directement dans les valeurs Helm ou la configuration du Collector, car celles-ci pourraient être stockées dans le cluster.

**Adapter les fichiers de valeurs Helm** : avant le déploiement, mettez à jour les fichiers de valeurs Helm fournis pour votre environnement. Ces fichiers sont transmis au chart Helm de l'OpenTelemetry Collector avec `--values` :

1. Dans [`collector-values.yaml`][2] :
   - Définissez `DD_SITE` si votre site Datadog n'est pas `datadoghq.com`. Consultez [Sites Datadog][3].
   - Adaptez la référence du secret `DD_API_KEY` si vous n'utilisez pas le Secret Kubernetes `datadog-secret` de l'exemple.
   - Pour utiliser un autre registre de conteneurs Datadog, remplacez le préfixe `registry.datadoghq.com` dans l'image du Full-Host Profiler par le préfixe de registre de votre choix. Consultez [Changement de registre de conteneurs][4].
   - Examinez les paramètres de pod restants, y compris les demandes et limites de ressources. Pour toutes les valeurs prises en charge, consultez les [valeurs du chart Helm de l'OpenTelemetry Collector][5].
   - Pour taguer les profils avec le nom du cluster Kubernetes, consultez **Nom du cluster Kubernetes (facultatif)** plus loin dans cet onglet
2. Dans [`collector-config-values.yaml`][6] :
   - Examinez les pipelines de l'OpenTelemetry Collector et la configuration d'exportation Datadog.
   - Adaptez-la comme n'importe quelle autre [configuration d'OpenTelemetry Collector][7].
3. Choisissez un fichier de valeurs de politique réseau :
   - Si votre cluster applique Kubernetes NetworkPolicy, utilisez [`network-policy-values.yaml`][8] par défaut.
   - Si votre cluster utilise Cilium et que vous souhaitez appliquer des règles de sortie limitées aux FQDN, utilisez plutôt [`cilium-network-policy-values.yaml`][9].

Si votre cluster n'applique pas de ressources NetworkPolicy, ces valeurs ne restreignent pas la sortie. Utilisez plutôt les contrôles réseau pris en charge par votre cluster.

**Nom du cluster Kubernetes (facultatif)** : Pour taguer les profils avec le nom du cluster Kubernetes, définissez `presets.resourceDetection.enabled: true` dans [`collector-values.yaml`][2] et activez le détecteur dont vous avez besoin :

- **Explicite** : Définissez `presets.resourceDetection.env.enabled: true`, et définissez la variable d'environnement `OTEL_RESOURCE_ATTRIBUTES` sous `extraEnvs` sur `k8s.cluster.name=<CLUSTER_NAME>`.
- **Automatique** : Activez le détecteur `eks`, `aks` ou `gcp`. Le préréglage active `k8s.cluster.name` pour ces détecteurs.

Les exigences du détecteur cloud varient selon le fournisseur. Consultez la [documentation sur la détection des ressources OpenTelemetry][10] pour en activer un.

**Métriques de santé du Collector (facultatif)** : Les métriques de santé du Collector ne sont pas envoyées à Datadog par défaut car elles peuvent entraîner des frais supplémentaires. Chaque host émet ces métriques, ce qui peut affecter la facturation d'Infrastructure Monitoring, selon votre forfait et selon que le host est déjà facturé ou non par Datadog. Consultez la [facturation des hosts][11] et les [détails d'utilisation][12].

Pour les envoyer, définissez le niveau de métriques du Collector sur `normal` dans la configuration du Collector :

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**Déployer** :

L'exemple suivant utilise le fichier de valeurs Kubernetes NetworkPolicy. Si votre cluster utilise Cilium, remplacez `network-policy-values.yaml` par `cilium-network-policy-values.yaml` avant de l'exécuter.

```shell
helm upgrade --install <RELEASE_NAME> open-telemetry/opentelemetry-collector \
  --namespace <NAMESPACE> \
  --values collector-values.yaml \
  --values collector-config-values.yaml \
  --values network-policy-values.yaml
```

Les valeurs Helm fournies configurent automatiquement les capacités requises et le profil seccomp. Un conteneur d'initialisation installe le profil seccomp sur chaque nœud ; aucune configuration manuelle de seccomp n'est donc requise.

Après avoir appliqué les valeurs, Helm déploie un DaemonSet de l'OpenTelemetry Collector avec le Full-Host Profiler. Attendez que ce déploiement soit terminé avant de vérifier les profils.

**AppArmor (facultatif)** : AppArmor offre un renforcement supplémentaire sur les distributions Linux et les clusters Kubernetes où il est disponible. Le Full-Host Profiler ne nécessite pas AppArmor pour fonctionner.

Activez AppArmor uniquement si vos nœuds le prennent en charge et que vous gérez déjà des profils AppArmor locaux aux nœuds, qui doivent être chargés sur chaque nœud avant que Kubernetes puisse les appliquer à un pod.

Pour activer le profil fourni, chargez [`apparmor-profile`][13] sur chaque nœud, puis mettez à jour `securityContext` dans [`collector-values.yaml`][2] :

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

Le profil fourni limite ce que le conteneur Full-Host Profiler peut exécuter. Il autorise `objcopy`, qui est utilisé pour l'extraction des symboles de débogage.

[1]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-values.yaml
[3]: /fr/getting_started/site/
[4]: /fr/containers/guide/changing_container_registry/
[5]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml
[6]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/collector-config-values.yaml
[7]: https://opentelemetry.io/docs/collector/configuration/
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/network-policy-values.yaml
[9]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/helm/cilium-network-policy-values.yaml
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[11]: /fr/account_management/billing/#hosts
[12]: /fr/account_management/plan_and_usage/usage_details/
[13]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{% tab "OpenTelemetry Operator" %}}

Utilisez ce chemin lorsque votre cluster n'exécute pas le Datadog Agent et que vous utilisez l'OpenTelemetry Operator pour gérer les déploiements du Collector. Si le Datadog Agent est déjà installé, y compris avec le Collector du Datadog Agent, utilisez plutôt un onglet Datadog Agent.

Le Full-Host Profiler s'exécute indépendamment et envoie les profils directement à Datadog. Ce chemin utilise le déploiement recommandé de l'OpenTelemetry Collector en DaemonSet.

**Prérequis** :

- [OpenTelemetry Operator][1] installé.
- Un espace de noms pour le Full-Host Profiler. Vous pouvez réutiliser un espace de noms existant ou en créer un dédié.
- Une clé d'API Datadog disponible pour le Collector en tant que `DD_API_KEY`.

Les manifestes d'exemple lisent `DD_API_KEY` depuis un Secret Kubernetes nommé `datadog-secret`, en utilisant la clé `api-key`, dans le même espace de noms que la ressource personnalisée `OpenTelemetryCollector`. Si vous utilisez un autre mécanisme de gestion des secrets, adaptez [`collector.yaml`][2] en conséquence.

**Remarque** : Ne mettez pas la clé d'API brute directement dans la configuration du Collector, car elle pourrait être stockée dans le cluster.

**Adapter les manifestes** : Avant le déploiement, mettez à jour les manifestes fournis pour votre environnement :

1. Dans [`rbac.yaml`][3] :
   - Si vous utilisez un espace de noms autre que `host-profiler`, mettez à jour l'espace de noms du sujet `ClusterRoleBinding`.
   - Si vous modifiez le nom `OpenTelemetryCollector`, mettez à jour le nom du compte de service dans le sujet `ClusterRoleBinding`.
2. Dans [`collector.yaml`][2] :
   - Définissez `metadata.namespace` sur l'espace de noms de votre choix.
   - Définissez `DD_SITE` si votre site Datadog n'est pas `datadoghq.com`. Consultez [Sites Datadog][4].
   - Adaptez la référence de secret `DD_API_KEY` si vous n'utilisez pas le Secret Kubernetes `datadog-secret` de l'exemple.
   - Pour utiliser un autre registre de conteneurs Datadog, remplacez le préfixe `registry.datadoghq.com` dans l'image du Full-Host Profiler par le préfixe de registre de votre choix. Consultez [Changement de votre registre de conteneurs][5].
   - Examinez les demandes et limites de ressources sous `spec.resources`.
   - Examinez la configuration du collecteur OpenTelemetry sous `spec.config`. Adaptez-la comme toute autre [configuration de collecteur OpenTelemetry][6].
   - Pour taguer les profils avec le nom du cluster Kubernetes, consultez **Nom du cluster Kubernetes** (facultatif) plus loin dans cet onglet.
3. Choisissez un manifeste de politique réseau :
   - Si votre cluster applique une NetworkPolicy Kubernetes, utilisez [`network-policy.yaml`][7] par défaut.
   - Si votre cluster utilise Cilium et que vous souhaitez appliquer des restrictions au trafic sortant en fonction du FQDN, utilisez [`cilium-network-policy.yaml`][8] à la place.
   - Si vous modifiez l'espace de noms ou le nom `OpenTelemetryCollector`, mettez à jour les métadonnées de la politique et les sélecteurs de pod.

Si votre cluster n'applique pas les ressources NetworkPolicy, ces manifestes ne restreignent pas le trafic sortant. Utilisez plutôt les contrôles réseau pris en charge par votre cluster.

**Nom du cluster Kubernetes (facultatif)** : Pour taguer les profils avec le nom du cluster Kubernetes, décommentez un détecteur et sa configuration sous `resourcedetection` dans [`collector.yaml`][2] :

- **Explicite** : Décommentez le détecteur `env` et décommentez la variable d'environnement `OTEL_RESOURCE_ATTRIBUTES` dans `spec.env`, définie sur `k8s.cluster.name=<CLUSTER_NAME>`.
- **Automatique** : Décommentez le détecteur `eks`, `aks` ou `gcp` et son bloc de configuration.

Les exigences du détecteur cloud varient selon le fournisseur. Consultez la [documentation sur la détection des ressources OpenTelemetry][9] pour en activer un.

**Métriques de santé du collecteur (facultatif)** : Les métriques de santé du collecteur ne sont pas envoyées à Datadog par défaut car elles peuvent entraîner des frais supplémentaires. Chaque host émet ces métriques, ce qui pourrait affecter la facturation de l'Infrastructure Monitoring, selon votre forfait et selon que ce host est déjà facturé par Datadog ou non. Consultez la [facturation des hosts][10] et les [détails d'utilisation][11].

Pour les envoyer, définissez le niveau de métriques du collecteur sur `normal` dans votre configuration de collecteur :

```yaml
service:
  telemetry:
    metrics:
      level: normal
```

**Déployer** :

Appliquez les manifestes adaptés via votre workflow Kubernetes habituel :

```shell
kubectl apply -f rbac.yaml
kubectl apply -f collector.yaml
kubectl apply -f network-policy.yaml
```

Si votre cluster utilise Cilium, appliquez [`cilium-network-policy.yaml`][8] au lieu de [`network-policy.yaml`][7].

Les manifestes fournis configurent automatiquement les capacités requises et le profil seccomp. Un conteneur d'initialisation installe le profil seccomp sur chaque nœud, aucune configuration manuelle de seccomp n'est donc requise.

Après avoir appliqué les manifestes, l'OpenTelemetry Operator réconcilie la ressource personnalisée et déploie un DaemonSet OpenTelemetry Collector avec le Full-Host Profiler. Attendez que ce déploiement soit terminé avant de vérifier les profils.

**AppArmor (facultatif)** : AppArmor fournit un renforcement supplémentaire sur les distributions Linux et les clusters Kubernetes où il est disponible. Le Full-Host Profiler ne nécessite pas AppArmor pour fonctionner.

Activez AppArmor uniquement si vos nœuds le prennent en charge et que vous gérez déjà des profils AppArmor locaux aux nœuds, qui doivent être chargés sur chaque nœud avant que Kubernetes puisse les appliquer à un pod.

Pour activer le profil fourni, chargez [`apparmor-profile`][12] sur chaque nœud, puis mettez à jour `securityContext` dans [`collector.yaml`][2] :

```yaml
securityContext:
  # ... existing fields ...
  appArmorProfile:
    type: Localhost
    localhostProfile: host-profiler
```

Le profil fourni limite ce que le conteneur Full-Host Profiler peut exécuter. Il autorise `objcopy`, qui est utilisé pour l'extraction des symboles de débogage.

[1]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[2]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/collector.yaml
[3]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/rbac.yaml
[4]: /fr/getting_started/site/
[5]: /fr/containers/guide/changing_container_registry/
[6]: https://opentelemetry.io/docs/collector/configuration/
[7]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/network-policy.yaml
[8]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/standalone/operator/cilium-network-policy.yaml
[9]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md#supported-detectors
[10]: /fr/account_management/billing/#hosts
[11]: /fr/account_management/plan_and_usage/usage_details/
[12]: https://github.com/DataDog/datadog-agent/blob/main/cmd/host-profiler/deploy/apparmor-profile

{{% /tab %}}

{{< /tabs >}}

## Configuration pour les déploiements du Datadog Agent {#configuration-for-datadog-agent-deployments}

Dans les déploiements utilisant le chart Helm Datadog ou le Datadog Operator, le Full-Host Profiler s'exécute en tant que sidecar dans l'Agent DaemonSet et déduit la majeure partie de sa configuration de l'Agent.

### Configuration de l'ingestion Datadog {#datadog-intake-configuration}

Dans les déploiements groupés, le Full-Host Profiler utilise la configuration du Datadog Agent pour déterminer où envoyer les profils et les symboles de débogage. Dans la plupart des cas, vous n'avez pas besoin de configurer séparément le site Datadog, la clé d'API ou les endpoints d'ingestion de profilage pour le Full-Host Profiler.

Le Full-Host Profiler utilise :

- `apm_config.profiling_dd_url`, lorsqu'il est défini, comme URL d'ingestion de profilage privilégiée
- `site`, lorsque `apm_config.profiling_dd_url` n'est pas défini
- `api_key` pour le site Datadog principal
- `apm_config.profiling_additional_endpoints`, lorsqu'il est défini, pour envoyer des profils vers des sites Datadog supplémentaires avec leurs clés d'API respectives

Si votre Agent est configuré pour envoyer des profils vers plusieurs endpoints Datadog, le Full-Host Profiler utilise des destinations correspondantes pour l'exportation des profils et le téléversement des symboles de débogage.

### Paramètres de substitution facultatifs {#optional-overrides}

La plupart des déploiements groupés n'ont pas besoin de ces paramètres. Utilisez-les pour exposer les données sur l'état de santé du Full-Host Profiler, collecter des diagnostics ou suivre les instructions du support Datadog. Définissez-les dans la configuration du Datadog Agent, que vous utilisiez le chart Helm Datadog ou le Datadog Operator. Par exemple, pour activer les métriques de santé :

**Chart Helm Datadog** (`values.yaml`) :

```yaml
agents:
  containers:
    hostProfiler:
      env:
        - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
          value: "true"
```

**Datadog Operator** (ressource personnalisée `DatadogAgent`) :

```yaml
spec:
  override:
    nodeAgent:
      containers:
        host-profiler:
          env:
            - name: DD_HOSTPROFILER_HEALTH_METRICS_ENABLED
              value: "true"
```

#### Métriques de santé {#health-metrics}

| Nom                                  | Valeurs | Par défaut          | Description |
|:--------------------------------------|:-------|:-----------------|:------------|
| `hostprofiler.health_metrics.enabled` | bool   | `false`          | Envoie les métriques de santé internes du Full-Host Profiler à Datadog. Celles-ci peuvent être comptabilisées comme des [métriques personnalisées][2]. Envoyées uniquement lorsque [`infrastructure_mode`][3] est `full` ou `basic`. |
| `hostprofiler.health_metrics.target`  | string | `127.0.0.1:8889` | Adresse utilisée pour l'endpoint des métriques Prometheus internes du Full-Host Profiler. Ne modifiez ceci que si l'adresse par défaut est en conflit avec un autre service. |

#### Diagnostics {#diagnostics}

| Nom                                    | Valeurs                        | Par défaut                         | Description |
|:----------------------------------------|:------------------------------|:--------------------------------|:------------|
| `hostprofiler.hpflare.port`             | int                           | `7778`                          | Port local utilisé pour collecter les diagnostics flare du Full-Host Profiler. Ne modifiez ceci que si le port par défaut est en conflit avec un autre service. |
| `hostprofiler.debug.exporter.verbosity` | `basic`, `normal`, `detailed` | _(désactivé)_                    | Active l'exportateur de débogage OpenTelemetry pour le dépannage. Consultez la [documentation sur la verbosité de l'exportateur de débogage][4]. À utiliser temporairement, car cela peut augmenter le volume des logs. |
| `hostprofiler.debug.ebpf_logs`          | bool                          | `false`                         | Active la journalisation détaillée du profileur eBPF. |
| `hostprofiler.log_file`                 | string                        | `${log_path}/host-profiler.log` | Chemin d'accès au fichier log du Full-Host Profiler. `${log_path}` correspond au répertoire de logs configuré de l'Agent. |

#### Paramètres d'exportation avancés {#advanced-export-settings}

| Nom                                   | Valeurs                   | Par défaut   | Description |
|:---------------------------------------|:-------------------------|:----------|:------------|
| `hostprofiler.reporter_interval`       | duration                 | `60s`     | Intervalle entre les rapports de profil. Doit être d'au moins `60s` ; les intervalles plus courts sont rejetés. |
| `hostprofiler.additional_http_headers` | map[string]string        | _(vide)_ | Ajoute des en-têtes personnalisés aux requêtes d'exportation de profil, par exemple lorsqu'un proxy ou une passerelle de sortie l'exige. |
| `hostprofiler.send_error_frames`       | bool                     | `false`   | Inclut dans les profils les trames présentant des erreurs de déroulement, pour faciliter le dépannage. |
| `hostprofiler.include_env_vars`        | string (séparé par des virgules) | _(vide)_ | Collecte des variables d'environnement supplémentaires à partir des processus profilés, en plus de la collecte de métadonnées par défaut. Incluez uniquement les variables dont les valeurs peuvent être envoyées en toute sécurité avec les profils. N'incluez pas de secrets. |
| `hostprofiler.filter_min_process_age`  | duration                 | `0s`      | Ne profile pas les processus démarrés depuis moins de cette durée, afin d'exclure les processus de courte durée. `0s` désactive le filtre. |

#### Outil d'envoi de symboles {#symbol-uploader}

| Nom                                                       | Valeurs | Par défaut | Description |
|:-----------------------------------------------------------|:-------|:--------|:------------|
| `hostprofiler.symbol_uploader.enabled`                     | bool   | `true`  | Envoie les symboles de débogage à Datadog en utilisant les destinations d'ingestion des profils et les clés d'API de l'Agent. Sa désactivation peut laisser des trames natives et Go non résolues. |
| `hostprofiler.symbol_uploader.report.interval`             | int    | `300`   | Intervalle, en secondes, auquel le Full-Host Profiler consigne les rapports d'envoi de symboles dans les logs. Maximum `86400` (24 heures). Les valeurs hors de la plage allant de `1` à `86400` sont remplacées par la valeur par défaut. |
| `hostprofiler.symbol_uploader.report.max_paths_per_report` | int    | `100`   | Nombre maximal de chemins d'accès aux fichiers binaires conservés par rapport d'envoi de symboles et par niveau de log. Maximum `100000`. Les valeurs hors de la plage allant de `1` à `100000` sont remplacées par la valeur par défaut. |

#### Auto-profilage (diagnostics du support Datadog uniquement) {#self-profiling-datadog-support-diagnostics-only}

Laissez l'auto-profilage désactivé, sauf si le support Datadog vous demande de l'activer.

| Nom                                | Valeurs | Par défaut                     | Description                                                                                                        |
|:--------------------------------------|:-------|:-------------------------------|:-----------------------------------------------------------------------------------------------------------------------|
| `hostprofiler.ddprofiling.enabled`  | bool   | `false`                       | Active le profilage Datadog pour le processus du Full-Host Profiler lui-même. Ce paramètre ne contrôle pas le profilage de vos charges de travail. |
| `hostprofiler.ddprofiling.period`   | int    | `60` secondes lorsque cette option est activée     | Intervalle de collecte de l'auto-profilage. Utilisé uniquement lorsque `hostprofiler.ddprofiling.enabled` est `true`.                       |
| `hostprofiler.ddprofiling.port`     | int    | `7501`                        | Port local utilisé par le serveur HTTP d'auto-profilage. Utilisé uniquement lorsque `hostprofiler.ddprofiling.enabled` est `true`. Ne modifiez ce paramètre que si le port par défaut entre en conflit avec un autre service. |

## Après le déploiement {#after-deployment}

Les profils apparaissent sur la page [Datadog Profiler][5] quelques minutes après le déploiement. Si les profils n'apparaissent pas, contactez le [support Datadog][6].

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/profiler/enabling/full_host/#supported-environments
[2]: /fr/metrics/custom_metrics/
[3]: /fr/agent/configuration/infrastructure-modes/
[4]: https://pkg.go.dev/go.opentelemetry.io/collector/exporter/debugexporter#readme-verbosity-levels
[5]: https://app.datadoghq.com/profiling
[6]: /fr/help/