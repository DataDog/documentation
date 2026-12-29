---
description: Datadog Agent と Cluster Agent を構成し、Kubernetes Dynamic Resource Allocation
  (DRA) を通じて割り当てられた GPU を監視します。
further_reading:
- link: /gpu_monitoring/setup
  tag: ドキュメント
  text: GPU モニタリングのセットアップ
- link: /integrations/kubernetes_state_core/
  tag: ドキュメント
  text: Kubernetes State Metrics Core
- link: https://www.datadoghq.com/blog/how-kubernetes-dra-can-improve-gpu-utilization-and-cut-costs/
  tag: ブログ
  text: Kubernetes DRA が GPU 使用率を向上させ、コストを削減する方法
title: Dynamic Resource Allocation を使用した GPU モニタリングのセットアップ
---
## 概要 {#overview}

[Dynamic Resource Allocation][1] (DRA) を使用すると、NVIDIA デバイスプラグインの個数で管理される `nvidia.com/gpu` リソースではなく、ResourceClaims を通じて Kubernetes がワークロードに GPU を割り当てられます。GPU が [NVIDIA DRA ドライバー][2] によって割り当てられている場合は、[GPU モニタリングのセットアップ][3] に加えて、このページの手順を完了します。

セットアップ後、Datadog は以下を行います: 

- 各デバイスを保持するポッドに GPU メトリクスを関連付けます。これにより、DRA ノードでポッドごとの使用率、コスト、アイドルコストを把握できます。これには、DRA を通じて割り当てられた MIG インスタンスが含まれます。
- Kubernetes API から DRA オブジェクト (ResourceClaims、ResourceSlices、DeviceTaintRules) を収集します。これにより、保留中のクレーム、割り当て済みのデバイス、スケジューラーに通知されるデバイスを追跡できます。

## 前提条件 {#prerequisites}

| コンポーネント | 最小バージョン |
|---|---|
| Datadog Agent | 7.85.4 |
| Datadog Cluster Agent および Cluster Checks Runner | 7.85.4 |
| [Datadog Operator][4] | 1.33.0 |
| [Datadog Helm chart][5] | 3.266.0 |
| Kubernetes | 1.34 |

- GPU モニタリングが GPU ノード上で[セットアップ][3]されています。
- NVIDIA DRA ドライバーがインストールされており、これらのノード上の GPU を割り当てています。
- DRA リソースメトリクスを収集するため、[Cluster Agent][9] が [Cluster Checks Runners][8] とともに有効になっています (ステップ 2)。Cluster Agent は、Datadog Operator と Helm チャートでデフォルトで有効になっています。

Kubernetes 1.34 以降では、kubelet はデフォルトで PodResources API を通じて DRA の割り当てを報告します (`KubeletPodResourcesDynamicResources` フィーチャーゲート)。kubelet の変更は不要です。

## ステップ 1: GPU をポッドに対応付ける {#step-1-attribute-gpus-to-pods}

Agent は、DRA ドライバーがホスト上の `/var/run/cdi` に書き込む [CDI][6] 仕様を読み取ることで、各 DRA デバイスを物理 GPU と照合します。

Datadog Operator 1.33.0 以降、または Datadog Helm チャート 3.266.0 以降では、GPU モニタリングを有効にすると、このディレクトリが Agent コンテナにマウントされます。追加の設定は不要です。GKE Autopilot では、このパスが Autopilot ワークロードの許可リストに含まれていないため、Operator はこのディレクトリをマウントしません。

独自のマニフェストで Agent をデプロイする場合、または古いバージョンの Operator や Helm チャートを使用する場合は、`/var/run/cdi` 用の読み取り専用 `hostPath` ボリュームを追加し、`agent` コンテナ内の `/host/var/run/cdi` にマウントします。

Agent DaemonSet:

```yaml
spec:
  template:
    spec:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        - name: agent
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

Datadog Operator (`DatadogAgent` オーバーライド。`containers` はコンテナ名をキーとするマップ): 

```yaml
spec:
  override:
    nodeAgent:
      volumes:
        - name: cdi
          hostPath:
            path: /var/run/cdi
            type: DirectoryOrCreate
      containers:
        agent:
          volumeMounts:
            - name: cdi
              mountPath: /host/var/run/cdi
              readOnly: true
