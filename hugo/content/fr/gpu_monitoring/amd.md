---
description: Configurez le Datadog Agent pour surveiller les GPU AMD, et découvrez
  quelles métriques sont collectées et quelles versions de pilote sont requises.
further_reading:
- link: /gpu_monitoring/setup
  tag: Documentation
  text: Configurez GPU Monitoring
- link: /gpu_monitoring/dra
  tag: Documentation
  text: Configurer la surveillance des GPU avec l'allocation dynamique de ressources
title: Configurer la surveillance des GPU pour les GPU AMD
---
## Présentation {#overview}

Le Datadog Agent surveille les GPU AMD avec la vérification `amd_gpu`. La vérification lit directement les fichiers sysfs du pilote du noyau `amdgpu` ; elle ne nécessite donc ni ROCm, ni `amd-smi`, ni l'AMD Device Metrics Exporter sur le host.

Les métriques de GPU AMD utilisent les mêmes noms que les métriques de GPU NVIDIA lorsqu'elles ont la même signification (par exemple, `gpu.temperature` ou `gpu.power.usage`), ce qui permet aux dashboards et aux moniteurs de fonctionner avec les GPU des deux fabricants. Les métriques rapportées uniquement par les GPU AMD, telles que le débit XGMI, sont marquées **AMD uniquement** dans la section [Métriques collectées](#collected-metrics).

## Prérequis {#prerequisites}

