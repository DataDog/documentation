---
description: チームやキューごとの GPU クォータ使用量を追跡し、過剰に割り当てられている GPU タイプを特定して、ワークロードが保留または退避された理由を把握します。
further_reading:
- link: /gpu_monitoring/setup
  tag: ドキュメント
  text: GPU Monitoring のセットアップ
- link: /gpu_monitoring/explorer
  tag: ドキュメント
  text: GPU Monitoring Explorer で GPU フリートを分析
- link: /gpu_monitoring
  tag: ドキュメント
  text: GPU Monitoring の機能の詳細を確認
title: GPU Monitoring による GPU キャパシティの計画
---
{{< callout url="https://www.datadoghq.com/product-preview/gpu-monitoring-capacity-planning/" >}}
GPU Monitoring の Capacity Planning は、Early Access Preview です。アクセスを申請するには、フォームに記入してください。
{{< /callout >}}

## 概要 {#overview}

多くのチームが高価な GPU プールを共有している場合、どのチームがデバイスを十分に活用していないかを把握することは困難です。また、リソースの競合や、ジョブが保留状態から進まない理由も特定しにくくなります。GPU Monitoring の [Capacity Planning](キャパシティプランニング) ページでは、プラットフォームチームとワークロードの所有者が、キュー間の GPU プロビジョニングを共通のビューで確認できます。手動でのフィルタリングやクエリは不要です。このページを使用してワークロードを安定して実行し、GPU フリートをさらに有効活用します。

[Capacity Planning] ページでは、次のような疑問に答えることができます。

- **どのチームやプロジェクトがクォータを過剰または十分に使用していませんか？**未使用のクォータを見つけ、組織全体でコンピューティングリソースを公平に再割り当てします。
- **どの GPU タイプで割り当てが過剰になっていますか？**需要がクォータを超えている箇所を特定し、キャパシティを追加します。
- **ワークロードの現在の状態は何ですか？**各ワークロードが受け入れ済み、保留中、退避済みのいずれの状態か、また使用している GPU の数を確認します。
- **ワークロードが遅延または退避される理由は何ですか？**保留中およびプリエンプトされたワークロードと、そのキューのクォータやリソース競合との関係を確認します。

{{< img src="gpu_monitoring/capacity-planning-page-3.png" alt="ワークロード一覧の上に、GPU クォータ、割り当て済みでアイドル状態の GPU、プリエンプション、フリートカバレッジ、飽和度のグラフを表示した GPU Monitoring の [Capacity Planning] ページ。" style="width:100%;" >}}

## 前提条件 {#prerequisites}

[Capacity Planning] ページを使用するには、次の条件を満たす必要があります。
- [GPU Monitoring を有効化][1]していること。
- Datadog Agent と Cluster Agent のバージョン 7.84.1 以降を実行していること。アップグレードの手順については、[Fleet Automation を使用した Agent のアップグレード][2]を参照します。
- GPU ワークロードが Kubernetes 上で実行され、Kueue によって管理されていること。

## セットアップ {#setup}

[Capacity Planning] ページでは、次の 2 つのデータソースを組み合わせます。

- **Kueue メトリクス**。各 ClusterQueue の GPU クォータや使用量などです。Kueue インテグレーションがこれらのメトリクスを収集します。
- **Kueue メタデータでタグ付けされた GPU Monitoring メトリクス**。各 GPU の割り当て先となる Kueue ワークロードやリソースフレーバーなどです。Cluster Agent がこのメタデータを収集します。

両方を収集するには、次の手順を実行します。

### Kueue メトリクスの収集 {#collect-kueue-metrics}

1. Kueue の設定で `metrics.enableClusterQueueResources: true` を設定し、Kueue コントローラーマネージャーを再起動します。Kueue は、この設定が有効な場合にのみ、`kueue.cluster_queue.nominal_quota.gpu` や `kueue.cluster_queue.resource_usage.gpu` などの ClusterQueue のクォータおよび使用量メトリクスを報告します。[Capacity Planning] ページのグラフには、これらのメトリクスが必要です。
2. [Kueue インテグレーション][3]をインストールし、Kueue チェックをクラスターチェックとして構成します。手順については、[Kueue インテグレーションのドキュメント][4]を参照します。
3. 続行する前に、Kueue チェックが割り当て先の Agent で正常に実行され、クォータと使用量のメトリクスを報告していることを確認します。検出、ディスパッチ、Agent のステータスを確認する手順については、[クラスターとエンドポイントのチェックのトラブルシューティング][7]を参照します。

