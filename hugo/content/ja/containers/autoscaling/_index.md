---
aliases:
- /ja/containers/monitoring/autoscaling
description: Datadog のメトリクスとインテリジェントなスケーリングの推奨事項による Kubernetes ワークロードの自動スケーリング
further_reading:
- link: /infrastructure/containers/kubernetes_resource_utilization
  tag: ドキュメント
  text: Kubernetes リソースの利用状況
- link: /account_management/rbac/permissions
  tag: ドキュメント
  text: Datadog のロール権限
- link: /agent/remote_config/
  tag: ドキュメント
  text: リモート構成
- link: https://www.datadoghq.com/blog/autoscaling-custom-metrics
  tag: ブログ
  text: カスタムメトリクスによる Kubernetes ワークロードのスケーリング
- link: https://www.datadoghq.com/blog/kubernetes-custom-query-autoscaling
  tag: ブログ
  text: Custom Query Scaling による Kubernetes ワークロードの最適化
- link: https://www.datadoghq.com/blog/ddot-gateway
  tag: ブログ
  text: DDOT gateway による OpenTelemetry パイプラインの一元管理と統制
- link: https://www.datadoghq.com/blog/datadog-kubernetes-autoscaling/
  tag: ブログ
  text: Datadog Kubernetes Autoscaling によるワークロードの適正化とコスト削減
- link: https://www.datadoghq.com/blog/deploy-kubernetes-autoscaling-at-scale/
  tag: ブログ
  text: Datadog Kubernetes Autoscaling の大規模デプロイ
- link: https://www.datadoghq.com/blog/how-we-saved-with-kubernetes-autoscaling/
  tag: ブログ
  text: Datadog Kubernetes Autoscaling を使用して、アイドル状態のコンピューティングコストを 300 万ドル以上削減した方法
- link: https://www.datadoghq.com/architecture/kubernetes-workload-autoscaling-with-datadog/
  tag: アーキテクチャセンター
  text: Datadog による Kubernetes ワークロードのオートスケーリング
title: Kubernetes Autoscaling
---
Datadog Kubernetes Autoscaling は、Kubernetes リソースを継続的に監視し、即時のスケーリング推奨事項と Kubernetes ワークロードの多次元オートスケーリングを提供します。Datadog の Web インターフェース、または `DatadogPodAutoscaler` カスタムリソースを使用して、オートスケーリングをデプロイできます。

## 仕組み {#how-it-works}
Datadog は、既存の Datadog Agent からのリアルタイムおよび過去の利用状況メトリクスとイベントシグナルを使用して、推奨事項を作成します。これらの推奨事項を確認し、デプロイするかどうかを選択できます。

