---
aliases:
- /ja/agent/kubernetes/distributions
description: さまざまな Kubernetes ディストリビューションにおける Datadog Agent のプラットフォーム固有のインストールおよび設定手順
further_reading:
- link: agent/kubernetes/log
  tag: ドキュメント
  text: アプリケーションログを収集する
- link: /agent/kubernetes/apm
  tag: ドキュメント
  text: アプリケーショントレースを収集する
- link: /agent/kubernetes/prometheus
  tag: ドキュメント
  text: Prometheus メトリクスを収集する
- link: /agent/kubernetes/integrations
  tag: ドキュメント
  text: アプリケーションのメトリクスとログを自動的に収集する
- link: /agent/guide/autodiscovery-management
  tag: ドキュメント
  text: データ収集を一部のコンテナのみに制限する
- link: /agent/kubernetes/tag
  tag: ドキュメント
  text: コンテナから出力されるすべてのデータにタグを割り当てる
- link: https://www.datadoghq.com/blog/monitor-vsphere-tanzu-kubernetes-grid-with-datadog/
  tag: ブログ
  text: vSphere 上の Tanzu Kubernetes Grid を監視する
- link: /containers/guide/kubernetes-windows-deployments
  tag: ドキュメント
  text: Windows ノードを含む Kubernetes 環境への Datadog Agent のインストール
title: Kubernetes ディストリビューション
---
## 概要 {#overview}

このセクションでは、主要な Kubernetes ディストリビューションそれぞれに固有の事項を説明し、適切な基本設定を提供することを目的としています。
これらの設定は、必要に応じてカスタマイズし、Datadog のあらゆる機能を追加できます。

