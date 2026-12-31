---
aliases:
- /ja/infrastructure/containers/orchestrator_explorer
description: Datadog の [Kubernetes Explorer](Kubernetes Explorer) ページを使用して、ポッドやデプロイメントなどの
  Kubernetes リソースを監視します。
further_reading:
- link: https://www.datadoghq.com/blog/kubernetes-operator-performance
  tag: ブログ
  text: Kubernetes オペレーターを監視して、アプリケーションの円滑な稼働を維持する
- link: https://learn.datadoghq.com/courses/getting-started-k8s
  tag: ラーニングセンター
  text: Kubernetes オブザーバビリティ入門
title: Kubernetes Explorer
---
{{< img src="infrastructure/livecontainers/orch_ex.png" alt="Kubernetes のポッドを表示している Kubernetes Explorer。" style="width:80%;">}}

Datadog の [Kubernetes Explorer][1] を使用すると、ポッド、デプロイメント、その他の Kubernetes リソースの状態を監視できます。デプロイメント内の失敗したポッドのリソース仕様を表示したり、ノードのアクティビティを関連するログと関連付けたり、リソース使用率を追跡したり、ワークロードを自動的にスケーリングしたり、エラーを修正したりすることもできます。

<div class="alert alert-info">Datadog Agent を使用する場合、Kubernetes Explorer には Agent 7.27.0 以降および Cluster Agent 1.11.0 以降が必要です。Kubernetes 1.25 以降を使用している場合は、Cluster Agent 7.40.0 以降が必要です。</div>


## 設定 {#configuration}

### Kubernetes Explorer を有効にする {#enable-kubernetes-explorer}

Kubernetes Explorer は、ほとんどの Datadog Agent インストールで **デフォルトで有効** になっています。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Datadog Operator を使用して Datadog Agent をインストールする場合、Kubernetes Explorer はデフォルトで有効になります。

Kubernetes Explorer が有効になっていることを確認するには、`datadog-agent.yaml` で `features.orchestratorExplorer.enabled` パラメーターが `true` に設定されていることを確認します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    clusterName: <CLUSTER_NAME>
    credentials:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
  features:
    orchestratorExplorer:
      enabled: true
```

{{% /tab %}}
{{% tab "Helm" %}}

[公式 Helm チャート][1] を使用して Datadog Agent をインストールする場合、Kubernetes Explorer はデフォルトで有効になります。

Kubernetes Explorer が有効になっていることを確認するには、`datadog-values.yaml` ファイルで `orchestratorExplorer.enabled` パラメーターが `true` に設定されていることを確認します。

```yaml
datadog:
  clusterName: <CLUSTER_NAME>
  # (...)
  processAgent:
    enabled: true
  orchestratorExplorer:
    enabled: true
```

次に、Helmチャートをアップグレードします。

[1]: https://github.com/DataDog/helm-charts

{{% /tab %}}
{{% tab "手動" %}}
手動セットアップについては、[DaemonSet を使用した Kubernetes Explorer のセットアップ][1] を参照します。

[1]: /ja/infrastructure/faq/set-up-orchestrator-explorer-daemonset

{{% /tab %}}
{{% tab "OpenTelemetry Collector" %}}

OTLP HTTP 経由で Kubernetes リソースデータを Datadog に直接送信することで、Kubernetes Explorer にデータを取り込めます。このセットアップでは、[`k8sobjects`][1] レシーバーと OpenTelemetry Collector の OTLP HTTP エクスポーターを使用します。

以下の手順を実行すると、関連するダッシュボードで使用されるメトリクスを収集せずに、Explorer のリソースビューを有効にできます。このセットアップでは、`kube-state-metrics` や Prometheus サーバーは必要ありません。それらのメトリクスを収集して Explorer にデータを取り込むには、代わりに [OpenTelemetry による Kubernetes の監視][6] に従います。

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">この機能は以下では利用できません {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

#### 前提条件 {#prerequisites}

- OpenTelemetry Collector Contrib [v0.159.0][3] 以降。
- OpenTelemetry Collector [Helm chart][4] v0.156.2 以降。
- [Datadog API キー][15] および [Datadog サイト][7]。

#### 制限事項 {#limitations}

オープンソースの `k8sobjects` レシーバーは、クラスターの Kubernetes API サーバーに大きな負荷をかける可能性があります。

**注記**: OpenTelemetry Collector Contrib v0.164.0 で [`receiver.k8sobjects.useInformerObserver`][16] 機能ゲートが追加され、この問題が軽減されました。このゲートはアルファ版であり、デフォルトでは無効になっています。

有効にする前に、Collector イメージを v0.164.0 以降にアップグレードします。ゲートを有効にすると Collector のメモリ使用量が増加するため、現在のメモリ制限が十分でない場合は、クラスターのサイズに応じて制限を引き上げます。

推奨事項: 

- API サーバーへの影響を軽減する[ストリーミングリストの改善][5]が含まれる Kubernetes 1.33 以降を使用します。
- より小さなクラスターから始めます。最初はリソースタイプごとのオブジェクト数を 5,000 未満に制限し、クラスターの健全性を監視しながら段階的にスケールアップします。

#### 1. Datadog シークレットの作成 {#1-create-a-datadog-secret}

Datadog API キーとサイトを設定してから、Kubernetes シークレットを作成します。これらの手順では、シークレットと Collector の両方に `default` 名前空間を使用します: 

```sh
export DD_API_KEY="<YOUR_DATADOG_API_KEY>"
export DD_SITE="{{< region-param key="dd_site" >}}"

