---
description: Kubernetes ワークロードの Autodiscovery チェックとログは、Pod アノテーションではなく DatadogInstrumentation
  カスタムリソースを通じて設定します。
further_reading:
- link: /containers/kubernetes/integrations/
  tag: ドキュメント
  text: Autodiscovery による統合の設定
- link: /getting_started/containers/autodiscovery/
  tag: ドキュメント
  text: Autodiscovery の開始方法
- link: /containers/guide/autodiscovery-examples/
  tag: ドキュメント
  text: Autodiscovery のシナリオと例
- link: /containers/cluster_agent/
  tag: ドキュメント
  text: Datadog Cluster Agent
- link: https://www.datadoghq.com/blog/manage-kubernetes-observability-with-datadoginstrumentation/
  tag: ブログ
  text: DatadogInstrumentation による Kubernetes オブザーバビリティの管理
title: DatadogInstrumentation CRD による Autodiscovery の設定
---
## 概要 {#overview}

`DatadogInstrumentation` カスタムリソース (CR) を使用すると、[Pod アノテーション][2] の代わりに単一の Kubernetes リソースで [Autodiscovery][1] チェックとログを設定できます。このアプローチでは、Agent やアプリケーションを編集してロールアウトをトリガーすることなく、統合設定の有効化、更新、削除を行うことができます。

次のような場合に `DatadogInstrumentation` CR を使用します。

- ワークロードマニフェストを変更したりアノテーションを追加したりせずに、チェックとログを設定する。
-  アノテーション内の生の JSON ではなく、検証機能付きの構造化されたリソース仕様を使用する。
-  ワークロードごとの Autodiscovery 設定を、専用のバージョン管理された Kubernetes リソースとして一元管理する。
-  アプリケーション Pod を再起動せずに、Autodiscovery 設定を更新または削除する。

`DatadogInstrumentation` リソースを作成または更新すると、[Datadog Cluster Agent][3] がターゲットを検証し、リソースステータスを報告して、対象のワークロードに Autodiscovery 設定を適用します。

`spec.config.apm` を通じて APM Single Step Instrumentation を設定する方法については、[Kubernetes での Single Step APM Instrumentation][8] を参照してください。APM の Operator セットアップには、Agent および Cluster Agent v7.85 以降と Datadog Operator v1.31 以降が必要です。APM 設定は Pod の作成時に適用されるため、変更を適用するには既存のワークロードを再起動する必要があります。以下では、チェックとログのセットアップとサポート対象について説明します。

## 要件{#requirements}

Datadog Agent および Cluster Agent を **v7.82+** にアップグレードし、以下のいずれかの方法で `DatadogInstrumentation` CRD をインストールします。
- Datadog Operator **v1.29**以降。
- Datadog Helm chart **v3.236.0**以降。

## セットアップ{#setup}

Datadog Operator **v1.30+** または Datadog Helm chart **v3.241.0+** を使用している場合、`DatadogInstrumentation` コントローラーはデフォルトで有効になっているため、有効にする必要はありません。

{{% collapse-content title="レガシーセットアップ (v1.30 より前の Datadog Operator、v3.241.0 より前の Helm チャート)" level="h5" expanded=false id="legacy-setup" %}}

以前のバージョンの場合は、`DatadogInstrumentation` コントローラーを有効にします。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

1.  Helm リポジトリを更新します。

```shell
helm repo update
```

2.  Datadog Operator をアップグレードします。

```shell
helm upgrade datadog-operator datadog/datadog-operator
```

3.  `agent.datadoghq.com/instrumentation-crd-enabled` アノテーションを `DatadogAgent` リソースに追加します。Cluster Agent は v7.82.0 以降である必要があります。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
  annotations:
    agent.datadoghq.com/instrumentation-crd-enabled: "true"
spec:
  global:
    [...]
```

4. 変更を適用します。

```shell
kubectl apply -f datadog-agent.yaml
```

Operator は、必要な Cluster Agent および Node Agent の環境変数を設定し、Cluster Agent に必要な RBAC を自動的に構成します。

{{% /tab %}}
{{% tab "Helm" %}}

1.  Helm リポジトリを更新します。

```shell
helm repo update
```

2.  `datadog-values.yaml` ファイルで、コントローラーを有効にします。

```yaml
datadog:
  instrumentationCrd:
    enabled: true
