---
description: AMD GPU를 모니터링하도록 Datadog Agent를 구성하고, 수집되는 메트릭과 필요한 드라이버 버전을 확인하세요.
further_reading:
- link: /gpu_monitoring/setup
  tag: 설명서
  text: Set up GPU Monitoring
- link: /gpu_monitoring/dra
  tag: 설명서
  text: 동적 리소스 할당을 사용한 GPU 모니터링 설정
title: AMD GPU를 위한 GPU 모니터링 설정
---
## 개요 {#overview}

Datadog Agent는 `amd_gpu` 체크를 사용하여 AMD GPU를 모니터링합니다. 이 체크는 `amdgpu` 커널 드라이버의 sysfs 파일을 직접 읽으므로 호스트에서 ROCm, `amd-smi` 또는 AMD Device Metrics Exporter가 필요하지 않습니다.

AMD GPU 메트릭은 두 GPU에서 의미가 같은 경우(예: `gpu.temperature` 또는 `gpu.power.usage`) NVIDIA GPU 메트릭과 동일한 이름을 사용하므로, 대시보드와 모니터가 두 공급업체 모두에서 작동합니다. XGMI 처리량과 같이 AMD GPU만 보고하는 메트릭은 [수집된 메트릭](#collected-metrics) 섹션에서 **AMD 전용**으로 표시됩니다.

## Prerequisites {#prerequisites}

| 구성 요소 | 요구 사항 |
|---|---|
| Datadog Agent | 7.86.0+ |
| [Datadog Operator][1] (Kubernetes) | `features.gpu.vendor` |용 1.33.0+
| [Datadog Helm chart][5] (Kubernetes) | `datadog.gpuMonitoring.vendor` |용 3.280.0+
| GPU | AMD Instinct 및 Radeon GPU, 그리고 `amdgpu` 드라이버가 지원하는 기타 GPU. Instinct GPU가 필요한 메트릭은 [드라이버 및 커널 지원](#driver-and-kernel-support)을 참조하세요. |
| 운영 체제 | Linux |

- `amdgpu` 커널 드라이버가 GPU 호스트에 로드되어 있어야 합니다(Linux 커널에 포함된 드라이버 또는 `amdgpu-dkms`). 드라이버 버전에 따라 달라지는 메트릭은 [드라이버 및 커널 지원](#driver-and-kernel-support)을 참조하세요.
- Kubernetes에서 GPU는 [AMD GPU 장치 플러그인][2](`amd.com/gpu`)을 통해 할당되거나, [AMD GPU DRA 드라이버][3](`gpu.amd.com`, Agent 7.87.0 이상)를 사용한 동적 리소스 할당(DRA)을 통해 할당됩니다. DRA의 경우, AMD GPU에도 적용되는 [동적 리소스 할당을 사용한 GPU 모니터링 설정][4]의 1단계(포드에 GPU 귀속) 및 2단계(DRA 리소스 메트릭 수집)를 따르세요.
- 프로세스별 GPU 메모리(`gpu.process.memory.usage`)의 경우, Agent 컨테이너에 GPU 렌더 노드(`/dev/dri/renderD*`)에 대한 액세스 권한이 필요합니다. AMD Container Toolkit을 노드의 기본 컨테이너 런타임으로 사용하여 `AMD_VISIBLE_DEVICES`을 통해 액세스 권한을 부여하거나, Agent 컨테이너에서 렌더 노드를 허용하세요. 이 액세스 권한이 없으면 장치 메트릭은 계속 수집되지만 프로세스별 메모리 정보는 불완전하게 수집됩니다.

GPU 펌웨어를 별도로 패키징하는 Linux 배포판(예: 커널 `amdgpu` 드라이버를 사용하는 Ubuntu 26.04)에서는 AMD GPU 펌웨어 패키지(Ubuntu의 경우 `linux-firmware-amd-graphics`)를 설치합니다. 이 펌웨어가 없으면 드라이버가 GPU를 초기화하지 못하고 메트릭이 수집되지 않습니다.

## 설정 {#setup}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Datadog Operator 1.33.0 이상 버전에서는 `features.gpu.vendor` 값을 `amd`로 설정합니다.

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

`vendor: amd`을 사용하면 Operator는 다음 작업을 수행합니다.

- `amd_gpu` 체크(`DD_GPU_AMD_ENABLED=true`)를 활성화하고 Agent가 7.86.0 이상 버전인 경우 Agent 컨테이너에 `AMD_VISIBLE_DEVICES=all`을(를) 설정합니다.
- `features.gpu.requiredRuntimeClassName`을 설정하지 않는 한 Agent 포드에 RuntimeClass를 설정하지 않습니다.
- `NVIDIA_VISIBLE_DEVICES` 및 NVIDIA 장치 마운트와 같은 NVIDIA 전용 설정을 건너뜁니다.

NVIDIA 및 AMD GPU 노드가 모두 있는 클러스터를 모니터링하려면 [DatadogAgentProfiles][1]을 사용하여 AMD 노드에만 `vendor: amd` 값을 설정합니다.

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md

{{% /tab %}}
{{% tab "Helm" %}}

Datadog Helm 차트 3.280.0 이상 버전에서는 `datadog.gpuMonitoring.vendor` 값을 `amd`로 설정합니다.

```yaml
datadog:
  gpuMonitoring:
    enabled: true
    vendor: amd
```

`vendor: amd`을 사용하면 차트는 다음 작업을 수행합니다.

- `amd_gpu` 체크(`DD_GPU_AMD_ENABLED=true`)를 활성화하고 Agent가 7.86.0 이상 버전인 경우 Agent 컨테이너에 `AMD_VISIBLE_DEVICES=all`을(를) 설정합니다.
- Agent 포드에 RuntimeClass를 설정하지 않으며, AMD GPU 노드에는 `nvidia` 런타임 핸들러가 없으므로 기본 `runtimeClassName: nvidia` 값은 무시됩니다. AMD RuntimeClass를 사용하려면 `datadog.gpuMonitoring.runtimeClassName`을 해당 이름으로 설정합니다.
- `NVIDIA_VISIBLE_DEVICES` 및 NVIDIA 장치 마운트와 같은 NVIDIA 전용 설정을 건너뜁니다.

{{% /tab %}}
{{% tab "Linux(비컨테이너 환경)" %}}

`datadog.yaml`에서 GPU 모니터링 및 AMD GPU 수집을 활성화한 다음 Agent를 다시 시작합니다.

```yaml
gpu:
  enabled: true
  amd:
    enabled: true
```

{{% /tab %}}
{{< /tabs >}}

### 설정 검증 {#verify-the-setup}

GPU 노드에서 체크를 실행하고 오류가 보고되지 않는지 확인합니다.

Kubernetes의 경우, GPU 노드에 있는 노드 Agent 포드의 `agent` 컨테이너에서 다음을 수행합니다.

```shell
kubectl exec -it <AGENT_POD_NAME> -c agent -- agent check amd_gpu
```

컨테이너화되지 않은 Linux 호스트의 경우:

```shell
sudo -u dd-agent -- datadog-agent check amd_gpu
```

## 수집된 메트릭 {#collected-metrics}

모든 메트릭에는 GPU의 `gpu_uuid`, `gpu_device` 및 `gpu_vendor:amd` 태그가 지정됩니다. Kubernetes 환경에서 GPU가 할당되어 있는 동안에는 해당 GPU가 할당된 포드 및 컨테이너로 태그가 지정됩니다.

**소스** 열에는 각 메트릭의 출처인 `/sys/class/drm/card<N>/device/` 아래의 파일 또는 장치의 바이너리 `gpu_metrics` 표에 있는 필드가 나열됩니다. `amd-smi`은 동일한 파일을 읽습니다.

### 활용률 {#utilization}

| 메트릭 | 소스 | Agent |
|---|---|---|
| `gpu.device.total` | `amdgpu` 드라이버에 바인딩된 각 GPU당 1 | 7.86.0 |
| `gpu.gr_engine_active` | `gpu_metrics` `GFX_ACTIVITY_ACC`, 수집 간격 동안 평균화됨; 그렇지 않은 경우 `gpu_busy_percent` | 7.86.0 |
| `gpu.sm_active` | `gpu.gr_engine_active`와 동일합니다. AMD GPU에는 컴퓨팅 유닛별 활동 카운터가 없으므로, 이는 사용 중인 컴퓨팅 유닛의 점유율이 아니라 GPU가 사용 중이었던 시간의 점유율입니다. | 7.86.0 |
| `gpu.dram_active` | `gpu_metrics` `MEM_ACTIVITY_ACC` (최대 대역폭 대비 HBM 대역폭 활용률, 퍼센트), 수집 간격 동안 평균화됨; 그렇지 않은 경우 `mem_busy_percent` | 7.86.0 |

### 메모리 {#memory}

| 메트릭 | 소스 | Agent |
|---|---|---|
| `gpu.memory.limit` | `mem_info_vram_total` | 7.86.0 |
| `gpu.memory.free` | `mem_info_vram_total` 빼기 `mem_info_vram_used` | 7.86.0 |
| `gpu.memory.utilization` | `mem_info_vram_used` 나누기 `mem_info_vram_total` | 7.86.0 |
| `gpu.process.memory.usage` | 각 프로세스의 VRAM, 출처: `/sys/class/kfd/kfd/proc/<pid>/vram_<gpu_id>` | 7.86.0 |

### 온도, 전력 및 클럭 {#temperature-power-and-clocks}

| 메트릭 | 소스 | Agent |
|---|---|---|
| `gpu.temperature` |  `edge`으로 레이블이 지정된 hwmon 센서, 또는 GPU에 엣지 센서가 없는 경우 `junction` (핫스팟) | 7.86.0 |
| `gpu.memory.temperature` |  `mem` (HBM)으로 레이블이 지정된 hwmon 센서 | 7.86.0 |
| `gpu.power.usage` | hwmon `power1_average`, 또는 `power1_input` | 7.86.0 |
| `gpu.power.management_limit` | hwmon `power1_cap` | 7.86.0 |
| `gpu.clock.speed.graphics` | hwmon `freq` 센서에 `sclk` 레이블이 지정됨; 그렇지 않으면 `pp_dpm_sclk` | 7.86.0 |의 표시된 레벨
| `gpu.clock.speed.memory` | hwmon `freq` 센서에 `mclk` 레이블이 지정됨; 그렇지 않으면 `pp_dpm_mclk` | 7.86.0 |의 표시된 레벨

### 스로틀링 {#throttling}

각 스로틀링 원인의 값은 수집 간격 중 GPU가 해당 원인으로 스로틀링된 시간의 비율(0~1)입니다.

| 메트릭 | 소스 | Agent |
|---|---|---|
| `gpu.clock.throttle_reasons.sw_power_cap` | `gpu_metrics` `PPT_RESIDENCY_ACC` (전력 제한) | 7.87.0 |
| `gpu.clock.throttle_reasons.sw_thermal_slowdown` | `gpu_metrics` `SOCKET_THM_RESIDENCY_ACC` (소켓 온도 제한) | 7.87.0 |
| `gpu.clock.throttle_reasons.hw_slowdown` | `gpu_metrics` `PROCHOT_RESIDENCY_ACC` (PROCHOT 신호) | 7.87.0 |
| `gpu.clock.throttle_reasons.vr_thermal_slowdown` | `gpu_metrics` `VR_THM_RESIDENCY_ACC` (전압 조정기 온도 제한). **AMD 전용**. | 7.87.0 |
| `gpu.clock.throttle_reasons.hbm_thermal_slowdown` | `gpu_metrics` `HBM_THM_RESIDENCY_ACC` (HBM 온도 제한). **AMD 전용**. | 7.87.0 |

### PCIe 및 XGMI {#pcie-and-xgmi}

| 메트릭 | 소스 | Agent |
|---|---|---|
| `gpu.pci.link.width.current`, `gpu.pci.link.width.max` | `current_link_width`, `max_link_width` | 7.86.0 |
| `gpu.pci.link.speed.current`, `gpu.pci.link.speed.max` | `current_link_speed`, `max_link_speed`에 링크 폭을 곱한 값 | 7.86.0 |
| `gpu.pci.replay_counter` | `gpu_metrics` `PCIE_REPLAY_COUNT_ACC` | 7.87.0 |
| `gpu.pci.recovery_counter` | `gpu_metrics` `PCIE_L0_TO_RECOV_COUNT_ACC` (링크가 L0 상태에서 복구 상태로 전환됨). **AMD 전용**. | 7.87.0 |
| `gpu.pci.nak_sent_counter`, `gpu.pci.nak_received_counter` | `gpu_metrics` `PCIE_NAK_SENT_COUNT_ACC`, `PCIE_NAK_RCVD_COUNT_ACC`. **AMD 전용**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx`, `gpu.xgmi.throughput.data.tx` | `gpu_metrics` `XGMI_READ_DATA_ACC`, `XGMI_WRITE_DATA_ACC`, 링크당 (`xgmi_link` 태그). 최소 하나의 다른 GPU가 있는 XGMI 하이브의 GPU에만 해당합니다. **AMD 전용**. | 7.87.0 |
| `gpu.xgmi.throughput.data.rx.total`, `gpu.xgmi.throughput.data.tx.total` | 모든 링크에 걸친 위 항목의 합계. **AMD 전용**. | 7.87.0 |

### 오류 {#errors}

ECC 카운트는 `amd-smi metric --ecc`의 합계와 동일한 RAS 블록에 걸쳐 합산되며, `amdgpu` 드라이버가 로드된 이후 발생한 오류의 수를 셉니다.

| 메트릭 | 소스 | Agent |
|---|---|---|
| `gpu.errors.ecc.uncorrected.total` | `ras/<block>_err_count` (`ue`) 또는 `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.corrected.total` | `ras/<block>_err_count` (`ce`) 또는 `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.deferred.total` | `ras/<block>_err_count` (`de`) 또는 `ras/aca_<block>`. 데이터를 포이즈닝(poisoning)하여 하드웨어가 지연시킨 수정 불가능한 오류입니다. **AMD 전용**. | 7.87.0 |

ECC 합계는 RAS 블록 전체에 걸쳐 합산되므로 `memory_location` 태그가 없습니다.

## 드라이버 및 커널 지원 {#driver-and-kernel-support}

일반 sysfs 파일(메모리, 온도, 전력, 클럭, PCIe 링크)에서 읽은 메트릭은 Radeon GPU를 포함하여 이를 노출하는 모든 GPU 및 드라이버에서 작동합니다. ECC 메트릭에는 Instinct GPU와 같이 RAS를 지원하는 GPU가 필요합니다.

다음 메트릭은 AMD Instinct MI300 시리즈 및 MI350 시리즈 GPU의 `gpu_metrics` 표에서 가져온 것입니다.

- 스로틀링 원인
- XGMI 처리량
- PCIe 재전송, 복구 및 NAK 카운터
- 사용률 메트릭의 구간 평균

이 메트릭을 사용하려면 Linux 6.19 이상의 커널 드라이버 또는 ROCm 7.2 이상의 `amdgpu-dkms`이 필요합니다. 다른 GPU 및 이전 드라이버에서는 사용률 메트릭이 `gpu_busy_percent` 및 `mem_busy_percent`로 대체되며, 다른 메트릭은 보고되지 않습니다.

Linux 7.0 커널 드라이버 이상과 `amdgpu-dkms` 6.19.14를 사용하는 경우, GPU에 부하가 걸린 상태에서 `pp_dpm_sclk` 및 `pp_dpm_mclk`에 클록 레벨이 표시되지 않을 수 있습니다. 부하 상태에서 `gpu.clock.speed.graphics` 및 `gpu.clock.speed.memory`을 유지하려면 hwmon에서 클록을 읽는 Agent 7.87.0 이상을 사용하세요.

## 가상 함수 {#virtual-functions}

SR-IOV 가상 함수(VF)의 경우(예: 클라우드 VM):

- ECC 카운트와 PCIe 재전송, 복구 및 NAK 카운터는 호스트의 카운트이며, 게스트 드라이버를 다시 로드해도 유지됩니다.
- 단일 VF는 다른 GPU와 동일한 XGMI 하이브에 속하지 않으므로 XGMI 메트릭은 보고되지 않습니다.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-operator
[2]: https://github.com/ROCm/k8s-device-plugin
[3]: https://github.com/ROCm/k8s-gpu-dra-driver
[4]: /ko/gpu_monitoring/dra/
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md