---
aliases:
- /ja/infrastructure/livecontainers/configuration
- /ja/infrastructure/containers/configuration
further_reading:
- link: /infrastructure/hostmap/
  tag: ドキュメント
  text: Infrastructure Map ですべてのホスト/コンテナを確認
- link: /infrastructure/process/
  tag: ドキュメント
  text: システム内のあらゆるレベルで何が起きているかを把握します
title: Kubernetes Explorer の設定
---
このページでは、Datadog の [Containers][1] ページの設定オプションを一覧表示します。Containers ページとその機能の詳細については、[Containers View][2] のドキュメントを参照してください。

## Kubernetes Explorer の設定 {#configure-kubernetes-explorer}

### リソース収集互換性マトリックス {#resource-collection-compatibility-matrix}

以下の表は、収集対象のリソースと、それぞれに必要な Agent、Cluster Agent、Helm チャートの最小バージョンを示しています。

| リソース | Agent の最小バージョン | Cluster Agent の最小バージョン* | Helm チャートの最小バージョン | Kubernetes の最小バージョン |
|---|---|---|---|---|
| ClusterRoleBindings | 7.33.0 | 1.19.0 | 2.30.9 | 1.14.0 |
| ClusterRoles | 7.33.0 | 1.19.0 | 2.30.9 | 1.14.0 |
| Clusters | 7.33.0 | 1.18.0 | 2.10.0 | 1.17.0 |
| CronJobs | 7.33.0 | 7.40.0 | 2.15.5 | 1.16.0 |
| CustomResourceDefinitions | 7.51.0 | 7.51.0 | 3.39.2 | v1.16.0 |
| CustomResources | 7.51.0 | 7.51.0 | 3.39.2 | v1.16.0 |
| DaemonSets | 7.33.0 | 1.18.0 | 2.16.3 | 1.16.0 |
| デプロイメント | 7.33.0 | 1.18.0 | 2.10.0 | 1.16.0 |
| HorizontalPodAutoscalers | 7.33.0 | 7.51.0 | 2.10.0 | 1.1.1 |
| イングレス | 7.33.0 | 1.22.0 | 2.30.7 | 1.21.0 |
| ジョブ | 7.33.0 | 1.18.0 | 2.15.5 | 1.16.0 |
| 名前空間 | 7.33.0 | 7.41.0 | 2.30.9 | 1.17.0 |
| ネットワークポリシー | 7.33.0 | 7.56.0 | 3.57.2 | 1.14.0 |
| ノード | 7.33.0 | 1.18.0 | 2.10.0 | 1.17.0 |
| PersistentVolumeClaims | 7.33.0 | 1.18.0 | 2.30.4 | 1.17.0 |
| PersistentVolumes | 7.33.0 | 1.18.0 | 2.30.4 | 1.17.0 |
| Pod | 7.33.0 | 1.18.0 | 3.9.0 | 1.17.0 |
| ReplicaSet | 7.33.0 | 1.18.0 | 2.10.0 | 1.16.0 |
| RoleBinding | 7.33.0 | 1.19.0 | 2.30.9 | 1.14.0 |
| Role | 7.33.0 | 1.19.0 | 2.30.9 | 1.14.0 |
| ServiceAccount | 7.33.0 | 1.19.0 | 2.30.9 | 1.17.0 |
| サービス | 7.33.0 | 1.18.0 | 2.10.0 | 1.17.0 |
| StatefulSet | 7.33.0 | 1.15.0 | 2.20.1 | 1.16.0 |
| VerticalPodAutoscalers | 7.33.0 | 7.46.0 | 3.6.8 | 1.16.0 |

**注**: バージョン 1.22 以降、Cluster Agent のバージョン番号は Agent のリリース番号に従い、バージョン 7.39.0 から始まります。

### リソースにカスタムタグを追加する {#add-custom-tags-to-resources}

Kubernetes リソースにカスタムタグを追加すると、Kubernetes リソースビュー内でのフィルタリングが容易になります。

追加のタグは、`DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS` 環境変数を通じて追加されます。