### Cluster Agent での Kueue メタデータの収集 {#collect-kueue-metadata-in-the-cluster-agent}

Cluster Agent は、Kueue の ClusterQueue、LocalQueue、ResourceFlavor、Workload リソースを読み取ります。各 GPU の割り当て先となる Kueue のワークロード、キュー、リソースフレーバーで GPU メトリクスをタグ付けします。このメタデータを収集するには、Cluster Agent に Kueue リソースへの読み取りアクセス権を付与してから、Kueue メタデータの収集を有効にします。

#### Cluster Agent への Kueue リソースのアクセス権付与 {#grant-the-cluster-agent-access-to-kueue-resources}

1. Cluster Agent のサービスアカウント名を確認します。Cluster Agent のデプロイメント名は `-cluster-agent` で終わります: 

   ```shell
   kubectl get deployments -n <DATADOG_NAMESPACE> -o custom-columns=NAME:.metadata.name,SERVICE_ACCOUNT:.spec.template.spec.serviceAccountName
   ```

2. `datadog-cluster-agent-kueue-rbac.yaml` という名前のファイルを作成し、次の内容を記述します。`<CLUSTER_AGENT_SERVICE_ACCOUNT>` を前の手順で確認したサービスアカウント名に、`<DATADOG_NAMESPACE>` を Datadog Agent がインストールされている名前空間に置き換えます。

   ```yaml
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRole
   metadata:
     name: datadog-cluster-agent-kueue
   rules:
     - apiGroups:
         - kueue.x-k8s.io
       resources:
         - clusterqueues
         - localqueues
         - resourceflavors
         - workloads
       verbs:
         - list
         - watch
   ---
   apiVersion: rbac.authorization.k8s.io/v1
   kind: ClusterRoleBinding
   metadata:
     name: datadog-cluster-agent-kueue
   roleRef:
     apiGroup: rbac.authorization.k8s.io
     kind: ClusterRole
     name: datadog-cluster-agent-kueue
   subjects:
     - kind: ServiceAccount
       name: <CLUSTER_AGENT_SERVICE_ACCOUNT>
       namespace: <DATADOG_NAMESPACE>
   ```

3. ファイルを適用します: 

   ```shell
   kubectl apply -f datadog-cluster-agent-kueue-rbac.yaml
   ```

#### Kueue メタデータ収集の有効化 {#enable-kueue-metadata-collection}

これらの例では、対応する `DD_CLUSTER_AGENT_KUEUE_ENABLED` 環境変数を使用して `cluster_agent.kueue.enabled` を有効にします。

Cluster Agent の管理方法に合ったタブを選択します。他の設定を保持したまま、この例を既存の構成にマージします。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. `DatadogAgent` リソースで、Cluster Agent の `DD_CLUSTER_AGENT_KUEUE_ENABLED` 環境変数を設定します: 

   ```yaml
   apiVersion: datadoghq.com/v2alpha1
   kind: DatadogAgent
   metadata:
     name: datadog
   spec:
     override:
       clusterAgent:
         env:
           - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
             value: "true"
   ```