```

3. リリースをアップグレードします。

```shell
helm upgrade -f datadog-values.yaml <RELEASE_NAME> datadog/datadog
```

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

リソースを作成する前に、`DatadogInstrumentation` CRD がインストールされていることを確認します。

```shell
kubectl get crd datadoginstrumentations.datadoghq.com
```

Datadog CRD を個別に管理している場合は、Datadog CRD Helm チャートをインストールまたはアップグレードします。

```shell
helm upgrade --install datadog-crds datadog/datadog-crds
```

## ターゲットワークロード {#target-workloads}

Autodiscovery 用の `DatadogInstrumentation` (DDI) には 3 つの部分があります。

- `spec.targetRef`: `apiVersion`、`kind`、および`name`によって、構成するワークロードを識別します。カスタムリソースとターゲットワークロードは、同じ名前空間にある必要があります。
- `spec.config.checks`: ワークロードに対して実行する統合チェックを定義します。
- `spec.config.logs`: ワークロードから収集するログを定義します。

以下の Kubernetes リソースをターゲットにできます。

| ターゲット | グループ/バージョン/リソース | 最小 Agent バージョン | 備考 |
|---|---|---|---|
| Deployment | `apps/v1/deployments` | 7.82.0 | |
| DaemonSet | `apps/v1/daemonsets` | 7.82.0 | |
| StatefulSet | `apps/v1/statefulsets` | 7.82.0 | |
| StrimziPodSet | `apps.strimzi.io/v1beta2/strimzipodsets` | 7.84.0 | |
| CronJob | `batch/v1/cronjobs` | 7.82.0 | |
| Job | `batch/v1/jobs` | 7.82.0 | |
| Service | `core/v1/services` | 7.82.0 | チェックのみをサポートします。[ターゲットサービス](#target-services)を参照してください。|
| Rollout | `argoproj.io/v1alpha1/rollouts` | 7.83.0 | [Argo Rollouts][7] が必要です。|
| Workflow | `argoproj.io/v1alpha1/workflows` | 7.86.0 | [Argo Workflows](https://argo-workflows.readthedocs.io/en/latest/) が必要です。|
| CronWorkflow | `argoproj.io/v1alpha1/cronworkflows` | 7.86.0 | [Argo Workflows](https://argo-workflows.readthedocs.io/en/latest/) が必要です。|

この例では、`redis` という名前の `StatefulSet` に対して、[アノテーションベースの例][2] と同様に [Redis インテグレーション][4] を設定します。

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: <YOUR_CR_NAME>
  namespace: <YOUR_TARGETS_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: StatefulSet
    name: redis
  config:
    checks:
      - integration: redisdb
        containerName: redis
        initConfig: {}
        instances:
          - host: "%%host%%"
            port: "6379"
            password: "%%env_REDIS_PASSWORD%%"
    logs:
      - containerName: redis
        tags:
          - env:demo
```

リソースを適用します: 

```shell
kubectl apply -f redis-instrumentation.yaml
```

リソースのステータスを確認します: 

```shell
kubectl describe datadoginstrumentation <YOUR_CR_NAME> -n <YOUR_TARGETS_NAMESPACE>
```

`checks` の各エントリには、以下のフィールドを指定できます: 

`integration`
: 必須。実行する Datadog インテグレーションの名前 (例: `redisdb`)。

`containerName`
: ワークロードターゲットには必須。値はポッド内のコンテナ名と一致する必要があります。サービスターゲットの場合は、このフィールドを省略します。

`initConfig`
: 任意。インテグレーションの`init_config`セクション。

`instances`
: 任意。チェックインスタンスの設定。`%%host%%` を含む [Autodiscovery テンプレート変数][5] を各インスタンスで使用できます。

`checkTagCardinality`
: 任意。このチェックでは Agent のチェックタグカーディナリティ設定を上書きします。指定可能な値: `low`、`orchestrator`、または`high`。省略した場合、チェックは Agent の設定を継承します。このフィールドは DogStatsD メトリクスには影響しません。