**注**: これらのタグは、Kubernetes リソースビューにのみ表示されます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}
`agents.containers.processAgent.env` および `clusterAgent.env` を `datadog-agent.yaml` に設定して、Process Agent と Cluster Agent の両方に環境変数を追加します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
  features:
    liveContainerCollection:
      enabled: true
    orchestratorExplorer:
      enabled: true
  override:
    agents:
      containers:
        processAgent:
          env:
            - name: "DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS"
              value: "tag1:value1 tag2:value2"
    clusterAgent:
      env:
        - name: "DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS"
          value: "tag1:value1 tag2:value2"
```

次に、新しい設定を適用します。

```bash
kubectl apply -n $DD_NAMESPACE -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}

[公式 Helm チャート][1]を使用している場合は、[values.yaml][2] で `agents.containers.processAgent.env` と `clusterAgent.env` を設定して、Process Agent と Cluster Agent の両方に環境変数を追加します。

```yaml
agents:
  containers:
    processAgent:
      env:
        - name: "DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS"
          value: "tag1:value1 tag2:value2"
clusterAgent:
  env:
    - name: "DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS"
      value: "tag1:value1 tag2:value2"
```

次に、Helm チャートをアップグレードします。

[1]: https://github.com/DataDog/helm-charts
[2]: https://github.com/DataDog/helm-charts/blob/master/charts/datadog/values.yaml

{{% /tab %}}
{{% tab "DaemonSet" %}}

Process Agent と Cluster Agent の両方のコンテナで環境変数を設定します。

```yaml
- name: DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS
  value: "tag1:value1 tag2:value2"
```

{{% /tab %}}
{{< /tabs >}}

### カスタムリソースの収集 {#collect-custom-resources}

[Kubernetes Explorer][3] は、デフォルトでカスタムリソース定義 (CRD) を自動的に収集します。

#### 自動カスタムリソース収集互換性マトリックス {#automatic-custom-resource-collection-compatibility-matrix}

以下の CRD がクラスター内に存在する場合、Agent はそれらのカスタムリソース (CR) を自動的に収集します。使用している CRD がここに **記載されていない** 場合、または Agent のバージョンが古い場合は、以下の **手動設定** の手順に従います。

