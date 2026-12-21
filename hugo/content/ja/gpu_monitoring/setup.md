---
further_reading:
- link: /gpu_monitoring/summary
  tag: ドキュメント
  text: GPU Monitoring Summary Page
- link: /gpu_monitoring/explorer
  tag: ドキュメント
  text: GPU Monitoring Explorer
- link: https://www.datadoghq.com/blog/datadog-gpu-monitoring/
  tag: ブログ
  text: Datadog GPU Monitoring による AI インフラストラクチャの最適化とトラブルシューティング
title: GPU Monitoring のセットアップ
---
このページでは、インフラストラクチャで Datadog の GPU Monitoring をセットアップするための手順を説明します。以下の動作環境に合った構成手順に従います。

### 前提条件 {#prerequisites}

Datadog の GPU Monitoring の使用を開始するには、環境が以下の基準を満たしている必要があります。

- モニタリング対象の GPU アクセラレーション対応ホストで Datadog Agent を実行していること。そうでない場合は、以下のガイドを参照します。
  - [Kubernetes への Datadog Agent のインストール][1]
  - [Docker への Datadog Agent のインストール][7]
  - [コンテナ化されていない Linux への Datadog Agent のインストール][8]
- ホストに NVIDIA ドライバーがインストールされていること。Kubernetes を使用している場合は、Kubernetes 用 NVIDIA デバイスプラグインがインストールされていること ([直接][3]、または [NVIDIA GPU Operator][4] 経由)。GPU が Dynamic Resource Allocation (DRA) を介して割り当てられている場合は、[Dynamic Resource Allocation を使用した GPU Monitoring のセットアップ][15] の手順にも従います。

#### 最小バージョン要件 {#minimum-version-requirements}

- **Datadog Agent**: v7.80
  - (推奨バージョン: [最新の Agent バージョン][2])。Datadog では、予期しないカーネルパニックを引き起こすバグを回避するため、v7.82.0 の使用を推奨していません。
- **オペレーティングシステム**: Linux
- **Linux カーネル**: 5.8 以上
- **NVIDIA ドライバー**: バージョン 450.51

Kubernetes を使用している場合は、以下の追加要件を満たす必要があります。

- [**Datadog Operator**][5]: バージョン 1.18、_または_ [**Datadog Helm chart**][6]: バージョン 3.137.3
- **Kubernetes**: 1.22 (PodResources API がアクティブであること)

Container-Optimized OS (COS) ノードで Google Kubernetes Engine (GKE) を使用している場合は、以下の追加要件を満たす必要があります。

- [**Datadog Operator**][5]: バージョン 1.29、_または_ [**Datadog Helm chart**][6]: バージョン 3.231.4
- このページの GKE の例に示すように、GKE COS [プロバイダー][14] が設定されています。この設定により、GKE が COS ノードにインストールする NVIDIA ドライバーライブラリが Agent コンテナにマウントされます。

## GPU Monitoring のセットアップ {#setting-up-gpu-monitoring}

GPU Monitoring の設定に DCGM は必要ありません。Agent で GPU Monitoring メトリクスの収集を明示的に有効にする必要があります。セットアップは、非 Kubernetes 環境または均一な環境、Kubernetes クラスター、混合クラスターのいずれかによって異なります。

コア Agent は、NVIDIA Management Library (NVML) を通じて、温度やメモリ使用量などの標準的な NVIDIA GPU メトリクスを収集します。System Probe GPU Monitoring モジュールは、GKE 上での GPU デバイス権限のパッチ適用をサポートし、一部の高度な NVLink メトリクスを収集します。

GPU Monitoring メトリクスの収集を有効にした後、より高度なインサイトを得るために、いくつかのインテグレーションを任意で有効にできます。
- クラウドコストとクラウドインスタンスタイプの情報を得るには、Datadog UI で [AWS][9]、[Google Cloud][10]、[Azure][11]、または [Oracle][12] のクラウドインテグレーションを有効にします。
- プロセスレベルのインサイトを得るには、Datadog の [Live Processes][13] をセットアップします。