```

<div class="alert alert-info"> にアクセスできない場合、 <code>/var/run/cdi</code>Agent は DRA デバイス名によって GPU 全体を照合します (<code>gpu-0</code>,<code>gpu-1</code>, ...).そのモードでは、DRA を通じて割り当てられた MIG インスタンスはポッドに関連付けられません。</div>

## ステップ 2: DRA リソースメトリクスの収集 {#step-2-collect-dra-resource-metrics}

[`kubernetes_state_core`][7] チェックは、ResourceClaims、ResourceSlices、DeviceTaintRules を収集できます。これらのコレクターはデフォルトでは有効になっていません。

DRA の収集を有効にするには、DRA コレクターを既存のコレクターに加え、2 番目のチェックインスタンスとして追加します。[Cluster Checks Runners][8] でチェックを実行します。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Cluster Checks Runners を有効にし、`features.kubeStateMetricsCore.conf.configData` を使用して設定を追加します。Operator はカスタム `configData` にクラスターチェックの設定を追加しないため、`cluster_check: true` と `skip_leader_election: true` が必要です: 

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  features:
    clusterChecks:
      enabled: true
      useClusterChecksRunners: true
    kubeStateMetricsCore:
      enabled: true
      conf:
        configData: |-
          cluster_check: true
          init_config:
          instances:
            - skip_leader_election: true  # Existing collectors
            - skip_leader_election: true
              collectors:
                - resourceclaims
                - resourceslices
                - devicetaintrules
              # Optional: only count claims that request these DeviceClasses.
              # dra_device_classes:
              #   - gpu.nvidia.com
```

Datadog Operator 1.33.0 以降では、Cluster Checks Runner が 7.85.0 以降の場合、Operator は Cluster Checks Runner に `resourceclaims`、`resourceslices`、`devicetaintrules` に対する `list` および `watch` の権限を付与します。

{{% /tab %}}
{{% tab "Helm" %}}

Cluster Checks Runners を有効にし、`clusterAgent.confd` の下に `kubernetes_state_core.yaml` ファイルを追加します。このファイルはチャートのデフォルトの `kubernetes_state_core` 設定よりも優先されるため、`cluster_check: true` と `skip_leader_election: true` が必要です: 

```yaml
datadog:
  kubeStateMetricsCore:
    useClusterCheckRunners: true
clusterChecksRunner:
  enabled: true
  image:
    tag: 7.85.4
clusterAgent:
  confd:
    kubernetes_state_core.yaml: |-
      cluster_check: true
      init_config:
      instances:
        - skip_leader_election: true  # Existing collectors
        - skip_leader_election: true
          collectors:
            - resourceclaims
            - resourceslices
            - devicetaintrules
          # Optional: only count claims that request these DeviceClasses.
          # dra_device_classes:
          #   - gpu.nvidia.com
```

Datadog Helm チャート 3.266.0 以降では、Cluster Checks Runner が 7.85.0 以降の場合、チャートは Cluster Checks Runner に `resourceclaims`、`resourceslices`、`devicetaintrules` に対する `list` および `watch` の権限を付与します。チャートはコレクターを追加しません。`clusterChecksRunner.image.tag` を明示的に設定します: チャートのデフォルトのランナーイメージが 7.85.0 より古い場合、2 番目のインスタンスは `resource devicetaintrules does not exist` で失敗します。

{{% /tab %}}
{{% tab "手動 (RBAC)" %}}