| CRD グループ                   | CRD の種類                            | CRD バージョン       | Agent の最小バージョン |
| --------------------------- | ----------------------------------- | ------------------ | --------------------- |
| argoproj.io                 | application                         | v1alpha1           | 7.71.0                |
| argoproj.io                 | applicationset                      | v1alpha1           | 7.71.0                |
| argoproj.io                 | rollout                             | v1alpha1           | 7.71.0                |
| azure.karpenter.sh          | *                                   | v1beta1            | 7.71.0                |
| datadoghq.com               | datadogagent                        | v2alpha1           | 7.71.0                |
| datadoghq.com               | datadogagentprofile                 | v1alpha1           | 7.71.0                |
| datadoghq.com               | datadogdashboard                    | v1alpha1           | 7.71.0                |
| datadoghq.com               | datadoginstrumentation              | v1alpha1           | 7.83.0                |
| datadoghq.com               | datadogmetric                       | v1alpha1           | 7.71.0                |
| datadoghq.com               | datadogmonitor                      | v1alpha1           | 7.71.0                |
| datadoghq.com               | datadogpodautoscaler                | v1alpha2           | 7.71.0                |
| datadoghq.com               | datadogslo                          | v1alpha1           | 7.71.0                |
| eks.amazonaws.com           | nodeclass                           | v1, v1beta1        | 7.77.0                |
| karpenter.k8s.aws           | *                                   | v1                 | 7.71.0                |
| karpenter.sh                | *                                   | v1                 | 7.71.0                |
| kubeai.org                  | model                               | v1                 | 7.85.0                |
| kustomize.toolkit.fluxcd.io | kustomization                       | v1                 | 7.76.0                |
| nvidia.com                  | dynamocheckpoint                    | v1alpha1           | 7.84.0                |
| nvidia.com                  | dynamocomponentdeployment           | v1beta1, v1alpha1  | 7.84.0                |
| nvidia.com                  | dynamographdeployment               | v1beta1, v1alpha1  | 7.84.0                |
| nvidia.com                  | dynamographdeploymentrequest        | v1beta1, v1alpha1  | 7.84.0                |
| nvidia.com                  | dynamographdeploymentscalingadapter | v1beta1, v1alpha1  | 7.84.0                |
| nvidia.com                  | dynamomodel                         | v1alpha1           | 7.84.0                |
| nvidia.com                  | dynamoworkermetadata                | v1alpha1           | 7.84.0                |
| ray.io                      | raycluster                          | v1, v1alpha1       | 7.84.0                |
| ray.io                      | raycronjob                          | v1                 | 7.84.0                |
| ray.io                      | rayjob                              | v1, v1alpha1       | 7.84.0                |
| ray.io                      | rayservice                          | v1, v1alpha1       | 7.84.0                |
| serving.kserve.io           | clusterservingruntime               | v1alpha1           | 7.85.0                |
| serving.kserve.io           | clusterstoragecontainer             | v1alpha1           | 7.85.0                |
| serving.kserve.io           | inferencegraph                      | v1alpha1           | 7.85.0                |
| serving.kserve.io           | inferenceservice                    | v1beta1            | 7.85.0                |
| serving.kserve.io           | llminferenceservice                 | v1alpha2, v1alpha1 | 7.85.0                |
| serving.kserve.io           | llminferenceserviceconfig           | v1alpha2, v1alpha1 | 7.85.0                |
| serving.kserve.io           | localmodelcache                     | v1alpha1           | 7.85.0                |
| serving.kserve.io           | localmodelnamespacecache            | v1alpha1           | 7.85.0                |
| serving.kserve.io           | localmodelnode                      | v1alpha1           | 7.85.0                |
| serving.kserve.io           | localmodelnodegroup                 | v1alpha1           | 7.85.0                |
| serving.kserve.io           | servingruntime                      | v1alpha1           | 7.85.0                |
| serving.kserve.io           | trainedmodel                        | v1alpha1           | 7.85.0                |
| source.toolkit.fluxcd.io    | bucket                              | v1                 | 7.76.0                |
| source.toolkit.fluxcd.io    | externalartifact                    | v1                 | 7.76.0                |
| source.toolkit.fluxcd.io    | gitrepository                       | v1                 | 7.76.0                |
| source.toolkit.fluxcd.io    | helmchart                           | v1                 | 7.76.0                |
| source.toolkit.fluxcd.io    | helmrepository                      | v1                 | 7.76.0                |
| source.toolkit.fluxcd.io    | ocirepository                       | v1                 | 7.76.0                |


#### 手動設定 {#manual-configuration}

その他の CRD については、次の手順で、これらの CRD が定義するカスタムリソースを収集します:

1. Datadog で [Kubernetes Explorer][3] を開きます。左側のパネルで、**[Select Resources](リソースを選択)** の下にある [**[Kubernetes > Custom Resources > Resource Definitions](Kubernetes > カスタムリソース > リソース定義)**][4] を選択します。

1. エクスプローラーで可視化するカスタムリソースを定義する CRD を見つけます。**[Versions](バージョン)** 列で、インデックス作成を設定する `version` タグをクリックします。

   {{< img src="infrastructure/containers_view/CRD_indexing_access_1.mp4" alt="[Kubernetes Explorer] で [Custom Resources](カスタムリソース) のドロップダウンを展開し、[Resource Definitions](リソース定義) を選択した動画。カーソルがテーブルの行の1つに移動し、[Versions]列の下にあるバージョンの1つをクリックします。カーソルが v1alpha1 を選択します。モーダルが表示されます。" video="true">}}

   モーダルが表示されます: 
   {{< img src="infrastructure/containers_view/indexing_modal_1.png" alt="[Collecting and Indexing]モーダル。Agent 構成を更新するためのコピー可能なスニペットがある [Set up Datadog Agent](Datadog Agent のセットアップ) と、インデックスを作成するフィールドのチェックボックスとプレビューがある [Select indexed fields for filtering/sorting](フィルタリングと並べ替えに使用するインデックス付きフィールドの選択) の 2 つのセクションがあります。">}}