### 非 Kubernetes 環境または均一な Kubernetes クラスターでの GPU Monitoring のセットアップ {#set-up-gpu-monitoring-on-a-non-kubernetes-environment-or-uniform-kubernetes-cluster}

以下の環境で GPU Monitoring をセットアップするための基本的な手順を示します。
- Kubernetes クラスター内の**すべての**ノードに GPU デバイスがある場合
- Docker やコンテナ化されていない Linux などの非 Kubernetes 環境の場合

{{< tabs >}}
{{% tab "Datadog Operator" %}}
1. 監視対象のすべての GPU ホストに [最新バージョンの Datadog Agent][2] が [インストールおよびデプロイ][1] されていることを確認します。
2. 以下のパラメーターを使用して `DatadogAgent` リソースを変更します。

   `gpu.enabled: true`
   : GPU Monitoring を有効にします。

   `gpu.privilegedMode: true`
   : _GKE で必須_。`system-probe` で GPU Monitoring モジュールを有効にします。`gpu.patchCgroupPermissions`で必須です。

   `gpu.patchCgroupPermissions: true`
   : _GKE専用_。Agent が GPU デバイスにアクセスできるようにする `system-probe` のコードパスを有効にします。

   `gpu.requiredRuntimeClassName:<runtime-name>`
   : _オプション_。GPU デバイスへのアクセスが必要なポッドのコンテナランタイムを指定します (例: `nvidia`、`nvidia-cdi`、`nvidia-legacy`)。NVIDIA GPU Operator で定義されているデフォルトのランタイムであるため、デフォルト値は `nvidia` です。EKS、Oracle Cloud、および GKE 管理の GPU ドライバーを使用する GKE では、デフォルトのランタイムクラスがすでに GPU デバイスへのアクセスを許可しているため、この値を空文字列に設定する必要があります。

   GKE ノードで Container-Optimized OS を使用している場合は、`DatadogAgent` のメタデータに以下の [プロバイダー][3] アノテーションも追加します。

   `agent.datadoghq.com/cluster-provider: gke-cos`
   : COS ホストから Agent コンテナに NVIDIA ドライバーライブラリをマウントします。

   GKE 上で実行する `datadog-agent.yaml` の例: 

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

3. 変更を適用し、Datadog Agent を再起動します。

[1]: /ja/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-agent/releases
[3]: /ja/containers/datadog_operator/providers/#on-a-datadogagent

{{% /tab %}}

{{% tab "Helm" %}}
1. 監視対象のすべての GPU ホストに [最新バージョンの Datadog Agent][2] が [インストールおよびデプロイ][1] されていることを確認します。

2. 以下のパラメーターを使用して `datadog-values.yaml` 設定ファイルを変更します。

   `gpuMonitoring.enabled: true`
   : GPU Monitoring を有効にします。

   `gpuMonitoring.privilegedMode: true`
   : _GKE で必須_。`system-probe` で GPU Monitoring モジュールを有効にします。`gpuMonitoring.configureCgroupPerms`で必須です。

   `gpuMonitoring.configureCgroupPerms: true`
   : _GKE専用_。Agent が GPU デバイスにアクセスできるようにする `system-probe` のコードパスを有効にします。

   `gpuMonitoring.runtimeClassName:<runtime-name>`
   : _オプション_。GPU デバイスへのアクセスが必要なポッドのコンテナランタイムを指定します (例: `nvidia`、`nvidia-cdi`、`nvidia-legacy`)。NVIDIA GPU Operator で定義されているデフォルトのランタイムであるため、デフォルト値は `nvidia` です。EKS、Oracle Cloud、および GKE 管理の GPU ドライバーを使用する GKE では、デフォルトのランタイムクラスがすでに GPU デバイスへのアクセスを許可しているため、この値を空文字列に設定する必要があります。

   `providers.gke.cos: true`
   : _Container-Optimized OS ノードを使用する GKE のみ_。NVIDIA ドライバーライブラリを COS ホストから Agent コンテナにマウントします。

   GKE で実行する `datadog-values.yaml` の例: 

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