RBAC を自分で管理する場合は、Cluster Checks Runner サービスアカウントに DRA リソースに対する `list` および `watch` の権限を付与し、他のタブに示すように `kubernetes_state_core` 設定にコレクターを追加します。

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: datadog-cluster-checks-runner-dra
rules:
  - apiGroups: ["resource.k8s.io"]
    resources: ["resourceclaims", "resourceslices", "devicetaintrules"]
    verbs: ["list", "watch"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: datadog-cluster-checks-runner-dra
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: datadog-cluster-checks-runner-dra
subjects:
  - kind: ServiceAccount
    name: <CLUSTER_CHECKS_RUNNER_SERVICE_ACCOUNT>
    namespace: <DATADOG_NAMESPACE>
```

{{% /tab %}}
{{< /tabs >}}

このチェックは、クラスターが提供する DRA API バージョンを検出し、クラスターが提供していないリソースのコレクターをスキップします。DeviceTaintRules は Kubernetes 1.37 で安定版です。それより前のバージョンでは、`DRADeviceTaints` フィーチャーゲートとアルファ API が有効になっている場合にのみ収集されます。

`dra_device_classes` を設定し、指定された DeviceClasses を要求するクレームのみをカウントします (例: `gpu.nvidia.com`)。設定されていない場合、クラスター内のすべての DRA ドライバーのクレームがカウントされます。

## ステップ 3: セットアップの確認 {#step-3-verify-the-setup}

1. Agent が CDI 仕様を読み取れることを確認します。出力には、DRA ドライバーの CDI ファイルがリストされるはずです。

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <AGENT_POD_ON_A_GPU_NODE> -c agent -- ls /host/var/run/cdi
   ```

2. 両方の `kubernetes_state_core` インスタンスがエラーなしで実行されていることを確認します。2 つのインスタンスは、異なる Cluster Checks Runner にディスパッチできます。各インスタンスをホストするランナーを見つけます。

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_AGENT_POD> -- datadog-cluster-agent clusterchecks
   ```

   次に、インスタンスをホストする各ランナーで、そのステータスを確認します。

   ```shell
   kubectl exec -n <DATADOG_NAMESPACE> <CLUSTER_CHECKS_RUNNER_POD> -- agent status
   ```

   `kubernetes_state_core` セクションで、各インスタンスがエラーなしで `[OK]` を報告します。

3. Datadog で、データが到着していることを確認します。

   - **ポッドへの関連付け**: `avg:gpu.gr_engine_active{kube_cluster_name:<CLUSTER>} by {pod_name}` をグラフ化します。DRA で割り当てられた GPU を保持するポッドが、その名前とともに表示されます。
   - **DRA メトリクス**: `sum:kubernetes_state.resourceclaim.count{kube_cluster_name:<CLUSTER>} by {state}` をグラフ化します。クレームは `pending`、`allocated`、または `in_use` として表示されます。

## MIG を使用した DRA {#dra-with-mig}

ステップ 1 が完了すると、DRA を通じて割り当てられた MIG インスタンスがポッドに関連付けられます。各 MIG インスタンスは、そのプロファイルを `gpu_mig_profile` タグで報告します (例: `1g.18gb` または `3g.71gb`)。GPU 全体は `none` と報告されます。

MIG インスタンスが帰属していることを確認するには、`avg:gpu.gr_engine_active{gpu_mig_profile:*,!gpu_mig_profile:none} by {pod_name,gpu_mig_profile}` をグラフ化します。

## 収集された DRA (動的リソース割り当て) メトリクス {#collected-dra-metrics}

| メトリクス | 説明 | タグ |
|---|---|---|
| `kubernetes_state.resourceclaim.count` | 状態別の ResourceClaim の数。| `kube_namespace`、`resourceclaim`、`state` (`pending`、`allocated`、`in_use`) |
| `kubernetes_state.resourceclaim.pending.age` | 保留中の ResourceClaim が作成されてからの経過時間 (秒)。| `kube_namespace`、`resourceclaim` |
| `kubernetes_state.resourceclaim.devices.allocated` | ResourceClaim に割り当てられたデバイスの数。| `kube_namespace`、`resourceclaim` |
| `kubernetes_state.resourceslice.devices` | ResourceSlice でアドバタイズされたデバイスの数。| `resourceslice`、`driver`、`pool`、`node` |
| `kubernetes_state.resourceslice.capacity` | ResourceSlice でアドバタイズされた容量 (容量名別)。| `resourceslice`、`driver`、`pool`、`node`、`capacity` |
| `kubernetes_state.dra.device_taint_rule` | DRA デバイスに適用された DeviceTaintRules。| `devicetaintrule`、`driver`、`taint_key`、`taint_effect` |

<div class="alert alert-info"><code>kubernetes_state.resourceslice.devices</code> 物理 GPU ではなく、スケジューラーにアドバタイズされたデバイスをカウントします。ドライバーが同じ GPU について、GPU 全体やその MIG プロファイルなど、複数の代替パーティションをアドバタイズする場合、それぞれの選択肢がカウントされます。</div>

## トラブルシューティング {#troubleshooting}

DRA ノード上の GPU メトリクスに Pod タグがない
: `/var/run/cdi` がマウントされていること (ステップ 1)、および Agent のバージョンが 7.85.4 以降であることを確認します。

DRA コレクターの追加後に `kubernetes_state_core` のチェックが失敗
: Cluster Checks Runner のバージョンが 7.85.0 より古いです。アップグレードするか、DRA コレクターを削除します。

`kubernetes_state.resourceclaim.*` または `kubernetes_state.resourceslice.*` のメトリクスがない
: クラスターが Kubernetes 1.34 以降を実行していること、および Cluster Checks Runner が DRA リソースに対する `list` と `watch` の権限を持っていることを確認します。権限が不足している場合、ランナーは権限エラーをログに記録します。

他の Kubernetes State メトリクスの消失
: カスタム `collectors` リストがデフォルトのリストを置き換えます。不足しているデフォルトのコレクターをリストに戻します。

## 関連資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://kubernetes.io/docs/concepts/scheduling-eviction/dynamic-resource-allocation/
[2]: https://github.com/NVIDIA/k8s-dra-driver-gpu
[3]: /ja/gpu_monitoring/setup/
[4]: https://github.com/DataDog/datadog-operator
[5]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[6]: https://github.com/cncf-tags/container-device-interface
[7]: /ja/integrations/kubernetes_state_core/
[8]: /ja/containers/cluster_agent/clusterchecks/#cluster-check-runners
[9]: /ja/containers/cluster_agent/