1. モーダルの **[Set up Datadog Agent]** セクションの手順に従い、カスタムリソースを収集していないクラスターの Agent 構成を更新します。このモーダルには、Agent がカスタムリソースを収集するように構成されていないか、クラスター内にカスタムリソースが存在しないため、該当するすべてのクラスターが一覧表示されます。Agent が構成されていてカスタムリソースが存在しない場合、操作は不要です。

   {{< tabs >}}
   {{% tab "Helm チャート" %}}

   1. 次の構成を `datadog-values.yaml` に追加します:

      ```yaml
      datadog:
        #(...)
        orchestratorExplorer:
          customResources:
            - <CUSTOM_RESOURCE_NAME>
      ```

   1. Helm チャートをアップグレードします:

      ```
      helm upgrade -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
      ```

   {{% /tab %}}
   {{% tab "Datadog Operator" %}}

   1. カスタムリソースの収集権限を Datadog Agent に付与するオプションを指定して、Datadog Operator をインストールします:

      ```
      helm install datadog-operator datadog/datadog-operator --set clusterRole.allowReadAllResources=true
      ```

   1. 次の構成を `DatadogAgent` マニフェスト `datadog-agent.yaml` に追加します:

      ```yaml
      apiVersion: datadoghq.com/v2alpha1
      kind: DatadogAgent
      metadata:
        name: datadog
      spec:
        #(...)
        features:
          orchestratorExplorer:
            customResources:
              - <CUSTOM_RESOURCE_NAME>
      ```

   1. 新しい構成を適用します:

      ```
      kubectl apply -n $DD_NAMESPACE -f datadog-agent.yaml
      ```

   {{% /tab %}}
   {{% tab "OpenTelemetry" %}}

   [OpenTelemetry Collector][1] または [OpenTelemetry Kube Stack][2] を使用して Kubernetes Explorer にデータを取り込む場合、カスタムリソースは自動的に収集されません。各カスタムリソースを `k8sobjects` レシーバーに列挙し、コレクターにそれぞれの読み取りアクセス権を付与します。`kubernetesObjects`プリセットは、リストしたオブジェクトを、すでに収集しているコアリソースに追加します。

   コレクターをデプロイする前に、CRD をクラスターにインストールしておく必要があります。

   1. 各カスタムリソースへの読み取りアクセス権をコレクターに付与します。リソースに対して `get`、`list`、`watch` の各動詞を許可するトップレベルの `clusterRole.rules` エントリを追加します。次の例では、Argo Rollouts と Datadog のカスタムリソースへのアクセス権を付与しています:

      ```yaml
      clusterRole:
        rules:
          - apiGroups: ["argoproj.io"]
            resources: ["rollouts"]
            verbs: ["get", "list", "watch"]
          - apiGroups: ["datadoghq.com"]
            resources:
              - datadoginstrumentations
            verbs: ["get", "list", "watch"]
      ```

   1. 各カスタムリソースをレシーバーの`objects`リストに追加します。リソースごとに 2 つのエントリを追加します: 定期的なフルスナップショット用に `mode: pull` を 1 つ、リアルタイム更新用に `mode: watch` を 1 つ追加します。`name` にリソースの複数形の名前を、`group` にその API グループを設定します。

      ```yaml
      k8sobjects:
        interval: 3m
        objects:
          - name: rollouts
            group: argoproj.io
            mode: watch
          - name: rollouts
            group: argoproj.io
            mode: pull
          - name: datadoginstrumentations
            group: datadoghq.com
            mode: watch
          - name: datadoginstrumentations
            group: datadoghq.com
            mode: pull
      ```

   1. 更新した values ファイルを使用して Helm リリースをアップグレードします。

   [1]: /containers/monitoring/kubernetes_explorer/?tab=opentelemetrycollector#enable-kubernetes-explorer
   [2]: /containers/monitoring/kubernetes_explorer/?tab=opentelemetrykubestack#enable-kubernetes-explorer

   {{% /tab %}}
   {{< /tabs >}}

   Datadog Agentの場合、各`<CUSTOM_RESOURCE_NAME>`は`group/version/kind`という形式を使用する必要があります。

