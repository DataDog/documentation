---
description: Datadog Operator または Helm を使用して、Linux ノードと Windows ノードが混在する Kubernetes
  クラスターに Datadog Agent をインストールおよび構成します。
further_reading:
- link: /containers/kubernetes/installation
  tag: ドキュメント
  text: Kubernetes への Datadog Agent のインストール
- link: /containers/datadog_operator/datadog_agent_profiles
  tag: ドキュメント
  text: Datadog Agent プロファイル
- link: /containers/kubernetes/data_collected
  tag: ドキュメント
  text: 収集される Kubernetes データ
- link: /containers/datadog_operator/config
  tag: ドキュメント
  text: Datadog Operator の構成オプション
- link: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md#all-configuration-options
  tag: ソースコード
  text: Datadog Helm チャート - 構成オプション
title: Windows ノードを含む Kubernetes への Datadog Agent のインストール
---
## 概要 {#overview}

このページでは、Linux ノードと Windows ノードが混在する Kubernetes 環境に Datadog Agent をインストールする手順を説明します。従来のセットアップでは、1 つの DaemonSet を使用して、クラスター内の各ノードに Node Agent を 1 つずつデプロイします。Linux と Windows の Node Agent ではポッドの構造が異なるため、混在ノードクラスターには 2 つの DaemonSet が必要です。

このセットアップでも、クラスターレベルの監視のために、Linux ノード上に単一の Cluster Agent デプロイメントが必要です。Windows と Linux の両方の Node Agent が、この Cluster Agent と通信します。Datadog Agent コンテナイメージはマルチアーキテクチャイメージであるため、同じイメージを Linux ノードと Windows ノードの両方にデプロイできます。最適な互換性を維持するために、Linux Agent、Windows Agent、および Cluster Agent のバージョンを統一することを Datadog は推奨しています。

Windows ノード上の Agent は、インフラストラクチャ監視、ログ収集、および APM をサポートしています。ただし、Single Step Instrumentation (SSI) を使用した APM ライブラリインジェクションは、Windows ノードではサポートされていません。

Linux のみのクラスターへのインストールについては、[Kubernetes への Datadog Agent のインストール][1] を参照します。

## インストール {#installation}

以下のインストール方法のいずれかを選択します: 

- [Datadog Operator][2] (推奨): Kubernetes 上に Datadog Agent をデプロイするために使用できる Kubernetes の [オペレーター][3] です。混在ノードのセットアップでは、Operator は `DatadogAgentProfiles` (DAPs) を使用して各タイプのノードのリソースを管理します。Operator `1.30.0` 以降が必要です。
- [Helm][4]: Helm チャートには、一部のコンポーネントを連携させる 2 つの個別の Helm リリースが必要です。これらのリリースは、`targetSystem` および `existingClusterAgent` の Helm 構成に依存します。

### 前提条件 {#prerequisites}

[Helm][4] および [kubectl CLI][5] が必要です。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. **Datadog Helm リポジトリの追加**

   以下を実行します: 
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Datadog Operator のインストール**

   `DatadogAgentProfiles` を有効にして現在の名前空間に Datadog Operator をインストールするには、以下を実行します: 
   ```shell
   helm install datadog-operator datadog/datadog-operator \
     --set datadogAgentProfile.enabled=true \
     --set datadogCRDs.crds.datadogAgentProfiles=true
   ```

3. **Kubernetes シークレットの作成**

   以下を実行します: 
   ```shell
   kubectl create secret generic datadog-secret --from-literal api-key=<DATADOG_API_KEY>
   ```
   - `<DATADOG_API_KEY>` を [Datadog API キー][1] に置き換えます。

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{% tab "Helm" %}}

1. **Datadog Helm リポジトリの追加**

   以下を実行します: 
   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   ```

2. **Kubernetes シークレットの作成**

   このセットアップでは 2 つの Helm リリースを使用するため、32 文字の英数字トークンをシークレットに保存します。Agent はこの共通トークンを共有して、Cluster Agent と通信します。

   以下を実行します: 
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal "api-key=<DATADOG_API_KEY>" \
     --from-literal "token=<32_ALPHANUMERIC_CHARACTERS>"
   ```
   - `<DATADOG_API_KEY>` を [Datadog API キー][1] に置き換えます。
   - `<32_ALPHANUMERIC_CHARACTERS>` を任意の 32 文字の英数字トークンに置き換えます。

[1]: https://app.datadoghq.com/organization-settings/api-keys
{{% /tab %}}
{{< /tabs >}}

### Agent のデプロイ {#deploy-the-agent}

以下の例では、API キー用に前のセクションで作成した `datadog-secret` シークレットを使用します。例では、以下を置き換えます。

