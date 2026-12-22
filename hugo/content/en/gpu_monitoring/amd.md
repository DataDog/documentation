---
title: Set Up GPU Monitoring for AMD GPUs
description: Configure the Datadog Agent to monitor AMD GPUs, and see which metrics are collected and which driver versions they require.
further_reading:
- link: "/gpu_monitoring/setup"
  tag: "Documentation"
  text: "Set up GPU Monitoring"
- link: "/gpu_monitoring/dra"
  tag: "Documentation"
  text: "Set up GPU Monitoring with Dynamic Resource Allocation"
---

## Overview

The Datadog Agent monitors AMD GPUs with the `amd_gpu` check. The check reads the `amdgpu` kernel driver's sysfs files directly, so it does not require ROCm, `amd-smi`, or the AMD Device Metrics Exporter on the host.

AMD GPU metrics use the same names as NVIDIA GPU metrics wherever the two have the same meaning (for example, `gpu.temperature` or `gpu.power.usage`), so dashboards and monitors work across both vendors. Metrics that only AMD GPUs report, such as XGMI throughput, are marked **AMD only** in the [Collected metrics](#collected-metrics) section.

## Prerequisites

| Component | Requirement |
|---|---|
| Datadog Agent | 7.86.0+ |
| [Datadog Operator][1] (Kubernetes) | 1.33.0+, for `features.gpu.vendor` |
| [Datadog Helm chart][5] (Kubernetes) | 3.280.0+, for `datadog.gpuMonitoring.vendor` |
| GPU | AMD Instinct and Radeon GPUs, and other GPUs the `amdgpu` driver supports. See [Driver and kernel support](#driver-and-kernel-support) for the metrics that need an Instinct GPU. |
| Operating system | Linux |

- The `amdgpu` kernel driver is loaded on the GPU hosts, either the driver included in the Linux kernel or `amdgpu-dkms`. See [Driver and kernel support](#driver-and-kernel-support) for the metrics that depend on the driver version.
- On Kubernetes, the GPUs are allocated by the [AMD GPU device plugin][2] (`amd.com/gpu`), or through Dynamic Resource Allocation (DRA) with the [AMD GPU DRA driver][3] (`gpu.amd.com`, Agent 7.87.0 or later). For DRA, also follow Step 1 (attribute GPUs to pods) and Step 2 (collect DRA resource metrics) of [Set Up GPU Monitoring with Dynamic Resource Allocation][4], which also apply to AMD GPUs.
- For per-process GPU memory (`gpu.process.memory.usage`), the Agent container needs access to the GPU render nodes (`/dev/dri/renderD*`). Either use the AMD Container Toolkit as the nodes' default container runtime, which grants access through `AMD_VISIBLE_DEVICES`, or allow the render nodes in the Agent container. Without this access, device metrics are still collected, but per-process memory is incomplete.

On a Linux distribution that packages GPU firmware separately (for example, Ubuntu 26.04 with the kernel's `amdgpu` driver), install the AMD GPU firmware package (`linux-firmware-amd-graphics` on Ubuntu). Without it, the driver fails to initialize the GPU and no metrics are collected.

## Setup

{{< tabs >}}
{{% tab "Datadog Operator" %}}

With Datadog Operator 1.33.0 or later, set `features.gpu.vendor` to `amd`:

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

With `vendor: amd`, the Operator:

- Enables the `amd_gpu` check (`DD_GPU_AMD_ENABLED=true`) and sets `AMD_VISIBLE_DEVICES=all` on the Agent container, if the Agent is 7.86.0 or later.
- Sets no RuntimeClass on the Agent pods, unless you set `features.gpu.requiredRuntimeClassName`.
- Skips the NVIDIA-only settings, such as `NVIDIA_VISIBLE_DEVICES` and the NVIDIA device mounts.

To monitor a cluster with both NVIDIA and AMD GPU nodes, use [DatadogAgentProfiles][1] to set `vendor: amd` on the AMD nodes only.

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md

{{% /tab %}}
{{% tab "Helm" %}}

With Datadog Helm chart 3.280.0 or later, set `datadog.gpuMonitoring.vendor` to `amd`:

```yaml
datadog:
  gpuMonitoring:
    enabled: true
    vendor: amd
```

With `vendor: amd`, the chart:

- Enables the `amd_gpu` check (`DD_GPU_AMD_ENABLED=true`) and sets `AMD_VISIBLE_DEVICES=all` on the Agent container, if the Agent is 7.86.0 or later.
- Sets no RuntimeClass on the Agent pods: the default `runtimeClassName: nvidia` is ignored, because AMD GPU nodes have no `nvidia` runtime handler. To use an AMD RuntimeClass, set `datadog.gpuMonitoring.runtimeClassName` to its name.
- Skips the NVIDIA-only settings, such as `NVIDIA_VISIBLE_DEVICES` and the NVIDIA device mounts.

{{% /tab %}}
{{% tab "Linux (non-containerized)" %}}

In `datadog.yaml`, enable GPU Monitoring and AMD GPU collection, then restart the Agent:

```yaml
gpu:
  enabled: true
  amd:
    enabled: true
```

{{% /tab %}}
{{< /tabs >}}

### Verify the setup

Run the check on a GPU node and confirm that it reports no errors.

On Kubernetes, in the `agent` container of a node Agent pod on a GPU node:

```shell
kubectl exec -it <AGENT_POD_NAME> -c agent -- agent check amd_gpu
```

On a non-containerized Linux host:

```shell
sudo -u dd-agent -- datadog-agent check amd_gpu
```

## Collected metrics

All metrics are tagged with the GPU's `gpu_uuid`, `gpu_device`, and `gpu_vendor:amd`. On Kubernetes, they are also tagged with the pod and container that the GPU is allocated to, while it is allocated.

The **Source** column lists the file under `/sys/class/drm/card<N>/device/`, or the field of the device's binary `gpu_metrics` table, that each metric comes from. `amd-smi` reads the same files.

### Utilization

| Metric | Source | Agent |
|---|---|---|
| `gpu.device.total` | 1 for each GPU bound to the `amdgpu` driver | 7.86.0 |
| `gpu.gr_engine_active` | `gpu_metrics` `GFX_ACTIVITY_ACC`, averaged over the collection interval; otherwise `gpu_busy_percent` | 7.86.0 |
| `gpu.sm_active` | Same as `gpu.gr_engine_active`. AMD GPUs have no per-compute-unit activity counter, so this is the share of time the GPU was busy, not the share of compute units in use. | 7.86.0 |
| `gpu.dram_active` | `gpu_metrics` `MEM_ACTIVITY_ACC` (HBM bandwidth utilization in percent of the peak), averaged over the collection interval; otherwise `mem_busy_percent` | 7.86.0 |

### Memory

| Metric | Source | Agent |
|---|---|---|
| `gpu.memory.limit` | `mem_info_vram_total` | 7.86.0 |
| `gpu.memory.free` | `mem_info_vram_total` minus `mem_info_vram_used` | 7.86.0 |
| `gpu.memory.utilization` | `mem_info_vram_used` divided by `mem_info_vram_total` | 7.86.0 |
| `gpu.process.memory.usage` | VRAM of each process, from `/sys/class/kfd/kfd/proc/<pid>/vram_<gpu_id>` | 7.86.0 |

### Temperature, power, and clocks

| Metric | Source | Agent |
|---|---|---|
| `gpu.temperature` | hwmon sensor labeled `edge`, or `junction` (hotspot) when the GPU has no edge sensor | 7.86.0 |
| `gpu.memory.temperature` | hwmon sensor labeled `mem` (HBM) | 7.86.0 |
| `gpu.power.usage` | hwmon `power1_average`, or `power1_input` | 7.86.0 |
| `gpu.power.management_limit` | hwmon `power1_cap` | 7.86.0 |
| `gpu.clock.speed.graphics` | hwmon `freq` sensor labeled `sclk`; otherwise the marked level of `pp_dpm_sclk` | 7.86.0 |
| `gpu.clock.speed.memory` | hwmon `freq` sensor labeled `mclk`; otherwise the marked level of `pp_dpm_mclk` | 7.86.0 |

### Throttling

Each throttle reason is the fraction of the collection interval the GPU spent throttled for that reason (0 to 1).

| Metric | Source | Agent |
|---|---|---|
| `gpu.clock.throttle_reasons.sw_power_cap` | `gpu_metrics` `PPT_RESIDENCY_ACC` (power limit) | 7.87.0 |
| `gpu.clock.throttle_reasons.sw_thermal_slowdown` | `gpu_metrics` `SOCKET_THM_RESIDENCY_ACC` (socket temperature limit) | 7.87.0 |
| `gpu.clock.throttle_reasons.hw_slowdown` | `gpu_metrics` `PROCHOT_RESIDENCY_ACC` (PROCHOT signal) | 7.87.0 |
| `gpu.clock.throttle_reasons.vr_thermal_slowdown` | `gpu_metrics` `VR_THM_RESIDENCY_ACC` (voltage regulator temperature limit). **AMD only**. | 7.87.0 |
| `gpu.clock.throttle_reasons.hbm_thermal_slowdown` | `gpu_metrics` `HBM_THM_RESIDENCY_ACC` (HBM temperature limit). **AMD only**. | 7.87.0 |

### PCIe and XGMI

| Metric | Source | Agent |
|---|---|---|
| `gpu.pci.link.width.current`, `gpu.pci.link.width.max` | `current_link_width`, `max_link_width` | 7.86.0 |
| `gpu.pci.link.speed.current`, `gpu.pci.link.speed.max` | `current_link_speed`, `max_link_speed`, multiplied by the link width | 7.86.0 |
| `gpu.pci.replay_counter` | `gpu_metrics` `PCIE_REPLAY_COUNT_ACC` | 7.87.0 |
| `gpu.pci.recovery_counter` | `gpu_metrics` `PCIE_L0_TO_RECOV_COUNT_ACC` (link entered recovery from L0). **AMD only**. | 7.87.0 |
| `gpu.pci.nak_sent_counter`, `gpu.pci.nak_received_counter` | `gpu_metrics` `PCIE_NAK_SENT_COUNT_ACC`, `PCIE_NAK_RCVD_COUNT_ACC`. **AMD only**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx`, `gpu.xgmi.throughput.data.tx` | `gpu_metrics` `XGMI_READ_DATA_ACC`, `XGMI_WRITE_DATA_ACC`, per link (`xgmi_link` tag). Only for a GPU in an XGMI hive with at least one other GPU. **AMD only**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx.total`, `gpu.xgmi.throughput.data.tx.total` | Sum of the above over the links. **AMD only**. | 7.87.0 |

### Errors

The ECC counts are summed over the same RAS blocks as the totals of `amd-smi metric --ecc`, and count the errors since the `amdgpu` driver loaded.

| Metric | Source | Agent |
|---|---|---|
| `gpu.errors.ecc.uncorrected.total` | `ras/<block>_err_count` (`ue`), or `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.corrected.total` | `ras/<block>_err_count` (`ce`), or `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.deferred.total` | `ras/<block>_err_count` (`de`), or `ras/aca_<block>`. Uncorrectable errors that the hardware deferred by poisoning the data. **AMD only**. | 7.87.0 |

The ECC totals have no `memory_location` tag because they are summed over the RAS blocks.

## Driver and kernel support

The metrics read from plain sysfs files (memory, temperature, power, clocks, PCIe link) work on any GPU and driver that expose them, including Radeon GPUs. The ECC metrics need a GPU with RAS support, such as an Instinct GPU.

The following metrics come from the `gpu_metrics` table of AMD Instinct MI300 Series and MI350 Series GPUs:

- Throttle reasons
- XGMI throughput
- PCIe replay, recovery, and NAK counters
- Interval averages of the utilization metrics

These metrics need the Linux 6.19 kernel driver or later, or `amdgpu-dkms` from ROCm 7.2 or later. On other GPUs and with earlier drivers, the utilization metrics fall back to `gpu_busy_percent` and `mem_busy_percent`, and the other metrics are not reported.

With the Linux 7.0 kernel driver and later, and with `amdgpu-dkms` 6.19.14, `pp_dpm_sclk` and `pp_dpm_mclk` can mark no clock level while the GPU is under load. Use Agent 7.87.0 or later, which reads the clocks from hwmon, to keep `gpu.clock.speed.graphics` and `gpu.clock.speed.memory` under load.

## Virtual functions

On an SR-IOV virtual function (VF), for example in a cloud VM:

- The ECC counts and the PCIe replay, recovery, and NAK counters are the host's counts, and they persist across guest driver reloads.
- A single VF is not in an XGMI hive with other GPUs, so the XGMI metrics are not reported.

## Further Reading

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-operator
[2]: https://github.com/ROCm/k8s-device-plugin
[3]: https://github.com/ROCm/k8s-gpu-dra-driver
[4]: /gpu_monitoring/dra/
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