1. モーダルの **[Select indexed fields for filtering/sorting]** で、フィルタリングと並べ替えのためにインデックスを作成するカスタムリソースのフィールドを選択します。一部の CRD については、Datadog がデフォルト設定を提供しています。必要に応じて、追加のフィールドを選択できます。

    <div class="alert alert-info">Datadog Agent のセットアップが完了すると、利用可能なカスタムリソースを自動的に収集します。フィールドのインデックス作成はオプションです。</div>


    {{< img src="infrastructure/containers_view/CRD_indexing_modal_1.mp4" alt="[Collecting and Indexing] モーダルの動画。カーソルが 3 つのフィールドを選択し、[Update Fields](フィールドの更新) をクリックします。成功メッセージが表示されます。" video="true">}}

    For arrays of objects, see the [Indexing complex types](#indexing-complex-types) section.

1.  保存するには **[Update Fields]** を選択します。

フィールドのインデックスが作成されると、エクスプローラーに列として追加して並べ替えたり、Saved Views に含めたりできます。また、`field#` プレフィックスを使用して、インデックス付きフィールドでフィルタリングできます。

### 複雑な型のインデックス作成{#indexing-complex-types}

{{< img src="containers/explorer/crd_groupby_1.png" alt="インデックス作成設定: object[] 配列を対象とする A。[Group by](グループ化) ドロップダウンの選択肢には、フィールドなし、containerResource.container、containerResource.name、containerResource.value.type などがあります。" style="width:100%;" >}}

オブジェクトの配列については、2 つのグループ化戦略が利用可能です。

-   `No field`: オブジェクトのネストされたフィールドは、ネストされたフィールド名のみに基づいてインデックスが作成されます。
-   **[Field](フィールド)** (例: `type`、`status` など): オブジェクトのネストされたフィールドは、各フィールドの一意の値に基づいてインデックスが作成されます。

##### 例: DatadogPodAutoscaler カスタムリソースのフィルタリング{#example-filtering-on-datadogpodautoscaler-custom-resources}

次の 2 つのカスタムリソースを見てみましょう。

**カスタムリソース 1 (CR1)**: 

```yaml
status:
    conditions:
        - type: HorizontalAbleToScale
          status: 'True'
        - type: VerticalAbleToApply
          status: 'False'
```

**カスタムリソース 2 (CR2)**: 

```yaml
status:
    conditions:
        - type: VerticalAbleToApply
          status: 'True'
        - type: HorizontalAbleToScale
          status: 'False'
```

`status.conditions`については、2 つのインデックス作成戦略に基づいて、以下のフィルタリングが可能です。

{{< tabs >}}
{{% tab "フィールドなしでグループ化" %}}

**CR1 のインデックス付きフィールド:**

```yaml
status:
    conditions:
        type: [HorizontalAbleToScale, VerticalAbleToApply]
        status: ['True', 'False']
```

**CR2 のインデックス付きフィールド:**

```yaml
status:
    conditions:
        type: [VerticalAbleToApply, HorizontalAbleToScale]
        status: ['True', 'False']
```

**クエリの例:**

**クエリ 1:**

```text
field#status.conditions.status:"False"
```

**結果:** CR1 と CR2 を返します。両方の CR に、`status:"False"` を持つオブジェクトが少なくとも 1 つあります。

**クエリ 2:**

```text
field#status.conditions.status:"False" AND field#status.conditions.type:VerticalAbleToApply
```

**結果:** CR1 と CR2 を返します。各カスタムリソースで、`status.condition` オブジェクトの少なくとも 1 つが各フィルターに一致します。両方のフィルターに一致するのが同じオブジェクトである必要はありません。

{{% /tab %}}
{{% tab "型でグループ化" %}}

**CR1 のインデックス付きフィールド:**

```yaml
status:
    conditions:
        - HorizontalAbleToScale:
              status: 'True'
        - VerticalAbleToApply:
              status: 'False'
```

**CR2 のインデックス付きフィールド:**

```yaml
status:
    conditions:
        - VerticalAbleToApply:
              status: 'True'
        - HorizontalAbleToScale:
              status: 'False'
```

**クエリの例:**

```text
field#status.conditions.HorizontalAbleToScale.status:"False"
```

**結果:** CR2 を返します。`type:"HorizontalAbleToScale"` と `status:"False"` が一致する `status.condition` オブジェクトのみが返されます。

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-info">リソースごとに最大 50 個のフィールドを選択できます。プレビューを使用して、インデックス作成の選択を検証できます。</div>

### Kubernetes State Core チェックを使用したカスタムリソースメトリクスの収集{#collect-custom-resource-metrics-using-kubernetes-state-core-check}

<div class="alert alert-info">この機能には Cluster Agent 7.63.0 以降が必要です。</div>

Datadog Cluster Agentを実行する際、`kubernetes_state_core`チェックを使用してカスタムリソースメトリックを収集できます。

1. 以下の形式に従って、カスタムリソースの定義とメトリックに変換するフィールドを記述します。
   ```yaml
   #=(...)
   collectCrMetrics:
     - groupVersionKind:
         group: "crd.k8s.amazonaws.com"
         kind: "ENIConfig"
         version: "v1alpha1"
       commonLabels:
         crd_type: "eniconfig"
       labelsFromPath:
         crd_name: [metadata, name]
       metricNamePrefix: "userPrefix"
       metrics:
         - name: "eniconfig"
           help: "ENI Config"
           each:
             type: gauge
             gauge:
               path: [metadata, generation]
     - groupVersionKind:
         group: "vpcresources.k8s.aws"
         kind: "CNINode"
         version: "v1alpha1"
         resource: "cninode-pluralized"
       commonLabels:
         crd_type: "cninode"
       labelsFromPath:
         crd_name: [metadata, name]
       metrics:
         - name: "cninode"
           help: "CNI Node"
           each:
             type: gauge
             gauge:
               path: [metadata, generation]
   ```

   デフォルトでは、RBAC と API のリソース名は、groupVersionKind の kind を小文字に変換し、末尾に「s」を追加して生成されます (例: Kind: ENIConfig → eniconfigs)。カスタムリソース定義 (CRD) が別の複数形を使用している場合は、resource フィールドを指定してこの動作を上書きできます。上の例では、CNINode は resource: "cninode-pluralized" を設定してデフォルトを上書きしています。

   メトリック名は、以下のルールを使用して生成されます。
   - プレフィックスなし: `kubernetes_state_customresource.<metrics.name>`
   - プレフィックス: `kubernetes_state_customresource.<metricNamePrefix>_<metric.name>`

   詳細については、[Custom Resource State Metrics][5] を参照します。

2. Helm または Datadog Operator の設定を更新します:

   {{< tabs >}}
   {{% tab "Helmチャート" %}}

   1. 以下の設定を `datadog-values.yaml` に追加します:

      ```yaml
      datadog:
        #(...)
        kubeStateMetricsCore:
          collectCrMetrics:
            - <CUSTOM_RESOURCE_METRIC>
      ```

       Replace `<CUSTOM_RESOURCE_METRIC>` with the definitions you wrote in the first step.

   1. Helm チャートをアップグレードします:

      ```
      helm upgrade -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
      ```

   {{% /tab %}}
   {{% tab "Datadog Operator" %}}

   <div class="alert alert-info">
      この機能には Agent Operator v1.20+ が必要です。
   </div>

   1. Datadog Agent にカスタムリソースの収集権限を付与するオプションを指定して、Datadog Operator をインストールします:

      ```
      helm install datadog-operator datadog/datadog-operator --set clusterRole.allowReadAllResources=true
      ```

   1. 以下の設定を `DatadogAgent` マニフェスト `datadog-agent.yaml` に追加します:

      ```yaml
      apiVersion: datadoghq.com/v2alpha1
      kind: DatadogAgent
      metadata:
        name: datadog
      spec:
        #(...)
        features:
          kubeStateMetricsCore:
            collectCrMetrics:
              - <CUSTOM_RESOURCE_METRIC>
      ```

      Replace `<CUSTOM_RESOURCE_METRIC>` with the definitions you wrote in the first step.

   1. 新しい設定を適用します:

      ```
      kubectl apply -n $DD_NAMESPACE -f datadog-agent.yaml
      ```

   {{% /tab %}}
   {{< /tabs >}}

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/containers
[2]: /ja/infrastructure/containers
[3]: https://app.datadoghq.com/orchestration/explorer/pod
[4]: https://app.datadoghq.com/orchestration/explorer/crd
[5]: https://github.com/kubernetes/kube-state-metrics/blob/main/docs/metrics/extend/customresourcestate-metrics.md