- `<CLUSTER_NAME>` をクラスターの名前に置き換えるか、省略して [Kubernetes クラスター名の自動検出][6] を使用します。
- `<DATADOG_SITE>`を [Datadog サイト][7] に置き換えます。サイトは次のとおりです。 {{< region-param key="dd_site" code="true" >}}。(右側で正しい SITE が選択されていることを確認します)。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Datadog Operator を使用すると、`DatadogAgentProfile` リソースを使用して、個別のノードに対する複数の `DaemonSet` 設定を管理できます。Linux ノード用の `DatadogAgent` ベース設定 (`datadog-agent.yaml`) と、Windows ノード用の `DatadogAgentProfile` (`datadog-agent-windows.yaml`) の 2 つのファイルを管理します。

1. **`datadog-agent.yaml`** の構成

   以下を含むファイル `datadog-agent.yaml` を作成します。
   ```yaml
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
     override:
       clusterAgent:
         nodeSelector:
           kubernetes.io/os: linux
   ```

2. **`datadog-agent.yaml`** を使用した Agent のデプロイ

   以下を実行します: 
   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

   このコマンドは `DatadogAgent` 設定をデプロイします。Datadog Operator はこれを使用して、Cluster Agent、ベース Agent、およびそれらのすべての依存関係をデプロイします。

3. **`datadog-agent-windows.yaml`** の構成

   以下を含むファイル `datadog-agent-windows.yaml` を作成します。
   ```yaml
   apiVersion: datadoghq.com/v1alpha1
   kind: DatadogAgentProfile
   metadata:
     name: datadog-windows
     annotations:
       agent.datadoghq.com/cluster-provider: windows
   spec:
     profileAffinity:
       profileNodeAffinity:
         - key: kubernetes.io/os
           operator: In
           values:
             - windows
     config: {}
   ```

   このプロファイルは、API キー、クラスター名、その他のグローバル設定や機能、オーバーライドなど、ベースの `DatadogAgent` の設定を反映します。また、このプロファイルは [Datadog Operator クラスタープロバイダー][1] を `windows` に設定し、このプロファイルから Windows 構文を使用してポッドをデプロイできるようにします。最後に、Kubernetes ノードアフィニティを使用して、`kubernetes.io/os: windows` ノードラベルに基づいて Windows ノードをターゲットにします。
   
   Windows Agent 固有のオーバーライドを指定するには、`config.override.nodeAgent.*` フィールドを使用します。オプションの一覧については、[サポートされている設定][2] を参照します。それ以外の場合は、`config` を空のオブジェクト (`{}`) のままにします。

4. **`datadog-agent-windows.yaml`** を使用したプロファイルのデプロイ

   以下を実行します。
   ```shell
   kubectl apply -f datadog-agent-windows.yaml
   ```

   このコマンドは `DatadogAgentProfile` 設定をデプロイします。Datadog Operator はこれを使用して、既存のリソースのノードアフィニティを更新し、Windows Agent とその設定をデプロイします。

タグ付けルールの追加やログ収集の有効化など、ベースの `DatadogAgent` に変更を加えることができます。Operator はこれらの変更を Windows ポッドに自動的に適用します。Windows ポッド固有のオーバーライドは、`DatadogAgentProfile` で行います。

[1]: /ja/containers/datadog_operator/providers/
[2]: /ja/containers/datadog_operator/datadog_agent_profiles/#supported-settings
{{% /tab %}}
{{% tab "Helm" %}}

Helm を使用すると、2 つの Helm 設定ファイルと 2 つのリリースを管理できます。以下の手順では、ファイル名として `datadog-values-linux.yaml` と `datadog-values-windows.yaml`、リリース名として `datadog-agent` と `datadog-windows-agent` を使用します。

1. **`datadog-values-linux.yaml`** の構成

   `datadog-values-linux.yaml`というファイルを作成し、以下を記述します。
   ```yaml
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>

   clusterAgent:
     tokenExistingSecret: datadog-secret
   ```

2. **`datadog-values-linux.yaml`** を使用した Linux Agent のデプロイ

   以下を実行します。
   ```shell
   helm install datadog-agent -f datadog-values-linux.yaml datadog/datadog
   ```

   このコマンドは、Linux ノード用の Agent、Cluster Agent、および Datadog のセットアップ用の追加のカスタムリソース定義 (CRD) をデプロイします。