3. Helm チャートをアップグレードし、Datadog Agent を再起動します。

[1]: /ja/containers/kubernetes/installation/?tab=helm
[2]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}

{{% tab "Docker" %}}

Docker で GPU Monitoring を有効にするには、コンテナ Agent の起動時に以下の設定を使用します。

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

`<DATADOG_API_KEY>` を [Datadog API キー][1] に置き換えます。

[1]: https://app.datadoghq.com/organization-settings/api-keys

{{% /tab %}}
{{% tab "Docker Compose" %}}

`docker-compose` を使用している場合は、Datadog Agent サービスに以下を追加します。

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
{{% tab "Linux (非コンテナ化)" %}}

Linux ホストで標準の NVIDIA GPU メトリクスを収集するために、コア Agent で GPU チェックを有効にします。

1. `/etc/datadog-agent/datadog.yaml`で`gpu.enabled: true`を設定します:

    ```yaml
    gpu:
      enabled: true
    ```

2. Agent を再起動し、ステータスを確認します:

    ```shell
    sudo systemctl restart datadog-agent
    sudo datadog-agent status
    ```

    Under **Running Checks**, confirm the `gpu` check reports metric samples.

3. [Metrics Explorer][16] でホストに絞り込み、`gpu.device.total` などの標準的な GPU メトリクスに最近のデータポイントがあることを確認します。

[16]: /ja/metrics/explorer/

{{% /tab %}}

{{< /tabs >}}

## GPU ノードと非 GPU ノードが混在する Kubernetes クラスターでの GPU Monitoring のセットアップ {#set-up-gpu-monitoring-on-a-mixed-kubernetes-cluster}

混在する Kubernetes クラスターでは、GPU デバイスを持つノードと持たないノードがあります。GPU ノードのランタイムクラス用と、非 GPU ノード用の 2 つの別々の DaemonSet が必要です。この分割は、Kubernetes 用 NVIDIA デバイスプラグインのランタイムクラス要件によるものです。

推奨される方法は、Datadog Operator バージョン 1.20 以降を使用することです。このバージョンには、セットアップを容易にする機能が備わっています。互換性のために、Helm によるインストールと古いバージョンの Datadog Operator 向けの手順も記載しています。

{{< tabs >}}
{{% tab "Datadog Operator (1.20 以降)" %}}

混在するクラスターで GPU Monitoring をセットアップするには、Operator の [Agent Profiles][2] 機能を使用します。これにより、GPU を搭載したノードでのみ GPU Monitoring が有効になります。

1. Datadog Agent Profile 機能を DatadogAgentInternal モードで有効にするように Datadog Operator を設定します。

   Datadog Operator を values ファイルなしで Helm から直接デプロイした場合、コマンドラインから設定を切り替えられます:

   ```shell
   helm upgrade --set datadogAgentProfile.enabled=true --set datadogAgentInternal.enabled=true --set datadogCRDs.crds.datadogAgentProfiles=true --set datadogCRDs.crds.datadogAgentInternal=true <release-name> datadog/datadog-operator
   ```

   Datadog Operator を values ファイルを使用してデプロイした場合、values ファイルに以下の設定を追加して設定を切り替えられます:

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

   その後、`helm upgrade --install <release-name> datadog/datadog-operator -f datadog-operator.yaml` を使用して Datadog Operator を再デプロイします。