kubectl create secret generic datadog-secret \
  --namespace default \
  --from-literal="api-key=$DD_API_KEY" \
  --from-literal="dd-site=$DD_SITE"
```

#### 2. クラスター Collector の構成 {#2-configure-the-cluster-collector}

以下に示す Helm の設定値一式を使用して `deployment-collector.yaml` を作成します。`<YOUR_CLUSTER_NAME>` をクラスター名に置き換えます。

この構成では、1 つの Collector を Deployment として実行します。クラスター名を明示的に設定するため、クラウドプロバイダーの検出は不要です。

```yaml
mode: deployment
replicaCount: 1

image:
  repository: otel/opentelemetry-collector-contrib
  tag: 0.159.0
  pullPolicy: IfNotPresent

extraEnvs:
  - name: DD_API_KEY
    valueFrom:
      secretKeyRef:
        name: datadog-secret
        key: api-key
  - name: DD_SITE
    valueFrom:
      secretKeyRef:
        name: datadog-secret
        key: dd-site
  - name: K8S_NODE_NAME
    valueFrom:
      fieldRef:
        fieldPath: spec.nodeName

presets:
  kubernetesObjects:
    enabled: true
    watch: true

config:
  receivers:
    k8sobjects:
      interval: 3m

  processors:
    resource_detection:
      detectors: [k8s_api]
      override: false
    resource/add-cluster-name:
      attributes:
        - key: k8s.cluster.name
          value: "<YOUR_CLUSTER_NAME>"
          action: upsert

  exporters:
    otlp_http:
      endpoint: https://otlp.${env:DD_SITE}
      logs_endpoint: https://otlp.${env:DD_SITE}/v1/logs
      headers:
        dd-api-key: ${env:DD_API_KEY}
      compression: zstd
      compression_params:
        level: 3
      sending_queue:
        batch:
          sizer: bytes
          min_size: 2097152
          max_size: 4194304

  service:
    pipelines:
      logs:
        receivers: [k8sobjects]
        processors: [resource_detection, resource/add-cluster-name]
        exporters: [otlp_http]
```

`kubernetesObjects` プリセットは、レシーバー、サービスアカウント、および RBAC 権限を構成します。`3m` の収集間隔と `k8s_api` の検出器を維持します。この検出器は、`K8S_NODE_NAME` を使用してクラスター UID を識別します。`logs` パイプラインは Kubernetes リソースオブジェクトを OTLP 経由で送信しますが、アプリケーションログは収集しません。

##### クラスター名の自動検出 (オプション) {#automatic-cluster-name-detection-optional}

クラスター名を自動検出する場合は、デプロイ前に `deployment-collector.yaml` で以下の変更を行います: 

1. プロバイダーの検出器を `resource_detection.detectors` に追加し、`k8s_api` は維持します。[EKS][12]、[AKS][13]、または [GKE][14] の構成および権限に関するガイダンスに従い、`k8s.cluster.name` リソース属性を有効にします。
2. `resource/add-cluster-name` を `config.processors` と `logs` パイプラインの `processors` リストの両方から削除します。

#### 3. Helm でデプロイする {#3-deploy-with-helm}

設定ファイルを使用してOpenTelemetry Collectorをインストールします。

```sh
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update

helm install deployment-collector open-telemetry/opentelemetry-collector \
  --namespace default \
  --values ./deployment-collector.yaml
