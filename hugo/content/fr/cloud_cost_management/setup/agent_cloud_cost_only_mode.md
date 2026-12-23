---
algolia:
  tags:
  - cloud cost only
  - cloud_cost_only
  - ccm mode
  - infrastructure mode
  - agent
description: Exécutez le Datadog Agent en mode Cloud Cost Only pour permettre l'allocation
  des coûts des conteneurs et les recommandations de calcul sans Infrastructure Monitoring
  ni Container Monitoring.
further_reading:
- link: /agent/configuration/infrastructure-modes/
  tag: Documentation
  text: Configurer les modes d'infrastructure de l'Agent
- link: /cloud_cost_management/allocation/container_cost_allocation/
  tag: Documentation
  text: Allocation des coûts des conteneurs
- link: /cloud_cost_management/recommendations/
  tag: Documentation
  text: Cloud Cost Recommendations
title: Collecter des données sur les conteneurs et les hosts avec l'Agent en mode
  Cloud Cost Only
---
## Présentation {#overview}

Le mode Cloud Cost Only (`infrastructure_mode: cloud_cost_only`) est un mode du Datadog Agent qui envoie uniquement les données dont Cloud Cost Management (CCM) a besoin pour l'allocation des coûts des conteneurs, l'allocation des coûts des volumes persistants et les recommandations de dimensionnement du calcul. Les hosts et les conteneurs dans ce mode ne sont pas facturés au titre d'Infrastructure Monitoring ou de Container Monitoring.

Utilisez le mode Cloud Cost Only lorsque vous souhaitez :

- **Utiliser CCM sans Infrastructure Monitoring** : Allouez les coûts des clusters Kubernetes aux charges de travail et obtenez des recommandations de calcul sans surveiller les hosts dans Datadog.
- **Étendre la couverture CCM aux hosts que vous ne surveillez pas** : Si vous exécutez l'Agent en mode Full sur certains hosts, exécutez-le en mode Cloud Cost Only sur les autres afin que CCM couvre l'ensemble de votre environnement.

Pour surveiller également ces hosts et conteneurs avec des fonctionnalités Datadog telles que les dashboards, les monitors et Live Containers, conservez l'Agent dans le [mode Full][1] par défaut. CCM utilise également les données provenant des Agents en mode Full.

## Prérequis {#requirements}

- **Plan** : Un plan Cloud Cost Management Enterprise. Contactez votre équipe de compte Datadog ou le [support Datadog][2] pour confirmer votre plan avant de déployer des Agents dans ce mode.
- **Version de l'Agent** : Datadog Agent 7.82.0 ou version ultérieure. Pour Kubernetes, Datadog recommande la version 7.86.0 ou ultérieure, car les versions antérieures nécessitent [un paramètre supplémentaire](#agent-versions-7820-to-785x).
- **Données de coûts cloud** : Coûts [AWS][3], [Azure][4] ou [Google Cloud][5] configurés dans CCM. CCM alloue les coûts de votre facture cloud aux hosts et aux conteneurs signalés par l'Agent.
- **Collecteur** : Le Datadog Agent. Les collecteurs OpenTelemetry ne prennent pas en charge le mode Cloud Cost Only.

## Fonctionnalités par mode {#capabilities-by-mode}