3. **`datadog-values-windows.yaml`** の構成

   `datadog-values-windows.yaml`というファイルを作成し、以下を記述します。
   ```yaml
   targetSystem: windows
   datadog:
     apiKeyExistingSecret: datadog-secret
     clusterName: <CLUSTER_NAME>
     site: <DATADOG_SITE>
     operator:
       enabled: false
       
   existingClusterAgent:
     join: true
     serviceName: "datadog-agent-cluster-agent"
     tokenSecretName: "datadog-secret"

   datadog-instrumentation-crd:
     crds:
       datadogInstrumentations: false
   ```

   この設定では `targetSystem: windows` を設定し、`existingClusterAgent` 設定を使用して、Linux Helm リリースによって作成されたトークンと Service に合わせます。トークンの Secret や Helm リリース名が異なる場合は、これらの値を調整します。また、Windows リリースでは Operator と `DatadogInstrumentation` CRD が無効になります。

4. **`datadog-values-windows.yaml`** を使用した Windows Agent のデプロイ

   以下を実行します: 
   ```shell
   helm install datadog-windows-agent -f datadog-values-windows.yaml datadog/datadog
   ```

   このコマンドは、Windows ノード用の Agent をデプロイし、既存の Helm リリースとリンクさせます。

以降の変更は、それぞれの Helm 設定ファイルで行い、対応する Helm リリースをアップグレードします。

{{% /tab %}}
{{< /tabs >}}

#### Agent のインストール確認 {#confirm-agent-installation}

コマンド `kubectl get pods -o wide` を実行し、次のような出力が得られることを確認して、各ノードに適切な Agent ポッドがあることを検証します。

```shell
NAME                                           READY   STATUS    RESTARTS   AGE   IP               NODE
datadog-agent-48fls                            3/3     Running   0          5m    192.168.83.3     example-linux-0001
datadog-agent-9nxzl                            3/3     Running   0          5m    192.168.49.126   example-linux-0002
datadog-agent-cluster-agent-7c65cf7744-vfghx   1/1     Running   0          5m    192.168.91.210   example-linux-0001
datadog-agent-operator-85c6899c5c-mpfhr        1/1     Running   0          5m    192.168.73.108   example-linux-0002
datadog-windows-agent-5pl4c                    2/2     Running   0          4m    192.168.159.24   example-windows-0001
```

`kubectl exec <AGENT_POD> -- agent status` を実行して、Linux および Windows ポッドの診断情報を出力します。出力で、以下を確認してください。
- `kubelet` および `orchestrator_pod` Collector のチェックが `[OK]` であることを確認します。
- `Datadog Cluster Agent` への接続が成功していることを確認します。
- Forwarder `API Keys status` が有効であることを確認します。

Datadog の [[Containers][8]](コンテナ) ページに Agent ポッドが表示されていることも確認できます。

### アンインストール {#uninstall}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```shell
kubectl delete datadogagentprofile datadog-windows
kubectl delete datadogagent datadog
helm delete datadog-operator
```

これらのコマンドは、Datadog Operator のインストールおよび Datadog Agent のデプロイによって作成されたすべての Kubernetes リソースを削除します。
{{% /tab %}}
{{% tab "Helm" %}}
```shell
helm uninstall datadog-agent
helm uninstall datadog-windows-agent
{{% /tab %}}
{{< /tabs >}}

## Windows へのデプロイで利用できる構成オプションの制限 {#limited-configuration-options-for-windows-deployments}

`DatadogAgent` リソースのみを使用して Windows ノードに Agent をデプロイすることはサポートされていません。

一部の構成オプションは Windows では利用できません。以下のオプションはサポートされていません。

| 機能 | 理由 |
| ------- | ------ |
| Node Agent のホスト PID(プロセス識別子) | Windows コンテナはホスト PID をサポートしていません。|
| Node Agent のホストネットワーク | Windows コンテナはホストネットワークをサポートしていません。|
| DogStatsD および APM(アプリケーションパフォーマンスモニタリング) 用の Unix ドメインソケット (UDS) | Windows は Unix ソケットをサポートしていません。代わりにホストポートを使用します。|
| ライブプロセス収集 | Agent は、ホストや他のコンテナのプロセスにアクセスできません。|
| seccomp プロファイルの設定、OOM(メモリ不足) Kill、Universal Service Monitoring、eBPF(拡張 Berkeley Packet Filter) ベースのチェックなどの System Probe 機能 | System Probe は Windows では利用できません。|
| Admission Controller およびライブラリインジェクション (SSI (Single Step Instrumentation)) | Single Step Instrumentation および APM Admission Controller は、Windows ポッドではサポートされていません。APM が有効な Windows ポッドの場合は、トレーサーをインストールし、[TCP(伝送制御プロトコル) またはホスト IP(インターネットプロトコル) 経由で手動で構成][9]するか、[Kubernetes Service ベースの通信][10]を使用します。|

## 収集されるデータ {#data-collected}