```

#### 4. インストールの確認 {#4-verify-the-installation}

[Kubernetes Explorer][9] を開き、OpenTelemetry クラスター名でフィルタリングします。**[Custom Resources > CRD](カスタムリソース > CRD)** を含め、Kubernetes の主要なリソースセクションすべてにデータが表示されるはずです。**[Custom Resources > Resources](カスタムリソース > リソース)** にもデータを表示するには、[カスタムリソースの収集][17]を参照します。

#### 5. ログ、メトリクス、トレースを Kubernetes Explorer と関連付ける (オプション) {#5-correlate-logs-metrics-and-traces-with-kubernetes-explorer-optional}

この手順は、上記の Explorer 専用 Collector ではなく、アプリケーションテレメトリを受信する Collector に適用されます。そのテレメトリを Kubernetes リソースと関連付けるには、それらの Collector のパイプラインに [`k8sattributes`][10] プロセッサと [`resourcedetection`][8] プロセッサを追加します。Explorer Collector と同じクラスター名を使用します。

次のフラグメントはプロセッサの設定を示しています。既存のレシーバー、エクスポーター、プロセッサはアプリケーションテレメトリパイプラインに残し、各パイプラインの `...` を他のプロセッサに置き換えます。

```yaml
processors:
  k8sattributes:
    auth_type: "serviceAccount"
    extract:
      metadata:
        - k8s.pod.name
        - k8s.pod.uid
        - k8s.deployment.name
        - k8s.namespace.name
        - k8s.node.name
        - k8s.replicaset.name
        - k8s.statefulset.name
        - k8s.daemonset.name
        - k8s.cronjob.name
        - k8s.job.name
        - k8s.container.name
    pod_association:
      - sources:
          - from: resource_attribute
            name: k8s.pod.uid
      - sources:
          - from: resource_attribute
            name: k8s.pod.ip
      - sources:
          - from: resource_attribute
            name: k8s.pod.name
          - from: resource_attribute
            name: k8s.namespace.name
      - sources:
          - from: connection

service:
  pipelines:
    logs:
      processors: [k8sattributes, resourcedetection, ...]
    metrics:
      processors: [k8sattributes, resourcedetection, ...]
    traces:
      processors: [k8sattributes, resourcedetection, ...]
```

アプリケーションテレメトリ Collector の完全な例については、[DaemonSet Collector の構成][11]を参照します。

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/k8sobjectsreceiver
[3]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.159.0
[4]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/opentelemetry-collector-0.156.2/charts/opentelemetry-collector
[5]: https://kubernetes.io/blog/2025/05/09/kubernetes-v1-33-streaming-list-responses/
[6]: /ja/containers/kubernetes/opentelemetry/#setup
[7]: /ja/getting_started/site/
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor
[9]: https://app.datadoghq.com/orchestration/overview
[10]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/k8sattributesprocessor
[11]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/daemonset-collector.yaml
[12]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#amazon-eks
[13]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#azure-aks
[14]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourcedetectionprocessor#gcp-metadata
[15]: /ja/account_management/api-app-keys/#api-keys
[16]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.164.0/receiver/k8sobjectsreceiver/documentation.md#feature-gates
[17]: /ja/containers/monitoring/kubernetes_explorer_configuration/#manual-configuration

{{% /tab %}}
{{% tab "OpenTelemetry Kube Stack" %}}

Datadog Agent の代わりに `opentelemetry-kube-stack` Helm チャートを使用して Kubernetes Explorer にデータを表示できます。

[`opentelemetry-kube-stack`][1] Helm チャートは OpenTelemetry Operator をインストールし、Collector を `OpenTelemetryCollector` カスタムリソース (CR) として管理します。Datadog は、2 つの Collector を設定するリファレンス [`values-otlp-http.yaml`][2] を維持しています。

- **`cluster`** (Deployment): kube-state-metrics をスクレイピングし、`k8s_objects` レシーバーを使用して Kubernetes オブジェクトを監視して、OTLP HTTP 経由で Datadog に送信し、Kubernetes Explorer にデータを表示します。
- **`daemon`**(DaemonSet): ホストと kubelet のメトリクスを収集し、アプリケーションテレメトリデータ用の OTLP エンドポイントを公開します。

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">この機能は次の環境では利用できません {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

#### 前提条件 {#prerequisites-1}

- OpenTelemetry Kube Stack Helm チャート [0.20.1][3] 以降。
- OpenTelemetry Collector Contrib [v0.154.0][4] 以降(参照値ファイルで固定されています)。
- cert-manager(オペレーターのアドミッション Webhook に必要です)。

#### 制限事項 {#limitations-1}

オープンソースの `k8sobjects` レシーバーは、クラスターの Kubernetes API サーバーに大きな負荷をかける可能性があります。

**注**: OpenTelemetry Collector Contrib v0.164.0 で [`receiver.k8sobjects.useInformerObserver`][11] 機能ゲートが追加され、この問題が軽減されました。このゲートはアルファ版であり、デフォルトでは無効になっています。

有効にする前に、Collector イメージを v0.164.0 以降にアップグレードします。このゲートを有効にすると `cluster` コレクターのメモリ使用量が増加するため、現在のメモリ制限が不十分な場合は、クラスターのサイズに基づいて制限を引き上げます。

推奨事項:

- API サーバーへの影響を軽減する[ストリーミングリストの改善][5]が含まれる Kubernetes 1.33 以降を使用します。
- 小規模なクラスターから始めます。最初はリソースタイプごとのオブジェクト数を 5,000 未満に制限し、クラスターの健全性を監視しながら段階的にスケールアップします。

#### クイックスタート(対話型インストーラー) {#quickstart-interactive-installer}

[`opentelemetry-examples`][6] リポジトリには、インストール全体を処理する対話型インストーラーが含まれています。`guides/kubernetes/configuration/opentelemetry-kube-stack/` から:

```sh
./install
```

インストーラーは、Datadog API キー、[Datadog サイト][7]、Kubernetes プラットフォーム、デプロイ環境の入力を求めます。EKS、GKE、AKS の場合は、対応するリソース検出プリセットが有効になります。その他のプラットフォームの場合は、クラスター名の入力を求めます。その後、`opentelemetry-operator-system` 名前空間と `datadog-secret` を作成し、必要に応じて cert-manager をインストールし、チャートをインストールまたはアップグレードします。

#### 値ファイルを使用したインストール {#install-with-values-files}

対話型インストーラーを使用せずに手動でインストールするには、`opentelemetry-examples` リポジトリの[値ファイルを使用したインストール][10]の手順に従います。

#### インストールの確認 {#verify-the-installation}

[Kubernetes Explorer][8] を開き、クラスター名でフィルタリングします。すべてのコア Kubernetes リソースのセクションに、**[Custom Resources > CRD]** とともにデータが表示されるはずです。**[Custom Resources > Resources]** も表示するには、[カスタムリソースの収集][9]を参照してください。

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/tree/main/charts/opentelemetry-kube-stack
[2]: https://github.com/DataDog/opentelemetry-examples/blob/main/guides/kubernetes/configuration/opentelemetry-kube-stack/values-otlp-http.yaml
[3]: https://github.com/open-telemetry/opentelemetry-helm-charts/releases/tag/opentelemetry-kube-stack-0.20.1
[4]: https://github.com/open-telemetry/opentelemetry-collector-contrib/releases/tag/v0.154.0
[5]: https://kubernetes.io/blog/2025/05/09/kubernetes-v1-33-streaming-list-responses/
[6]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack
[7]: /ja/getting_started/site/
[8]: https://app.datadoghq.com/orchestration/overview
[9]: /ja/containers/monitoring/kubernetes_explorer_configuration/#manual-configuration
[10]: https://github.com/DataDog/opentelemetry-examples/tree/main/guides/kubernetes/configuration/opentelemetry-kube-stack#install-with-values-files
[11]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/v0.164.0/receiver/k8sobjectsreceiver/documentation.md#feature-gates

{{% /tab %}}
{{< /tabs >}}

### リソースにカスタムタグを追加する {#add-custom-tags-to-resources}

フィルタリングしやすくするために、Kubernetes リソースにカスタムタグを追加できます。Datadog Agent では、`DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS` 環境変数を使用します。OpenTelemetry Collector では、リソース属性を使用します。**これらのタグは Kubernetes Explorer にのみ表示されます。**

{{< tabs >}}
{{% tab "Datadog Operator" %}}

`datadog-agent.yaml` で `DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS` 環境変数を **2 回** 設定します:
- `agents.containers.processAgent.env` 内
- `clusterAgent.env`  内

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

`datadog-agent.yaml` で `DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS` 環境変数を **2 回** 設定します:
- `processAgent.env` 内
- `clusterAgent.env`  内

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

{{% /tab %}}
{{% tab "DaemonSet" %}}

Process Agent と Cluster Agent の両方のコンテナで環境変数を設定します。

```yaml
- name: DD_ORCHESTRATOR_EXPLORER_EXTRA_TAGS
  value: "tag1:value1 tag2:value2"
