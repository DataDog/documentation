---
aliases:
- /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/kubernetes
code_lang: kubernetes
code_lang_weight: 20
further_reading:
- link: /tracing/metrics/runtime_metrics/
  tag: ドキュメント
  text: ランタイムメトリクスの有効化
- link: /tracing/guide/init_resource_calc/
  tag: ドキュメント
  text: init コンテナのリソース使用量について学ぶ
- link: /tracing/guide/local_sdk_injection
  tag: ドキュメント
  text: ローカル SDK インジェクションによるアプリケーションのインスツルメント
- link: https://learn.datadoghq.com/courses/configuring-ssi-k8s
  tag: ラーニングセンター
  text: Kubernetes での Single Step Instrumentation の構成
title: Kubernetes での Single Step APM インスツルメンテーション
type: multi-code-lang
---
## 概要 {#overview}

APM (アプリケーションパフォーマンスモニタリング) 向けの Single Step Instrumentation (SSI) を使用して Datadog Agent をインストールし、Datadog SDK で Kubernetes アプリケーションを[インスツルメント][3]します。

{{< skill-callout
    title="エージェントを使用した APM のセットアップ"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## 要件 {#requirements}

- Kubernetes v1.20 以降。
- Datadog Operator のデプロイ用の[`Helm`][1]。
- Datadog Agent のインストール用の[`Kubectl` CLI][2]。
- [Single Step Instrumentation 互換性ガイド][36]に従って、環境の互換性を確認済み。


## アプリケーションで APM を有効にする {#enable-apm-on-your-applications}

<div class="alert alert-info">Single Step Instrumentation は、Datadog Agent がインストールされている名前空間内のアプリケーションをインスツルメントしません。アプリケーションを実行していない別の名前空間に Datadog Agent をインストールします。</div>

クラスター全体で Single Step Instrumentation を有効にすると、サポートされている言語で記述されたすべてのアプリケーションからトレースが自動的に送信されます。

**注:**特定の名前空間またはポッドのみをインスツルメントするには、[高度なオプション](#advanced-options)のワークロードターゲティングを参照します。

SSI を有効にするには、以下のコマンドを使用し、次の値を置き換えます。

- `<YOUR_DD_API_KEY>` を[Datadog API キー][40]に
- `<YOUR_CLUSTER_NAME>` をクラスター名に
- `<DATADOG_SITE>` を[Datadog サイト][43]に{{< region-param key="dd_site" code="true" >}}

この例では、`apm.instrumentation.enabled: true` で SSI を有効にし、`datadog` 名前空間を使用します。Agent が別の場所にインストールされている場合は、名前空間を置き換えます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. Datadog Operator をインストールし、API キーを保持するシークレットを作成します。

   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   helm install datadog-operator datadog/datadog-operator --namespace datadog --create-namespace
   kubectl create secret generic datadog-secret --from-literal api-key=<YOUR_DD_API_KEY> -n datadog
   ```

1. APM インスツルメンテーションを有効にする `datadog-agent.yaml` ファイルを作成します。

   ```yaml
   kind: "DatadogAgent"
   apiVersion: "datadoghq.com/v2alpha1"
   metadata:
     name: "datadog"
     namespace: "datadog"
   spec:
     global:
       clusterName: "<YOUR_CLUSTER_NAME>"
       site: "<DATADOG_SITE>"
       credentials:
         apiSecret:
           secretName: "datadog-secret"
           keyName: "api-key"
     features:
       apm:
         instrumentation:
           enabled: true
   ```

   最新版をインストールするのではなく、特定の SDK バージョンに固定するには、`ddTraceVersions` を含む `targets` ブロックを追加します。完全なスキーマについては、[特定のワークロードをターゲットにする](#target-specific-workloads)を参照します。

1. Agent をデプロイします: 

   ```shell
   kubectl apply -f datadog-agent.yaml
   ```

既存の Operator インストールを更新するには、SSI 設定を `datadog-agent.yaml` に追加し、`kubectl -n datadog apply -f datadog-agent.yaml` を使用して再適用します。

{{% /tab %}}
{{% tab "Helm" %}}

1. Datadog Helm リポジトリを追加し、`datadog` 名前空間を作成して、API キーを保持するシークレットを作成します: 

   ```shell
   helm repo add datadog https://helm.datadoghq.com
   helm repo update
   kubectl create namespace datadog
   kubectl -n datadog create secret generic datadog-secret --from-literal api-key=<YOUR_DD_API_KEY>
   ```

1. APM インスツルメンテーションを有効にする `datadog-values.yaml` ファイルを作成します: 

   ```yaml
   datadog:
     site: "<DATADOG_SITE>"
     clusterName: "<YOUR_CLUSTER_NAME>"
     apiKeyExistingSecret: "datadog-secret"
     apm:
       instrumentation:
         enabled: true
   ```

   最新版をインストールするのではなく、特定の SDK バージョンに固定するには、`ddTraceVersions` を含む `targets` ブロックを追加します。完全なスキーマについては、[特定のワークロードをターゲットにする](#target-specific-workloads)を参照します。

1. Agent をデプロイします: 

   ```shell
   helm install datadog-agent -f datadog-values.yaml datadog/datadog --namespace datadog
   ```

既存の Helm インストールを更新するには、SSI 設定を `datadog-values.yaml` に追加し、`helm upgrade -n datadog -f datadog-values.yaml <RELEASE_NAME> datadog/datadog` を実行します。

{{% /tab %}}
{{< /tabs >}}

Agent をデプロイした後、アプリケーションを再起動します。

<div class="alert alert-info">SSI により、インスツルメントされたアプリケーションの起動時間がわずかに長くなります。このオーバーヘッドがユースケースで許容できない場合は、<a href="/help/">Datadog Support</a> にお問い合わせください。</div>

### Datadog {#generate-the-configuration-from-datadog} からの設定の生成

UI から設定を生成するには、[[Install the Datadog Agent on Kubernetes][11]](Kubernetes への Datadog Agent のインストール) ページに移動し、画面の指示に従ってインストール方法と API キーを選択します。{{< ui >}}Configure `datadog-agent.yaml`{{< /ui >}} セクションで、{{< ui >}}Additional configuration{{< /ui >}} > {{< ui >}}Application Observability{{< /ui >}} に移動し、{{< ui >}}APM Instrumentation{{< /ui >}} をオンにします。次に、生成された設定ファイルを使用して Agent をデプロイします。

{{< img src="tracing/trace_collection/k8s-apm-instrumentation-toggle.jpg" alt="Datadog アプリを通じて Kubernetes に Datadog Agent をインストールするための設定ブロック" style="width:100%;" >}}

## インストールを検証する{#verify-the-installation}

1. Agent ポッドが実行されていることを確認します: 

   ```shell
   kubectl get pods -n datadog
   ```

1. Agent が正常であり、APM Agent が実行されていることを確認します。`<AGENT_POD>` をノード Agent ポッドの名前に置き換えます: 

   ```shell
   kubectl exec <AGENT_POD> -n datadog -- agent status
   ```

   出力の **APM Agent** セクションを確認します。

1. インジェクションがインスツルメントされたアプリケーションポッドに到達したことを確認します。`<APP_POD>` と `<APP_NAMESPACE>` を、アプリケーションポッドの名前とその名前空間に置き換えます: 

   ```shell
   kubectl get pod <APP_POD> -n <APP_NAMESPACE> -o jsonpath='{.spec.initContainers[*].name}'
   ```

   出力には、`datadog-init-apm-inject` と、インスツルメントされた各言語に対応する `datadog-lib-<language>-init` コンテナが含まれます。

1. アプリケーションがトラフィックを受信した後、サービスが[APM Services][42]ページに表示されることを確認します。数分以内に表示されない場合は、[SSI トラブルシューティングガイド][35]に従います。

## 統合サービスタグの設定 {#configure-unified-service-tags}

統合サービスタグ (UST: Unified Service Tag) は、トレース、メトリクス、ログ全体に一貫したタグを適用し、オブザーバビリティデータのナビゲーションと相関付けを容易にします。UST は、自動ラベル抽出 (推奨)、`ddTraceConfigs` を使用した明示的な設定、またはデプロイメントマニフェストを通じて設定できます。

<div class="alert alert-warning">
<a href="/agent/remote_config/">Remote Configuration</a> を使用している場合、<a href="#recommended-configure-usts-through-automatic-label-extraction">自動ラベル抽出</a> は使用できません。次を使用して <a href="#configure-usts-explicitly-with-ddtraceconfigs">UST を明示的に設定する</a>必要があります <code>ddTraceConfigs</code>.
</div>

### (推奨) 自動ラベル抽出による UST の設定 {#recommended-configure-usts-through-automatic-label-extraction}

SSI を使用すると、個々のデプロイメントを変更することなく、ポッドのラベルとメタデータから UST 値を自動的に抽出できます。これを行うには、`kubernetesResourcesLabelsAsTags` を設定して、既存の Kubernetes ラベルを Datadog サービスタグにマッピングします。

**注:**この方法は Remote Configuration と互換性がありません。Remote Configuration を使用している場合は、[ddTraceConfigs を使用した UST の明示的な設定](#configure-usts-explicitly-with-ddtraceconfigs)を参照します。

#### 前提条件 {#prerequisites}

| コンポーネント | 最小バージョン |
|-----------|------------------|
| `datadog-agent` | 7.69        |
| `datadog-operator` | 1.16.0   |
| `datadog-helm-chart` | 3.120.0 |

#### 構成 {#configuration}

以下の例の `app.kubernetes.io/name` を、サービス名を含む任意のラベル (例: `service.kubernetes.io/name` や `component`) に置き換えます。この方法で複数のラベルを設定できます。

```yaml
datadog:
  # Automatically extract service names from Kubernetes labels
  kubernetesResourcesLabelsAsTags:
    pods:
      app.kubernetes.io/name: service     # Modern Kubernetes label
    deployments.apps:
      app.kubernetes.io/name: service
    replicasets.apps:
      app.kubernetes.io/name: service

  # Set environment globally for the entire cluster
  tags:
    - "env:production"

  apm:
    instrumentation:
      enabled: true
```

この設定により、Datadog は、このラベルを含むインスツルメントされたワークロードに対して、`app.kubernetes.io/name` ラベルの値を使用して `service` タグを自動的に設定します。

### ddTraceConfigs を使用した UST の明示的な設定 {#configure-usts-explicitly-with-ddtraceconfigs}

ほとんどの場合、自動設定で十分です。ただし、特定のワークロードの設定を細かく制御する必要がある場合は、`ddTraceConfigs` を使用してラベルをサービス構成に明示的にマッピングします: 

```yaml
datadog:
  kubernetesResourcesLabelsAsTags:
    pods:
      app.kubernetes.io/name: service
    deployments.apps:
      app.kubernetes.io/name: service

  # Set environment globally for the entire cluster
  tags:
    - "env:production"

  apm:
    instrumentation:
      enabled: true
      targets:
        - name: frontend-services
          podSelector:
            matchLabels:
              tier: frontend
          ddTraceConfigs:
            - name: DD_SERVICE       # Explicitly override service name
              valueFrom:
                fieldRef:
                  fieldPath: metadata.labels['app.kubernetes.io/name']
            # DD_ENV inherited from cluster-level tags above
            # DD_VERSION automatically extracted from image tags
```


### デプロイメントマニフェストでの UST の設定 {#configure-usts-in-deployment-manifests}

UST 抽出に適したラベルを使用していないセットアップの場合は、環境変数を使用してデプロイメントマニフェストで直接 UST を設定できます。このアプローチでは各デプロイメントを個別に変更する必要がありますが、きめ細かな制御が可能です。

詳細な手順については、[Kubernetes サービスでの UST の設定][5]を参照します。

## SDK 依存の製品と機能の有効化 {#enable-sdk-dependent-products-and-features}

SSI が Datadog SDK をアプリケーションにロードし、分散トレーシングを有効にした後、SDK に依存する追加製品を設定できます: 

{{< ssi-products >}}

以下のセットアップ方法のいずれかを使用します: 

- **[Agent のターゲティングルールで設定](?tab=targetingrulesv764#target-specific-workloads)**: 

  Agent で構成されたターゲットで `ddTraceConfigs` を使用して、名前空間またはポッドのグループに対して製品を有効にします。

- **[環境変数の設定][7]**: 

  アプリケーション構成で環境変数を直接設定して、製品を有効にします。

## 高度なオプション {#advanced-options}

以下の高度なオプションを使用して、環境における Single Step Instrumentation の動作をカスタマイズします。これらの設定はオプションであり、通常は特殊なセットアップでのみ必要となります。

### インジェクションモードの構成 {#configure-injection-modes}

SSI は複数のインジェクションモードをサポートしており、これらのモードによって、インジェクターと APM ライブラリファイルをアプリケーションコンテナに配信する方法を制御します。通常、この設定を手動で構成する必要はありません。ポッドの起動が大幅に遅れる場合や、ポッドの初期化中にリソース使用量 (CPU、メモリ) が予想を上回る場合は、この設定の調整を検討してください。インジェクターの仕組みの詳細については、[Injector Behavior with Single Step Instrumentation][41] を参照してください。


| モード | 説明 | 要件 |
|------|-------------|--------------|
| `auto` | **デフォルト。**Cluster Agent が、クラスターとワークロードに最適なインジェクションモードを選択します。選択ロジックは、Agent のバージョンによって変わる場合があります。| Agent 7.76.0 以降 |
| `init_container` | init コンテナを使用して、インジェクターと APM ライブラリファイルをアプリケーションコンテナにコピーします。| Helm Chart または Datadog Operator でデプロイされた Agent |
| `csi` | [Datadog CSI driver][37] を使用して、インジェクターと APM ライブラリファイルをマウントします。init コンテナモードと比較して、ポッドの起動時間を短縮します。| Agent 7.76.0 以降、CSI ドライバー 1.2.0 以降、Helm Chart 3.178.1 以降、または Datadog Operator 1.25.0 以降 |
| `image_volume` | **プレビュー版**インジェクターと APM ライブラリイメージを、Kubernetes の [イメージボリューム][44] としてアプリケーションコンテナに直接マウントします。init コンテナが `/etc/ld.so.preload` ファイルを書き込みます。CSI ドライバーは不要です。| Agent 7.77.0 以降、Kubernetes 1.33 以降 (Kubernetes 1.33 と 1.34 では `ImageVolume` 機能ゲートを有効にします)、イメージボリュームをサポートするコンテナランタイム、Helm Chart 3.176.0 以降、または Datadog Operator 1.25.0 以降 |

`csi` モードを使用する前に、Datadog CSI ドライバーをインストールして有効にします。Helm でデプロイする場合は、`datadog-values.yaml` で `datadog.csi.enabled: true` も設定します。Datadog Operator でデプロイする場合は、`datadog-agent.yaml` で `spec.global.csi.enabled: true` を設定します。インストール手順や GKE Autopilot などの環境固有の要件については、[CSI ドライバーのドキュメント][37] を参照してください。`auto` モードでは、Cluster Agent は CSI ドライバーがインストールされており、クラスターで安全に使用できる場合にのみ選択します。

`auto`モードは `image_volume` を選択しません。`image_volume` を使用するには、明示的に設定します。クラスターで Kubernetes 1.33 より前のバージョンを実行している場合、Cluster Agent は `image_volume` モードを使用するポッドをインスツルメントしません。

#### インジェクションモードのグローバル設定 {#configure-injection-mode-globally}

{{< tabs >}}
{{% tab "Helm" %}}

クラスター全体のインジェクションモードを設定するには、`datadog-values.yaml` に `injectionMode` を追加します: 

```yaml
datadog:
  apm:
    instrumentation:
      injectionMode: <mode>
```

サポートされている値: `auto` (デフォルト)、`init_container`、`csi`、`image_volume`。

{{% /tab %}}
{{% tab "Datadog Operator" %}}

クラスター全体のインジェクションモードを設定するには、`datadog-agent.yaml` に `injectionMode` を追加します: 

```yaml
spec:
  features:
    apm:
      instrumentation:
        injectionMode: <mode>
```

サポートされている値: `auto` (デフォルト)、`init_container`、`csi`、`image_volume`。

Datadog Operator 1.25.0 より前のバージョンを使用している場合は、[ポッドアノテーション](#configure-injection-mode-per-pod)を使用して、特定のポッドのインジェクションモードを上書きします。

{{% /tab %}}
{{< /tabs >}}

#### ポッドごとのインジェクションモードの設定 {#configure-injection-mode-per-pod}

特定のポッドのインジェクションモードを上書きするには、ポッド仕様に次のアノテーションを追加します。

```yaml
metadata:
  annotations:
    admission.datadoghq.com/apm-inject.injection-mode: "<mode>"
```

サポートされている値: `auto`、`init_container`、`csi`、`image_volume`。

### 特定のワークロードの指定 {#target-specific-workloads}

デフォルトでは、SSI はクラスター内のすべての名前空間にあるすべてのサービスをインスツルメントします。どのワークロードをインスツルメントするかを絞り込むには、Datadog でインスツルメンテーションルールを定義するか、Agent の構成または `DatadogInstrumentation` リソースを使用して対象を設定します。Datadog のインスツルメンテーションルールを使用すると、Agent の構成を変更せずに、一致するポッドのインスツルメンテーションを許可またはブロックできます。利用可能な方法は、Agent または Cluster Agent のバージョンによって異なります。

{{< tabs >}}
{{% tab "Datadog のインスツルメンテーションルール (v7.84.2 以降)" %}}

<div class="alert alert-info">Kubernetes のインスツルメンテーションルールはプレビュー版です。<a href="https://www.datadoghq.com/product-preview/instrumentation-rules-kubernetes/">アクセスを申請する。</a></div>

{{< site-region region="gov" >}}
<div class="alert alert-warning">インスツルメンテーションルールは、選択した <a href="/getting_started/site">Datadog サイト</a> ではサポートされていません ({{< region-param key="dd_site_name" >}}).</div>
{{< /site-region >}}

各インスツルメンテーションルールは、名前空間またはポッドの属性を照合し、一致するポッドに対してインスツルメンテーションを許可またはブロックします。ルールをすべての対象クラスターにデプロイすることも、適用範囲を 1 つ以上の [クラスターグループ](#create-cluster-groups) に限定することもできます。

インスツルメンテーションルールを表示・管理するには、{{< ui >}}APM{{< /ui >}} > {{< ui >}}Instrument a Service{{< /ui >}} > [{{< ui >}}Instrumentation Rules{{< /ui >}}][102] に移動し、ページタイトルのドロップダウンから {{< ui >}}Kubernetes{{< /ui >}} を選択します。

{{< img src="tracing/trace_collection/apm-instrumentation-rules-for-kubernetes.png" alt="Kubernetes が選択された [APM Instrumentation Rules](APM インスツルメンテーションルール) ページ。インスツルメンテーションルールの一覧は空で、その上に [Default Behavior](デフォルトの動作)、[Clusters in Scope](対象クラスター)、[Deployment Status](デプロイステータス) のカードが表示されています。" style="width:100%;" >}}

#### インスツルメンテーションルールの前提条件 {#prerequisites-for-instrumentation-rules}

- **Cluster Agent**: 各クラスターで v7.84.2 以降を使用し、[リモート構成][101] が有効であること。これらの要件を満たすクラスターは、インスツルメンテーションルールの対象となります。
- **権限**: インスツルメンテーションルールとクラスターグループの作成および管理に必要な **APM Workload Selection Write** [権限][103]。

#### デフォルトの動作の設定 {#set-the-default-behavior}

デフォルトの動作は、Datadog でインスツルメンテーションルールを使用するときに、Agent の構成 (`targets` と `enabledNamespaces`) で設定したワークロードの対象指定が引き続き適用されるかどうかを制御します。デフォルトの動作に関係なく、一部のポッドはインスツルメンテーションから除外され、他の対象指定方法がインスツルメンテーションルールより優先される場合があります。[インスツルメンテーションルールの例外](#exceptions-to-instrumentation-rules)と [構成の優先順位](#configuration-precedence)のセクションを参照してください。

<div class="alert alert-warning">SSIがクラスター全体で有効になっている場合、その設定なしで <code>targets</code>、ルールを作成する前にデフォルトの動作を [<strong>Allow everything else</strong>](その他すべてを許可) に設定します。そうしないと、最初のルールによってクラスター全体のインスツルメンテーションが無効になり、ルールに一致しないポッドはインスツルメントされなくなります。</div>

1. [Instrumentation Rules][102] ページで、{{< ui >}}Default Behavior{{< /ui >}} カードに移動し、{{< ui >}}Edit{{< /ui >}} をクリックします。
1. 以下のオプションのいずれかを選択します: 
   - {{< ui >}}No default{{< /ui >}} (初期設定): Agent の構成で設定したワークロードの対象指定は引き続き適用されますが、Datadog で定義したルールによって上書きされる場合があります。ルールにもエージェント設定にも一致しないポッドは、インストルメンテーションされません。
   - {{< ui >}}Block everything else{{< /ui >}}: Agent 設定でのワークロードターゲティングは無視されます。許可ルールに一致しないポッドは、インストルメンテーションされません。
   - {{< ui >}}Allow everything else{{< /ui >}}: Agent 設定でのワークロードターゲティングは無視されます。ブロックルールに一致しないポッドは、インストルメンテーションされます。
1. {{< ui >}}Save{{< /ui >}}をクリックします。

{{< img src="tracing/trace_collection/k8s-default-behavior.png" alt="Kubernetes のデフォルト動作オプション: [No default](デフォルトなし)、[Block everything else](その他すべてをブロック)、[Allow everything else](その他すべてを許可)" style="width:50%;" >}}

#### クラスターグループを作成{#create-cluster-groups}

クラスターグループは、インストルメンテーションルールでターゲットにできるKubernetesクラスターの再利用可能なコレクションです。

クラスターグループを作成するには: 

1. [Instrumentation Rules][102] ページで、{{< ui >}}Clusters in Scope{{< /ui >}} カードに移動し、{{< ui >}}Manage cluster groups{{< /ui >}} をクリックします。
1.  {{< ui >}}New Cluster Group{{< /ui >}} をクリックし、グループ名を入力します。
1.  {{< ui >}}Add Clusters{{< /ui >}} をクリックし、追加するクラスターを検索して選択します。

   <div class="alert alert-info">クラスターグループは静的です。新しいクラスターは、既存のグループに自動的には追加されません。その代わり、グループに追加するまで <strong>[All clusters]</strong> グループに表示されます。1 つのクラスターは複数のグループに属することができます。</div>

   {{< img src="tracing/trace_collection/k8s-add-clusters.png" alt="新しいクラスターグループフォーム。[Add Clusters] リストで 4 つのクラスターのうち 2 つが選択されています。" style="width:80%;" >}}

1.  {{< ui >}}Save Group{{< /ui >}} をクリックします。

Datadog は {{< ui >}}All clusters{{< /ui >}} グループを自動的に維持します。これには、他のグループに属していない対象クラスターが一覧表示されるため、どのクラスターをグループ化する必要があるかを確認できます。そのクラスターリストは編集できません。

クラスターグループを削除すると、Datadog はそのグループのルールを削除し、Cluster Agent は次にリモート構成をポーリングしたときに、それらのルールの適用を停止します。

クラスターグループの順序を変更するには、グループリストでグループのハンドルをドラッグします。グループの順序は、[インストルメンテーションルールの評価方法](#how-instrumentation-rules-are-evaluated)に影響します。

{{< img src="tracing/trace_collection/k8s-cluster-groups.png" alt="Kubernetes の [Cluster Groups] ページ。Canary グループが [All clusters] グループの上に配置され、[All clusters] グループ内のクラスターが一覧表示されています。" style="width:100%;" >}}

#### インストルメンテーションルールの作成 {#create-instrumentation-rules}

**注**: Bits AI を使用して、自然言語でインスツルメンテーションルールを作成できます。[Create instrumentation rule] ウィンドウで、{{< ui >}}Generate with Bits{{< /ui >}} をクリックし、インスツルメンテーション対象のポッドを記述します。Bits AI が対応するルールを生成します。

インストルメンテーションルールを作成するには: 

1. [Instrumentation Rules][102] ページで、{{< ui >}}New Rule{{< /ui >}} をクリックします。または、[Cluster Groups] ページでグループを選択し、その {{< ui >}}Rules{{< /ui >}} タブを開いて {{< ui >}}Create a new rule{{< /ui >}} をクリックします。
1. 1 つ以上の条件を定義し、{{< ui >}}Block Instrumentation{{< /ui >}} または {{< ui >}}Allow Instrumentation{{< /ui >}} を選択します。[サポートされている Kubernetes 属性](#supported-kubernetes-attributes)セクションを参照してください。
1. {{< ui >}}Set cluster targeting{{< /ui >}}で、{{< ui >}}All clusters{{< /ui >}}または{{< ui >}}Select cluster groups{{< /ui >}}を選択します。

   複数のグループを選択した場合、それらのグループは単一のルールを共有し、後でそのルールを編集すると、選択したすべてのグループに変更が反映されます。

   {{< img src="tracing/trace_collection/k8s-create-rule.png" alt="Kubernetes の [Create instrumentation rule](インストルメンテーションルールの作成) ウィンドウ。条件は [Namespace Name](名前空間名) が `default` に等しいこと、アクションは [Allow Instrumentation](インストルメンテーションを許可) で、[Select cluster groups](クラスターグループを選択) が選択され、Canary グループが指定されています。" style="width:100%;" >}}

1. ルールに名前を付け、{{< ui >}}Next{{< /ui >}}をクリックします。
1. ルールを確認します。Datadogは、対象となる各グループのルールリストの末尾に新しいルールを追加します。オプションとして、{{< ui >}}Set evaluation order{{< /ui >}}でルールをドラッグし、各グループ内での順序を変更できます。[インストルメンテーションルールの評価方法](#how-instrumentation-rules-are-evaluated)セクションを参照してください。
1. {{< ui >}}Create Rule{{< /ui >}}をクリックします。

Datadog は、Remote Configuration を介して 50 秒以内に対象クラスターへルールをデプロイします。ルールがデプロイされた後、変更を有効にするために影響を受けるワークロードを再起動します。[Instrumentation Rules][102] ページの {{< ui >}}Deployment Status{{< /ui >}} カードには、現在のルールのロールアウト状況が表示されます。

#### インストルメンテーションルールの評価方法 {#how-instrumentation-rules-are-evaluated}

各ポッドに対して、Datadogは以下の順序でインストルメンテーションルールを評価し、最初に一致したルールを適用します。

1. ポッドのクラスターが属するグループのルール（グループ順に上から下へ）。各グループ内で、ルールは{{< ui >}}Set evaluation order{{< /ui >}}で設定された順序で評価されます。
1. {{< ui >}}All clusters{{< /ui >}}ターゲティングオプションを使用するルール。これらのルールは、クラスターグループ内のクラスターを含め、すべての対象クラスターに適用されます。

一致するルールがない場合は、[デフォルトの動作](#set-the-default-behavior)が適用されます。

<div class="alert alert-info">Pod SDK アノテーションおよび <code>DatadogInstrumentation</code> リソースは、デフォルトの動作に関係なく、インストルメンテーションルールよりも優先されます。順序の詳細については、<a href="#configuration-precedence">構成の優先順位</a>セクションを参照してください。</div>

#### インストルメンテーションルールの例外 {#exceptions-to-instrumentation-rules}

以下のポッドには、インストルメンテーションルールやデフォルトの動作に関係なく、インストルメンテーションが適用されません。

- `kube-system` 名前空間内のポッド
-  Datadog Agent がインストールされている名前空間内のポッド
-  `disabledNamespaces` にリストされている名前空間内のポッド
-  `admission.datadoghq.com/enabled: "false"` とラベル付けされたポッド

#### サポートされている Kubernetes 属性 {#supported-kubernetes-attributes}

Kubernetes のインスツルメンテーションルールは、以下の属性をサポートしています。ルールが適用されるには、ポッドがそのルールのすべての条件に一致する必要があります。ラベル属性の場合は、ラベルキーと一致させる値を指定します。

|  属性 |  説明 |  演算子 |  例 |
| --------- | ----------- | --------- | ------- |
|  名前空間名 |  ポッドの名前空間の名前。 | `equals`, `not equals`, `prefix`, `contains` | `default`, `production` |
|  名前空間ラベル |  ポッドの名前空間のラベル。 | `equals`, `not equals`, `prefix` |  ラベルキー `team`, 値 `checkout` |
| ポッドラベル | ポッドのラベル。 | `equals`, `not equals`, `prefix` | ラベルキー `app`, 値 `web` |

[101]: /ja/remote_configuration/
[102]: https://app.datadoghq.com/apm/service-setup/workload-selection
[103]: /ja/account_management/rbac/permissions/

{{% /tab %}}

{{% tab "ターゲティングルール (v7.64+)" %}}

`targets`ラベルを使用してターゲティングブロックを作成し、インスツルメンテーション対象のワークロードと適用する構成を指定します。

各ターゲットブロックには、以下のキーがあります。

| キー             | 説明 |
|------------------|-------------|
| `name`            | ターゲットブロックの名前です。これは監視状態には影響せず、メタデータとしてのみ使用されます。|
| `namespaceSelector` | インスツルメンテーション対象の名前空間です。次のうち 1 つ以上を使用して指定します。<br> - `matchNames`: 1 つ以上の名前空間名のリスト。 <br> - `matchLabels`: `{key,value}` ペアで定義された 1 つ以上のラベルのリスト。 <br> - `matchExpressions`: 名前空間セレクター要件のリスト。<br><br> 名前空間は、一致するためにすべての基準を満たす必要があります。詳細については、[Kubernetes セレクターのドキュメント][10]を参照してください。|
| `podSelector`     | インスツルメンテーション対象のポッド以下の 1 つ以上を使用して指定します: <br> - `matchLabels`: `{key,value}` ペアで定義された 1 つ以上のラベルのリスト。<br> - `matchExpressions`: ポッドセレクター要件のリスト。<br><br>ポッドは、一致するためにすべての基準を満たす必要があります。詳細については、[Kubernetes セレクターのドキュメント][10]を参照してください。|
| `ddTraceVersions` | 各言語で使用する [Datadog APM SDK][9] のバージョンです。|
| `ddTraceConfigs`  | [Unified Service Tags][8] の設定、トレーシング以外の [SDK 依存製品](#enable-sdk-dependent-products-and-features)の有効化、およびその他の [APM 設定][14] のカスタマイズを可能にする APM SDK の構成です。|

設定が必要なファイルは、Single Step Instrumentation を有効にした方法によって異なります: 
- Datadog Operator で SSI を有効にした場合は、`datadog-agent.yaml` を編集します。
- Helm で SSI を有効にした場合は、`datadog-values.yaml` を編集します。

**注**: ターゲットは順番に評価され、最初に一致したものが優先されます。

#### 構成例{#example-configurations}

特定のサービスを選択する方法を示す以下の例を確認します: 

{{< collapse-content title="例 1: 1 つを除くすべての名前空間で APM を有効化" level="h5" >}}

この構成: 
- `jenkins` 名前空間を除くすべての名前空間で APM を有効にします。
  - **注**: リストされた名前空間を除くすべての名前空間で無効にするには、`enabledNamespaces` を使用します。
- は、Java アプリケーションにデフォルトの Java SDK を、Python アプリケーションに Python SDK の `v.3.1.0` を使用してインスツルメンテーションを行うよう Datadog に指示します。

{{< highlight yaml "hl_lines=4-10" >}}
   apm:
     instrumentation:
       enabled: true
       disabledNamespaces:
         - "jenkins"
       targets:
         - name: "all-remaining-services"
           ddTraceVersions:
             java: "default"
             python: "3.1.0"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="例 2: 名前とラベルに一致する名前空間のサブセットへのインスツルメンテーション" level="h5" >}}

この構成では、2 つのターゲットブロックが作成されます: 

- 最初のブロック(名前: `login-service_namespace`): 
  - 名前空間 `login-service` 内のサービスに対して APM を有効にします。
  - は、この名前空間内のサービスにデフォルトバージョンの Java SDK を使用してインスツルメンテーションを行うよう Datadog に指示します。
  - は、このターゲットグループに環境変数 `DD_PROFILING_ENABLED` を設定します
- 2 番目のブロック(名前: `billing-service_apps`)
  - ラベル `app:billing-service` を持つ名前空間内のサービスに対して APM を有効にします。
  - は、この一連のサービスに Python SDK の `v3.1.0` を使用してインスツルメンテーションを行うよう Datadog に指示します。

{{< highlight yaml "hl_lines=4-28" >}}
  apm:
    instrumentation:
      enabled: true
      targets:
        - name: "login-service_namespace"
          namespaceSelector:
            matchNames:
              - "login-service"
          ddTraceVersions:
            java: "default"
          ddTraceConfigs:
            - name: "DD_PROFILING_ENABLED"  ## profiling is enabled for all services in this namespace
              value: "auto"
        - name: "billing-service_apps"
          namespaceSelector:
            matchLabels:
              app: "billing-service"
          ddTraceVersions:
            python: "3.1.0"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="例 3: 異なるトレーサーを使用した異なるワークロードへのインスツルメンテーション" level="h5" >}}

この構成では、次の処理を行います: 
- 以下のラベルを持つポッドに対して APM を有効にします: 
  `db-user` アプリケーションを実行するポッドを示す - `app:db-user`。
  `request-router` アプリケーションを実行するポッドを示す - `webserver:routing`。
- は、Datadog Tracer SDK のデフォルトバージョンを使用するよう Datadog に指示します。
- は、各ターゲットグループに適用し、SDK を構成する Datadog 環境変数を設定します。

{{< highlight yaml "hl_lines=4-28" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "db-user"
           podSelector:
             matchLabels:
               app: "db-user"
           ddTraceVersions:
             java: "default"
           ddTraceConfigs:   ## trace configs set for services in matching pods
             - name: "DD_DATA_STREAMS_ENABLED"
               value: "true"
         - name: "user-request-router"
           podSelector:
             matchLabels:
               webserver: "user"
           ddTraceVersions:
             php: "default"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="例 4: 名前空間内のポッドへのインスツルメンテーション" level="h5" >}}

この構成: 
- は、`login-service` 名前空間内で `app:password-resolver` ラベルを持つポッドに対して APM を有効にします。
- は、Datadog Java Tracer SDK のデフォルトバージョンを使用するよう Datadog に指示します。
- は、このターゲットに適用する Datadog 環境変数を設定します。

{{< highlight yaml "hl_lines=4-28" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "login-service-namespace"
           namespaceSelector:
             matchNames:
               - "login-service"
           podSelector:
             matchLabels:
               app: "password-resolver"
           ddTraceVersions:
             java: "default"
           ddTraceConfigs:
             - name: "DD_PROFILING_ENABLED"
               value: "auto"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="例 5: 次を使用したポッドのサブセットへのインスツルメンテーション <code>matchExpressions</code>" level="h5" >}}

この構成では、`app=app1` または `app=app2` のいずれかのラベルを持つポッドを除くすべてのポッドで APM を有効にします。

{{< highlight yaml "hl_lines=4-28" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "default-target"
           podSelector:
               matchExpressions:
                 - key: app
                   operator: NotIn
                   values:
                   - app1
                   - app2
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="例 6: 次を使用した追加製品の有効化 <code>ddTraceConfigs</code>" level="h5" >}}

この構成では、`web-apps` 名前空間内のサービスに対して [App and API Protection (AAP)][12] と [Continuous Profiler][11] を有効にし、`ddTraceConfigs` を使用して必要な環境変数を設定します: 

{{< highlight yaml "hl_lines=4-20" >}}
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "web-apps-with-security"
           namespaceSelector:
             matchNames:
               - "web-apps"
           ddTraceVersions:
             java: "default"
             python: "default"
           ddTraceConfigs:
             - name: "DD_APPSEC_ENABLED"
               value: "true"
             - name: "DD_PROFILING_ENABLED"
               value: "auto"
{{< /highlight >}}

SSI で有効にできる製品の全リストについては、[SDK 依存の製品と機能を有効にする](#enable-sdk-dependent-products-and-features)を参照してください。

{{< /collapse-content >}}

[8]: /ja/getting_started/tagging/unified_service_tagging/?tab=kubernetes
[9]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/#tracer-libraries
[10]: https://kubernetes.io/docs/concepts/overview/working-with-objects/labels/#resources-that-support-set-based-requirements
[11]: /ja/profiler/
[12]: /ja/security/application_security/
[14]: /ja/tracing/trace_collection/library_config/

{{% /tab %}}

{{% tab "DatadogInstrumentation CRD (v7.85+)" %}}

`DatadogInstrumentation` カスタムリソースを使用して、特定のワークロードセットに対して SSI を有効にし、SDK を設定します。

この方法には、Datadog Agent と Cluster Agent の **v7.85.0 以降**、および以下のいずれかを使用してインストールされた `DatadogInstrumentation` CRD が必要です: 

- Datadog Operator **v1.31.0 以降**。
- Datadog Helm チャート **v3.255.0 以降**。

##### ワークロードを対象とするリソースの作成 {#enable-apm-with-datadoginstrumentation}

対象のワークロードと同じ名前空間に `DatadogInstrumentation` リソースを作成して適用します。この例では、`apps` 名前空間内の `checkout` Deployment にデフォルトの Java SDK を使用してインスツルメンテーションを行います: 

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: checkout-apm
  namespace: apps
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout
  config:
    apm:
      ddTraceVersions:
        java: "default"
      ddTraceConfigs:
        - name: DD_SERVICE
          value: checkout
        - name: DD_ENV
          value: production
```

ワークロード名、名前空間、トレーサーの言語、サービスタグをアプリケーションに適した値に置き換えます。`targetRef`は、API バージョン、種類、名前によってワークロードを識別します。1 つのワークロードを同時に対象にできる `DatadogInstrumentation` カスタムリソースは 1 つだけです。そのワークロードのリソースが既に存在する場合は、そのリソースに `config.apm` を追加します。
リソースを適用すると、対象ワークロードに属する新しいポッドには、そのリソースで定義されたトレーサーと設定を使用してインスツルメンテーションが行われます。

サポートされるターゲットの種類は、`Deployment`、`StatefulSet`、`DaemonSet`、`Job`、`CronJob`、および Argo `Rollout` です。

##### 設定項目 {#configuration-settings}

`spec.config.apm` の下に以下のフィールドを設定します: 

| フィールド | 説明 |
|-------|-------------|
| `enabled` | `false` に設定すると、[ワークロードのインスツルメンテーションが無効になります](#disable-instrumentation-with-datadoginstrumentation)。|
| `ddTraceVersions` | SDK の言語識別子をバージョンにマッピングします。[SSI 互換性要件][36]に従い、`java`、`js` (Node.js)、`python`、`dotnet`、`ruby`、`php`、または `c` を指定します。リストされた SDK のみが注入されます。Agent のデフォルトの SDK バージョンには `"default"` を使用し、特定のバージョンを使用する場合はそのバージョンを指定します。省略した場合、Agent はサポートされている SDK のデフォルトセットを使用します。|
| `ddTraceConfigs` | SDK 環境変数のリスト。各 `name` は `DD_` で始まる必要があります。リテラル文字列には `value` を、Kubernetes 環境変数の参照には `valueFrom` を使用します。|

例えば、Continuous Profiler を有効にし、ポッドラベルからサービス名を読み取るには、これらのエントリを `ddTraceConfigs` に追加します: 

```yaml
ddTraceConfigs:
  - name: DD_PROFILING_ENABLED
    value: "auto"
  - name: DD_SERVICE
    valueFrom:
      fieldRef:
        fieldPath: metadata.labels['app.kubernetes.io/name']
```

参照されるラベルは、アプリケーションポッドに付与されている必要があります。その他の SDK オプションについては、[ライブラリ設定][7]を参照してください。

##### 他のターゲティング方法よりも優先{#precedence-over-other-targeting-methods}

一致する DDI 構成は、`spec.config.apm.enabled` が `false` の場合も含め、優先度の低いソースより優先されます。ポッドの SDK アノテーションは、この構成を上書きできます。ワークロードを DDI のみで管理するには、ポッド仕様から競合するアノテーションを削除します。完全な順序については、[設定の優先順位](#configuration-precedence)セクションを参照してください。

[7]: /ja/tracing/trace_collection/library_config/
[36]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/

{{% /tab %}}

{{% tab "レガシー (<=v7.63)" %}}

#### 名前空間のインスツルメンテーションの有効化または無効化{#enable-or-disable-instrumentation-for-namespaces}

特定のネームスペース内のアプリケーションに対して、インストルメンテーションを有効にするか無効にするかを選択できます。`enabledNamespaces` または `disabledNamespaces` のいずれかのみを設定でき、両方を設定することはできません。

設定が必要なファイルは、Datadog Operator または Helm を使用して Single Step Instrumentation を有効にしたかどうかによって異なります: 

{{< collapse-content title="Datadog Operator" level="h5" >}}

特定のネームスペースに対してインストルメンテーションを有効にするには、`enabledNamespaces` 設定を `datadog-agent.yaml` に追加します: 

{{< highlight yaml "hl_lines=5-7" >}}
   features:
     apm:
       instrumentation:
         enabled: true
         enabledNamespaces: # Add namespaces to instrument
           - default
           - applications
{{< /highlight >}}

特定のネームスペースに対してインストルメンテーションを無効にするには、`disabledNamespaces` 設定を `datadog-agent.yaml` に追加します: 

{{< highlight yaml "hl_lines=5-7" >}}
   features:
     apm:
       instrumentation:
         enabled: true
         disabledNamespaces: # Add namespaces to not instrument
           - default
           - applications
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Helm" level="h5" >}}

特定のネームスペースに対してインストルメンテーションを有効にするには、`enabledNamespaces` 設定を `datadog-values.yaml` に追加します: 

{{< highlight yaml "hl_lines=5-7" >}}
   datadog:
      apm:
        instrumentation:
          enabled: true
          enabledNamespaces: # Add namespaces to instrument
             - namespace_1
             - namespace_2
{{< /highlight >}}

特定のネームスペースに対してインストルメンテーションを無効にするには、`disabledNamespaces` 設定を `datadog-values.yaml` に追加します: 

{{< highlight yaml "hl_lines=5-7" >}}
   datadog:
      apm:
        instrumentation:
          enabled: true
          disabledNamespaces: # Add namespaces to not instrument
            - namespace_1
            - namespace_2
{{< /highlight >}}

{{< /collapse-content >}}

#### SDK バージョンの指定{#specify-sdk-versions}

<div class="alert alert-info">Datadog Cluster Agent v7.52.0 以降では、指定した SDK に基づいて、アプリケーションのサブセットを自動的にインスツルメントできます。</div>

Datadog SDK とそのバージョンを指定して、それらの言語で記述されたアプリケーションを自動的にインスツルメントします。これは 2 つの方法で設定でき、以下の優先順位で適用されます: 

1. [サービスレベルで指定する](#specify-at-the-service-level)、または
2. [クラスターレベルで指定する](#specify-at-the-cluster-level)。

**デフォルト**: ライブラリのバージョンを指定しない場合、サポートされている言語で記述されたアプリケーションは、最新の SDK バージョンを使用して自動的にインスツルメントされます。

##### サービスレベルでの指定 {#specify-at-the-service-level}

特定のポッド内のアプリケーションを自動的にインスツルメントするには、ポッド仕様に、そのアプリケーションに対応する言語アノテーションとライブラリバージョンを追加します: 

| 言語   | ポッドアノテーション                                                        |
|------------|-----------------------------------------------------------------------|
| Java       | `admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"`   |
| Node.js    | `admission.datadoghq.com/js-lib.version: "<CONTAINER IMAGE TAG>"`     |
| Python     | `admission.datadoghq.com/python-lib.version: "<CONTAINER IMAGE TAG>"` |
| .NET       | `admission.datadoghq.com/dotnet-lib.version: "<CONTAINER IMAGE TAG>"` |
| Ruby       | `admission.datadoghq.com/ruby-lib.version: "<CONTAINER IMAGE TAG>"`   |
| PHP        | `admission.datadoghq.com/php-lib.version: "<CONTAINER IMAGE TAG>"`   |

`<CONTAINER IMAGE TAG>` を目的のライブラリバージョンに置き換えます。利用可能なバージョンは、各言語の [Datadog コンテナレジストリ](#change-the-default-image-registry)およびトレーサーのソースリポジトリに記載されています: 

- [Java][34]
- [Node.js][35]
- [Python][36]
- [.NET][37]
- [Ruby][38]
- [PHP][39]

<div class="alert alert-danger">この <code>latest</code> タグを使用する際は注意してください。ライブラリのメジャーリリースでは破壊的変更が導入される可能性があるためです。</div>

例えば、Java アプリケーションを自動的にインスツルメントするには、次のようにします: 

{{< highlight yaml "hl_lines=10" >}}
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    # ...
spec:
  template:
    metadata:
      annotations:
        admission.datadoghq.com/java-lib.version: "<CONTAINER IMAGE TAG>"
    spec:
      containers:
        - # ...
{{< /highlight >}}

##### クラスターレベルでの指定 {#specify-at-the-cluster-level}

アノテーションを使用して特定のポッドの自動インスツルメンテーションを有効にしない場合は、SSI (Single Step Instrumentation) の設定を使用して、クラスター全体でインスツルメントする言語を指定できます。`apm.instrumentation.libVersions` が設定されている場合、指定された言語で記述されたアプリケーションのみが、指定されたライブラリバージョンを使用してインスツルメントされます。

設定が必要なファイルは、Datadog Operator または Helm を使用して Single Step Instrumentation を有効にしたかどうかによって異なります: 

{{< collapse-content title="Datadog Operator" level="h6" >}}

例えば、.NET、Python、Node.js のアプリケーションをインスツルメントするには、`datadog-agent.yaml` ファイルに以下の設定を追加します: 

{{< highlight yaml "hl_lines=5-8" >}}
   features:
     apm:
       instrumentation:
         enabled: true
         libVersions: # Add any libraries and versions you want to set
            dotnet: "x.x.x"
            python: "x.x.x"
            js: "x.x.x"
{{< /highlight >}}

{{< /collapse-content >}}

{{< collapse-content title="Helm" level="h6" >}}

例えば、.NET、Python、Node.js のアプリケーションをインスツルメントするには、`datadog-values.yaml` ファイルに以下の設定を追加します: 

{{< highlight yaml "hl_lines=5-8" >}}
   datadog:
     apm:
       instrumentation:
         enabled: true
         libVersions: # Add any libraries and versions you want to set
            dotnet: "x.x.x"
            python: "x.x.x"
            js: "x.x.x"
{{< /highlight >}}

{{< /collapse-content >}}


[34]: https://github.com/DataDog/dd-trace-java/releases
[35]: https://github.com/DataDog/dd-trace-js/releases
[36]: https://github.com/DataDog/dd-trace-py/releases
[37]: https://github.com/DataDog/dd-trace-dotnet/releases
[38]: https://github.com/DataDog/dd-trace-rb/releases
[39]: https://github.com/DataDog/dd-trace-php/releases


{{% /tab %}}
{{< /tabs >}}

#### 設定の優先順位{#configuration-precedence}

アドミッションの対象となるポッドに対して、Cluster Agent は APM (アプリケーションパフォーマンスモニタリング) 設定を優先順位の高い順に選択します: 

1. `admission.datadoghq.com/java-lib.version` などのポッドアノテーション。
1. ワークロードの `DatadogInstrumentation` APM 設定。
1. [有効な場合、Datadog ](?tab=instrumentationrulesindatadogv7842#target-specific-workloads) で定義されたインスツルメンテーションルール。
1. Agent で設定された `apm.instrumentation.targets` または `enabledNamespaces`。インスツルメンテーションルールの [デフォルトの動作](?tab=instrumentationrulesindatadogv7842#set-the-default-behavior)が {{< ui >}}Block everything else{{< /ui >}} または {{< ui >}}Allow everything else{{< /ui >}} の場合、これらの設定は無視されます。
1. `apm.instrumentation.targets` を使用せず、Datadog でインスツルメンテーションルールを設定せずに有効化したクラスター全体のインスツルメンテーション。

### デフォルトのイメージレジストリの変更 {#change-the-default-image-registry}

Datadog は、gcr.io、Docker Hub、Amazon ECR でインスツルメンテーションライブラリのイメージを公開しています: 

| 言語   | gcr.io                              | hub.docker.com                              | gallery.ecr.aws                            |
|------------|-------------------------------------|---------------------------------------------|-------------------------------------------|
| Java       | [gcr.io/datadoghq/dd-lib-java-init][15]   | [hub.docker.com/r/datadog/dd-lib-java-init][16]   | [gallery.ecr.aws/datadog/dd-lib-java-init][17]   |
| Node.js    | [gcr.io/datadoghq/dd-lib-js-init][18]     | [hub.docker.com/r/datadog/dd-lib-js-init][19]     | [gallery.ecr.aws/datadog/dd-lib-js-init][20]     |
| Python     | [gcr.io/datadoghq/dd-lib-python-init][21] | [hub.docker.com/r/datadog/dd-lib-python-init][22] | [gallery.ecr.aws/datadog/dd-lib-python-init][23] |
| .NET       | [gcr.io/datadoghq/dd-lib-dotnet-init][24] | [hub.docker.com/r/datadog/dd-lib-dotnet-init][25] | [gallery.ecr.aws/datadog/dd-lib-dotnet-init][26] |
| Ruby       | [gcr.io/datadoghq/dd-lib-ruby-init][27] | [hub.docker.com/r/datadog/dd-lib-ruby-init][28] | [gallery.ecr.aws/datadog/dd-lib-ruby-init][29] |
| PHP        | [gcr.io/datadoghq/dd-lib-php-init][30] | [hub.docker.com/r/datadog/dd-lib-php-init][31] | [gallery.ecr.aws/datadog/dd-lib-php-init][32] |

Datadog Cluster Agent の設定にある `DD_ADMISSION_CONTROLLER_AUTO_INSTRUMENTATION_CONTAINER_REGISTRY` 環境変数は、Admission Controller が使用するレジストリを指定します。デフォルト値は `gcr.io/datadoghq` です。

イメージをローカルコンテナレジストリでホストしている場合は、`docker.io/datadog`、`public.ecr.aws/datadog`、または別の URL に変更することで、別のレジストリから SDK をプルできます。

コンテナレジストリの変更手順については、[コンテナレジストリの変更][33]を参照してください。

### プライベートコンテナレジストリの使用 {#use-a-private-container-registry}

組織がパブリックレジストリ (`gcr.io`、`docker.io`、`public.ecr.aws` など) からの直接プルを許可していない場合は、必要な Datadog イメージを内部でホストし、それらを使用するように Admission Controller を設定できます。

プライベートコンテナレジストリで SSI (Single Step Instrumentation) を使用するには: 

1. [これらの手順][34]に従って、Datadog のコンテナイメージをプライベートレジストリにミラーリングします。

   インストルメンテーションを行う言語のイメージのみが必要です。必要なイメージが不明な場合は、ほとんどのユースケースをカバーするベースラインを以下に示します。

   - `apm-inject`
   - `dd-lib-java-init`
   - `dd-lib-python-init`
   - `dd-lib-dotnet-init`
   - `dd-lib-php-init`
   - `dd-lib-ruby-init`
   - `dd-lib-js-init`

   これらのイメージは、[gcr.io][12]、[Docker Hub][13]、または [Amazon ECR Public Gallery][14] で見つけることができます。

2. 設定に合わせてイメージにタグを付けます。

   ミラーリングするバージョンは、ワークロードで設定されているバージョンと一致する必要があり、ワークロードのバージョンは以下のいずれかの方法で設定されている可能性があります: 
   - DDI リソース内の `spec.config.apm.ddTraceVersions` でのワークロードごとの設定、
   - `ddTraceVersions` を使用した Agent 設定のターゲットでの設定、または
   - `admission.datadoghq.com/java-lib.version` のようなアノテーションを使用したポッドごとの設定。

   バージョンが明示的に設定されていない場合は、デフォルトのバージョン (`0`) が使用されます。

   例: 

   ```
   apm:
     instrumentation:
       enabled: true
       targets:
         - name: "default-target"
           ddTraceVersions:
             java: "1"
             python: "3"
   ```

   この設定には、以下のイメージタグが必要です。
   - `apm-inject:0`
   - `dd-lib-java-init:1`
   - `dd-lib-python-init:3`

3. プライベートレジストリを使用するように Cluster Agent の設定を更新します。

   プライベートレジストリを使用するように、Cluster Agent の設定で `DD_ADMISSION_CONTROLLER_AUTO_INSTRUMENTATION_CONTAINER_REGISTRY` 環境変数を設定します。

コンテナレジストリの変更に関する詳細については、[Changing Your Container Registry][33] を参照します。

### EKS でのコンテナネットワークインターフェースの使用 {#using-a-container-network-interface-on-eks}

Calico のような CNI(コンテナネットワークインターフェース)を使用する場合、コントロールプレーンノードは Datadog の Admission Controller へのネットワーク接続を開始できず、「Address is not allowed」エラーを報告します。
シングルステップインストルメンテーションを使用するには、`useHostNetwork: true` パラメータを使用して Datadog の Cluster Agent を変更します。

```
datadog:
  ...

clusterAgent:
  useHostNetwork: true

  admissionController:
    ...
```

## Agent からのシングルステップ APM インストルメンテーションの削除 {#remove-single-step-apm-instrumentation-from-your-agent}

特定のサービス、ホスト、VM(仮想マシン)、またはコンテナのトレースデータを収集しない場合は、以下の手順を実行します: 

### 特定のサービスのインストルメンテーションの削除 {#remove-instrumentation-for-specific-services}

APM インストルメンテーションを削除して特定のサービスからのトレース送信を停止するには、以下のいずれかを実行します: 

#### DatadogInstrumentation によるインストルメンテーションの無効化 {#disable-instrumentation-with-datadoginstrumentation}

ワークロードの DDI リソースで `spec.config.apm.enabled` を `false` に設定し、その `targetRef` とチェックやログの設定を保持します: 

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: checkout-apm
  namespace: apps
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: checkout
  config:
    apm:
      enabled: false
```

リソースを適用し、ステータスに変更が反映されていることを確認してから、ワークロードを再起動します。既存のポッドは、置き換えられるまでインストルメンテーションされたままになります。

#### ターゲティングルールを使用した特定のワークロードのターゲティング {#use-targeting-rules-to-target-specific-workloads}

ターゲティングルール (Agent v7.64 以降で利用可能) を使用すると、特定のアプリケーションのトレースを有効または無効にできます。設定の詳細については、[高度なオプション](#advanced-options)セクションを参照してください。

#### Datadog Admission Controller の使用 {#use-the-datadog-admission-controller}

代替手段として、またはインストルメンテーションルールをサポートしていないバージョンのエージェントを使用している場合は、ポッドにラベルを追加することでポッドのミューテーションを無効にすることもできます。

<div class="alert alert-danger">SSI(Single Step Instrumentation) の無効化に加え、以下の手順では他のミューティング Webhook も無効にします。慎重に使用してください。</div>

1. ポッド仕様の `admission.datadoghq.com/enabled:` ラベルを `"false"` に設定します: 
   ```yaml
   spec:
     template:
       metadata:
         labels:
           admission.datadoghq.com/enabled: "false"
   ```
2. 設定を適用します: 
   ```shell
   kubectl apply -f /path/to/your/deployment.yaml
   ```
3. インストルメンテーションを削除するサービスを再起動します。

### インフラストラクチャ上のすべてのサービスからの APM の削除 {#remove-apm-for-all-services-on-the-infrastructure}

クラスター全体で SSI を停止するには、以下を実行します: 

1. 各 DDI リソースで `spec.config.apm.enabled: false` を設定するか、その APM セクションを削除します。
1. ポッドの SDK 選択アノテーションを削除し、Remote Configuration のインストルメンテーションポリシーをすべて無効にします。
1. 以下に示すように、Agent で設定したインストルメンテーションを無効にします。
1. 構成変更を適用した後、アプリケーションポッドを置き換えます。

設定が必要なファイルは、Datadog Operator または Helm を使用して Single Step Instrumentation を有効にしたかどうかによって異なります: 

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1. `datadog-agent.yaml` で `instrumentation.enabled=false` を設定します: 
   ```yaml
   features:
     apm:
       instrumentation:
         enabled: false
   ```

2. 更新された構成ファイルを使用して Datadog Agent をデプロイします: 
   ```shell
   kubectl apply -f /path/to/your/datadog-agent.yaml
   ```
{{% /tab %}}

{{% tab "Helm" %}}

1. `datadog-values.yaml` で `instrumentation.enabled=false` を設定します: 
   ```yaml
   datadog:
     apm:
       instrumentation:
         enabled: false
   ```

2. 次のコマンドを実行します。
   ```shell
   helm upgrade datadog-agent -f datadog-values.yaml datadog/datadog
   ```
{{% /tab %}}
{{< /tabs >}}

## ベストプラクティス {#best-practices}

APM(アプリケーションパフォーマンスモニタリング) の有効化をきめ細かく制御するには、[DatadogInstrumentation (DDI)](#target-specific-workloads) を使用して特定のワークロードを計装します。少数のワークロードから開始し、トレースを確認してから、対象を他のワークロードに広げます。

Agent で設定したターゲティングルールを使用する場合、次の例では、ラベルと名前空間セレクターを使用して計装を制御する方法を示します。

{{% collapse-content title="段階的な APM ロールアウトに使用するオプトインラベル" level="h3" expanded=false id="opt-in-labels-controlled-apm-rollout" %}}

#### デフォルトの計装とオプトインの計装 {#default-vs-opt-in-instrumentation}
| モード    | 動作    | 使用場面 |
| ---  | ----------- | ----------- |
| デフォルト | クラスター内のサポート対象のすべてのプロセスが計装されます。| 小規模なクラスターやプロトタイプ。|
| オプトイン | [計装ルール][4] を使用して、計装の対象を特定の名前空間やポッドに限定します。| 本番環境のクラスター、段階的なロールアウト、またはコストを重視するユースケース。|

#### 例: 特定のポッドの計装を有効にする {#example-enable-instrumentation-for-specific-pods}

1. 意味のあるラベル (例: `datadoghq.com/apm-instrumentation: "enabled"`) を、デプロイメントのメタデータとポッドテンプレートの両方に追加します。

   ```
   apiVersion: apps/v1
   kind: Deployment
   metadata:
     name: checkout-api
     labels:
       app: checkout-api
       datadoghq.com/apm-instrumentation: "enabled"   # opt-in label (cluster-wide)
   spec:
     replicas: 3
     selector:
       matchLabels:
         app: checkout-api
     template:
       metadata:
         labels:
           app: checkout-api
           datadoghq.com/apm-instrumentation: "enabled"   # opt-in label must be on *template*, too
           # Unified Service Tags (recommended)
           tags.datadoghq.com/service: "checkout-api"
           tags.datadoghq.com/env:     "prod"
           tags.datadoghq.com/version: "2025-06-10"
       spec:
         containers:
           - name: api
             image: my-registry/checkout:latest
             ports:
               - containerPort: 8080
   ```

2. Datadog Agent の Helm 設定で SSI(Single Step Instrumentation) を有効にし、`podSelector` を使用して、一致するオプトインラベルを持つポッドにのみ注入します。

   ```
     apm:
       instrumentation:
         enabled: true
         targets:
           - name: apm-instrumented
             podSelector:
               matchLabels:
                 datadoghq.com/apm-instrumentation: "enabled"
   ```

その他の例については、[計装ルール][4] を参照します。

{{% /collapse-content %}}


{{% collapse-content title="読み込む Datadog SDK の制御" level="h3" expanded=false id="control-loaded-datadog-sdks" %}}

Agent の Helm 設定で `ddTraceVersions` を使用して、Datadog SDK の言語とバージョンの両方を制御します。これにより、不要な SDK のダウンロードを防ぎ、init コンテナのフットプリントを最小限に抑え、イメージサイズを削減し、より計画的にトレーサーをアップグレードできます (例: コンプライアンス要件への対応やデバッグの簡素化)。

#### 例: 名前空間に対して Java SDK を指定する {#example-specify-a-java-sdk-for-a-namespace}

`login-service` 名前空間では、Java アプリケーションのみが実行されます。他の SDK のダウンロードを回避するには、その名前空間を対象とするように Agent を設定し、Java SDK のバージョン 1.48.2 のみを注入します。


```
targets:
  - name: login-service
    namespaceSelector:
      matchNames: ["login-service"]
    ddTraceVersions:
      java: "1.48.2"    # pin version
```

#### デフォルト設定 {#default-configuration}

ポッドがいずれの `ddTraceVersions` ルールにも一致しない場合、デフォルトのターゲットが適用されます。

```
targets:
  - name: default-target          # tag any pod *without* an override
    ddTraceVersions:
      java:   "1"   # stay on latest v1.x
      python: "3"   # stay on latest v3.x
      js:     "5"   # NodeJS
      php:    "1"
      dotnet: "3"
```

{{% /collapse-content %}}

## トラブルシューティング {#troubleshooting}

SSI で APM を有効にする際に問題が発生した場合は、[SSI トラブルシューティングガイド][35] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://v3.helm.sh/docs/intro/install/
[2]: https://kubernetes.io/docs/tasks/tools/install-kubectl/
[3]: /ja/tracing/glossary/#instrumentation
[4]: /ja/tracing/trace_collection/single-step-apm/kubernetes/#target-specific-workloads
[5]: /ja/getting_started/tagging/unified_service_tagging/?tab=kubernetes#containerized-environment
[7]: /ja/tracing/trace_collection/library_config/
[11]: https://app.datadoghq.com/fleet/install-agent/latest?platform=kubernetes
[12]: https://gcr.io/datadoghq
[13]: https://hub.docker.com/u/datadog
[14]: https://gallery.ecr.aws/datadog
[15]: http://gcr.io/datadoghq/dd-lib-java-init
[16]: http://hub.docker.com/r/datadog/dd-lib-java-init
[17]: http://gallery.ecr.aws/datadog/dd-lib-java-init
[18]: http://gcr.io/datadoghq/dd-lib-js-init
[19]: http://hub.docker.com/r/datadog/dd-lib-js-init
[20]: http://gallery.ecr.aws/datadog/dd-lib-js-init
[21]: http://gcr.io/datadoghq/dd-lib-python-init
[22]: http://hub.docker.com/r/datadog/dd-lib-python-init
[23]: http://gallery.ecr.aws/datadog/dd-lib-python-init
[24]: http://gcr.io/datadoghq/dd-lib-dotnet-init
[25]: http://hub.docker.com/r/datadog/dd-lib-dotnet-init
[26]: http://gallery.ecr.aws/datadog/dd-lib-dotnet-init
[27]: http://gcr.io/datadoghq/dd-lib-ruby-init
[28]: http://hub.docker.com/r/datadog/dd-lib-ruby-init
[29]: http://gallery.ecr.aws/datadog/dd-lib-ruby-init
[30]: http://gcr.io/datadoghq/dd-lib-php-init
[31]: http://hub.docker.com/r/datadog/dd-lib-php-init
[32]: http://gallery.ecr.aws/datadog/dd-lib-php-init
[33]: /ja/containers/guide/changing_container_registry/
[34]: /ja/containers/guide/sync_container_images/#copy-an-image-to-another-registry-using-crane
[35]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/troubleshooting
[36]: /ja/tracing/trace_collection/automatic_instrumentation/single-step-apm/compatibility/
[37]: /ja/containers/kubernetes/csi_driver/
[40]: https://app.datadoghq.com/organization-settings/api-keys
[42]: https://app.datadoghq.com/apm/services
[41]: /ja/tracing/guide/injectors/
[43]: /ja/getting_started/site/
[44]: https://kubernetes.io/docs/concepts/storage/volumes/#image