2. `DatadogAgent`リソースに`agent.datadoghq.com/update-metadata`アノテーションを追加して、`DatadogAgent`リソースを変更します。

   クラスター内のすべてのノードが GKE Container-Optimized OS を使用している場合は、`agent.datadoghq.com/cluster-provider: gke-cos` [provider][5] アノテーションも追加します。一部のノードのみが Container-Optimized OS を使用している場合は、代わりに [それらのノードを対象とする Datadog Agent Profile][6] にアノテーションを設定します。

   `datadog-agent.yaml`ファイルへの追加は、次のようになります。

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
     annotations:
       agent.datadoghq.com/update-metadata: "true"  # Required for the Datadog Agent Internal mode to work.
       agent.datadoghq.com/cluster-provider: gke-cos # Only when every node in the cluster uses Container-Optimized OS
   ```

3. `DatadogAgent`リソースに変更を適用します。これらの変更は、GPU ノードで実行されているかどうかに関係なく、すべての Datadog Agent に安全に適用できます。

4. GPU ノードを対象とし、それらのノードで GPU Monitoring を有効にする [Datadog Agent Profile][2] を作成します。

   次の例では、NVIDIA GPU Operator が導入されたノードには通常ラベル [`nvidia.com/gpu.present=true`][3] が付いているため、`profileNodeAffinity` セレクターでそのラベルを持つノードを対象とします。必要に応じて、別のラベルを使用することもできます。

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

5. この新しい [Datadog Agent Profile][2] を適用すると、Datadog Operator は新しい DaemonSet `gpu-nodes-agent` を作成します。

[1]: /ja/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md
[3]: http://nvidia.com/gpu.present
[4]: https://github.com/DataDog/datadog-agent/releases
[5]: /ja/containers/datadog_operator/providers/#on-a-datadogagent
[6]: /ja/containers/datadog_operator/providers/#on-a-datadogagentprofile

{{% /tab %}}
{{% tab "Datadog Operator (1.18 または 1.19)" %}}
混在するクラスターで GPU Monitoring をセットアップするには、Operator の [Agent Profiles][2] 機能を使用します。これにより、GPU を搭載したノードでのみ GPU Monitoring が有効になります。

1. 監視対象のすべての GPU ホストに、[Datadog Agent の最新バージョン][4] が[インストールおよびデプロイ][1]されていることを確認してください。

2. `DatadogAgent`リソースの`spec`の下に、以下のオーバーライドを追加します。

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

   GKE では、System Probe が GPU デバイスにアクセスできるように、以下のコンテナオーバーライドも追加します。System Probe コンテナを起動する有効な機能がほかにない場合は、同じリソースで `spec.features.oomKill.enabled: true` を設定します。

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

   `DatadogAgent`リソースに変更を適用します。これらの変更は、GPU ノードで実行されているかどうかに関係なく、すべての Datadog Agent に安全に適用できます。

3. GPU ノードを対象とし、それらのノードで GPU Monitoring を有効にする [Datadog Agent Profile][2] を作成します。

   以下の例では、NVIDIA GPU Operator が導入されたノードには通常ラベル [`nvidia.com/gpu.present=true`][3] が付いているため、`profileNodeAffinity` セレクターでそのラベルを持つノードを対象とします。必要に応じて、別のラベルを使用することもできます。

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

   GKE では、GPU デバイスへのアクセス権限を修正できるように、プロファイル内の `config.override.nodeAgent.containers.system-probe.env` に以下の環境変数も追加します:

   ```yaml
   - name: DD_GPU_MONITORING_ENABLED
     value: "true"
   - name: DD_GPU_MONITORING_CONFIGURE_CGROUP_PERMS
     value: "true"
   ```

4. この新しい Datadog Agent Profile を適用すると、Datadog Operator は新しい DaemonSet `datadog-agent-with-profile-<namespace>-gpu-nodes` を作成します。

[1]: /ja/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-operator/blob/main/docs/datadog_agent_profiles.md
[3]: http://nvidia.com/gpu.present
[4]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}

{{% tab "Helm" %}}

Helm を使用して混在するクラスターで GPU Monitoring をセットアップするには、2 つの Helm デプロイメントを作成します。一方のデプロイメントは GPU ノードを対象とし、もう一方は非 GPU ノードを対象とします。

1. 監視対象のすべての GPU ホストに、[Datadog Agent の最新バージョン][3] が[インストールおよびデプロイ][1]されていることを確認してください。

2. 非 GPU ノードを対象にするように、`datadog-values.yaml` 設定ファイルを変更します。

   以下の例では、ラベル `nvidia.com/gpu.present=true` を**持たない**ノードを対象とします。これは、このラベルが NVIDIA GPU Operator を導入したノードによく付いているためです。必要に応じて、別のラベルを使用して GPU ノードを除外することもできます。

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

3. values ファイル `datadog-gpu-values.yaml` を作成します。このファイルを次のように構成します。
   - GPU ノードのみを対象にする
   - [既存の Datadog Cluster Agent に参加する][2]
   - 以下のパラメータを使用して GPU Monitoring を有効にします:

   `gpuMonitoring.enabled: true`
   : GPU Monitoring を有効にします。

   `gpuMonitoring.privilegedMode: true`
   : _GKE で必須_。`system-probe` で GPU Monitoring モジュールを有効にします。`gpuMonitoring.configureCgroupPerms`で必須です。

   `gpuMonitoring.configureCgroupPerms: true`
   : _GKE 専用_。Agent が GPU デバイスにアクセスできるようにする `system-probe` のコードパスを有効にします。

   `gpuMonitoring.runtimeClassName:<runtime-name>`
   : _オプション_。GPU デバイスへのアクセスが必要なポッドのコンテナランタイムを指定します。例: `nvidia`、`nvidia-cdi`、`nvidia-legacy`。NVIDIA GPU Operator で定義されたデフォルトのランタイムであるため、デフォルト値は `nvidia` です。EKS、Oracle Cloud、および GKE 管理の GPU ドライバーを使用する GKE では、デフォルトのランタイムクラスですでに GPU デバイスにアクセスできるため、この値を空文字列に設定する必要があります。

   `providers.gke.cos: true`
   : _Container-Optimized OS ノードを使用する GKE のみ_。NVIDIA ドライバーライブラリを COS ホストから Agent コンテナにマウントします。

   例 `datadog-gpu-values.yaml`:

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

4. 変更した `datadog-values.yaml` を使用して Helm チャートをデプロイします。

   ```shell
   helm install -f datadog-values.yaml datadog datadog
   ```

5. GPU 固有のオーバーライドを使用して、Helm チャートを再度デプロイします。

   ```shell
   helm install -f datadog-values.yaml -f datadog-gpu-values.yaml datadog-gpu datadog
   ```
[1]: /ja/containers/kubernetes/installation/?tab=helm
[2]: https://github.com/DataDog/helm-charts/tree/main/charts/datadog#how-to-join-a-cluster-agent-from-another-helm-chart-deployment-linux
[3]: https://github.com/DataDog/datadog-agent/releases

{{% /tab %}}
{{< /tabs >}}

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/containers/kubernetes/installation/?tab=datadogoperator
[2]: https://github.com/DataDog/datadog-agent/releases
[3]: https://github.com/NVIDIA/k8s-device-plugin
[4]: https://docs.nvidia.com/datacenter/cloud-native/gpu-operator/latest/getting-started.html
[5]: https://github.com/DataDog/datadog-operator
[6]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[7]: /ja/containers/docker/
[8]: /ja/agent/supported_platforms/linux/
[9]: /ja/getting_started/integrations/aws/
[10]: /ja/getting_started/integrations/google_cloud/?tab=orglevel
[11]: /ja/getting_started/integrations/azure/?tab=createanappregistration
[12]: /ja/getting_started/integrations/oci/
[13]: /ja/infrastructure/process?tab=linuxwindows#installation
[14]: /ja/containers/datadog_operator/providers/
[15]: /ja/gpu_monitoring/dra/