```

{{% /tab %}}
{{% tab "OpenTelemetry" %}}

{{< site-region region="gov,gov2" >}}<div class="alert alert-warning">この機能は、次の環境では利用できません {{< region-param key="dd_site_name" >}}.</div>{{< /site-region >}}

`k8sobjects` レシーバーを使用するログパイプラインに、[`resource`][1] プロセッサを追加します。設定した各属性は、Kubernetesリソースのタグになります。これは、すべての OpenTelemetry インストール方法で同様に機能します。

例えば、以下の Collector 設定では `team:<TEAM_NAME>` タグが追加されます:

```yaml
processors:
  resource/custom-tags:
    attributes:
      - key: team
        value: "<TEAM_NAME>"
        action: upsert

service:
  pipelines:
    logs:
      receivers: [k8sobjects]
      processors: [..., resource/custom-tags]
```

パイプラインの既存のレシーバーとエクスポーターはそのままにし、`...` をパイプラインですでに使用しているプロセッサに置き換えます。次に、Collector を再デプロイします。

[統合サービスタグ][2]である `env`、`service`、`version` は、以下のいずれかの方法で設定できます:

- **すべてのリソースに対して**: 同じ `resource` プロセッサで、`deployment.environment.name` (`env`)、`service.name` (`service`)、`service.version` (`version`) 属性を設定します。
- **単一のリソースに対して**: Kubernetes リソースに以下のアノテーションを追加します:

  ```yaml
  metadata:
    annotations:
      resource.opentelemetry.io/deployment.environment.name: "<ENV>"
      resource.opentelemetry.io/service.name: "<SERVICE>"
      resource.opentelemetry.io/service.version: "<VERSION>"
  ```

  `tags.datadoghq.com/env`、`tags.datadoghq.com/service`、`tags.datadoghq.com/version` ラベルを使用することもできます。

同じタグを複数の方法で設定した場合、Datadog は次の順序で見つかった最初の値を使用します:

1. `tags.datadoghq.com/*` ラベル
2. `resource` プロセッサ属性
3. `resource.opentelemetry.io/*`アノテーション

アノテーションは、`resource` プロセッサで設定した値を上書きしません。単一のリソースでそれらの値を上書きするには、`tags.datadoghq.com/*` ラベルを使用します。

[1]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/resourceprocessor
[2]: /ja/getting_started/tagging/unified_service_tagging/

{{% /tab %}}
{{< /tabs >}}

## 使用方法 {#usage}

### ビュー{#views}

ページの左上隅にある {{< ui >}}Select Resources{{< /ui >}} ドロップダウンメニューで、{{< ui >}}Pods{{< /ui >}}、{{< ui >}}Clusters{{< /ui >}}、{{< ui >}}Namespaces{{< /ui >}}、その他の Kubernetes リソースを切り替えます。

これらの各ビューには、ステータス、名前、Kubernetes ラベルなどのフィールドでデータを整理しやすくするデータテーブルと、ポッドや Kubernetes クラスターの全体像を把握するための詳細な Cluster Map が含まれています。

**これらのビューのフィルタリング方法の詳細については、[クエリフィルターの詳細](#query-filter-details)を参照してください。**

{{< img src="infrastructure/livecontainers/orch_ex_replicasets.png" alt="[Summary](サマリー) モードで [Workloads > Replica Sets](ワークロード > レプリカセット) を表示している Orchestrator Explorer" style="width:80%;">}}

#### 機能とファセットによるグループ化{#group-by-functionality-and-facets}

ポッドをタグ、Kubernetes ラベル、または Kubernetes アノテーションでグループ化すると、集計ビューが表示され、情報をより迅速に見つけることができます。ページ右上の [Group by](グループ化) バーを使用するか、特定のタグやラベルをクリックしてコンテキストメニューからグループ化機能を選択すると、以下に示すようにグループ化できます。

{{< img src="infrastructure/livecontainers/orch_ex_groupby.png" alt="チームによるグループ化の例" style="width:80%;">}}

ページの左側にあるファセットを使用して、リソースをグループ化したり、ポッドステータスが CrashLoopBackOff のポッドなど、特に関心のあるリソースを絞り込んだりすることもできます。

{{< img src="infrastructure/livecontainers/crashloopbackoff.mp4" alt="CrashLoopBackOffポッドステータスのグループ化の例" video=true style="width:80%;">}}

### クラスターマップ {#cluster-map}

クラスターマップを使用すると、ポッドやKubernetesクラスターの全体像を把握できます。カスタマイズしたグループやフィルターを使用してすべてのリソースを 1 つの画面で確認し、ノードの色付けに使用するメトリクスを選択できます。

Cluster Map 上の円やグループをクリックして詳細パネルを表示し、リソースを調べます。

{{< img src="infrastructure/livecontainers/cluster-map.mp4" alt="カスタマイズされたグループとフィルターを備えたクラスターマップ" video=true style="width:80%;">}}

### 情報パネル {#information-panel}

テーブルの行や Cluster Map 上のオブジェクトをクリックすると、サイドパネルで特定のリソースに関する情報を表示できます。

{{< img src="infrastructure/livecontainers/orch_ex_panel.png" alt="サイドパネルでプロセスを表示したリソースの画面。" style="width:80%;">}}

サイドパネルの [{{< ui >}}YAML{{< /ui >}}] タブには、リソースの完全な定義が表示されます。**Agent version 7.44.0** 以降では、7 日間の定義履歴も含まれます。時間の経過や異なるバージョン間での変更内容を比較できます。表示されている時刻は、リソースに変更が適用されたおおよその時刻です。

関連性の低い多数の変更が表示されるのを防ぐため、以下のフィールドのみに影響する更新は無視されます。

* metadata.resourceVersion
* metadata.managedFields
* metadata.generation
* metadata.annotations["kubernetes.io/config.seen"]
* status

{{< img src="infrastructure/livecontainers/orch_ex_manifest_history.png" alt="YAML 履歴機能を表示しているサイドパネルのリソースビュー" style="width:80%;">}}

他のタブには、選択したリソースのトラブルシューティングに役立つ詳細情報が表示されます。

* [**Logs**][2]: コンテナやリソースのログを表示します。ログをクリックすると、[Log Explorer](ログエクスプローラー) で関連するログを表示できます。
* [**APM**][3]: コンテナやリソースのトレースと、その日時、サービス、所要時間、メソッド、ステータスコードを表示します。
* [**Metrics**][4]: コンテナやリソースのライブメトリクスを表示します。このタブから、グラフを全画面表示したり、スナップショットを共有したり、エクスポートしたりできます。
* {{< ui >}}Processes{{< /ui >}}: このリソースのコンテナで実行されているすべてのプロセスを表示します。
* {{< ui >}}Network{{< /ui >}}: 送信元、宛先、送受信量、スループットなどの項目を含む、コンテナまたはリソースのネットワークパフォーマンスを表示します。{{< ui >}}Destination{{< /ui >}} フィールドを使用して `DNS` や `ip_type` のようなタグで検索するか、このビューの {{< ui >}}Group by{{< /ui >}} フィルターを使用して、`pod_name` や `service` のようなタグでネットワークデータをグループ化します。
* [**Events**][5]: リソースのすべての Kubernetes イベントを表示します。
* {{< ui >}}Monitors{{< /ui >}}: このリソースに対してタグ付け、スコープ設定、またはグループ化されたモニターを表示します。

このリソースの詳細なダッシュボードを表示するには、このパネルの右上にある [View Dashboard](ダッシュボードを表示) をクリックします。

{{< img src="infrastructure/livecontainers/view-pod-dashboard.png" alt="Live Containers の概要からポッドダッシュボードへのリンク" style="width:80%;">}}

[Kubernetes Actions][12] を使用すると、ポッドの削除やデプロイのロールバックなど、リソースのサイドパネルからリソースに対してアクションを実行することもできます。

### リソース使用率{#resource-utilization}

_[Resource Utilization](リソース使用率) ページについては、[Resource Utilization][6] を参照します_。

[Kubernetes Explorer](Kubernetes Explorer) タブでは、各種リソース使用率メトリクスを確認できます。

{{< img src="infrastructure/livecontainers/orch_ex_resource_utilization.png" alt="コンテナのリソース使用率" style="width:80%;">}}

これらの列はすべて並べ替えに対応しており、リソース使用率に基づいて個々のワークロードを特定するのに役立ちます。

{{< img src="infrastructure/livecontainers/orch_ex_resource_utilization_sorted_column.png" alt="リソース使用率で並べ替えたコンテナの列" style="width:50%;">}}

## クエリフィルターの詳細{#query-filter-details}

ページ左上の [Filter by](条件で絞り込む) 検索バーにクエリを入力すると、表示されるリソースを絞り込めます。

### 構文{#syntax}

クエリフィルターは、用語と演算子で構成されています。例：

{{< img src="infrastructure/livecontainers/orch_syntax.png" alt="Orchestrator Explorer のクエリフィルターの構文" style="width:80%;">}}

#### 用語 {#terms}

利用可能な用語には複数の種類があります。

| タイプ | 例 |
|---|---|
| **タグ**: [それらを収集するエージェント][7]によってリソースに付与されます。Datadog が Kubernetes リソースに対して生成する追加のタグもあります。| `datacenter:staging`、`tag#datacenter:staging`<br>_(`tag#` は省略可能です)_ |
| **ラベル**: [リソースのメタデータ][8]から抽出されます。これらは通常、クラスターを整理し、セレクターを使用して特定のリソースをターゲットにするために使用されます。| `label#chart_version:2.1.0` |
| **アノテーション**: [リソースのメタデータ][9]から抽出されます。これらは一般的に、クラスター管理を支援するツールをサポートするために使用されます。| `annotation#checksum/configmap:a1bc23d4` |
| **メトリクス**: ワークロードリソース(ポッド、デプロイメントなど)に追加されます。リソースの使用率に基づいてリソースを検索できます。サポートされているメトリクスを確認するには、[リソース使用率フィルタ](#resource-utilization-filters)を参照してください。| `metric#cpu_usage_pct_limits_avg15:>80%` |
| **文字列一致**: 一部の特定のリソース属性でサポートされています。以下を参照してください。<br>_注: 文字列一致ではキーと値の形式は使用されず、一致させる属性を指定することはできません。_ | `"10.132.6.23"`(IP)、<br>`"9cb4b43f-8dc1-4a0e"` (UID)、<br>`web-api-3` (名前) |
| **フィールド**: [リソースのメタデータ][10]またはカスタムリソースのインデックス付きフィールドから抽出されます。| `field#metadata.creationTimestamp:>=4wk`、`field#metadata.deletionTimestamp:<=1hr`、`field#status.currentReplicas:3`、`field#status.conditions.Active.status:True` |

>  ***注**: 同じキーと値のペアがタグとラベル(またはアノテーション)の両方に見つかる場合があります。これはクラスターの構成によって異なります。*

以下のリソース属性は、任意の**文字列一致**でサポートされています。
- `metadata.name`
- `metadata.uid`
- IP アドレスが見つかる場所:
  - ポッド
  - ノード（内部および外部）
  - サービス(クラスター IP、外部 IP、ロードバランサー IP)

名前や IP でリソースを検索するためにキーを指定する必要はありません。文字列検索に特定の特殊文字が含まれていない限り、引用符は不要です。

#### 比較演算子 {#comparators}

すべての用語で`:`等価演算子がサポートされています。[メトリクス値](#resource-utilization-filters)の用語では、数値比較もサポートされています。

- `:>`より大きい（例: `metric#cpu_usage_avg15:>0.9`）
- `:>=`以上
- `:<`より小さい
- `:<=`以下

#### 演算子 {#operators}

複数の用語を組み合わせて複雑なクエリを作成するには、以下の大文字と小文字を区別するブール演算子のいずれかを使用できます。

| 演算子 | 説明 | 例 |
|---|---|---|
| `AND` | **積集合**: 両方の用語が選択されたイベントに含まれます(何も追加しない場合は、デフォルトで AND が使用されます) | `a AND b`   |
| `OR` | **和集合**: いずれかの用語が選択されたイベントに含まれます | `a OR b`   |
| `NOT` / `-` | **除外**: 次の用語がイベントに含まれません(個々の生テキスト検索に適用されます) | `a AND NOT b` または <br>`a AND -b` |
|  `( )` | **グループ化:**用語を論理的にグループ化する方法を指定します。| `a AND (b OR c)` または <br>`(a AND b) or c` |

##### `OR` 値の省略形 {#or-value-shorthand}

同じキーを共有する複数の用語は、すべて `OR` 演算子を使用している場合、単一の用語にまとめることができます。例えば、次のクエリは、

```
app_name:web-server OR app_name:database OR app_name:event-consumer
```

次のように短縮できます。

```
app_name:(web-server OR database OR event-consumer)
```

### ワイルドカード {#wildcards}

用語の一部に `*` ワイルドカードを使用すると、値とキーの両方を部分一致でフィルタリングできます。いくつかの例を挙げます。

- `kube_job:stats-*`: `stats-` で始まる `kube_deployment` タグの値を持つすべてのリソースを検索します。
- `pod_name:*canary`: `canary` で終わる `pod_name` の値を持つすべてのリソースを検索します。
- `label#release:*`: 値に関係なく、`release` ラベルを持つすべてのリソースを検索します。
- `-label#*.datadoghq.com/*`: Datadog スコープのラベルを持たないリソースを検索します。
- `kube_*:*stats*canary`: 値の途中に `stats` を含み、末尾が `canary` の関連リソースタグ(`kube_*`)を持つリソースを検索します。

### 抽出されたタグ {#extracted-tags}

Datadog Agent 内で [構成][7] したタグに加えて、Datadog は検索やグループ化に役立つ、リソース属性に基づいて生成されたタグを挿入します。これらのタグは、関連性がある場合に条件付きでリソースに追加されます。

#### すべてのリソース {#all-resources}

すべてのリソースには `kube_cluster_name` タグが追加され、名前空間を持つすべてのリソースには `kube_namespace` タグが追加されます。

さらに、リソースには `kube_<api_kind>:<metadata.name>` タグが含まれています。例えば、`web-server-2` という名前のデプロイメントには、`kube_deployment:web-server-2` タグが自動的に追加されます。

> **注**: このパターンにはいくつかの例外があります。
>
> - Pod は代わりに `pod_name` を使用します。
> - *VPA: `verticalpodautoscaler`*。
> - *HPA: `horizontalpodautoscaler`*。
> - *永続ボリューム要求: `persistentvolumeclaim`*。

リソースに付与されたラベルに基づいて、以下のタグも抽出されます。

| タグ | ソースラベル |
|---|---|
| `kube_app_name` | `app.kubernetes.io/name` |
| `kube_app_instance` | `app.kubernetes.io/instance` |
| `kube_app_version` | `app.kubernetes.io/version` |
| `kube_app_component` | `app.kubernetes.io/component` |
| `kube_app_part_of` | `app.kubernetes.io/part-of` |
| `kube_app_managed_by` | `app.kubernetes.io/managed-by` |
| `env` | `tags.datadoghq.com/env` |
| `version` | `tags.datadoghq.com/version` |
| `service` | `tags.datadoghq.com/service` |

#### リレーションシップ {#relationships}

関連リソースには相互にタグが付けられます。いくつかの例を挙げます。

- 「XYZ」デプロイメントの一部であるポッドには、`kube_deployment:xyz` タグが付けられます。
- サービス「A」を指すイングレスには、`kube_service:a` タグが付けられます。

「親」リソースから生成されるリソースには、`kube_ownerref_kind` および `kube_ownerref_name` タグが付けられます (ポッドやジョブなど)。

> **ヒント:** フィルタークエリのオートコンプリート機能を利用して、利用可能な関連リソースタグを確認します。`kube_` と入力し、提案される結果を確認します。

#### ポッド {#pods}

ポッドには以下のタグが付けられます。

- `pod_name`
- `pod_phase` (マニフェストから抽出)
- `pod_status` (`kubectl` と同様に計算)

#### ワークロード {#workloads}

ワークロードリソース (ポッド、デプロイメント、ステートフルセットなど) には、[Resources Utilization](リソース使用率) ページでのサポートを示す以下のタグが付けられます。

- `resource_utilization` (`supported` または `unsupported`)
- `missing_cpu_requests`
- `missing_cpu_limits`
- `missing_memory_requests`
- `missing_memory_limits`

#### 条件 {#conditions}

一部のリソースについては、特定の条件がタグとして抽出されます。例えば、デプロイメントで `kube_condition_available` タグを見つけることができます。タグの形式は常に `kube_condition_<name>` で、`true` または `false` の値をとります。

> **ヒント**: `kube_condition` と入力して結果を確認し、オートコンプリート機能で特定のリソースタイプに利用可能な条件を調べます。

#### リソース固有のタグ {#resource-specific-tags}

一部のリソースには、クラスターの環境に基づいて抽出される固有のタグがあります。上記の共有タグに加えて、以下のタグが利用可能です。

| リソース | 抽出されたタグ |
|---|---|
| **クラスター** | `api_server_version`<br>`kubelet_version` |
| **カスタムリソース定義** &<br>**カスタムリソース** | `kube_crd_kind`<br>`kube_crd_group`<br>`kube_crd_version`<br>`kube_crd_scope`<br>`kube_crd_resource` |
| **名前空間** | `phase` |
| **ノード** | `kube_node_unschedulable`<br>`kube_node_kubelet_version`<br>`kube_node_kernel_version`<br>`kube_node_runtime_version`<br>`eks_fargate_node`<br>`node_schedulable`<br>`node_status` |
| **永続ボリューム** | `kube_reclaim_policy`<br>`kube_storage_class_name`<br>`pv_type`<br>`pv_phase` |
| **永続ボリューム要求** | `pvc_phase`<br>`kube_storage_class_name` |
| **ポッド** | `pod_name` (`kube_pod` の代わりに)<br>`pod_phase` (マニフェストから抽出)<br>`pod_status` (`kubectl` と同様に計算) |
| **サービス** | `kube_service_type`<br>`kube_service_port` |

### リソース使用率フィルター {#resource-utilization-filters}

以下のワークロードリソースには、リソース使用率メトリクスが追加されています。

- クラスター
- ノード
- ポッド

これらのメトリクスは、過去 15 分間の平均値に基づいて、収集時に計算されます。次のようにメトリクス値でフィルタリングできます: `metric#<metric_name><comparator><numeric_value>`。

- `metric_name`は利用可能なメトリクスです（下記参照）
- `comparator` はサポートされている [比較演算子](#comparator) です
- また、`numeric_value` は浮動小数点値です。

ポッドについては、以下のメトリクス名が利用可能です:

| CPU | メモリ |
|---|---|
| `cpu_limits_avg15` | `mem_limits_avg15` |
| `cpu_requests_avg15` | `mem_requests_avg15` |
| `cpu_usage_avg15` | `mem_usage_avg15` |
| `cpu_usage_pct_limits_avg15` | `mem_usage_pct_limits_avg15` |
| `cpu_usage_pct_requests_avg15` | `mem_usage_pct_requests_avg15` |
| `cpu_waste_avg15` | `mem_waste_avg15` |

さらに、クラスターおよびノードでは以下のメトリクスが利用可能です:

- `cpu_usage_pct_alloc_avg15`
- `cpu_requests_pct_alloc_avg15`
- `mem_usage_pct_alloc_avg15`
- `mem_requests_pct_alloc_avg15`

#### メトリクスの単位 {#metric-units}

CPU メトリクスはコア数として保存されます。

メモリメトリクスはバイト数として保存されます。

パーセント (`*_pct_*`) は浮動小数点数として保存され、`0.0` は 0%、`1.0` は 100% となります。値は示された 2 つのメトリクスの比率で、例えば `cpu_usage_pct_limits_avg15` は `usage / limits` の値です。メトリクス値は、[Percentage CPU Usage of Requests](要求量に対する CPU 使用率の割合) のように、100% を超える場合があります。

## 注意点と既知の問題 {#notes-and-known-issues}

* データは一定の間隔で自動的に更新されます。
* 1,000 個以上のデプロイメントまたはレプリカセットがあるクラスターでは、Cluster Agent による CPU 使用率の上昇が見られる場合があります。Helm チャートには、コンテナスクラビングを無効にするオプションがあります。詳細については、[Helm Chart リポジトリ][11]を参照します。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/orchestration/overview
[2]: /ja/logs
[3]: /ja/tracing
[4]: /ja/metrics
[5]: /ja/events
[6]: /ja/infrastructure/containers/kubernetes_resource_utilization
[7]: /ja/getting_started/tagging/assigning_tags/?tab=containerizedenvironments
[8]: https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/
[9]: https://kubernetes.io/docs/concepts/overview/working-with-objects/annotations/
[10]: https://kubernetes.io/docs/concepts/overview/working-with-objects/field-selectors/
[11]: https://github.com/DataDog/helm-charts/tree/master/charts/datadog
[12]: /ja/containers/monitoring/kubernetes_actions/