* [AWS Elastic Kubernetes Service (EKS)](#EKS)
* [Azure Kubernetes Service (AKS)](#AKS)
* [Google Kubernetes Engine (GKE)](#GKE)
* [Red Hat OpenShift](#Openshift)
* [Rancher](#Rancher)
* [Talos Linux](#Talos)
* [Oracle Container Engine for Kubernetes (OKE)](#OKE)
* [VMware vSphere Kubernetes Service (VKS)](#VKS)
* [VMware vSphere Tanzu Kubernetes Grid (TKG)](#TKG)

## AWS Elastic Kubernetes Service (EKS) {#EKS}

Bottlerocket ノードを除き、特別な構成は必要ありません。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

EKS クラスターでは、[Helm][1] を使用するか、[EKS アドオン][2]として Operator をインストールできます。

以下の構成は、Agent が Datadog Operator と同じ名前空間にインストールされている場合、どちらのセットアップ (Helm または EKS アドオン) でも機能するように意図されています。

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
```

**注**: Bottlerocket 1.58.0 以降では、ノード Agent をホスト PID 名前空間で実行する必要があります (Cloud Network Monitoring などの一部の機能では、これが自動的に有効になります)。そうしないと、ノード Agent によって SELinux による拒否が継続的に発生し、ノードジャーナルに以下のように記録されます。

```text
AVC avc:  denied  { search } for  pid=<AGENT_PID> comm="agent" name="<PID>" dev="proc"
```

これらの拒否を回避するには、DatadogAgent マニフェストに `override.nodeAgent.hostPID: true` を含めます。

```yaml
spec:
  override:
    nodeAgent:
      hostPID: true
```

[1]:/ja/containers/kubernetes/installation/?tab=datadogoperator
[2]: /ja/agent/guide/operator-eks-addon

{{% /tab %}}

{{< /tabs >}}

## Azure Kubernetes Service (AKS) {#AKS}

### Admission Controller {#admission-controller}
オプションの [Admission Controller][1] 機能では、Webhook の調整時にエラーが発生しないように特定の構成が必要です。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

DatadogAgent Kubernetes リソース

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
  override:
    clusterAgent:
      containers:
        cluster-agent:
          env:
            - name: DD_ADMISSION_CONTROLLER_ADD_AKS_SELECTORS
              value: "true"
```

`<DATADOG_SITE>` を [Datadog サイト][1] に置き換えます。お客様のサイトは {{< region-param key="dd_site" code="true" >}}です。(このページの右側で、アカウントに適した SITE が選択されていることを確認してください)。

**注**: Datadog Operator バージョン 1.29.0 以降では、ノードラベルから AKS を検出し、`DD_ADMISSION_CONTROLLER_ADD_AKS_SELECTORS` を自動的に設定するため、前述のマニフェストで `clusterAgent` のオーバーライドを省略できます。以前のバージョンを使用している場合や、Operator ポッドが AKS ラベルのないノードで実行されている場合など、Operator が AKS を検出できない場合は、オーバーライドを維持します。プロバイダーを明示的に設定するには、`DatadogAgent` に `agent.datadoghq.com/cluster-provider: aks` アノテーションを追加します。[プロバイダーのドキュメント][2]を参照します。

[1]: /ja/getting_started/site
[2]: /ja/containers/datadog_operator/providers
{{% /tab %}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`

```yaml
datadog:
  clusterName: <CLUSTER_NAME>
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>

providers:
  aks:
    enabled: true
```

`providers.aks.enabled` オプションを使用すると、必要な環境変数 `DD_ADMISSION_CONTROLLER_ADD_AKS_SELECTORS="true"` が自動的に設定されます。

{{% /tab %}}
{{< /tabs >}}

### Kubelet のサーバー証明書ローテーション{#kubelet-serving-certificate-rotation}
クラスターで [Kubelet のサーバー証明書ローテーション][13] が **有効になっていない**場合は、Datadog Agent が Kubelet に接続できるように追加の設定を行う必要があります。2025-07 以降に更新されたノードプールを持つ Kubernetes 1.27 以降のクラスターでは、Kubelet のサーバー証明書ローテーションが有効になっています。

ノードに `kubernetes.azure.com/kubelet-serving-ca=cluster` ラベルが付いている場合、この機能は有効になっています。以下のコマンドを実行して、すべてのノードにこのラベルがあるか確認します。

```shell
kubectl get nodes -L kubernetes.azure.com/kubelet-serving-ca
```

すべてのノードで `cluster` が表示されることを確認します。

#### Kubelet のサーバー証明書ローテーションを使用しない場合{#without-kubelet-serving-certificate-rotation}

Kubelet のサーバー証明書ローテーションが有効になっていない場合は、以下の追加の Kubelet 設定を行います。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

DatadogAgent Kubernetes リソース

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    site: <DATADOG_SITE>
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
    kubelet:
      host:
        fieldRef:
          fieldPath: spec.nodeName
      hostCAPath: /etc/kubernetes/certs/kubeletserver.crt
  override:
    clusterAgent:
      containers:
        cluster-agent:
          env:
            - name: DD_ADMISSION_CONTROLLER_ADD_AKS_SELECTORS
              value: "true"
```
{{% /tab %}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`

```yaml
datadog:
  clusterName: <CLUSTER_NAME>
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  kubelet:
    host:
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    hostCAPath: /etc/kubernetes/certs/kubeletserver.crt

providers:
  aks:
    enabled: true
```
{{% /tab %}}
{{< /tabs >}}

これらの AKS ノードバージョンでは、AKS Kubelet 証明書を使用するために、前述のスニペットのように、Kubelet ホストを `spec.nodeName` に変更し、証明書の場所を `hostCAPath` に変更する必要があります。これにより、TLS 検証が有効になります。これらの変更を行わないと、Agent は Kubelet に接続できません。

<div class="alert alert-info">クラスターで Kubelet のサーバー証明書ローテーションが有効になったら、この設定を削除します。</div>

AKS クラスターをアップグレードすると、Kubelet のサーバー証明書ローテーション機能が自動的に有効になり、上記の特別な設定を使用して証明書 `/etc/kubernetes/certs/kubeletserver.crt` を参照している場合は Datadog Agent に悪影響を及ぼす可能性があります。Kubelet のサーバー証明書ローテーションが有効になると、この証明書は削除され、以下の問題が発生します。

- Datadog Operator の場合: Agent コンテナは Kubelet に接続できないため `Error` でシャットダウンし、`Error while getting hostname, exiting: unable to reliably determine the host name` とログに記録されます。
- Helm の場合: Agent ポッドは警告イベント `MountVolume.SetUp failed for volume "kubelet-ca" : hostPath type check failed: /etc/kubernetes/certs/kubeletserver.crt is not a file` を伴って起動に失敗します。

これらの場合は、追加の Kubelet 設定を削除します。

代替案として、[TLS 検証なしで Kubelet に接続する](#without-tls-verification)ことも可能です。

### TLS 検証なし{#without-tls-verification}

一部のクラスターでは、AKS 内の Pod で `spec.nodeName` の DNS 解決が機能しません。これは以下に影響します。
 - Windows ノード
 - カスタム DNS を使用した仮想ネットワーク内にクラスターが設定されている場合の Linux ノード

この場合、以下に示す AKS 設定を使用して `tlsVerify: false` を設定し、Kubelet ホストパス (デフォルトは `status.hostIP`) の設定をすべて削除します。**Kubelet ホストパスと `tlsVerify: false` を同じ設定で指定しないでください**。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

DatadogAgent Kubernetes リソース

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
    kubelet:
      tlsVerify: false
  override:
    clusterAgent:
      containers:
        cluster-agent:
          env:
            - name: DD_ADMISSION_CONTROLLER_ADD_AKS_SELECTORS
              value: "true"
```

{{% /tab %}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`

```yaml
datadog:
  clusterName: <CLUSTER_NAME>
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  kubelet:
    tlsVerify: false

providers:
  aks:
    enabled: true
```

{{% /tab %}}
{{< /tabs >}}

## Google Kubernetes Engine (GKE) {#GKE}

GKEは、2つの異なる運用モードで構成できます。

- **Standard**: クラスターの基盤となるインフラストラクチャをユーザー自身が管理するため、ノード構成の柔軟性が得られます。
- **Autopilot**: GKEがノードやノードプールを含むクラスターの基盤となるインフラストラクチャをプロビジョニングおよび管理するため、手間のかからない最適化されたクラスターを利用できます。

Datadog Agent の構成方法は、クラスターの運用モードによって異なります。

### Standard {#standard}

Agent 7.26 以降では、`Docker` または `containerd` のいずれを実行する場合でも、GKE に追加の構成は必要ありません。唯一の例外は、Helm チャートを使用する Container-Optimized OS (COS) です。Datadog Operator は GKE COS を自動的に検出します。

{{< tabs >}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`

```yaml
providers:
  gke:
    cos: true
```

{{% /tab %}}
{{< /tabs >}}

### Autopilot {#autopilot}

GKE Autopilot には、以下に示すような構成が必要です。

Datadog では、Agent コンテナのリソース制限を指定することを推奨しています。Autopilot は比較的低いデフォルト制限 (50m CPU、100Mi メモリ) を設定しているため、環境によっては Agent コンテナがすぐに OOMKill される可能性があります。該当する場合は、Trace Agent、Process Agent、および System-Probe コンテナのリソース制限も指定します。さらに、Agent が確実にスケジュールされるよう、Agent 用の優先度クラスの作成を検討します。

Agent `7.65.0+` および Helm チャートのバージョン `3.113.0+` 以降、Datadog では、Agent が API (アプリケーションプログラミングインターフェース) サーバーからポッドリストを取得するために `datadog.kubelet.useApiServer` を使用することを推奨します。[非推奨の読み取り専用 kubelet ポート][12]の使用は避けてください。


{{< tabs >}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`

```yaml
datadog:
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  clusterName: <CLUSTER_NAME>

  # The site of the Datadog intake to send Agent data to (example: `us3.datadoghq.com`)
  # Default value is `datadoghq.com' (the US1 site)
  # Documentation: https://docs.datadoghq.com/getting_started/site/
  site: <DATADOG_SITE>

  # This option uses the API server to retrieve the node-level pod list from the API server.
  # This setting is necessary to migrate away from the deprecated read-only kubelet port.
  # Requires Agent 7.65.0+ and Datadog Helm chart version 3.113.0+.
  kubelet:
    useApiServer: true

agents:
  containers:
    agent:
      # resources for the Agent container
      resources:
        requests:
          cpu: 200m
          memory: 256Mi

    traceAgent:
      # resources for the Trace Agent container
      resources:
        requests:
          cpu: 100m
          memory: 200Mi

    processAgent:
      # resources for the Process Agent container
      resources:
        requests:
          cpu: 100m
          memory: 200Mi

    systemProbe:
      # resources for the System Probe container
      resources:
        requests:
          cpu: 100m
          memory: 400Mi

  priorityClassCreate: true

providers:
  gke:
    autopilot: true
```

{{% /tab %}}

{{% tab "Datadog Operator" %}}

Datadog Operator バージョン 1.29.0 以降では、`agent.datadoghq.com/cluster-provider` アノテーションを `gke-autopilot` に設定すると Autopilot モードが有効になります。Operator は、API サーバーを介したポッド検出や必要な `WorkloadAllowlist` を含め、GKE Autopilot 用に Agent を設定します。バージョン 1.27.0 から 1.28.x では、代わりに `experimental.agent.datadoghq.com/autopilot` アノテーションを使用します。

<div class="alert alert-info">この <code>experimental.agent.datadoghq.com/autopilot</code> アノテーションは、後継の <code>agent.datadoghq.com/cluster-provider</code>に代わり非推奨となりました。これを使用している既存のインストールは引き続き動作し、少なくとも Datadog Operator バージョン 1.38.0 までは利用可能です。2 つのアノテーションのうち、いずれか 1 つのみを設定します。</div>

カスタム `datadog-agent.yaml`

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
  annotations:
    agent.datadoghq.com/cluster-provider: gke-autopilot
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
    # The site of the Datadog intake to send Agent data to (example: `us3.datadoghq.com`)
    # Default value is `datadoghq.com' (the US1 site)
    # Documentation: https://docs.datadoghq.com/getting_started/site/
    site: <DATADOG_SITE>
  override:
    nodeAgent:
      containers:
        agent:
          resources:
            requests:
              cpu: 200m
              memory: 256Mi
        trace-agent:
          resources:
            requests:
              cpu: 100m
              memory: 200Mi
        process-agent:
          resources:
            requests:
              cpu: 100m
              memory: 200Mi
        system-probe:
          resources:
            requests:
              cpu: 100m
              memory: 400Mi
```

{{% /tab %}}
{{< /tabs >}}

### スポットポッドとコンピューティングクラス {#spot-pods-and-compute-classes}

GKE Autopilot クラスターで[スポットポッド][10]を使用すると、対応するスポット GKE ノードに[テイント][9]が導入されます。スポットポッドを使用する場合は、Agent DaemonSet に一致する許容設定を指定するために追加の構成が必要です。

{{< tabs >}}
{{% tab "Helm" %}}

```yaml
agents:
  #(...)
  # agents.tolerations -- Allow the DaemonSet to schedule on tainted nodes (requires Kubernetes >= 1.6)
  tolerations:
  - effect: NoSchedule
    key: cloud.google.com/gke-spot
    operator: Equal
    value: "true"
```
{{% /tab %}}

{{% tab "Datadog Operator" %}}

```yaml
spec:
  override:
    nodeAgent:
      tolerations:
      - effect: NoSchedule
        key: cloud.google.com/gke-spot
        operator: Equal
        value: "true"
```
{{% /tab %}}
{{< /tabs >}}

同様に、特定のハードウェア要件を持つワークロードを実行するために[GKE Autopilot コンピューティングクラス][11]を使用する場合は、GKE Autopilot がこれらのノードに適用する[テイント][9]を確認し、Agent DaemonSet に一致する許容設定を追加します。対応するポッドに設定された許容設定と一致させることができます。例えば、`Scale-Out` コンピューティングクラスの場合は、次のような許容設定を使用します: 

{{< tabs >}}
{{% tab "Helm" %}}

```yaml
agents:
  #(...)
  # agents.tolerations -- Allow the DaemonSet to schedule on tainted nodes (requires Kubernetes >= 1.6)
  tolerations:
  - effect: NoSchedule
    key: cloud.google.com/compute-class
    operator: Equal
    value: Scale-Out
```
{{% /tab %}}

{{% tab "Datadog Operator" %}}

```yaml
spec:
  override:
    nodeAgent:
      tolerations:
      - effect: NoSchedule
        key: cloud.google.com/compute-class
        operator: Equal
        value: Scale-Out
```
{{% /tab %}}
{{< /tabs >}}


## Red Hat OpenShift {#Openshift}

OpenShift には、SELinux および SecurityContextConstraints (SCC) による強化されたセキュリティがデフォルトで備わっています。その結果、いくつかの特定の構成が必要になります。
- Node Agent および Cluster Agent に対する昇格された SCC アクセス
- Kubelet API 証明書が常にクラスター CA によって署名されているとは限らない
- Node Agent を `master` および `infra` ノードにスケジュールするための許容設定が必要
- クラウドプロバイダーから自動取得できないクラスター名の設定が必要
- *(オプション)* Node Agent で `hostNetwork: true` を設定し、Agent がクラウドプロバイダーのメタデータサービス (IMDS) にリクエストを送信できるようにします

このコア構成は OpenShift 3.11 および OpenShift 4 をサポートしていますが、OpenShift 4 で最もよく機能します。

さらに、ログ収集と APM (アプリケーションパフォーマンスモニタリング) にも、それぞれわずかに異なる要件があります。

OpenShift では、APM と DogStatsD に Unix Domain Socket (UDS) を使用できます。ただし、Datadog はこれを推奨しません。Datadog Agent ポッドとアプリケーションポッドの **両方**に追加の特権アクセス許可と SCC アクセスが必要になるためです。これらがないと、アプリケーションポッドのデプロイに失敗する可能性があります。Datadog では、これを回避するために UDS オプションを無効にすることを推奨します。これにより、Admission Controller が APM 接続用に適切な[TCP/IP 設定][7]または[サービス設定][8]を挿入できるようになります。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

OpenShift で Datadog Operator を使用する場合、OpenShift Cluster Web コンソールの OperatorHub から Operator Lifecycle Manager を使用して Datadog Operator をデプロイすることを推奨します。[Operator のインストール手順][1]を参照します。以下の構成は、指定された ServiceAccount `datadog-agent-scc` に対して[SCC への ClusterRole および ClusterRoleBinding に基づくアクセス権][2]を作成するセットアップで機能します。この `DatadogAgent` 構成は、Datadog Operator と同じ名前空間にデプロイする必要があります。

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
  namespace: openshift-operators # set as the same namespace where the Datadog Operator was deployed
spec:
  features:
    logCollection:
      enabled: true
      containerCollectAll: true
    apm:
      enabled: true
      hostPortConfig:
        enabled: true
      unixDomainSocketConfig:
        enabled: false
    dogstatsd:
      unixDomainSocketConfig:
        enabled: false
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
    clusterName: <CLUSTER_NAME>
    kubelet:
      tlsVerify: false
  override:
    clusterAgent:
      serviceAccountName: datadog-agent-scc
    nodeAgent:
      serviceAccountName: datadog-agent-scc
      hostNetwork: true
      securityContext:
        runAsUser: 0
        seLinuxOptions:
          level: s0
          role: system_r
          type: spc_t
          user: system_u
      tolerations:
        - key: node-role.kubernetes.io/master
          operator: Exists
          effect: NoSchedule
        - key: node-role.kubernetes.io/infra
          operator: Exists
          effect: NoSchedule
```

**注**: Operator を使用してデプロイする場合、ログ収集には `nodeAgent.securityContext.seLinuxOptions` オーバーライドが必要です。ログ収集が有効になっていない場合は、このオーバーライドを省略できます。

### 自動検出による OpenShift の構成 {#configure-openshift-with-automatic-detection}

Datadog Operator バージョン 1.29.0 以降では、ノードの `node.openshift.io/os_id label` から OpenShift を検出します。バージョン 1.31.0 以降では、以下のプラットフォーム構成も適用されます: 

- ServiceAccount が `privileged` SCC の使用を許可されている場合の `datadog-agent-scc` ServiceAccount
- SELinux タイプ `spc_t`
- `master`および`infra`の許容設定
- `kubelet.tlsVerify: false`
- [コントロールプレーンの監視][4]

検出にアノテーションは必要ありません。以下のマニフェストは、このタブの前の完全な例と同じ Agent 構成を作成します。`serviceAccountName`、`securityContext`、`tolerations`、および `kubelet.tlsVerify` の設定は、Datadog Operator バージョン 1.31.0 以降で適用されるため省略されています: 

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
  namespace: openshift-operators # set as the same namespace where the Datadog Operator was deployed
spec:
  features:
    logCollection:
      enabled: true
      containerCollectAll: true
    apm:
      enabled: true
      hostPortConfig:
        enabled: true
      unixDomainSocketConfig:
        enabled: false
    dogstatsd:
      unixDomainSocketConfig:
        enabled: false
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
    clusterName: <CLUSTER_NAME>
  override:
    nodeAgent:
      # Optional, as described in the requirements for this section
      hostNetwork: true
```

Operator が OpenShift を検出しない場合 (OpenShift ラベルのないノードで Operator ポッドが実行されている場合など) は、`agent.datadoghq.com/cluster-provider: openshift-rhcos` アノテーションを使用してプロバイダーを明示的に設定します。

自動検出を無効にするには、agent.datadoghq.com/cluster-provider アノテーションを default に設定します。その後、[自動検出による OpenShift の構成](#configure-openshift-with-automatic-detection)にある完全な構成を使用して、すべての設定を手動で構成します。各プロバイダーが適用する設定については、[プロバイダーのドキュメント][3]を参照してください。

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/install-openshift.md
[2]: https://docs.openshift.com/container-platform/4.10/authentication/managing-security-context-constraints.html#role-based-access-to-ssc_configuring-internal-oauth
[3]: /ja/containers/datadog_operator/providers
[4]: /ja/containers/kubernetes/control_plane/?tab=datadogoperator#OpenShift4
{{% /tab %}}
{{% tab "Helm" %}}

以下の構成では、Agent および Cluster Agent ServiceAccount 用のカスタム SCC を作成します。

カスタム `datadog-values.yaml`

```yaml
datadog:
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  clusterName: <CLUSTER_NAME>
  kubelet:
    tlsVerify: false
  apm:
    portEnabled: true
    socketEnabled: false
agents:
  podSecurity:
    securityContextConstraints:
      create: true
  useHostNetwork: true
  tolerations:
    - effect: NoSchedule
      key: node-role.kubernetes.io/master
      operator: Exists
    - effect: NoSchedule
      key: node-role.kubernetes.io/infra
      operator: Exists
clusterAgent:
  podSecurity:
    securityContextConstraints:
      create: true
```

{{% /tab %}}

{{< /tabs >}}

## Rancher {#Rancher}

Rancher のインストールは標準の Kubernetes のインストールと似ており、いくつかの軽微な構成のみが必要です: 
- Node Agent を `controlplane` および `etcd` ノードにスケジュールするための許容設定が必要
- クラウドプロバイダーから自動取得できないクラスター名の設定が必要

{{< tabs >}}
{{% tab "Datadog Operator" %}}

DatadogAgent Kubernetes リソース

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  features:
    logCollection:
      enabled: false
    liveProcessCollection:
      enabled: false
    liveContainerCollection:
      enabled: true
    apm:
      enabled: false
    cspm:
      enabled: false
    cws:
      enabled: false
    npm:
      enabled: false
    admissionController:
      enabled: false
    externalMetricsServer:
      enabled: false
      useDatadogMetrics: false
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
    clusterName: <CLUSTER_NAME>
    kubelet:
      tlsVerify: false
  override:
    clusterAgent:
      image:
        name: registry.datadoghq.com/cluster-agent:latest
    nodeAgent:
      image:
        name: registry.datadoghq.com/agent:latest
      tolerations:
        - key: node-role.kubernetes.io/controlplane
          operator: Exists
          effect: NoSchedule
        - key: node-role.kubernetes.io/etcd
          operator: Exists
          effect: NoExecute
```

{{% /tab %}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`

```yaml
datadog:
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  clusterName: <CLUSTER_NAME>
  kubelet:
    tlsVerify: false
agents:
  tolerations:
    - effect: NoSchedule
      key: node-role.kubernetes.io/controlplane
      operator: Exists
    - effect: NoExecute
      key: node-role.kubernetes.io/etcd
      operator: Exists
```

{{% /tab %}}

{{< /tabs >}}

## Talos Linux {#Talos}

Talos Linux は、シェル、ホストユーザーやグループのデータベース、カーネルソースを持たないイミュータブルな OS です。Talos 上で Agent を実行するには、以下の要件があります: 
- Talos 上に存在しないホストパス (`/usr/src`、`/lib/modules`、`/etc/passwd`、`/etc/group` など) はマウントしてはいけません。これらのパスをマウントすると、Agent コンテナが起動できなくなります。
- `tracefs`Talos が `/sys/kernel/debug` の下にネストせず、独立したマウントとして公開する `/sys/kernel/tracing` からマウントする必要があります
- ランタイムコンパイルはサポートされていません。
- Talos が自己署名の Kubelet 証明書を使用するため、Kubelet TLS 検証を無効にする必要がある
- Agent がデプロイされる名前空間では、`privileged` Pod Security Standard を使用する必要がある

Datadog Operator バージョン 1.31.0 以降と `datadog` Helm チャートでは、ホストパス、tracefs マウント、ランタイムコンパイルが処理されます。Helm を使用する場合は、Helm タブに示されている `providers.talos` オプションで Talos サポートを有効にします。以下のセクションに示すように、Kubelet TLS 検証と Pod Security Standard を手動で設定する必要があります。

Talos は `baseline` の強制適用から `kube-system` のみを除外するため、Agent をデプロイする前に対象の名前空間にラベルを付けます:

```shell
kubectl label --overwrite ns <NAMESPACE> \
  pod-security.kubernetes.io/enforce=privileged
```

**注**: ラベルが適用される前に DaemonSet が拒否された場合、そのコントローラーは再試行を数分間遅らせます。変更を直ちに適用するには、`kubectl rollout restart ds <DAEMONSET_NAME> -n <NAMESPACE>` を実行します。

Datadog Operator バージョン 1.31.0 以降および `datadog` Helm チャートバージョン 3.261.0 以降は、`tracefs` をマウントします。それより前のバージョンでは、Agent が正常と報告されていても、eBPF ベースの機能はプローブをアタッチできません。影響を受ける機能には、Cloud Network Monitoring、Universal Service Monitoring、OOM Kill、TCP Queue Length、Workload Protection が含まれます。これらの機能が稼働していることを確認するには、`agent status` を実行します。

コントロールプレーンのメトリクスについては、[Kubernetes on Talos Linux][14] を参照します。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Operator は、Operator ポッドが実行されているノードの OS イメージから Talos を検出し、クラスター全体に Talos 設定を適用します。これは、すべてのノードで Talos を実行する通常の Talos デプロイメントに適しています。Talos ノードと Talos 以外のノードが混在するまれなクラスターの場合、結果は Operator ポッドがどこにスケジュールされるかによって異なります。代わりに [DatadogAgentProfile][15] を使用して Talos ノードを対象にするか、`DatadogAgent` の `agent.datadoghq.com/cluster-provider` アノテーションを `default` に設定して検出を無効にします。

DatadogAgent Kubernetes リソース:

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
      appSecret:
        secretName: datadog-secret
        keyName: app-key
    kubelet:
      # Talos uses self-signed Kubelet certificates
      tlsVerify: false
```

[15]: /ja/containers/datadog_operator/datadog_agent_profiles
{{% /tab %}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`:

```yaml
datadog:
  clusterName: <CLUSTER_NAME>
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  kubelet:
    # Talos uses self-signed Kubelet certificates
    tlsVerify: false
providers:
  talos:
    enabled: true
```

{{% /tab %}}

{{< /tabs >}}

## Oracle Container Engine for Kubernetes (OKE) {#OKE}

特定の設定は必要ありません。

## VMware vSphere Kubernetes Service (VKS) {#VKS}

VKS では、Datadog Agent がデプロイされる名前空間で、特権 Pod セキュリティ標準を使用する必要があります。Datadog Agent をデプロイする前に、`<namespace>` を `datadog-agent` をデプロイする名前空間に置き換え、以下を実行します:

```shell
kubectl label --overwrite ns <namespace> \
  pod-security.kubernetes.io/enforce=privileged
```

以下の構成を使用して、Kubernetes イベント収集と kube-state-metrics core を有効にし、自己署名証明書に対する Kubelet の TLS 検証を無効にし、Agent をコントロールプレーンノードにスケジュールできるように許容設定を追加します。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

DatadogAgent Kubernetes リソース:

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  features:
    eventCollection:
      collectKubernetesEvents: true
    kubeStateMetricsCore:
      enabled: true
  global:
    clusterName: <CLUSTER_NAME>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
      appSecret:
        secretName: datadog-secret
        keyName: app-key
    kubelet:
      tlsVerify: false
  override:
    nodeAgent:
      tolerations:
        - key: node-role.kubernetes.io/master
          effect: NoSchedule
```

{{% /tab %}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`:

```yaml
datadog:
  clusterName: <CLUSTER_NAME>
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  kubelet:
    # Set tlsVerify to false since the Kubelet certificates are self-signed
    tlsVerify: false
  # Disable the `kube-state-metrics` dependency chart installation.
  kubeStateMetricsEnabled: false
  # Enable the new `kubernetes_state_core` check.
  kubeStateMetricsCore:
    enabled: true
# Add a toleration so that the agent can be scheduled on the control plane nodes.
agents:
  tolerations:
    - key: node-role.kubernetes.io/master
      effect: NoSchedule
```

{{% /tab %}}

{{< /tabs >}}

## VMware vSphere Tanzu Kubernetes Grid (TKG) {#TKG}

TKG では、以下に示す軽微な構成変更が必要です。例えば、コントローラーが `master` ノードに Node Agent をスケジュールするには、許容設定が必要です。


{{< tabs >}}
{{% tab "Datadog Operator" %}}

DatadogAgent Kubernetes リソース:

```yaml
kind: DatadogAgent
apiVersion: datadoghq.com/v2alpha1
metadata:
  name: datadog
spec:
  features:
    eventCollection:
      collectKubernetesEvents: true
    kubeStateMetricsCore:
      enabled: true
  global:
    clusterName: <CLUSTER_NAME>
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key
      appSecret:
        secretName: datadog-secret
        keyName: app-key
    kubelet:
      tlsVerify: false
  override:
    nodeAgent:
      tolerations:
        - key: node-role.kubernetes.io/master
          effect: NoSchedule
```

{{% /tab %}}
{{% tab "Helm" %}}

カスタム `datadog-values.yaml`:

```yaml
datadog:
  clusterName: <CLUSTER_NAME>
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  kubelet:
    # Set tlsVerify to false since the Kubelet certificates are self-signed
    tlsVerify: false
  # Disable the `kube-state-metrics` dependency chart installation.
  kubeStateMetricsEnabled: false
  # Enable the new `kubernetes_state_core` check.
  kubeStateMetricsCore:
    enabled: true
# Add a toleration so that the agent can be scheduled on the control plane nodes.
agents:
  tolerations:
    - key: node-role.kubernetes.io/master
      effect: NoSchedule
```

{{% /tab %}}

{{< /tabs >}}


{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/containers/cluster_agent/admission_controller
[2]: https://github.com/Azure/AKS/releases/tag/2022-10-30
[3]: https://github.com/DataDog/helm-charts/tree/main/examples/datadog
[4]: https://github.com/DataDog/datadog-operator/tree/main/examples/datadogagent/v2alpha1
[5]: /ja/getting_started/containers/datadog_operator
[6]: /ja/agent/guide/operator-eks-addon
[7]: /ja/containers/kubernetes/apm/?tab=tcp
[8]: /ja/tracing/guide/setting_up_apm_with_kubernetes_service
[9]: https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
[10]: https://cloud.google.com/kubernetes-engine/docs/how-to/autopilot-spot-pods
[11]: https://cloud.google.com/kubernetes-engine/docs/concepts/autopilot-compute-classes
[12]: https://cloud.google.com/kubernetes-engine/docs/how-to/disable-kubelet-readonly-port
[13]: https://learn.microsoft.com/en-us/azure/aks/certificate-rotation#kubelet-serving-certificate-rotation
[14]: /ja/containers/kubernetes/control_plane/#TalosLinux