| Composant | Exigence |
|---|---|
| Datadog Agent | 7.86.0+ |
| [Datadog Operator][1] (Kubernetes) | 1.33.0+, pour `features.gpu.vendor` |
| [Datadog Helm chart][5] (Kubernetes) | 3.280.0+, pour `datadog.gpuMonitoring.vendor` |
| GPU | GPU AMD Instinct et Radeon, ainsi que les autres GPU pris en charge par le pilote `amdgpu`. Consultez [Prise en charge des pilotes et du noyau](#driver-and-kernel-support) pour connaître les métriques nécessitant un GPU Instinct. |
| Système d'exploitation | Linux |

- Le pilote `amdgpu` du noyau est chargé sur les hosts GPU, qu'il s'agisse du pilote inclus dans le noyau Linux ou de `amdgpu-dkms`. Consultez [Prise en charge des pilotes et du noyau](#driver-and-kernel-support) pour connaître les métriques qui dépendent de la version du pilote.
- Sur Kubernetes, les GPU sont alloués par le [plugin d'appareils GPU AMD][2] (`amd.com/gpu`), ou via l'allocation dynamique de ressources (DRA) avec le [pilote DRA GPU AMD][3] (`gpu.amd.com`, Agent 7.87.0 ou version ultérieure). Pour le DRA, suivez également l'étape 1 (attribuer des GPU aux pods) et l'étape 2 (collecter les métriques de ressources DRA) de [Configurer la surveillance des GPU avec l'allocation dynamique de ressources][4], qui s'appliquent également aux GPU AMD.
- Pour la mémoire GPU par processus (`gpu.process.memory.usage`), le conteneur de l'Agent doit avoir accès aux nœuds de rendu GPU (`/dev/dri/renderD*`). Utilisez soit l'AMD Container Toolkit comme runtime de conteneur par défaut des nœuds, ce qui accorde l'accès via `AMD_VISIBLE_DEVICES`, soit autorisez les nœuds de rendu dans le conteneur Agent. Sans cet accès, les métriques des appareils sont toujours collectées, mais la mémoire par processus est incomplète.

Sur une distribution Linux qui conditionne le firmware GPU séparément (par exemple, Ubuntu 26.04 avec le pilote `amdgpu` du noyau), installez le package de firmware GPU AMD (`linux-firmware-amd-graphics` sur Ubuntu). Sans cela, le pilote ne parvient pas à initialiser le GPU et aucune métrique n'est collectée.

## Configuration {#setup}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Avec Datadog Operator 1.33.0 ou version ultérieure, définissez `features.gpu.vendor` sur `amd` :

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    gpu:
      enabled: true
      vendor: amd
```

Avec `vendor: amd`, Datadog Operator :

- Active la vérification `amd_gpu` (`DD_GPU_AMD_ENABLED=true`) et définit `AMD_VISIBLE_DEVICES=all` sur le conteneur Agent, si l'Agent est en version 7.86.0 ou ultérieure.
- Ne définit aucune RuntimeClass sur les pods Agent, sauf si vous définissez `features.gpu.requiredRuntimeClassName`.
- Ignore les paramètres spécifiques à NVIDIA, tels que `NVIDIA_VISIBLE_DEVICES` et les montages d'appareils NVIDIA.

Pour surveiller un cluster avec des nœuds GPU NVIDIA et AMD, utilisez [DatadogAgentProfiles][1] pour définir `vendor: amd` uniquement sur les nœuds AMD.

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md

{{% /tab %}}
{{% tab "Helm" %}}

Avec Datadog Helm chart 3.280.0 ou version ultérieure, définissez `datadog.gpuMonitoring.vendor` sur `amd` :

```yaml
datadog:
  gpuMonitoring:
    enabled: true
    vendor: amd
```

Avec `vendor: amd`, le chart :

- Active la vérification `amd_gpu` (`DD_GPU_AMD_ENABLED=true`) et définit `AMD_VISIBLE_DEVICES=all` sur le conteneur Agent, si l'Agent est en version 7.86.0 ou ultérieure.
- Ne définit aucune RuntimeClass sur les pods Agent : la valeur par défaut `runtimeClassName: nvidia` est ignorée, car les nœuds GPU AMD n'ont pas de gestionnaire de runtime `nvidia`. Pour utiliser une RuntimeClass AMD, définissez `datadog.gpuMonitoring.runtimeClassName` sur son nom.
- Ignore les paramètres spécifiques à NVIDIA, tels que `NVIDIA_VISIBLE_DEVICES` et les montages d'appareils NVIDIA.

{{% /tab %}}
{{% tab "Linux (non conteneurisé)" %}}

Dans `datadog.yaml`, activez la surveillance GPU et la collecte GPU AMD, puis redémarrez l'Agent :

```yaml
gpu:
  enabled: true
  amd:
    enabled: true
```

{{% /tab %}}
{{< /tabs >}}

### Vérifiez la configuration {#verify-the-setup}

Exécutez la vérification sur un nœud GPU et confirmez qu'elle ne signale aucune erreur.

Sur Kubernetes, dans le conteneur `agent` d'un pod Agent de nœud sur un nœud GPU :

```shell
kubectl exec -it <AGENT_POD_NAME> -c agent -- agent check amd_gpu
```

Sur un host Linux non conteneurisé :

```shell
sudo -u dd-agent -- datadog-agent check amd_gpu
```

## Métriques collectées {#collected-metrics}

Toutes les métriques sont taguées avec le `gpu_uuid`, le `gpu_device` et le `gpu_vendor:amd` du GPU. Sur Kubernetes, elles sont également taguées avec le pod et le conteneur auxquels le GPU est alloué, tant qu'il est alloué.

La colonne **Source** répertorie, pour chaque métrique, le fichier sous `/sys/class/drm/card<N>/device/` ou le champ du tableau binaire `gpu_metrics` de l'appareil dont elle provient. `amd-smi` lit les mêmes fichiers.

### Utilisation {#utilization}

| Métrique | Source | Agent |
|---|---|---|
| `gpu.device.total` | 1 pour chaque GPU lié au pilote `amdgpu` | 7.86.0 |
| `gpu.gr_engine_active` | `gpu_metrics` `GFX_ACTIVITY_ACC`, moyennée sur l'intervalle de collecte ; sinon `gpu_busy_percent` | 7.86.0 |
| `gpu.sm_active` | Identique à `gpu.gr_engine_active`. Les GPU AMD ne disposent pas de compteur d'activité par unité de calcul ; il s'agit donc de la part de temps pendant laquelle le GPU a été occupé, et non de la part des unités de calcul utilisées. | 7.86.0 |
| `gpu.dram_active` | `gpu_metrics` `MEM_ACTIVITY_ACC` (utilisation de la bande passante HBM en pourcentage du pic), moyennée sur l'intervalle de collecte ; sinon `mem_busy_percent` | 7.86.0 |

### Mémoire {#memory}

| Métrique | Source | Agent |
|---|---|---|
| `gpu.memory.limit` | `mem_info_vram_total` | 7.86.0 |
| `gpu.memory.free` | `mem_info_vram_total` moins `mem_info_vram_used` | 7.86.0 |
| `gpu.memory.utilization` | `mem_info_vram_used` divisé par `mem_info_vram_total` | 7.86.0 |
| `gpu.process.memory.usage` | VRAM de chaque processus, provenant de `/sys/class/kfd/kfd/proc/<pid>/vram_<gpu_id>` | 7.86.0 |

### Température, puissance et fréquences d'horloge {#temperature-power-and-clocks}

| Métrique | Source | Agent |
|---|---|---|
| `gpu.temperature` | capteur hwmon étiqueté `edge`, ou `junction` (point chaud) lorsque le GPU n'a pas de capteur de bord | 7.86.0 |
| `gpu.memory.temperature` | capteur hwmon étiqueté `mem` (HBM) | 7.86.0 |
| `gpu.power.usage` | hwmon `power1_average`, ou `power1_input` | 7.86.0 |
| `gpu.power.management_limit` | hwmon `power1_cap` | 7.86.0 |
| `gpu.clock.speed.graphics` | capteur hwmon `freq` étiqueté `sclk` ; sinon, le niveau indiqué de `pp_dpm_sclk` | 7.86.0 |
| `gpu.clock.speed.memory` | capteur hwmon `freq` étiqueté `mclk` ; sinon, le niveau indiqué de `pp_dpm_mclk` | 7.86.0 |

### Limitation {#throttling}

Chaque motif de limitation correspond à la fraction de l'intervalle de collecte pendant laquelle le GPU a été limité pour cette raison (de 0 à 1).

| Métrique | Source | Agent |
|---|---|---|
| `gpu.clock.throttle_reasons.sw_power_cap` | `gpu_metrics` `PPT_RESIDENCY_ACC` (limite de puissance) | 7.87.0 |
| `gpu.clock.throttle_reasons.sw_thermal_slowdown` | `gpu_metrics` `SOCKET_THM_RESIDENCY_ACC` (limite de température du socket) | 7.87.0 |
| `gpu.clock.throttle_reasons.hw_slowdown` | `gpu_metrics` `PROCHOT_RESIDENCY_ACC` (signal PROCHOT) | 7.87.0 |
| `gpu.clock.throttle_reasons.vr_thermal_slowdown` | `gpu_metrics` `VR_THM_RESIDENCY_ACC` (limite de température du régulateur de tension). **AMD uniquement**. | 7.87.0 |
| `gpu.clock.throttle_reasons.hbm_thermal_slowdown` | `gpu_metrics` `HBM_THM_RESIDENCY_ACC` (limite de température HBM). **AMD uniquement**. | 7.87.0 |

### PCIe et XGMI {#pcie-and-xgmi}

| Métrique | Source | Agent |
|---|---|---|
| `gpu.pci.link.width.current`, `gpu.pci.link.width.max` | `current_link_width`, `max_link_width` | 7.86.0 |
| `gpu.pci.link.speed.current`, `gpu.pci.link.speed.max` | `current_link_speed`, `max_link_speed`, multiplié par la largeur du lien | 7.86.0 |
| `gpu.pci.replay_counter` | `gpu_metrics` `PCIE_REPLAY_COUNT_ACC` | 7.87.0 |
| `gpu.pci.recovery_counter` | `gpu_metrics` `PCIE_L0_TO_RECOV_COUNT_ACC` (le lien est entré en récupération depuis L0). **AMD uniquement**. | 7.87.0 |
| `gpu.pci.nak_sent_counter`, `gpu.pci.nak_received_counter` | `gpu_metrics` `PCIE_NAK_SENT_COUNT_ACC`, `PCIE_NAK_RCVD_COUNT_ACC`. **AMD uniquement**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx`, `gpu.xgmi.throughput.data.tx` | `gpu_metrics` `XGMI_READ_DATA_ACC`, `XGMI_WRITE_DATA_ACC`, par lien (tag `xgmi_link`). Uniquement pour un GPU dans une grappe XGMI avec au moins un autre GPU. **AMD uniquement**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx.total`, `gpu.xgmi.throughput.data.tx.total` | Somme des éléments ci-dessus sur les liens. **AMD uniquement**. | 7.87.0 |

### Erreurs {#errors}

Les comptages ECC sont cumulés sur les mêmes blocs RAS que les totaux de `amd-smi metric --ecc` et comptabilisent les erreurs depuis le chargement du pilote `amdgpu`.

| Métrique | Source | Agent |
|---|---|---|
| `gpu.errors.ecc.uncorrected.total` | `ras/<block>_err_count` (`ue`), ou `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.corrected.total` | `ras/<block>_err_count` (`ce`), ou `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.deferred.total` | `ras/<block>_err_count` (`de`), ou `ras/aca_<block>`. Erreurs non corrigibles dont le matériel a différé le traitement en empoisonnant les données. **AMD uniquement**. | 7.87.0 |

Les totaux ECC n'ont pas de tag `memory_location` car ils sont additionnés sur les blocs RAS.

## Prise en charge du pilote et du noyau {#driver-and-kernel-support}

Les métriques lues à partir de simples fichiers sysfs (mémoire, température, puissance, fréquences d'horloge, liaison PCIe) fonctionnent sur tous les GPU et avec tous les pilotes qui les exposent, y compris les GPU Radeon. Les métriques ECC nécessitent un GPU avec prise en charge RAS, tel qu'un GPU Instinct.

Les métriques suivantes proviennent du tableau `gpu_metrics` des GPU AMD Instinct série MI300 et série MI350 :

- Motifs de limitation
- Débit XGMI
- Compteurs de rejeu, de récupération et NAK PCIe
- Moyennes des métriques d'utilisation sur l'intervalle

Ces métriques nécessitent le pilote de noyau Linux 6.19 ou une version ultérieure, ou `amdgpu-dkms` de ROCm 7.2 ou une version ultérieure. Sur d'autres GPU et avec des pilotes antérieurs, les métriques d'utilisation utilisent `gpu_busy_percent` et `mem_busy_percent` comme métriques de repli, et les autres métriques ne sont pas remontées.

Avec le pilote de noyau Linux 7.0 et versions ultérieures, et avec `amdgpu-dkms` 6.19.14, `pp_dpm_sclk` et `pp_dpm_mclk` peuvent indiquer l'absence de niveau d'horloge pendant que le GPU est en charge. Utilisez l'Agent 7.87.0 ou une version ultérieure, qui lit les fréquences d'horloge depuis hwmon, pour que `gpu.clock.speed.graphics` et `gpu.clock.speed.memory` restent disponibles lorsque le GPU est en charge.

## Fonctions virtuelles {#virtual-functions}

Sur une fonction virtuelle (VF) SR-IOV, par exemple dans une VM cloud :

- Les comptages ECC ainsi que les compteurs de rejeu, de récupération et de NAK PCIe sont ceux du host et persistent après les rechargements du pilote invité.
- Une VF unique n'est pas dans une grappe XGMI avec d'autres GPU, donc les métriques XGMI ne sont pas remontées.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-operator
[2]: https://github.com/ROCm/k8s-device-plugin
[3]: https://github.com/ROCm/k8s-gpu-dra-driver
[4]: /fr/gpu_monitoring/dra/
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md