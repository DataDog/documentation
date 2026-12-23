---
description: Configure el Datadog Agent para monitorear GPUs AMD y vea qué métricas
  se recopilan y qué versiones de controlador requieren.
further_reading:
- link: /gpu_monitoring/setup
  tag: Documentación
  text: Configure el seguimiento de GPU
- link: /gpu_monitoring/dra
  tag: Documentación
  text: Configure el monitoreo de GPU con asignación dinámica de recursos
title: Configure el monitoreo de GPU para GPUs AMD
---
## Descripción general {#overview}

El Datadog Agent monitorea las GPUs AMD con la verificación `amd_gpu`. La verificación lee los archivos sysfs del controlador de kernel `amdgpu` directamente, por lo que no requiere ROCm, `amd-smi` ni el AMD Device Metrics Exporter en el servidor.

Las métricas de GPU AMD usan los mismos nombres que las métricas de GPU NVIDIA siempre que ambas tengan el mismo significado (por ejemplo, `gpu.temperature` o `gpu.power.usage`), por lo que los paneles y monitores funcionan para ambos proveedores. Las métricas que solo reportan las GPUs AMD, como el rendimiento de XGMI, están marcadas como **Solo AMD** en la sección [Métricas recopiladas](#collected-metrics).

## Requisitos previos {#prerequisites}

| Componente | Requisito |
|---|---|
| Datadog Agent | 7.86.0+ |
| [Datadog Operator][1] (Kubernetes) | 1.33.0+, para `features.gpu.vendor` |
| [Datadog Helm chart][5] (Kubernetes) | 3.280.0+, para `datadog.gpuMonitoring.vendor` |
| GPU | GPUs AMD Instinct y Radeon, y otras GPUs que el controlador `amdgpu` admita. Consulte [Soporte de controlador y kernel](#driver-and-kernel-support) para conocer las métricas que requieren una GPU Instinct. |
| Sistema operativo | Linux |

- El controlador de kernel `amdgpu` está cargado en los servidores de GPU, ya sea el controlador incluido en el kernel de Linux o `amdgpu-dkms`. Consulte [Soporte de controlador y kernel](#driver-and-kernel-support) para conocer las métricas que dependen de la versión del controlador.
- En Kubernetes, el [AMD GPU device plugin][2] (`amd.com/gpu`) asigna las GPUs, o se asignan mediante la asignación dinámica de recursos (DRA) con el [AMD GPU DRA driver][3] (`gpu.amd.com`, Agent 7.87.0 o posterior). Para DRA, siga también el paso 1 (asignar GPUs a pods) y el paso 2 (recopilar métricas de recursos de DRA) de [Configure el monitoreo de GPU con asignación dinámica de recursos][4], que también se aplican a las GPUs AMD.
- Para la memoria de GPU por proceso (`gpu.process.memory.usage`), el contenedor del Agent necesita acceso a los nodos de renderizado de GPU (`/dev/dri/renderD*`). Utilice el AMD Container Toolkit como entorno de ejecución de contenedores predeterminado de los nodos, que otorga acceso a través de `AMD_VISIBLE_DEVICES`, o permita el acceso a los nodos de renderizado en el contenedor del Agent. Sin este acceso, las métricas del dispositivo aún se recopilan, pero la memoria por proceso está incompleta.

En una distribución de Linux que empaqueta el firmware de GPU por separado (por ejemplo, Ubuntu 26.04 con el controlador `amdgpu` del kernel), instale el paquete de firmware de GPU AMD (`linux-firmware-amd-graphics` en Ubuntu). Sin él, el controlador no logra inicializar la GPU y no se recopilan métricas.

## Configuración {#setup}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Con Datadog Operator 1.33.0 o posterior, establezca `features.gpu.vendor` en `amd`:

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

Con `vendor: amd`, el Datadog Operator:

- Habilita la verificación `amd_gpu` (`DD_GPU_AMD_ENABLED=true`) y establece `AMD_VISIBLE_DEVICES=all` en el contenedor del Agent si el Agent es 7.86.0 o posterior.
- No establece ninguna RuntimeClass en los pods del Agent, a menos que establezca `features.gpu.requiredRuntimeClassName`.
- Omite los ajustes exclusivos de NVIDIA, como `NVIDIA_VISIBLE_DEVICES` y los montajes de dispositivos NVIDIA.

Para monitorear un clúster con nodos de GPU NVIDIA y AMD, use [DatadogAgentProfiles][1] para establecer `vendor: amd` solo en los nodos AMD.

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md

{{% /tab %}}
{{% tab "Helm" %}}

Con el chart de Helm de Datadog 3.280.0 o posterior, establezca `datadog.gpuMonitoring.vendor` en `amd`:

```yaml
datadog:
  gpuMonitoring:
    enabled: true
    vendor: amd
```

Con `vendor: amd`, el chart:

- Habilita la verificación `amd_gpu` (`DD_GPU_AMD_ENABLED=true`) y establece `AMD_VISIBLE_DEVICES=all` en el contenedor del Agent si el Agent es 7.86.0 o posterior.
- No establece ninguna RuntimeClass en los pods del Agent: se ignora la `runtimeClassName: nvidia` predeterminada porque los nodos de GPU AMD no tienen un controlador de tiempo de ejecución `nvidia`. Para usar una RuntimeClass de AMD, establezca `datadog.gpuMonitoring.runtimeClassName` en su nombre.
- Omite los ajustes exclusivos de NVIDIA, como `NVIDIA_VISIBLE_DEVICES` y los montajes de dispositivos NVIDIA.

{{% /tab %}}
{{% tab "Linux (sin contenedores)" %}}

En `datadog.yaml`, habilite el monitoreo de GPU y la recopilación de datos de GPU AMD y, luego, reinicie el Agent:

```yaml
gpu:
  enabled: true
  amd:
    enabled: true
```

{{% /tab %}}
{{< /tabs >}}

### Verifique la configuración {#verify-the-setup}

Ejecute la verificación en un nodo de GPU y confirme que no reporte errores.

En Kubernetes, en el contenedor `agent` de un pod del Agent de nodo en un nodo GPU:

```shell
kubectl exec -it <AGENT_POD_NAME> -c agent -- agent check amd_gpu
```

En un servidor Linux no contenedorizado:

```shell
sudo -u dd-agent -- datadog-agent check amd_gpu
```

## Métricas recopiladas {#collected-metrics}

Todas las métricas están etiquetadas con el `gpu_uuid`, `gpu_device` y `gpu_vendor:amd` de la GPU. En Kubernetes, también están etiquetadas con el pod y el contenedor al que está asignada la GPU, mientras esté asignada.

La columna **Fuente** indica el archivo ubicado en `/sys/class/drm/card<N>/device/` o el campo de la tabla binaria `gpu_metrics` del dispositivo del que proviene cada métrica. `amd-smi` lee los mismos archivos.

### Utilización {#utilization}

| Métrica | Fuente | Agent |
|---|---|---|
| `gpu.device.total` | 1 para cada GPU vinculada al controlador `amdgpu` | 7.86.0 |
| `gpu.gr_engine_active` | `gpu_metrics` `GFX_ACTIVITY_ACC`, promediado durante el intervalo de recolección; de lo contrario `gpu_busy_percent` | 7.86.0 |
| `gpu.sm_active` | Igual que `gpu.gr_engine_active`. Las GPU AMD no tienen un contador de actividad por unidad de cómputo, por lo que esta es la proporción de tiempo que la GPU estuvo ocupada, no la proporción de unidades de cómputo en uso. | 7.86.0 |
| `gpu.dram_active` | `gpu_metrics` `MEM_ACTIVITY_ACC` (utilización del ancho de banda HBM en porcentaje del pico), promediada durante el intervalo de recolección; de lo contrario `mem_busy_percent` | 7.86.0 |

### Memoria {#memory}

| Métrica | Fuente | Agent |
|---|---|---|
| `gpu.memory.limit` | `mem_info_vram_total` | 7.86.0 |
| `gpu.memory.free` | `mem_info_vram_total` menos `mem_info_vram_used` | 7.86.0 |
| `gpu.memory.utilization` | `mem_info_vram_used` dividido por `mem_info_vram_total` | 7.86.0 |
| `gpu.process.memory.usage` | VRAM de cada proceso, según `/sys/class/kfd/kfd/proc/<pid>/vram_<gpu_id>` | 7.86.0 |

### Temperatura, potencia y frecuencias de reloj {#temperature-power-and-clocks}

| Métrica | Fuente | Agent |
|---|---|---|
| `gpu.temperature` | sensor hwmon etiquetado como `edge`, o `junction` (punto caliente) cuando la GPU no tiene sensor de borde | 7.86.0 |
| `gpu.memory.temperature` | sensor hwmon etiquetado como `mem` (HBM) | 7.86.0 |
| `gpu.power.usage` | hwmon `power1_average`, o `power1_input` | 7.86.0 |
| `gpu.power.management_limit` | hwmon `power1_cap` | 7.86.0 |
| `gpu.clock.speed.graphics` | sensor hwmon `freq` etiquetado como `sclk`; de lo contrario, el nivel marcado de `pp_dpm_sclk` | 7.86.0 |
| `gpu.clock.speed.memory` | sensor hwmon `freq` etiquetado como `mclk`; de lo contrario, el nivel marcado de `pp_dpm_mclk` | 7.86.0 |

### Limitación de rendimiento {#throttling}

Cada motivo de limitación representa la fracción del intervalo de recopilación durante la cual se limitó el rendimiento de la GPU por ese motivo (de 0 a 1).

| Métrica | Fuente | Agent |
|---|---|---|
| `gpu.clock.throttle_reasons.sw_power_cap` | `gpu_metrics` `PPT_RESIDENCY_ACC` (límite de potencia) | 7.87.0 |
| `gpu.clock.throttle_reasons.sw_thermal_slowdown` | `gpu_metrics` `SOCKET_THM_RESIDENCY_ACC` (límite de temperatura del socket) | 7.87.0 |
| `gpu.clock.throttle_reasons.hw_slowdown` | `gpu_metrics` `PROCHOT_RESIDENCY_ACC` (señal PROCHOT) | 7.87.0 |
| `gpu.clock.throttle_reasons.vr_thermal_slowdown` | `gpu_metrics` `VR_THM_RESIDENCY_ACC` (límite de temperatura del regulador de voltaje). **Solo AMD**. | 7.87.0 |
| `gpu.clock.throttle_reasons.hbm_thermal_slowdown` | `gpu_metrics` `HBM_THM_RESIDENCY_ACC` (límite de temperatura de HBM). **Solo AMD**. | 7.87.0 |

### PCIe y XGMI {#pcie-and-xgmi}

| Métrica | Fuente | Agent |
|---|---|---|
| `gpu.pci.link.width.current`, `gpu.pci.link.width.max` | `current_link_width`, `max_link_width` | 7.86.0 |
| `gpu.pci.link.speed.current`, `gpu.pci.link.speed.max` | `current_link_speed`, `max_link_speed`, multiplicado por el ancho del enlace | 7.86.0 |
| `gpu.pci.replay_counter` | `gpu_metrics` `PCIE_REPLAY_COUNT_ACC` | 7.87.0 |
| `gpu.pci.recovery_counter` | `gpu_metrics` `PCIE_L0_TO_RECOV_COUNT_ACC` (el enlace entró en recuperación desde L0). **Solo AMD**. | 7.87.0 |
| `gpu.pci.nak_sent_counter`, `gpu.pci.nak_received_counter` | `gpu_metrics` `PCIE_NAK_SENT_COUNT_ACC`, `PCIE_NAK_RCVD_COUNT_ACC`. **Solo AMD**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx`, `gpu.xgmi.throughput.data.tx` | `gpu_metrics` `XGMI_READ_DATA_ACC`, `XGMI_WRITE_DATA_ACC`, por enlace (etiqueta `xgmi_link`). Solo para una GPU en un hive XGMI con al menos otra GPU. **Solo AMD**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx.total`, `gpu.xgmi.throughput.data.tx.total` | Suma de lo anterior sobre los enlaces. **Solo AMD**. | 7.87.0 |

### Errores {#errors}

Los conteos de ECC se suman sobre los mismos bloques RAS que los totales de `amd-smi metric --ecc`, y cuentan los errores desde que se cargó el controlador `amdgpu`.

| Métrica | Fuente | Agent |
|---|---|---|
| `gpu.errors.ecc.uncorrected.total` | `ras/<block>_err_count` (`ue`), o `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.corrected.total` | `ras/<block>_err_count` (`ce`), o `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.deferred.total` | `ras/<block>_err_count` (`de`), o `ras/aca_<block>`. Errores incorregibles que el hardware difirió al envenenar los datos. **Solo AMD**. | 7.87.0 |

Los totales de ECC no tienen etiqueta `memory_location` porque se suman sobre los bloques RAS.

## Soporte de controlador y kernel {#driver-and-kernel-support}

Las métricas leídas de archivos sysfs simples (memoria, temperatura, potencia, frecuencias de reloj, enlace PCIe) funcionan en cualquier GPU y controlador que los exponga, incluidas las GPU Radeon. Las métricas de ECC requieren una GPU con soporte RAS, como una GPU Instinct.

Las siguientes métricas provienen de la tabla `gpu_metrics` de las GPU AMD Instinct serie MI300 y serie MI350:

- Motivos de limitación
- Rendimiento de XGMI
- Contadores de repetición, recuperación y NAK de PCIe
- Promedios de intervalo de las métricas de utilización

Estas métricas requieren el controlador de kernel de Linux 6.19 o posterior, o `amdgpu-dkms` de ROCm 7.2 o posterior. En otras GPU y con controladores anteriores, las métricas de utilización recurren a `gpu_busy_percent` y `mem_busy_percent`, y las otras métricas no se informan.

Con el controlador de kernel de Linux 7.0 y versiones posteriores, y con `amdgpu-dkms` 6.19.14, `pp_dpm_sclk` y `pp_dpm_mclk` pueden indicar que no hay ningún nivel de reloj mientras la GPU está bajo carga. Utilice Agent 7.87.0 o posterior, que lee las frecuencias de reloj de hwmon, para mantener `gpu.clock.speed.graphics` y `gpu.clock.speed.memory` mientras la GPU está bajo carga.

## Funciones virtuales {#virtual-functions}

En una función virtual (VF) SR-IOV, por ejemplo en una VM en la nube:

- Los conteos de ECC y los contadores de repetición, recuperación y NAK de PCIe son los conteos del servidor y persisten tras las recargas del controlador invitado.
- Una sola VF no está en un hive XGMI con otras GPU, por lo que las métricas de XGMI no se informan.

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-operator
[2]: https://github.com/ROCm/k8s-device-plugin
[3]: https://github.com/ROCm/k8s-gpu-dra-driver
[4]: /es/gpu_monitoring/dra/
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md