`ignoreAutodiscoveryTags`
: 任意。Autodiscovery によって追加されたコンテナタグと Pod タグを抑制するには、`true` に設定します。デフォルトは `false` です。このチェックは、明示的に設定されたタグと、インテグレーションによって出力されたタグを保持します。

`logs` の各エントリには、`tags`、`type`、`path` など、Autodiscovery のログアノテーションと同じログ収集オプションを指定できます。各エントリには、ポッド内のコンテナと一致する `containerName` が必要です。

### ターゲットサービス{#target-services}

`Service` をターゲットにすると、Kubernetes サービスのアノテーションと同様の [エンドポイントチェック][6] が設定されます。

-  Datadog は、Service のエンドポイントごとに 1 つのエンドポイントチェックをスケジュールします。
- `%%host%%`エンドポイント IP に解決されます。
-  エンドポイントが Kubernetes Pod に対応している場合、Datadog はその Pod について収集された Pod タグを追加します。
-  エンドポイントが Pod に対応していない場合、Datadog はそのチェックを Pod 固有のタグを持たない通常のクラスターチェックに変換します。

<div class="alert alert-info">

Service ターゲットでは `containerName` を使用しないため、そのフィールドを省略します。

</div>

以下は、Kubernetes `Service` に対して nginx チェックを設定する例です: 

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: <YOUR_CR_NAME>
  namespace: <YOUR_SERVICES_NAMESPACE>
spec:
  targetRef:
    apiVersion: v1
    kind: Service
    name: nginx
  config:
    checks:
      - integration: nginx
        initConfig: {}
        instances:
          - name: "My NGINX Service Endpoints"
            nginx_status_url: "http://%%host%%:%%port%%/status/"
```

## 優先順位 {#precedence}

複数の設定ソースがワークロードに適用される場合、Datadog Agent は以下の順序でそれらを解決します(優先順位が高い順)。

1. Pod アノテーション
2. `DatadogInstrumentation` カスタムリソース
3. 静的設定（自動設定やマウントされたファイルなど）

ワークロードにチェックまたはログ収集用のアノテーションベースの Autodiscovery 設定が既にある場合、`DatadogInstrumentation` の設定はそれを上書きしません。

## ターゲットごとに 1 つのリソース {#one-resource-per-target}

名前空間内で、ワークロードまたは Service をターゲットにできる `DatadogInstrumentation` リソースは 1 つだけです。検証 Webhook は、`targetRef` が既に別のリソースに属しているリソース、または `targetRef` がサポートされていない種類を指しているリソースを拒否します。

## スケジュールされたチェックの確認{#verify-scheduled-checks}

リソースのステータスは、Cluster Agent が設定を受け入れたかどうかを示します。チェックがスケジュールされていることを確認するには、ターゲットワークロードが実行されている Node Agent で `agent configcheck` を実行します。

`DatadogInstrumentation` リソースを通じて設定されたチェックでは、設定プロバイダーとして `instrumentation-checks`、設定ソースとして `datadoginstrumentation:<NAMESPACE>/<CR_NAME>` が表示されます。次の例は、Redis ワークロードをターゲットとするリソースからスケジュールされた `redisdb` チェックの出力を示しています。

```text
> agent configcheck
# other configs...

=== redisdb check ===
Configuration provider: instrumentation-checks
Configuration source: datadoginstrumentation:cache/redis-instrumentation
Config for instance ID: redisdb:d5dd267b580bc10e
host: 10.244.0.7
password: "********"
port: 6379
Init Config:
{}
Log Config:
- tags:
  - env:demo
Auto-discovery IDs:
* redis
```

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/getting_started/containers/autodiscovery/
[2]: /ja/containers/kubernetes/integrations/
[3]: /ja/containers/cluster_agent/
[4]: /ja/integrations/redisdb/
[5]: /ja/containers/guide/template_variables/
[6]: /ja/containers/cluster_agent/endpointschecks/
[7]: https://argoproj.github.io/rollouts/
[8]: /ja/tracing/trace_collection/single-step-apm/kubernetes/?tab=datadoginstrumentationcrdv785#enable-apm-with-datadoginstrumentation