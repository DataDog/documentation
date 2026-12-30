---
description: Datadog Agent を構成して AMD GPU を監視し、収集されるメトリクスと、それぞれに必要なドライバーバージョンを確認します。
further_reading:
- link: /gpu_monitoring/setup
  tag: ドキュメント
  text: GPU 監視のセットアップ
- link: /gpu_monitoring/dra
  tag: ドキュメント
  text: 動的リソース割り当てを使用した GPU 監視のセットアップ
title: AMD GPU 監視のセットアップ
---
## 概要 {#overview}

Datadog Agent は、`amd_gpu` チェックを使用して AMD GPU を監視します。このチェックは `amdgpu` カーネルドライバーの sysfs ファイルを直接読み取るため、ホスト上で ROCm、`amd-smi`、AMD Device Metrics Exporter を必要としません。

AMD GPU のメトリクスは、NVIDIA GPU のメトリクスと意味が同じ場合、同じ名前を使用します(例: `gpu.temperature` や `gpu.power.usage`)。そのため、ダッシュボードとモニターは両方のベンダーで機能します。XGMI スループットなど、AMD GPU のみが報告するメトリクスは、[収集されるメトリクス](#collected-metrics)セクションで **AMD のみ** とマークされています。

## 前提条件 {#prerequisites}

| コンポーネント | 要件 |
|---|---|
| Datadog Agent | 7.86.0+ |
| [Datadog Operator][1] (Kubernetes) | 1.33.0+、`features.gpu.vendor` | の場合
| [Datadog Helm chart][5] (Kubernetes) | 3.280.0+、`datadog.gpuMonitoring.vendor` | の場合
| GPU | AMD Instinct および Radeon GPU と、`amdgpu` ドライバーがサポートするその他の GPU。Instinct GPU を必要とするメトリクスについては、[ドライバーとカーネルのサポート](#driver-and-kernel-support)を参照してください。|
| オペレーティングシステム | Linux |

- GPU ホスト上で `amdgpu` カーネルドライバーが読み込まれていること(Linux カーネルに含まれるドライバー、または `amdgpu-dkms`)。ドライバーのバージョンに依存するメトリクスについては、[ドライバーとカーネルのサポート](#driver-and-kernel-support)を参照してください。
- Kubernetes では、GPU は [AMD GPU device plugin][2] (`amd.com/gpu`)、または [AMD GPU DRA driver][3] (`gpu.amd.com`、Agent 7.87.0 以降)を使用した動的リソース割り当て(DRA)によって割り当てられます。DRA については、AMD GPU にも適用される [動的リソース割り当てを使用した GPU 監視のセットアップ][4] のステップ 1(ポッドへの GPU の割り当て)とステップ 2(DRA リソースメトリクスの収集)にも従います。
- プロセスごとの GPU メモリ(`gpu.process.memory.usage`)を収集するには、Agent コンテナから GPU レンダーノード(`/dev/dri/renderD*`)にアクセスできる必要があります。AMD Container Toolkit をノードのデフォルトのコンテナランタイムとして使用し、`AMD_VISIBLE_DEVICES` を通じてアクセス権を付与するか、Agent コンテナからレンダーノードへのアクセスを許可します。このアクセス権がない場合、デバイスメトリクスは収集されますが、プロセスごとのメモリ情報は不完全になります。

GPU ファームウェアが個別にパッケージ化されている Linux ディストリビューション(例: カーネルの `amdgpu` ドライバーを使用する Ubuntu 26.04)では、AMD GPU ファームウェアパッケージ(Ubuntu では `linux-firmware-amd-graphics`)をインストールします。これがないと、ドライバーは GPU の初期化に失敗し、メトリクスは収集されません。

## セットアップ {#setup}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Datadog Operator 1.33.0 以降では、`features.gpu.vendor` を `amd` に設定します:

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

`vendor: amd` を使用すると、Operator は以下を行います:

- `amd_gpu` チェック(`DD_GPU_AMD_ENABLED=true`)を有効にし、Agent が 7.86.0 以降の場合は Agent コンテナに `AMD_VISIBLE_DEVICES=all` を設定します。
- `features.gpu.requiredRuntimeClassName` を設定しない限り、Agent ポッドに RuntimeClass を設定しません。
- `NVIDIA_VISIBLE_DEVICES` や NVIDIA デバイスのマウントなど、NVIDIA 専用の設定をスキップします。

NVIDIA と AMD の両方の GPU ノードを持つクラスターを監視するには、[DatadogAgentProfiles][1] を使用して AMD ノードのみに `vendor: amd` を設定します。

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md

{{% /tab %}}
{{% tab "Helm" %}}

Datadog Helm chart 3.280.0 以降では、`datadog.gpuMonitoring.vendor` を `amd` に設定します:

```yaml
datadog:
  gpuMonitoring:
    enabled: true
    vendor: amd
```

`vendor: amd` を使用すると、チャートは以下を行います:

- `amd_gpu` チェック(`DD_GPU_AMD_ENABLED=true`)を有効にし、Agent が 7.86.0 以降の場合は Agent コンテナに `AMD_VISIBLE_DEVICES=all` を設定します。
- AMD GPU ノードには `nvidia` ランタイムハンドラーがないため、デフォルトの `runtimeClassName: nvidia` を無視し、Agent ポッドに RuntimeClass を設定しません。AMD RuntimeClass を使用するには、`datadog.gpuMonitoring.runtimeClassName` にその名前を設定します。
- `NVIDIA_VISIBLE_DEVICES` や NVIDIA デバイスのマウントなど、NVIDIA 専用の設定をスキップします。

{{% /tab %}}
{{% tab "Linux (非コンテナ化)" %}}

`datadog.yaml` で GPU Monitoring と AMD GPU のメトリクス収集を有効にし、Agent を再起動します:

```yaml
gpu:
  enabled: true
  amd:
    enabled: true
```

{{% /tab %}}
{{< /tabs >}}

### セットアップの確認 {#verify-the-setup}

GPU ノードでチェックを実行し、エラーが報告されないことを確認します。

Kubernetes では、GPU ノード上のノード Agent ポッドの `agent` コンテナ内で、以下を実行します:

```shell
kubectl exec -it <AGENT_POD_NAME> -c agent -- agent check amd_gpu
```

非コンテナ化 Linux ホストでは、以下を実行します:

```shell
sudo -u dd-agent -- datadog-agent check amd_gpu
```

## 収集されるメトリクス {#collected-metrics}

すべてのメトリクスには、GPU の `gpu_uuid`、`gpu_device`、`gpu_vendor:amd` がタグ付けされます。Kubernetes では、GPU が割り当てられている間、メトリクスには割り当て先のポッドとコンテナもタグ付けされます。

**ソース**列には、各メトリクスの取得元である `/sys/class/drm/card<N>/device/` 配下のファイル、またはデバイスのバイナリ `gpu_metrics` テーブルのフィールドが表示されます。`amd-smi`は同じファイルを読み取ります。

### 使用率{#utilization}

| メトリクス | ソース | Agent |
|---|---|---|
| `gpu.device.total` | `amdgpu` ドライバーにバインドされた GPU ごとに 1 | 7.86.0 |
| `gpu.gr_engine_active` | `gpu_metrics` `GFX_ACTIVITY_ACC`、収集間隔での平均値。それ以外の場合は `gpu_busy_percent` | 7.86.0 |
| `gpu.sm_active` | `gpu.gr_engine_active`と同じです。AMD GPU にはコンピュートユニットごとのアクティビティカウンターがないため、これは使用中のコンピュートユニットの割合ではなく、GPU がビジー状態だった時間の割合です。| 7.86.0 |
| `gpu.dram_active` | `gpu_metrics` `MEM_ACTIVITY_ACC`(ピーク帯域幅に対する HBM 帯域幅使用率の割合)、収集間隔での平均値。それ以外の場合は `mem_busy_percent` | 7.86.0 |

### メモリ{#memory}

| メトリクス | ソース | Agent |
|---|---|---|
| `gpu.memory.limit` | `mem_info_vram_total` | 7.86.0 |
| `gpu.memory.free` | `mem_info_vram_total` から `mem_info_vram_used` |  を引いた値 7.86.0 |
| `gpu.memory.utilization` | `mem_info_vram_used` を `mem_info_vram_total` |  で割った値 7.86.0 |
| `gpu.process.memory.usage` | 各プロセスの VRAM、`/sys/class/kfd/kfd/proc/<pid>/vram_<gpu_id>` | 7.86.0 |

### 温度、電力、およびクロック {#temperature-power-and-clocks}

| メトリクス | ソース | Agent |
|---|---|---|
| `gpu.temperature` | `edge` というラベルの hwmon センサー。GPU にエッジセンサーがない場合は `junction`(ホットスポット) | 7.86.0 |
| `gpu.memory.temperature` | `mem`(HBM)というラベルの hwmon センサー | 7.86.0 |
| `gpu.power.usage` | hwmon `power1_average`、または `power1_input` | 7.86.0 |
| `gpu.power.management_limit` | hwmon `power1_cap` | 7.86.0 |
| `gpu.clock.speed.graphics` | hwmon `freq`の`sclk`というラベルのセンサー。それ以外の場合はの指定レベル `pp_dpm_sclk` | 7.86.0 |
| `gpu.clock.speed.memory` | hwmon `freq`の`mclk`というラベルのセンサー。それ以外の場合はの指定レベル `pp_dpm_mclk` | 7.86.0 |

### スロットリング {#throttling}

各スロットリング理由の値は、収集間隔のうち、GPU がその理由でスロットリングされた時間の割合 (0～1) です。

| メトリクス | ソース | Agent |
|---|---|---|
| `gpu.clock.throttle_reasons.sw_power_cap` | `gpu_metrics` `PPT_RESIDENCY_ACC` (電力制限) | 7.87.0 |
| `gpu.clock.throttle_reasons.sw_thermal_slowdown` | `gpu_metrics` `SOCKET_THM_RESIDENCY_ACC` (ソケット温度制限) | 7.87.0 |
| `gpu.clock.throttle_reasons.hw_slowdown` | `gpu_metrics` `PROCHOT_RESIDENCY_ACC` (PROCHOT 信号) | 7.87.0 |
| `gpu.clock.throttle_reasons.vr_thermal_slowdown` | `gpu_metrics` `VR_THM_RESIDENCY_ACC` (電圧レギュレータ温度制限)。**AMD のみ**。| 7.87.0 |
| `gpu.clock.throttle_reasons.hbm_thermal_slowdown` | `gpu_metrics` `HBM_THM_RESIDENCY_ACC` (HBM 温度制限)。**AMD のみ**。| 7.87.0 |

### PCIe および XGMI {#pcie-and-xgmi}

| メトリクス | ソース | Agent |
|---|---|---|
| `gpu.pci.link.width.current`、`gpu.pci.link.width.max` | `current_link_width`、`max_link_width` | 7.86.0 |
| `gpu.pci.link.speed.current`、`gpu.pci.link.speed.max` | `current_link_speed`、`max_link_speed`にリンク幅を掛けた値 | 7.86.0 |
| `gpu.pci.replay_counter` | `gpu_metrics` `PCIE_REPLAY_COUNT_ACC` | 7.87.0 |
| `gpu.pci.recovery_counter` | `gpu_metrics` `PCIE_L0_TO_RECOV_COUNT_ACC` (リンクが L0 からリカバリに移行)。**AMD のみ**。| 7.87.0 |
| `gpu.pci.nak_sent_counter`, `gpu.pci.nak_received_counter` | `gpu_metrics` `PCIE_NAK_SENT_COUNT_ACC`, `PCIE_NAK_RCVD_COUNT_ACC`.**AMD のみ**。| 7.87.0 |
| `gpu.xgmi.throughput.data.rx`、`gpu.xgmi.throughput.data.tx` | `gpu_metrics` `XGMI_READ_DATA_ACC`、`XGMI_WRITE_DATA_ACC`、リンクごと (`xgmi_link` タグ)。少なくとも 1 つの他の GPU が存在する XGMI ハイブ内の GPU に対してのみ。**AMD のみ**。| 7.87.0 |
| `gpu.xgmi.throughput.data.rx.total`、`gpu.xgmi.throughput.data.tx.total` | リンク全体での上記合計。**AMD のみ**。| 7.87.0 |

### エラー {#errors}

ECC カウントは、`amd-smi metric --ecc` の合計と同じ RAS ブロック全体で集計され、`amdgpu` ドライバーがロードされてからのエラーをカウントします。

| メトリクス | ソース | Agent |
|---|---|---|
| `gpu.errors.ecc.uncorrected.total` | `ras/<block>_err_count` (`ue`)、または `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.corrected.total` | `ras/<block>_err_count` (`ce`)、または `ras/aca_<block>` | 7.87.0 |
| `gpu.errors.ecc.deferred.total` | `ras/<block>_err_count` (`de`)、または `ras/aca_<block>`。ハードウェアがデータをポイズニングすることで処理を保留した、訂正不能なエラー。**AMD のみ**。| 7.87.0 |

ECC の合計には `memory_location` タグがありません。RAS ブロック全体で合計されているためです。

## ドライバーとカーネルのサポート {#driver-and-kernel-support}

プレーンな sysfs ファイル (メモリ、温度、電力、クロック、PCIe リンク) から読み取られるメトリクスは、Radeon GPU を含む、これらのファイルを公開するすべての GPU とドライバーで機能します。ECC メトリクスには、Instinct GPU などの RAS サポートを備えた GPU が必要です。

以下のメトリクスは、AMD Instinct MI300 Series および MI350 Series の GPU の `gpu_metrics` テーブルから取得されます:

- スロットル理由
- XGMI スループット
- PCIe リプレイ、リカバリ、および NAK カウンター
- 利用率メトリクスの区間平均

これらのメトリクスには、Linux 6.19 以降のカーネルドライバー、または ROCm 7.2 以降の `amdgpu-dkms` が必要です。他の GPU や以前のドライバーでは、利用率メトリクスは `gpu_busy_percent` および `mem_busy_percent` にフォールバックし、その他のメトリクスは報告されません。

Linux 7.0 以降のカーネルドライバーおよび `amdgpu-dkms` 6.19.14 では、GPU に負荷がかかっている間、`pp_dpm_sclk` と `pp_dpm_mclk` がクロックレベルなしを示す場合があります。負荷がかかっている間も `gpu.clock.speed.graphics` と `gpu.clock.speed.memory` を維持するには、hwmon からクロックを読み取る Agent 7.87.0 以降を使用します。

## 仮想機能 {#virtual-functions}

SR-IOV (Single Root I/O Virtualization) の仮想機能 (VF) では、たとえばクラウド VM 内の場合:

- ECC カウントと PCIe リプレイ、リカバリ、および NAK カウンターはホストのカウントであり、ゲストドライバーの再読み込み後も保持されます。
- 単一の VF は他の GPU と同じ XGMI ハイブに属さないため、XGMI メトリクスは報告されません。

## 参考文献 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/datadog-operator
[2]: https://github.com/ROCm/k8s-device-plugin
[3]: https://github.com/ROCm/k8s-gpu-dra-driver
[4]: /ja/gpu_monitoring/dra/
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md