Windows ノードでは、Agent は Kubernetes メトリクスとコンテナメトリクスの一部を報告します。Kubernetes メトリクスと汎用コンテナメトリクスの全リストについては、[収集される Kubernetes データ][11]および[コンテナメトリクス][12]を参照します。Agent は、Windows コンテナについて以下のメトリクスを報告します。

### コンテナメトリクス {#container-metrics}

- `container.cpu.limit`
- `container.cpu.system`
- `container.cpu.usage`
- `container.cpu.user`
- `container.io.read`
- `container.io.read.operations`
- `container.io.write`
- `container.io.write.operations`
- `container.memory.commit`
- `container.memory.commit.peak`
- `container.memory.limit`
- `container.memory.usage`
- `container.memory.working_set`
- `container.net.rcvd`
- `container.net.sent`
- `container.uptime`

### Kubelet メトリクス {#kubelet-metrics}

- `kubernetes.apiserver.certificate.expiration.count`
- `kubernetes.apiserver.certificate.expiration.sum`
- `kubernetes.containers.restarts`
- `kubernetes.containers.running`
- `kubernetes.cpu.requests`
- `kubernetes.ephemeral_storage.usage`
- `kubernetes.filesystem.usage`
- `kubernetes.filesystem.usage_pct`
- `kubernetes.go_goroutines`
- `kubernetes.go_threads`
- `kubernetes.kubelet.check`
- `kubernetes.kubelet.check.device-plugin`
- `kubernetes.kubelet.check.log`
- `kubernetes.kubelet.check.ping`
- `kubernetes.kubelet.check.syncloop`
- `kubernetes.kubelet.container.log_filesystem.used_bytes`
- `kubernetes.kubelet.containers_per_pod.count`
- `kubernetes.kubelet.containers_per_pod.sum`
- `kubernetes.kubelet.cpu_manager.pinning_errors_total`
- `kubernetes.kubelet.cpu_manager.pinning_requests_total`
- `kubernetes.kubelet.pleg.discard_events`
- `kubernetes.kubelet.pleg.last_seen`
- `kubernetes.kubelet.pleg.relist_duration.count`
- `kubernetes.kubelet.pleg.relist_duration.sum`
- `kubernetes.kubelet.pleg.relist_interval.count`
- `kubernetes.kubelet.pleg.relist_interval.sum`
- `kubernetes.kubelet.pod.start.duration.count`
- `kubernetes.kubelet.pod.start.duration.sum`
- `kubernetes.kubelet.pod.worker.duration.count`
- `kubernetes.kubelet.pod.worker.duration.sum`
- `kubernetes.kubelet.pod.worker.start.duration.count`
- `kubernetes.kubelet.pod.worker.start.duration.sum`
- `kubernetes.kubelet.runtime.errors`
- `kubernetes.kubelet.runtime.operations`
- `kubernetes.kubelet.runtime.operations.duration.count`
- `kubernetes.kubelet.runtime.operations.duration.sum`
- `kubernetes.liveness_probe.failure.total`
- `kubernetes.liveness_probe.success.total`
- `kubernetes.memory.limits`
- `kubernetes.memory.requests`
- `kubernetes.memory.working_set`
- `kubernetes.node.filesystem.usage`
- `kubernetes.node.filesystem.usage_pct`
- `kubernetes.node.image.filesystem.usage`
- `kubernetes.node.image.filesystem.usage_pct`
- `kubernetes.pod.scheduled_time_to_ready`
- `kubernetes.pod.scheduled_time_to_running`
- `kubernetes.pods.expired`
- `kubernetes.pods.running`
- `kubernetes.readiness_probe.failure.total`
- `kubernetes.readiness_probe.success.total`
- `kubernetes.rest.client.latency.count`
- `kubernetes.rest.client.latency.sum`
- `kubernetes.rest.client.requests`
- `kubernetes.slis.kubernetes_healthcheck`
- `kubernetes.slis.kubernetes_healthchecks_total`
- `kubernetes.startup_probe.failure.total`
- `kubernetes.startup_probe.success.total`

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/containers/kubernetes/installation
[2]: /ja/containers/datadog_operator
[3]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[4]: https://helm.sh
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[6]: /ja/containers/guide/kubernetes-cluster-name-detection
[7]: /ja/getting_started/site
[8]: https://app.datadoghq.com/containers
[9]: /ja/containers/kubernetes/apm/?tab=tcp#configure-your-application-pods-to-submit-traces-to-datadog-agent
[10]: /ja/tracing/guide/setting_up_apm_with_kubernetes_service/
[11]: /ja/containers/kubernetes/data_collected/
[12]: /ja/integrations/container/#data-collected