2. 変更を適用します。Datadog Operator が新しい構成で Cluster Agent を再デプロイします。

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f datadog-agent.yaml
   ```

{{% /tab %}}
{{% tab "Helm" %}}

1. `datadog-values.yaml` ファイルで、Cluster Agent の `DD_CLUSTER_AGENT_KUEUE_ENABLED` 環境変数を設定します: 

   ```yaml
   clusterAgent:
     env:
       - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
         value: "true"
   ```

2. Helm リリースをアップグレードします。Helm が新しい構成で Cluster Agent を再デプロイします。

   ```shell
   helm upgrade -n <DATADOG_NAMESPACE> -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
   ```

{{% /tab %}}
{{% tab "Kubernetesマニフェスト" %}}

1. 既存の Cluster Agent の Deployment マニフェストで、`spec.template.spec.containers` の下にある Cluster Agent コンテナの `env` リストに、次のエントリを追加します: 

   ```yaml
   - name: DD_CLUSTER_AGENT_KUEUE_ENABLED
     value: "true"
   ```

2. 更新したマニフェストを適用します。`cluster-agent-deployment.yaml` をマニフェストのファイル名に置き換えます。Kubernetes が更新された Cluster Agent のポッドをロールアウトします。

   ```shell
   kubectl apply -n <DATADOG_NAMESPACE> -f cluster-agent-deployment.yaml
   ```

{{% /tab %}}
{{< /tabs >}}

### セットアップの確認 {#verify-the-setup}

Kueue で管理されたワークロードが GPU 上で実行を開始した後: 

1. [Metrics Explorer][6] で、設定したクラスターと ClusterQueue に対して `kube_cluster_name` と `kueue_cluster_queue` でフィルタリングします。`kueue.cluster_queue.nominal_quota.gpu` と `kueue.cluster_queue.resource_usage.gpu` をクエリします。いずれかのメトリクスにデータがない場合は、Kueue チェックの構成と `metrics.enableClusterQueueResources` の設定を確認します。
2. 同じフィルターを使用して、`kueue_workload` と `kueue_resource_flavor` でグループ化した `gpu.gr_engine_active` をクエリします。実行中のワークロードとそのリソースフレーバーが表示されることを確認します。いずれかが表示されない場合は、Kueue メタデータの収集が有効になっていることを確認します。また、`kueue.x-k8s.io` リソースに関する権限エラーがないか、Cluster Agent のログも確認します。
3. [Capacity Planning ページ][5]を開き、同じクラスターと ClusterQueue でフィルタリングします。キューと実行中のワークロードが表示されることを確認します。

## [Capacity Planning] ページの確認 {#explore-the-capacity-planning-page}

まず、GPU Monitoring の [Capacity Planning ページ][5]に移動します。

### チームとキューによるフィルタリング {#filter-by-team-and-queue}

ページ上部のフィルターを使用して、表示範囲を絞り込みます。{{< ui >}}Team{{< /ui >}}、{{< ui >}}Cluster Name{{< /ui >}}、{{< ui >}}Cluster Queue{{< /ui >}}、{{< ui >}}Resource Flavor{{< /ui >}}、{{< ui >}}Provider{{< /ui >}}、{{< ui >}}Datacenter{{< /ui >}}、{{< ui >}}Environment{{< /ui >}} でフィルタリングできます。フィルターを適用したビューを保存し、後で戻れるようにします。

### クォータと使用率 {#quota-and-utilization}

ページ上部のグラフは、フリート全体で GPU クォータがどのように使用されているかを示しています。

| グラフ | 説明 |
|-------|-------------|
| GPU クォータの未割り当て数 | 使用されていないクォータ内の GPU の数(ClusterQueue ごとにグループ化)。|
| GPU クォータの未割り当て率 | 使用されていない GPU クォータの割合(ClusterQueue ごとにグループ化)。|
| アイドル状態の割り当て済み GPU | エンジンの処理を行っていない割り当て済み GPU の数(ClusterQueue ごとにグループ化)。|
| プリエンプション率 | 受け入れられたワークロードあたり、プリエンプションによって退避されたワークロードの数(ClusterQueue ごとにグループ化)。|
| フリートの GPU カバレッジ | フリート全体で、割り当て済み GPU クォータをアクティブ、アイドル、帰属先不明のデバイスに分けて表示。|
| 飽和状態 - クォータ超過 GPU | 公称クォータを超えて使用された GPU の数でランク付けされた ClusterQueue と ResourceFlavor のペア。|

未割り当てクォータが多い、またはアイドル状態の割り当て済み GPU が多いキューは、再割り当ての候補となります。一貫してクォータを超過している、またはプリエンプション率が高いキューには、より多くの容量が必要になる場合があります。

### キューとワークロード {#queues-and-workloads}

ページ下部の表には 2 つのタブがあります。

- {{< ui >}}Queues{{< /ui >}}: 各キューのクォータと使用量を一覧表示します。
- {{< ui >}}Workloads{{< /ui >}}: 各ワークロードのチーム、クラスター、ClusterQueue、リソースフレーバーごとの GPU 使用量、および {{< ui >}}Admitted{{< /ui >}} などの最新ステータスを一覧表示します。

{{< ui >}}Workloads{{< /ui >}} タブを使用して、ワークロードの現在の状態を確認し、保留中または退避されたワークロードを調査します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/gpu_monitoring/setup
[2]: /ja/agent/guide/upgrade_agent_fleet_automation/
[3]: https://app.datadoghq.com/integrations?search=kueue
[4]: /ja/integrations/kueue/
[5]: https://app.datadoghq.com/gpu-monitoring?mConfigure=false&mPage=capacity-planning
[6]: /ja/metrics/explorer/
[7]: /ja/containers/troubleshooting/cluster-and-endpoint-checks/