デフォルトでは、Datadog Kubernetes Autoscaling は、CPU とメモリの推定コストを使用して、コスト削減の機会と影響の推定値を表示します。また、Kubernetes Autoscaling を [Cloud Cost Management](#idle-cost-and-savings-estimates) と併用することで、実際のインスタンスタイプのコストに基づくレポートを取得できます。

ワークロードの自動スケーリングは、ワークロードごとにスケーリング動作を定義する `DatadogPodAutoscaler` カスタムリソースによって実現されます。Datadog Cluster Agent は、このカスタムリソースのコントローラーとして機能します。

**注:** 各クラスターで、Datadog Kubernetes Autoscaling によって最適化できるワークロードは最大 1000 個です。

### 互換性 {#compatibility}

- **ディストリビューション**: この機能は、Datadog が[サポートするすべての Kubernetes ディストリビューション][5]と互換性があります。
- **ワークロードのオートスケーリング**: この機能は、Horizontal Pod Autoscaler (HPA) と Vertical Pod Autoscaler (VPA) の代替です。Datadog は、Datadog Kubernetes Autoscaling を有効にしてワークロードを最適化する際、そのワークロードから HPA や VPA を削除することを推奨します。これらのワークロードは、お客様に代わってアプリケーション内で特定されます。
**注:** `applyPolicy` セクションで `mode: Preview` を指定した `DatadogPodAutoscaler` を作成すると、HPA や VPA を維持したまま Datadog Kubernetes Autoscaling を試すことができます。

### 要件 {#requirements}

- [Remote Configuration][1] は、組織レベルとターゲットクラスター内の Agent の両方で有効にする必要があります。セットアップ手順については、[Enabling Remote Configuration][2]を参照してください。
- [Helm][3] (Datadog Agent の更新用)。
- (Datadog Operator ユーザーの場合) [`kubectl` CLI][4] (Datadog Agent の更新用)。
- ライブオートスケーリングを使用する場合、Datadog は最新バージョンの Datadog Agent を使用することを推奨します。これにより、最新の改善や最適化を確実に利用できるようになります。スケーリングの推奨事項を利用するには、[Kubernetes State Core][9]インテグレーションを有効にする必要があります。<br/><br/>

   | 機能 | Agent の最小バージョン |
   |---------|----------------------|
   | アプリ内ワークロードスケーリングの推奨事項 | 7.50+ |
   | ライブワークロードスケーリング | 7.66.1+ |
   | Argo Rollout の推奨事項とオートスケーリング | 7.71+ |
   | クラスターオートスケーリング ([プレビューへのサインアップ][10]) | 7.72+ |
   | インプレース垂直ポッドサイズ変更 (オプトイン) | 7.78+ |
   | クラスタープロファイルの有効化、ワークロードラベル | 7.78+ |
   | クラスタープロファイルの有効化、名前空間ラベル | 7.79+ |
   | クラスタープロファイルの有効化、Argo Rollout ワークロード | 7.80+ |

- 以下のユーザー権限: 
   - [Org Management](組織管理) (Remote Configuration に必要)
   - [API Keys Write](API キーの書き込み) (Remote Configuration に必要)
   - [Workload Scaling Write](ワークロードスケーリングの書き込み)
   - [Autoscaling Manage](オートスケーリングの管理)
- (推奨) Linux カーネル v5.19 以降および cgroup v2

## セットアップ {#setup}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. Datadog Operator v1.16.0 以降を使用していることを確認してください。Datadog Operator をアップグレードするには: 

```shell
helm upgrade datadog-operator datadog/datadog-operator
```

2. 以下の内容を `datadog-agent.yaml` 設定ファイルに追加します: 

```yaml
spec:
  global:
    checksTagCardinality: orchestrator
    #(...)
  features:
    autoscaling:
      workload:
        enabled: true
    eventCollection:
      unbundleEvents: true
    oomKill:
      enabled: true
```

3. [Admission Controller][1] は、Datadog Operator でデフォルトで有効になっています。無効にした場合は、以下の強調表示された行を `datadog-agent.yaml` に追加して再度有効にします: 

{{< highlight yaml "hl_lines=4-5" >}}
#(...)
spec:
  features:
    admissionController:
      enabled: true
#(...)
{{< /highlight >}}

4. {{% k8s-operator-redeploy %}}

[1]: /ja/containers/cluster_agent/admission_controller/

{{% /tab %}}
{{% tab "Helm" %}}

1. Agent および Cluster Agent v7.66.1 以降を使用していることを確認してください。`datadog-values.yaml` 設定ファイルに以下を追加します: 

```yaml
datadog:
  #(...)
  autoscaling:
    workload:
      enabled: true
  kubernetesEvents:
    unbundleEvents: true
  tagCardinality: orchestrator
  systemProbe:
    enableOOMKill: true
```

2. [Admission Controller][1] は、Datadog Helm チャートでデフォルトで有効になっています。無効にした場合は、以下の強調表示された行を `datadog-values.yaml` に追加して再度有効にします: 
{{< highlight yaml "hl_lines=3-4" >}}
#(...)
clusterAgent:
  admissionController:
    enabled: true
#(...)
{{< /highlight >}}

3. Helm のバージョンを更新します: 

```shell
helm repo update
```

4. {{% k8s-helm-redeploy %}}

[1]: /ja/containers/cluster_agent/admission_controller/

{{% /tab %}}
{{< /tabs >}}

**注**: 
- 垂直スケーリングの推奨事項は、[Admission Controller][19] ミューティング Webhook を通じて新しいポッドに適用されます。Admission Controller はデフォルトで有効になっています。無効にした場合、水平スケーリングは引き続き機能しますが、垂直スケーリングは効果がありません。
- [OOM Kill とチェックのカーディナリティ](#oom-kill-handling)および[Kubernetes の非バンドルイベントの処理](#unbundled-event-collection)の詳細については、[リファレンス](#reference)セクションを参照します。

### アイドルコストと推定節約額 {#idle-cost-and-savings-estimates}

{{< tabs >}}
{{% tab "Cloud Cost Management を使用する場合" %}}
組織内で [Cloud Cost Management][1] が有効になっている場合、Datadog Kubernetes Autoscaling は、監視対象の基盤となるインスタンスの実際の請求コストに基づいて、アイドルコストと節約額の推定を表示します。

[AWS][2]、[Azure][3]、または [Google Cloud][4] の Cloud Cost セットアップ手順を参照してください。

Cloud Cost Management データは Kubernetes Autoscaling を強化しますが、必須ではありません。Datadog のすべてのワークロード推奨事項とオートスケーリングの決定は、Cloud Cost Management なしでも有効であり、機能します。

[1]: /ja/cloud_cost_management
[2]: /ja/cloud_cost_management/aws
[3]: /ja/cloud_cost_management/azure
[4]: /ja/cloud_cost_management/google_cloud
{{% /tab %}}

{{% tab "デフォルト" %}}
Cloud Cost Management が**有効になっていない**場合、Datadog Kubernetes Autoscaling は、以下の計算式と固定値を使用してアイドルコストと節約額の推定を表示します。

**クラスターのアイドルコスト**:

```
  (cpu_capacity - max(cpu_usage, cpu_requests)) * core_rate_per_hour
+ (mem_capacity - max(mem_usage, mem_requests)) * memory_rate_per_hour
```

**ワークロードのアイドルコスト**:

```
  (max(cpu_usage, cpu_requests) - cpu_usage) * core_rate_per_hour
+ (max(mem_usage, mem_requests) - mem_usage) * memory_rate_per_hour
```

**固定値**:
- core_rate_per_hour = $0.0295 per CPU core hour
- memory rate_per_hour = $0.0053 per memory GB hour


_固定コストの値は、時間の経過とともに調整される可能性があります。_
{{% /tab %}}
{{< /tabs >}}

### インプレース垂直スケーリング {#in-place-vertical-scaling}

デフォルトでは、垂直スケーリングの推奨事項を適用するにはポッド全体のロールアウトが必要です。起動が遅いサービスやレイテンシに敏感なサービスにとって、これは重大な中断となります。

インプレース垂直スケーリングでは、Kubernetes の[ポッドサイズ変更サブリソース][16]を通じて実行中のポッドのコンテナリソースを更新するため、ほとんどのサイズ変更は再起動せずに行われます。インプレース垂直スケーリングは、`InPlacePodVerticalScaling` 機能ゲートがデフォルトで有効になっている Kubernetes 1.33 以降でサポートされています。Datadog Cluster Agent 7.78 以降が必要です。

サイズ変更は、アプリケーションプロセスを再起動することなく、実行中のコンテナに適用されます。起動時にのみ CPU またはメモリの要求量と制限値を読み取るアプリケーションは、再起動するまで新しい値を認識せず、[downward API][17] を通じてリソースフィールドから設定される環境変数はインプレースサイズ変更時に更新されません。リソースの要求量や制限値に基づいて内部コンポーネント(スレッドプール、ヒープ、キャッシュ)のサイズを決めるワークロードでは、この点に留意してください。

`applyPolicy.update.strategy: Auto` (デフォルト)では、クラスターが対応している場合、コントローラーはインプレースでサイズを変更し、対応していない場合はロールアウトにフォールバックします。ワークロードでロールアウトによる垂直スケーリングを強制するには、その `DatadogPodAutoscaler` に `applyPolicy.update.strategy: TriggerRollout` を設定します。保留中のサイズ変更に対してポッドを退避させるか、ロールアウトにフォールバックするまでのコントローラーの待機時間を調整するには、[DatadogPodAutoscaler マニフェストリファレンス][15]を参照します。

#### インプレース垂直スケーリングを有効にする {#enable-in-place-vertical-scaling}

Cluster Agent でこの機能を有効にします。これにより、Cluster Agent に、サイズ変更と、必要に応じたポッドの退避に必要な権限も付与されます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
spec:
  features:
    autoscaling:
      workload:
        enabled: true
        inPlaceVerticalScaling:
          enabled: true
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
datadog:
  autoscaling:
    workload:
      enabled: true
      inPlaceVerticalScaling:
        enabled: true
```

{{% /tab %}}
{{< /tabs >}}

#### 動作と制限 {#behavior-and-limitations}

- **`resizePolicy` は引き続きユーザーが制御できます。**Datadog はコンテナレベルの `resizePolicy` を設定または上書きしません。設定されていない場合、Kubernetes は CPU とメモリにデフォルトで `NotRequired` を使用するため、再起動せずにサイズ変更が行われます。実行中の変更に対応できないコンテナには、リソースごとに `RestartContainer` を設定します。
- **Kubernetes の制限が適用されます。**[アップストリームの制限][18]を参照します: 
    - CPU とメモリのみサイズを変更できます。
    - QoS クラスは変更できません。
    - 要求量と制限値は変更できますが、完全に削除することはできません。
    - Windows ポッド、および静的 CPU マネージャーまたはメモリマネージャーのポリシーが適用されるポッドは対象外です。
- **Burstable モードでもロールアウトが必要です。**Burstable モードでは CPU 制限値が削除されますが、インプレースサイズ変更では制限値の変更はできても削除はできません。[DatadogPodAutoscaler マニフェストリファレンス][15]を参照します。
- サイズ変更を完了できない場合や保留中のままの場合、PodDisruptionBudgets を尊重する Kubernetes Eviction API を通じてポッドが退避されます。

## 使用方法 {#usage}

### 適正化するリソースの特定 {#identify-resources-to-rightsize}

[Autoscaling Summary page][6](オートスケーリングサマリーページ)は、プラットフォームチームが組織全体の Kubernetes Resource の節約機会の総量を把握し、主要なクラスターや名前空間に絞り込むための出発点となります。

[Setup page][11](セットアップページ)では、スケーリングする複数のワークロードを選択し、最適化を一括で管理できます。

[Cluster Scaling view][7](クラスタースケーリングビュー)では、クラスターごとのアイドル状態の CPU とメモリの合計、およびコストを確認できます。

クラスターをクリックして詳細情報と、推定節約額で並べ替えられたクラスター内のワークロードの表を表示します。個別のアプリケーションまたはサービスの所有者である場合は、[Workload Scaling list view][8]から直接、チーム名またはサービス名でフィルタリングすることもできます。

いずれかのビューでワークロードの {{< ui >}}Optimize{{< /ui >}} をクリックしてスケーリングの推奨事項を確認し、[ワークロードのオートスケーリングの有効化](#enable-autoscaling-for-a-workload)に進みます。

### ワークロードのオートスケーリングの有効化 {#enable-autoscaling-for-a-workload}

最適化するワークロードを特定したら、その {{< ui >}}Scaling Recommendation{{< /ui >}} を確認します。有効にする前に {{< ui >}}Configure Recommendation{{< /ui >}} をクリックして、制約を追加するか、目標使用率を調整します。

ワークロードのオートスケーリングを有効にする方法は 3 つあります。現在のワークロードのデプロイ方法に合った方法を選択します。

| 方法 | 適した用途 | 開始場所 | 継続的な管理 |
|------|----------|-----------------|--------------------|
| **A. Datadog UI セットアップウィザード** | すぐに開始し、視覚的なフィードバックをすぐに確認しながら設定を調整する場合、またはアプリケーションチームがスケーリング設定についてより適切に判断できるようにする場合 | Datadog UI の[Setup page][11] | UI またはクラスターからワークロードの `DatadogPodAutoscaler` を編集 |
| **B. `DatadogPodAutoscaler` マニフェストの作成** | Kubernetes マニフェストをデプロイする既存のワークフロー(`kubectl`、Helm、ArgoCD、Terraform、その他の GitOps ツール) | 既存のツールで適用する、手書きまたはテンプレート化された YAML | マニフェストを編集し、同じツールで再適用 |
| **C. [クラスタープロファイル](#cluster-profiles)ラベルの適用** | 単一の共有ポリシーで多数のワークロードや名前空間のオートスケーリングを有効にする場合 | ワークロードまたは名前空間に `autoscaling.datadoghq.com/profile` |  のラベルを付与 プロファイルを編集して管理対象の全ワークロードを更新するか、ラベルを変更してワークロードをプロファイル間で移動 |

#### 方法 A: Datadog UI {#path-a-datadog-ui}

最も手早く始めるには、Datadog UI の[Setup page][11]を使用します。ウィザードでは、クラスターの選択、Agent と権限の要件の確認、インストール方法の選択、スケーリングテンプレートの選択、デプロイという 5 つのステップを順に進めます。ウィザードで利用可能なテンプレート: 

- **コストの最適化**: 高い CPU 目標使用率、積極的なスケールダウン、最小のレプリカ数の下限。ステートレスでコストを重視するワークロードに最適です。
- **バランスの最適化**: 中程度の目標使用率、高速なスケールアップ、バランスの取れたスケールダウン。ほとんどのステートレスワークロードに最適です。
- **パフォーマンスの最適化**: 控えめな目標使用率、高速なスケールアップ、緩やかなスケールダウン、より高いレプリカ数の下限。ステートフルなサービスや重要なサービスに最適です。
- **カスタマイズ**: 上記のいずれかを基に、CPU の目標値、レプリカ数、安定化ウィンドウを調整します。

Setup ウィザードは、単一のワークロードでオートスケーリングを試す場合、推奨事項を実際に操作して確認する場合、または少数のワークロードを導入する場合に適しています。(`Workload Scaling Write` と `Autoscaling Manage` の権限が必要です。)

#### Path B: GitOps {#path-b-gitops}

ワークロードを対象とする `DatadogPodAutoscaler` カスタムリソースを定義し、`kubectl apply`、Helm、ArgoCD、Terraform、その他の GitOps ツールなど、Kubernetes マニフェストのデプロイにすでに使用しているツールで適用します。マニフェストの作成方法は、提供方法に関係なく同じです。コストの最適化、バランスの取れたスケーリング、垂直方向のみのリサイズ、カスタムクエリによる水平スケーリングに対応した、すぐに編集できるひな形については、以下の [構成例](#example-datadogpodautoscaler-configurations) を参照します。[UI](ユーザーインターフェース) に表示されないオプションを含め、マニフェストのフィールドとオプションの完全なリファレンスについては、[DatadogPodAutoscaler マニフェストリファレンス][15] を参照します。

ツール固有のガイドについては、以下を参照します。

- [ArgoCD で DatadogPodAutoscaler を管理する][12]
- [Terraform で DatadogPodAutoscaler を管理する][13]

### DatadogPodAutoscaler の構成例{#example-datadogpodautoscaler-configurations}

以下の例は、さまざまなスケーリング戦略に対する一般的な `DatadogPodAutoscaler` 構成を示しています。これらを出発点として使用し、ワークロードの要件に合わせて値を調整します。UI でテンプレートを選択したい場合は、上記の [[Path A](パス A)](#path-a-datadog-ui-setup-wizard) に従います。ここに示されていないマニフェストのフィールドとオプションの全範囲については、[DatadogPodAutoscaler マニフェストリファレンス][15] を参照します。

{{< tabs >}}
{{% tab "コストの最適化" %}}

負荷が低下したときにコントローラーが迅速に容量を減らす必要がある、ステートレスでコストを重視するワークロードには、このテンプレートを選択します。このテンプレートの特徴は、高い CPU 使用率目標 (85%) と、積極的なスケールダウンルール、および最小 1 レプリカの組み合わせです。

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        scaleDown:
            rules:
                # Aggressive: allow 50% reduction every 2 minutes
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 300
        scaleUp:
            rules:
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 190
        update:
            strategy: Auto
    constraints:
        maxReplicas: 100
        # Allow scaling down to 1 replica for maximum savings
        minReplicas: 1
    objectives:
        # High utilization target to maximize cost efficiency
        - type: PodResource
          podResource:
            name: cpu
            value:
                type: Utilization
                utilization: 85
```

{{% /tab %}}
{{% tab "バランスの最適化" %}}

可用性を犠牲にせずにコストを削減したい場合は、このテンプレートを選択します。これは、ほとんどのステートレスワークロードにとって妥当なデフォルト設定です。このテンプレートの特徴は、中程度の CPU 使用率目標 (70%) と、控えめなスケールダウン、および最小 2 レプリカの組み合わせです。コントローラーは容量を迅速に追加しますが、減らすときはゆっくりと行います。

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        scaleDown:
            rules:
                # Conservative: allow only 20% reduction every 20 minutes
                - periodSeconds: 1200
                  type: Percent
                  value: 20
            stabilizationWindowSeconds: 600
        scaleUp:
            rules:
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 130
        update:
            strategy: Auto
    constraints:
        maxReplicas: 100
        # Maintain at least 2 replicas for availability
        minReplicas: 2
    objectives:
        # Moderate utilization target balances cost and performance
        - type: PodResource
          podResource:
            name: cpu
            value:
                type: Utilization
                utilization: 70
```

{{% /tab %}}
{{% tab "CPU とメモリの垂直スケーリング" %}}

ワークロードを水平方向にスケーリングできない場合、またはレプリカ数を変更せずにライトサイジングだけを行いたい場合は、このテンプレートを選択します。一般的なケースとしては、シングルトンサービス、ステートフルワークロード、リーダー選出コンポーネントなどがあります。このテンプレートの特徴は `scaleDown.strategy: Disabled` と `scaleUp.strategy: Disabled` の設定で、`update.strategy: Auto` のみが CPU とメモリの推奨事項を適用します。

デフォルトでは、コントローラーはロールアウト (ポッドの退避と再作成) をトリガーして、垂直方向の推奨事項を適用します。Cluster Agent **7.78+** は **インプレースポッドリサイズ** もサポートしており、ポッドを再起動せずに CPU とメモリのリクエストと制限を更新します。`applyPolicy.update.strategy: Auto` (デフォルト) を使用すると、クラスターが対応している場合はコントローラーがポッドをインプレースでリサイズし、対応していない場合はロールアウトに切り替えます。ロールアウトによる垂直スケーリングを強制するには、`applyPolicy.update.strategy: TriggerRollout` を設定します。有効化、Kubernetes の要件、および動作については、[インプレース垂直スケーリング](#in-place-vertical-scaling) を参照します。

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        # Horizontal scaling disabled; only vertical resizing
        scaleDown:
            strategy: Disabled
        scaleUp:
            strategy: Disabled
        update:
            strategy: Auto
    constraints:
        maxReplicas: 100
```

{{% /tab %}}
{{% tab "水平カスタムクエリ" %}}

CPU とメモリが適切なスケーリング指標ではない場合は、このテンプレートを選択します。例としては、バックログの深さに基づいてスケーリングするキューワーカーや、リクエストのレイテンシに基づいてスケーリングする API サービスなどがあります。このテンプレートの特徴は `objectives` ブロックで、使用率のパーセンテージではなく、Datadog のメトリッククエリと `AbsoluteValue` 目標を参照します。サンプルクエリを、ワークロードに合うクエリに置き換えます。

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscaler
metadata:
    name: <WORKLOAD_NAME>
    namespace: <NAMESPACE>
spec:
    targetRef:
        apiVersion: apps/v1
        kind: Deployment
        name: <WORKLOAD_NAME>
    owner: Local
    applyPolicy:
        mode: Apply
        scaleDown:
            rules:
                - periodSeconds: 1200
                  type: Percent
                  value: 20
            stabilizationWindowSeconds: 600
        scaleUp:
            rules:
                - periodSeconds: 120
                  type: Percent
                  value: 50
            stabilizationWindowSeconds: 130
        # Vertical updates disabled, horizontal only
        update:
            strategy: Disabled
    constraints:
        maxReplicas: 100
        minReplicas: 2
    objectives:
        - type: CustomQuery
          customQuery:
            # Replace with your own Datadog metric query
            request:
                formula: usage
                queries:
                    - name: usage
                      source: Metrics
                      metrics:
                        query: avg:redis.info.latency_ms{kube_cluster_name:<CLUSTER_NAME>,kube_namespace:<NAMESPACE>,kube_deployment:<WORKLOAD_NAME>}
            value:
                type: AbsoluteValue
                absoluteValue: 500M
            window: 5m0s
    fallback:
        horizontal:
            # With custom queries, local fallback is not activated by default
            enabled: false
            # Direction can be ScaleUp, ScaleDown or All
            direction: ScaleUp
            # When using custom queries, a CPU or Memory fallback objective is required
            objectives:
                - type: PodResource
                  podResource:
                    name: cpu
                    value:
                        type: Utilization
                        utilization: 70
            triggers:
                staleRecommendationThresholdSeconds: 600
```

{{% /tab %}}
{{< /tabs >}}

上記の例は、最も一般的な戦略を網羅しています。マニフェストでは、テンプレートに示されていない以下の追加オプションもサポートしています。

- **CPUの適正化**（メモリ（`constraints.containers[].controlledResources`）の適正化に加えて）。ワークロードが水平スケーリングと垂直スケーリングを組み合わせる場合、垂直スケーリングの推奨事項はデフォルトでメモリのみを対象とします。
- **バースト可能モード** (`spec.options.burstable`) により、CPU リクエストを適正化しつつ、負荷が急増するワークロードの CPU 制限を解除します。
- **コンテナごとの境界**（`minAllowed`および`maxAllowed`）、リクエストのみの適正化（`controlledValues: RequestsOnly`）、および水平スケーリングでのコンテナごとの対象指定（`ContainerResource`目標）。

フィールドの完全なリファレンスについては、[DatadogPodAutoscalerマニフェストリファレンス][15]を参照してください。

### クラスタープロファイル {#cluster-profiles}

`DatadogPodAutoscalerClusterProfile`は、`DatadogPodAutoscaler`テンプレートを保持するクラスタースコープのリソースです。Cluster Agentは、`Deployment`およびArgo `Rollout`リソース（およびそれらを含む名前空間）で`autoscaling.datadoghq.com/profile`ラベルを監視し、一致するすべてのワークロードに対して管理対象の`DatadogPodAutoscaler`を作成します。1 つのプロファイルを多くのワークロードに適用できますが、1 つのワークロードに対応する `DatadogPodAutoscaler` は引き続き 1 つです。

クラスタープロファイルとワークロードレベルのラベルには、Datadog Cluster Agent 7.78.0以降が必要です。名前空間レベルのアクティベーション（名前空間にラベルを付けて、その中のサポートされているすべてのワークロードをプロファイルにオプトインさせる）には、Datadog Cluster Agent 7.79.0以降が必要です。Argo Rolloutのアクティベーションには、Datadog Cluster Agent 7.80.0以降が必要です。古いCluster Agentはプロファイルラベルを無視します。

#### 組み込みプロファイル {#built-in-profiles}

Cluster Agentには3つの組み込みプロファイルが付属しており、起動時にそれらを再作成するため、これらを使用するためにCRD YAMLをコミットする必要はありません。これらの名前は予約されています。

| プロファイル | CPU使用率目標 | 最小レプリカ数 | 動作プロファイル |
|---|---|---|---|
| `datadog-optimize-cost` | 85% | 1 | 高いCPU使用率目標、積極的なスケールダウン、最も低いレプリカ数の下限。ステートレスでコストを重視するワークロードに最適です。|
| `datadog-optimize-balance` | 70% | 2 | 中程度の利用率目標、高速なスケールアップ、バランスの取れたスケールダウン。ほとんどのステートレスワークロードに最適です。|
| `datadog-optimize-performance` | 60% | 3 | 保守的な利用率目標、高速なスケールアップ、低速なスケールダウン、より高いレプリカの下限。ステートフルなサービスや重要なサービスに最適です。|

単一のワークロードでプロファイルを有効にするには、ワークロードの `metadata.labels` にラベルを追加します: 

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web-app
  namespace: production
  labels:
    autoscaling.datadoghq.com/profile: datadog-optimize-balance
spec:
  # ...rest of the Deployment spec
```

Argo Rolloutsは、同じワークロードレベルのラベルを使用します。`Rollout` リソース自体にラベルを付けます: 

```yaml
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: web-app
  namespace: production
  labels:
    autoscaling.datadoghq.com/profile: datadog-optimize-balance
spec:
  # ...rest of the Rollout spec
```

名前空間内のサポートされているすべてのワークロードでプロファイルを有効にするには、代わりに名前空間にラベルを付けます (Cluster Agent 7.79.0 以降が必要です): 

```yaml
apiVersion: v1
kind: Namespace
metadata:
  name: production
  labels:
    autoscaling.datadoghq.com/profile: datadog-optimize-balance
```

#### カスタムプロファイル{#custom-profiles}

組み込みプロファイルがスケーリングポリシーと一致しない場合は、`DatadogPodAutoscalerClusterProfile`を作成します。プロファイルはクラスタースコープであるため、`--namespace`フラグなしで適用します（または、設定リポジトリのクラスターレベルレイヤーに配置します）。

```yaml
apiVersion: datadoghq.com/v1alpha2
kind: DatadogPodAutoscalerClusterProfile
metadata:
  name: cost-optimized-strict-floor
spec:
  template:
    applyPolicy:
      mode: Apply
      scaleUp:
        stabilizationWindowSeconds: 190
        rules:
          - type: Percent
            value: 50
            periodSeconds: 120
      scaleDown:
        stabilizationWindowSeconds: 300
        rules:
          - type: Percent
            value: 50
            periodSeconds: 120
    constraints:
      minReplicas: 1
    objectives:
      - type: PodResource
        podResource:
          name: cpu
          value:
            type: Utilization
            utilization: 85
```

ワークロードまたは名前空間から、同じラベルを使用してカスタムプロファイルを指定します: 

```yaml
metadata:
  labels:
    autoscaling.datadoghq.com/profile: cost-optimized-strict-floor
```

テンプレート本体には、`targetRef` を除き、`DatadogPodAutoscaler` の spec と同じフィールドを指定できます (一致する各ワークロードについては Cluster Agent が自動的に入力します)。`spec.template` の下に配置できるフィールドの全範囲については、上記の [設定例](#example-datadogpodautoscaler-configurations) を参照します。

#### 有効化の優先順位{#activation-precedence}

Cluster Agent 7.79.0以降では、名前空間レベルの有効化、`excluded`によるオプトアウト、およびそれらの間の優先順位のルールが追加されています。Cluster Agent 7.78.0 では、ワークロードレベルのラベルのみが読み取られます。名前空間または`excluded`の値に関係する以下のルールは適用されません。

- **ワークロードラベルは、名前空間ラベルよりも優先されます。**名前空間に`autoscaling.datadoghq.com/profile=ns-profile`というラベルが付けられ、その中のワークロードに`autoscaling.datadoghq.com/profile=workload-profile`というラベルが付けられている場合、ワークロードは`workload-profile`を使用します。
- **`excluded`でオプトアウトします。**名前空間にラベルが付けられているときにワークロードを除外するには、ワークロードに`autoscaling.datadoghq.com/profile: excluded`を設定します。これは、他のワークロードはオプトインされている名前空間内で、ステートフルまたは重要なワークロードを除外する際に役立ちます。

  ```yaml
  apiVersion: apps/v1
  kind: Deployment
  metadata:
    name: payments-api
    namespace: production
    labels:
      autoscaling.datadoghq.com/profile: excluded
  ```

- **不明なプロファイル名は無視されます。**ワークロードまたは名前空間が存在しないプロファイルを参照している場合、Cluster Agent は管理対象の `DatadogPodAutoscaler` を作成せず、エラーも報告しません。調整プロセスは、その名前のプロファイルが作成されるとすぐに割り当てを認識します。
- **調整は自動的に行われます。**ラベルの追加、変更、削除は、数秒以内に管理対象の`DatadogPodAutoscaler`に反映されます。

#### サポートされているワークロードの種類{#supported-workload-kinds}

プロファイルの有効化は、`Deployment`およびArgo `Rollout`をサポートしています。

**注**: Argo Rollouts を使用する場合は、Cluster Agent を起動する前に Argo Rollouts CRD(カスタムリソース定義)をインストールしてください。プロファイルのサポートに必要な CRD の検出は Cluster Agent の起動時に行われるため、後から CRD をインストールした場合は Cluster Agent を再起動します。

### 推奨事項を手動でデプロイする{#deploy-recommendations-manually}

オートスケーリングを有効にせずに Datadog の推奨事項を利用したい場合は、一度だけ手動で適用できます。Kubernetes デプロイメントのリソースを設定する際は、スケーリングの推奨事項で提案された値を使用します。{{< ui >}}Export Recommendation{{< /ui >}}をクリックして、生成された`kubectl patch`コマンドを表示することもできます。Datadogは推奨事項の更新を継続しますが、クラスターへの変更は再適用したときにのみ反映されます。

## ワークロードを大規模に管理する{#manage-workloads-at-scale}

ワークロードがオートスケールされた後、2 日目以降の運用は、`DatadogPodAutoscaler` リソースと Datadog UI を組み合わせて管理されます。

- **スケーリングテンプレートを変更します。**ワークロードの `DatadogPodAutoscaler` 仕様(CPU(中央処理装置)の目標値、レプリカ数の上下限、スケールアップとスケールダウンのルール)を直接編集するか、[Workload Scaling list view][8](ワークロードスケーリングのリストビュー)から別のテンプレートを選択します。変更は次回の調整時に反映されます。
- **リソースを削除せずにオートスケーリングを一時停止します。**`applyPolicy.mode: Preview`を設定すると、コントローラーによる適用を防ぎつつ、`.status`で推奨事項を表示し続けることができます。これは、評価中に HPA(Horizontal Pod Autoscaler)や VPA(Vertical Pod Autoscaler)と並行して実行する場合に役立ちます。
- **ロールアウトを監視します。**[Workload Scaling list view](ワークロードスケーリングのリストビュー)には、各ワークロードの推奨事項の現在の状態、最後に適用されたアクション、調整エラーが表示されます。
- **オートスケーリングを適切に削除します。**`DatadogPodAutoscaler`リソースを削除して、オートスケーリングを停止します。既存のポッドリソースは、次回のロールアウトまで最後に適用された値のままとなり、ロールアウト時にワークロードは親コントローラーが指定する値に戻ります。

## リファレンス{#reference}

### 垂直スケーリングの推奨事項の計算方法{#how-vertical-recommendations-are-calculated}

Datadog は、過去 8 日間のコンテナ使用履歴データを分析することで、CPU とメモリの垂直スケーリングの推奨事項を計算します。各リソースに使用される手法は、そのリソースの要求値が制限値と等しいかどうかによって異なり、[Kubernetes Quality of Service (QoS) class][14]の概念を反映しています。CPU とメモリは個別に評価されるため、ワークロードでは CPU に Burstable 方式、メモリに Guaranteed 方式を使用することも、その逆も可能です。

#### メモリの推奨事項{#memory-recommendations}

**Burstable**(メモリ要求値がメモリ制限値より低い場合):

| | 計算方法|
|---|---|
| **要求値の推奨値** | 過去 8 日間のメモリ使用量の **p95** に基づき、最近の使用パターンを優先するために古いサンプルには減衰重みを適用します。その後、**10%の安全マージン**が追加されます。|
| **制限値の推奨値** | 過去 8 日間に観測された **メモリ使用量の最大ピーク** に基づきます。その後、**5%の安全マージン**が追加されます。|

**Guaranteed**(メモリ要求値がメモリ制限値と等しい場合):

| | 計算方法|
|---|---|
| **要求値と制限値の推奨値** | 過去 8 日間に観測された **メモリ使用量の最大ピーク** に基づきます。**5%の安全マージン**が追加されます。**OOM Kill**(メモリ不足による強制終了)が検出された場合、将来のメモリ不足を防ぐために、さらに **20%の上乗せ** が適用されます。|

**注:** 過去 8 日間の対象期間中に存在したいずれかのコンテナで記録された、最も高いメモリ使用量をピークメモリとして追跡します。これは、対象期間より前に起動したコンテナでも、そのピーク使用量(起動時など)が推奨値に反映されることを意味します。

#### CPU の推奨値{#cpu-recommendations}

**Burstable**(CPU 要求値が CPU 制限値より低い場合):

| | 計算方法|
|---|---|
| **要求値の推奨値** | 過去 8 日間の CPU 使用量の現在の要求値に対する比率の **p90** に基づき、最近の使用パターンを優先するために古いサンプルには減衰重みを適用します。その後、**10%の安全マージン**が追加されます。|
| **制限値の推奨値** | 過去 8 日間の CPU 使用量の現在の要求値に対する比率の **p95** に基づきます。その後、**5%の安全マージン**が追加されます。算出された要求値の推奨値が制限値の推奨値を超えた場合、その要求値が両方に使用されます。|

**Guaranteed**(CPU 要求値が CPU 制限値と等しい場合):

| | 計算方法|
|---|---|
| **要求値と制限値の推奨値** | 過去 8 日間の CPU 使用量の現在の要求値に対する比率の **p95** に基づきます。その後、**5%の安全マージン**が追加されます。|

#### OOM Kill の処理{#oom-kill-handling}
Datadog の垂直オートスケーリングによって管理されているポッドでメモリ不足による強制終了(OOM Kill)が発生した場合、対応するコンテナのメモリ制限値の推奨値が 20% 引き上げられます。この変更により、設定に応じて、新しいポッドのロールアウトまたは [インプレース垂直スケーリング](#in-place-vertical-scaling) によってポッドが更新されます。更新されたポッドで OOM Kill が再び発生するたびに、ワークロードが安定するまでこの変更が再適用され、メモリ不足による障害が繰り返される可能性を減らします。`spec.options.outOfMemory.bumpUpRatio` で比率を変更し、詳細は [DatadogPodAutoscaler マニフェストリファレンス][15] を参照します。

Datadog は、OOM Kill を最も確実に検出するため、推奨構成を使用して [OOM Kill][20] チェックを有効にすることを推奨します。これを有効にすると、Agent はポッドごとに報告される OOM Kill イベントをキャプチャできます。

このチェックを有効にしない場合、OOM Kill の検出は、Agent が終了状態のコンテナを*能動的に*キャプチャできるかどうかに依存します。ワークロードや OOM Kill の頻度によっては、Kubernetes が再起動するまでコンテナが終了状態に十分長くとどまらず、Agent がその状態を見逃す可能性があります。

この OOM Kill 処理では、チェックがタグのカーディナリティを `orchestrator` に設定して報告する必要があります。Datadog Agent `7.86.0` 以降では、OOM Kill チェックはデフォルトでこのカーディナリティを使用して実行されます。それより前のバージョンでは、[セットアップ](#setup)に示すように、構成でグローバルに設定できます。

### イベントをまとめない収集{#unbundled-event-collection}

Datadog は、Kubernetes イベントをまとめずに収集する設定を有効にすることを推奨します。これにより、類似する複数のイベントをまとめずに、ポッドと Datadog Pod Autoscaling の Kubernetes イベントをより細かい粒度で報告できます。

これは、ポッドの使用状況とスケーリングイベントを関連付ける Datadog Pod Autoscaling ページの可視化機能と併用すると、特に便利です。

### 主要な設計原則{#key-design-principles}

- **8 日間のルックバックウィンドウ**: すべての推奨値は過去 8 日間の使用状況データを考慮し、変化への追従性を保ちながら、週単位のトラフィックパターンを捉えるのに十分な履歴を利用します。
- **減衰する重み付け**: Burstable クラスのリクエストの推奨値(CPU(中央処理装置) またはメモリ)では、古いサンプルほど重みを小さくするため、推奨値は最近の使用状況の変化により速く適応します。
- **安全マージン**: すべての推奨値には、予期しない使用量の急増に備え、観測された使用量を 5～10% 上回るマージンが含まれます。
- **OOM Kill への対応**: OOM Kill が発生するとメモリ制限値を引き上げ(デフォルトでは 20%)、ワークロードが安定するまで以降の OOM Kill のたびに引き上げを繰り返すことで、メモリ不足による障害の再発を抑えます。
- **Guaranteed クラスの維持**: リソースのリクエスト値と制限値が等しい場合、Datadog は両方に対して、より保守的な制限値レベルの計算を使用し、推奨値によってリクエスト値と制限値の間に差が生じないようにします。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/remote_config
[2]: /ja/agent/remote_config/?tab=configurationyamlfile#enable-remote-configuration
[3]: https://helm.sh/
[4]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[5]: /ja/containers/kubernetes/distributions
[6]: https://app.datadoghq.com/orchestration/scaling/summary
[7]: https://app.datadoghq.com/orchestration/scaling/cluster
[8]: https://app.datadoghq.com/orchestration/scaling/workload
[9]: /ja/integrations/kubernetes_state_core/
[10]: https://www.datadoghq.com/product-preview/kubernetes-cluster-autoscaling/
[11]: https://app.datadoghq.com/orchestration/scaling/setup
[12]: /ja/containers/guide/manage-datadogpodautoscaler-with-argocd/
[13]: /ja/containers/guide/manage-datdadogpodautoscaler-with-terraform/
[14]: https://kubernetes.io/docs/concepts/workloads/pods/pod-qos/
[15]: /ja/containers/autoscaling/manifest/
[16]: https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/
[17]: https://kubernetes.io/docs/tasks/inject-data-application/environment-variable-expose-pod-information/
[18]: https://kubernetes.io/docs/tasks/configure-pod-container/resize-container-resources/#limitations
[19]: /ja/containers/cluster_agent/admission_controller/
[20]: /ja/integrations/oom_kill