| Fonctionnalité | Cloud Cost Only | Full (par défaut) |
|---|---|---|
| [Allocation des coûts des conteneurs][6] (Kubernetes) | {{< X >}} | {{< X >}} |
| Allocation des coûts des volumes persistants | {{< X >}} | {{< X >}} |
| [Recommandations de redimensionnement des ressources de calcul](#supported-recommendations) | {{< X >}} | {{< X >}} |
| Métriques de coût CCM dans les dashboards, les monitors et Metrics Explorer | {{< X >}} | {{< X >}} |
| Métriques personnalisées et vérifications personnalisées | {{< X >}} | {{< X >}} |
| Métriques de l'Agent dans les dashboards, les monitors et Metrics Explorer | | {{< X >}} |
| Vues Infrastructure List, Hostmap et Container | | {{< X >}} |
| Live Containers et Live Processes | | {{< X >}} |

**Remarque** : les métriques issues des [vérifications personnalisées][7] (vérifications préfixées par `custom_`) et les métriques que vous envoyez via DogStatsD fonctionnent de la même manière dans les deux modes. Elles sont disponibles dans tout Datadog et sont facturées en tant que [métriques personnalisées][8].

## Configurer le mode Cloud Cost Only {#set-up-cloud-cost-only-mode}

Définissez le mode lors de l'installation de l'Agent afin que le host transmette des données en mode Cloud Cost Only dès sa première connexion à Datadog. Datadog facture Infrastructure Monitoring pour toute période durant laquelle un host rapporte des données en mode Full.

### Kubernetes {#kubernetes}

Définissez `DD_INFRASTRUCTURE_MODE` sur `cloud_cost_only` sur chaque composant de l'Agent dans le cluster : l'Agent de nœud, le Cluster Agent et, si vous les utilisez, les Cluster Check Runners. Si vous le définissez uniquement sur l'Agent de nœud, le Cluster Agent continuera de rapporter des données en mode Full.

Suivez les [instructions d'installation Kubernetes][9] correspondant à votre méthode d'installation et ajoutez la configuration suivante.

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Dans `spec.global.env`, définissez `DD_INFRASTRUCTURE_MODE`. Les variables d'environnement globales s'appliquent à l'Agent de nœud, au Cluster Agent et aux Cluster Check Runners.

{{< code-block lang="yaml" filename="datadog-agent.yaml" >}}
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
    env:
      - name: DD_INFRASTRUCTURE_MODE
        value: cloud_cost_only
  features:
    orchestratorExplorer:
      enabled: true
{{< /code-block >}}

Appliquez la configuration :

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}

Dans Helm, `datadog.env` s'applique uniquement aux Agents de nœud. Définissez `DD_INFRASTRUCTURE_MODE` dans `datadog.env`, `clusterAgent.env` et `clusterChecksRunner.env`.

{{< code-block lang="yaml" filename="datadog-values.yaml" >}}
datadog:
  clusterName: <CLUSTER_NAME>
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
  orchestratorExplorer:
    enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterAgent:
  enabled: true
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only

clusterChecksRunner:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
{{< /code-block >}}

Installez ou mettez à niveau la version :

```shell
helm upgrade --install datadog-agent datadog/datadog -f datadog-values.yaml
```

{{% /tab %}}
{{< /tabs >}}

Remplacez `<CLUSTER_NAME>` par le nom de votre cluster et `<DATADOG_SITE>` par {{< region-param key="dd_site" code="true" >}}.

#### Versions de l'Agent 7.82.0 à 7.85.x {#agent-versions-7820-to-785x}

Si votre cluster exécute l'Agent 7.82.0 à 7.85.x et que vous ne pouvez pas effectuer la mise à niveau, ajoutez également le paramètre suivant afin que Datadog traite les ressources Kubernetes du cluster comme Cloud Cost Only :

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  features:
    orchestratorExplorer:
      enabled: true
      extraTags:
        - infra_mode:cloud_cost_only
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
clusterAgent:
  env:
    - name: DD_INFRASTRUCTURE_MODE
      value: cloud_cost_only
    - name: DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS
      value: "infra_mode:cloud_cost_only"
```

{{% /tab %}}
{{< /tabs >}}

Après avoir effectué la mise à niveau vers la version 7.86.0 ou ultérieure, vous pouvez supprimer ce paramètre.

### Hosts {#hosts}

{{< tabs >}}
{{% tab "Linux" %}}

Remplacez `<API_KEY>` par votre [clé d'API Datadog][101] et `<DATADOG_SITE>` par {{< region-param key="dd_site" code="true" >}}:

```shell
DD_API_KEY="<API_KEY>" \
DD_SITE="<DATADOG_SITE>" \
DD_INFRASTRUCTURE_MODE="cloud_cost_only" \
bash -c "$(curl -L https://install.datadoghq.com/scripts/install_script_agent7.sh)"
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Windows" %}}

Remplacez `<API_KEY>` par votre [clé d'API Datadog][101] et `<DATADOG_SITE>` par {{< region-param key="dd_site" code="true" >}}:

```powershell
$p = Start-Process -Wait -PassThru msiexec -ArgumentList '/qn /i "https://windows-agent.datadoghq.com/datadog-agent-7-latest.amd64.msi" /log C:\Windows\SystemTemp\install-datadog.log APIKEY="<API_KEY>" SITE="<DATADOG_SITE>" DD_INFRASTRUCTURE_MODE="cloud_cost_only"'
if ($p.ExitCode -ne 0) {
  Write-Host "msiexec failed with exit code $($p.ExitCode) please check the logs at C:\Windows\SystemTemp\install-datadog.log" -ForegroundColor Red
}
```

[101]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Agent existant" %}}

1. [Mettez à niveau l'Agent][101] vers la version 7.82.0 ou ultérieure. Pour vérifier la version installée, exécutez `datadog-agent version` ou ouvrez [Fleet Automation][102].
1. Dans le [fichier de configuration de l'Agent][103], ajoutez `infrastructure_mode` au niveau racine :

    {{< code-block lang="yaml" filename="datadog.yaml" >}}
infrastructure_mode: cloud_cost_only
    {{< /code-block >}}

1. [Redémarrez l'Agent][104].

[101]: /fr/agent/guide/upgrade_agent_fleet_automation/
[102]: https://app.datadoghq.com/fleet
[103]: /fr/agent/configuration/agent-configuration-files/
[104]: /fr/agent/configuration/agent-commands/#restart-the-agent
{{% /tab %}}
{{< /tabs >}}

### Activer les intégrations cloud pour les recommandations {#enable-cloud-integrations-for-recommendations}

Les recommandations de dimensionnement utilisent également des métriques provenant des intégrations [AWS][10], [Azure][11] et [Google Cloud][12], telles que le débit et les opérations sur disque. Activez l'intégration pour chaque compte cloud dont les ressources doivent faire l'objet de recommandations. Sans l'intégration, CCM génère moins de recommandations.

Les intégrations cloud sont facturées selon leur tarification standard. Le mode Cloud Cost Only s'applique uniquement aux données envoyées par l'Agent.

## Éviter les frais d'infrastructure imprévus {#avoid-unexpected-infrastructure-charges}

Le mode Cloud Cost Only s'applique uniquement aux données provenant de l'Agent. Les éléments suivants peuvent toujours entraîner des frais d'Infrastructure Monitoring ou de Container Monitoring :

- **Intégrations cloud et de virtualisation** : Si l'intégration AWS, Azure, Google Cloud, vSphere, Proxmox ou Nutanix découvre une VM, celle-ci peut être facturée en tant que host d'infrastructure même si son Agent s'exécute en mode Cloud Cost Only. Pour éviter cela, excluez ces VM de la collecte des hosts par l'intégration (par exemple, avec les [filtres de collecte de ressources de l'intégration AWS][13]) et laissez l'Agent collecter les données dont CCM a besoin.
- **Composants de l'Agent laissés en mode Full** : Dans Kubernetes, tout Agent de nœud, Cluster Agent ou Cluster Check Runner sans `DD_INFRASTRUCTURE_MODE=cloud_cost_only` transmet des données en mode Full.
- **Utilisation avant le changement** : Les hosts sont facturés pour la période durant laquelle ils ont transmis des données en mode Full avant que vous ne définissiez le mode Cloud Cost Only.
- **Produits nécessitant Infrastructure Monitoring** : Les produits tels que Kubernetes Autoscaling nécessitent des Agents en mode Full.

Pour vérifier quels hosts transmettent encore des données en mode Full, consultez [Vérifier le mode](#verify-the-mode).

## Vérifier le mode {#verify-the-mode}

1. Accédez à [Fleet Automation][14] et sélectionnez l'onglet {{< ui >}}View Agents{{< /ui >}}.
1. Dans la liste déroulante {{< ui >}}Group by{{< /ui >}}, sélectionnez {{< ui >}}Infrastructure Mode{{< /ui >}}.
1. Vérifiez que vos hosts se trouvent dans le groupe `cloud_cost_only`. Les hosts du groupe `full` transmettent encore des données en mode Full.

Pour vérifier un Agent, exécutez `datadog-agent config | grep infrastructure_mode` sur le host, ou `kubectl exec` dans le pod de l'Agent ou du Cluster Agent et exécutez `agent config | grep infrastructure_mode`.

Une fois que l'Agent a transmis des données pendant quelques heures, les coûts des conteneurs apparaissent sur la page [Containers][15] dans CCM.

## Recommandations prises en charge {#supported-recommendations}

Lorsque les Agents sont en mode Cloud Cost Only, CCM génère les recommandations suivantes :

| Cloud | Recommandations |
|---|---|
| AWS | Downsize EC2 Instance, Terminate Unused EC2 Instance, Downsize Auto Scaling Group |
| Azure | Downsize Azure VM Instance, Delete Azure VM Instance |
| Google Cloud | Downsize Compute Instance, Delete Compute Instance |

## Données collectées {#data-collected}

CCM utilise les données suivantes provenant des Agents en mode Cloud Cost Only et des intégrations cloud.

**Métriques de l'Agent** :

- `kubernetes.cpu.usage.total`
- `kubernetes.memory.usage`
- `kubernetes_state.pod.uptime`
- `kubernetes.kubelet.volume.stats.used_bytes`
- `kubernetes.kubelet.volume.stats.available_bytes`
- `gpu.gr_engine_active`
- `system.cpu.user`
- `system.mem.pct_usable`
- `system.net.bytes_rcvd`
- `system.net.bytes_sent`

**Ressources** : pods Kubernetes, nœuds, volumes persistants et demandes de volumes persistants ; conteneurs ; et hosts.

**Métriques d'intégration cloud** (lorsque l'intégration est activée) :

- Octets et opérations de lecture et d'écriture de volume EBS (`aws.ebs.volume_*`)
- Octets et opérations de lecture et d'écriture de disque géré Azure (`azure.compute_disks.composite_disk_*`)
- Octets et opérations de lecture et d'écriture de disque Google Cloud (`gcp.gce.instance.disk.*`)

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/agent/configuration/infrastructure-modes/#full
[2]: /fr/help/
[3]: /fr/cloud_cost_management/setup/aws/
[4]: /fr/cloud_cost_management/setup/azure/
[5]: /fr/cloud_cost_management/setup/google_cloud/
[6]: /fr/cloud_cost_management/allocation/container_cost_allocation/
[7]: /fr/extend/custom_checks/
[8]: /fr/metrics/custom_metrics/
[9]: /fr/containers/kubernetes/installation/
[10]: /fr/integrations/amazon_web_services/
[11]: /fr/integrations/azure/
[12]: /fr/integrations/google_cloud_platform/
[13]: /fr/integrations/amazon_web_services/#resource-collection
[14]: https://app.datadoghq.com/fleet
[15]: https://app.datadoghq.com/cost/containers