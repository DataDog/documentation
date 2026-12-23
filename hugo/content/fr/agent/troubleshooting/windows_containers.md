---
further_reading:
- link: /containers/docker/?tab=windows
  tag: Documentation
  text: Docker Agent
- link: /containers/kubernetes/
  tag: Documentation
  text: Agent Kubernetes
- link: /agent/troubleshooting/
  tag: Documentation
  text: Dépannage de l'Agent
- link: /containers/guide/kubernetes-windows-deployments
  tag: Documentation
  text: Installer le Datadog Agent sur Kubernetes avec des nœuds Windows
title: Problèmes avec les conteneurs Windows
---
Cette page décrit les problèmes connus et non résolus pouvant affecter la surveillance d'applications Windows conteneurisées. Pour une configuration initiale sur des clusters Kubernetes à nœuds mixtes, voir [Installer le Datadog Agent sur Kubernetes avec des nœuds Windows][1].

## Problèmes courants {#common-issues}

La surveillance d'applications Windows conteneurisées nécessite Datadog Agent 7.19+.

Voici la liste des versions des systèmes d'exploitation prises en charge :
- Windows Server 2019 (LTSC / 1809)
- Windows Server 2019 1909 (jusqu'à l'Agent 7.39, n'est plus pris en charge par Microsoft)
- Windows Server 2019 2004 ou 20H1 (jusqu'à l'Agent 7.39, n'est plus pris en charge par Microsoft)
- Windows Server 2019 20H2 (Agent 7.33 à 7.39, n'est plus pris en charge par Microsoft)
- Windows Server 2022 LTSC (Agent >=7.34)

Le mode d'isolation Hyper-V n'est pas pris en charge.

Les métriques de host pour le disque, les E/S et le réseau sont désactivées. Elles ne sont pas prises en charge par Windows Server, par conséquent les checks de l'Agent sont désactivés par défaut.

## Problèmes liés à Docker {#docker-issues}

Les live processes ne s'affichent pas dans les conteneurs (à l'exception du Datadog Agent).

## Problèmes liés à Kubernetes {#kubernetes-issues}

Les live processes ne s'affichent pas dans les conteneurs (à l'exception du Datadog Agent).

### Clusters mixtes (Linux + Windows) {#mixed-clusters-linux-windows}

Pour la méthode recommandée de déploiement du Datadog Agent sur des clusters à nœuds mixtes, voir [Installer le Datadog Agent sur Kubernetes avec des nœuds Windows][1]. Cette configuration déploie un déploiement Cluster Agent pour la surveillance au niveau du cluster et deux DaemonSets : un pour les nœuds Linux et un pour les nœuds Windows. Chaque pod de l'Agent surveille son propre nœud. Les DaemonSets utilisent les règles `nodeSelector` et `nodeAffinity` pour planifier les pods sur les nœuds appropriés.

Si vos nœuds ne possèdent pas les étiquettes `kubernetes.io/os: linux` et `kubernetes.io/os: windows` par défaut, la configuration par défaut du DaemonSet échouera. Ajoutez l'étiquette correspondante à chaque nœud.

### Options de configuration limitées pour les déploiements Windows {#limited-configuration-options-for-windows-deployments}

<div class="alert alert-info">Déploiement de l'Agent sur des nœuds Windows avec la ressource <code>DatadogAgent</code> seule n'est pas prise en charge.</div>

Certaines fonctionnalités ne sont pas disponibles sur les nœuds Kubernetes Windows. Pour consulter la liste, voir [Options de configuration limitées pour les déploiements Windows][2].

### Métriques limitées pour les déploiements Windows {#limited-metrics-for-windows-deployments}

En raison des limitations de la plateforme, les pods de l'Agent sur les nœuds Windows rapportent un sous-ensemble des métriques standard. Pour consulter la liste, voir [Données collectées][3].

### HostPort pour APM ou DogStatsD {#hostport-for-apm-or-dogstatsd}

`HostPort` est partiellement pris en charge sur Kubernetes, selon la version de l'OS sous-jacent et le plugin CNI.
Les prérequis pour faire fonctionner `HostPort` sont les suivants :

* La version de Windows Server doit être >= 1909
* Le plugin CNI doit prendre en charge la fonctionnalité `portMappings`

Les plugins CNI suivants prennent en charge cette fonctionnalité :

* Plugin officiel `win-bridge` (version >= 0.8.6) - utilisé par GKE
* Azure CNI Plugin - utilisé par AKS
Plugin * `vpc-bridge` (Kubernetes 1.27.1 et versions ultérieures) – utilisé par EKS

Si votre configuration ne répond pas à ces exigences, APM et DogStatsD fonctionneront uniquement lorsqu'une mise en réseau pod à pod est configurée entre le traceur et l'Agent. Pour configurer la mise en réseau pod-à-pod, utilisez [Communication basée sur les services Kubernetes][4].

### Check Kubelet {#kubelet-check}

Selon votre version de Kubernetes, certaines métriques Kubelet pourraient ne pas être disponibles (ou le check Kubelet pourrait expirer).
Pour une expérience optimale, veuillez utiliser l'un des éléments suivants avec Datadog Agent v7.19.2+ :

* Kubelet v1.16.13+ (v1.16.11+ sur GKE)
* Kubelet v1.17.9+ (v1.17.6+ sur GKE)
* Kubelet v1.18.6+
* Kubelet v1.19+

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/containers/guide/kubernetes-windows-deployments
[2]: /fr/containers/guide/kubernetes-windows-deployments#limited-configuration-options-for-windows-deployments
[3]: /fr/containers/guide/kubernetes-windows-deployments#data-collected
[4]: /fr/tracing/guide/setting_up_apm_with_kubernetes_service