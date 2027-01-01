---
aliases:
- /ja/agent/kubernetes/log
description: Datadog Agent を使用した、Kubernetes 上で実行されるコンテナ化アプリケーションからのログ収集の構成
further_reading:
- link: /agent/kubernetes/apm/
  tag: ドキュメント
  text: アプリケーションのトレースの収集
- link: /agent/kubernetes/prometheus/
  tag: ドキュメント
  text: Prometheus メトリクスの収集
- link: /agent/kubernetes/integrations/
  tag: ドキュメント
  text: アプリケーションのメトリクスとログの自動収集
- link: /agent/guide/autodiscovery-management/
  tag: ドキュメント
  text: データ収集の対象を一部のコンテナのみに制限
- link: /agent/kubernetes/tag/
  tag: ドキュメント
  text: コンテナから出力されるすべてのデータへのタグの割り当て
- link: /containers/troubleshooting/log-collection
  tag: ドキュメント
  text: コンテナログ収集のトラブルシューティング
- link: https://www.datadoghq.com/blog/eks-fargate-logs-datadog
  tag: ブログ
  text: Datadog を使用した Amazon EKS on Fargate のログ監視
- link: https://www.datadoghq.com/blog/manage-kubernetes-observability-with-datadoginstrumentation/
  tag: ブログ
  text: DatadogInstrumentation による Kubernetes のオブザーバビリティの管理
- link: https://www.datadoghq.com/architecture/monitoring-container-apps-logs/
  tag: アーキテクチャセンター
  text: コンテナアプリの監視 - ログ
title: Kubernetes のログ収集
---
このページでは、Kubernetesログファイルからのログ収集について説明します。

コンテナ化されたアプリケーションがログを標準出力および標準エラー(`stdout`/`stderr`)に書き出す場合、コンテナランタイムとKubernetesが自動的にログを管理します。デフォルトでは、[Kubernetes はこれらのログストリームをファイルとして保存します][13]。保存先は、ホスト上の `/var/log/pods` フォルダーと、各 Pod およびコンテナのサブフォルダーです。

Datadog Agentは、以下の手順を使用して、これらのコンテナのKubernetesログファイルを収集できます。この方法は、Kubernetesが作成するPodの一時的な性質に合わせて拡張しやすく、Dockerソケットからログを収集するよりもリソース効率が高くなります。Datadogは、Kubernetesでのログ収集にこの方法を推奨しています。

あるいは、Datadog AgentはDockerソケット経由でDocker APIに繰り返しリクエストを送信することによってもログを収集できます。ただし、これにはKubernetesクラスターのコンテナランタイムとしてDockerが必要です。これは、ログファイルを使用する場合よりもリソースを多く消費します。Dockerソケットを使用してログを収集する方法については、[Dockerソケットを使用したログ収集][1]を参照してください。コンテナ化されたアプリケーションがコンテナ内に保存されたログファイルに書き込んでいる場合、ログ収集が複雑になる可能性があります。[ファイルからのログ収集](#from-a-container-local-log-file)を参照してください。

## セットアップ {#setup}

### ログ収集 {#log-collection}

アプリケーションログの収集を開始する前に、KubernetesクラスターでDatadog Agentが実行されていることを確認してください。

DaemonSetでログ収集を手動で構成する方法については、[DaemonSetのログ収集][9]を参照してください。それ以外の場合は、以下の手順に従います。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

`datadog-agent.yaml` マニフェストを以下のように更新します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>

  features:
    logCollection:
      enabled: true
      containerCollectAll: true
```

次に、新しい構成を適用します。

```shell
kubectl apply -n $DD_NAMESPACE -f datadog-agent.yaml
```

追加の例については、[ログ、メトリクス、APM 収集が有効なサンプルマニフェスト][1]を参照してください。`features.logCollection.containerCollectAll` を `true` に設定すると、デフォルトですべての検出されたコンテナからログを収集できます。`false`（デフォルト）に設定されている場合、ログ収集を有効にするには Autodiscovery のログ構成を指定する必要があります。詳細については、[Log discovery - Filtering](#filtering)を参照してください。

[1]: https://github.com/DataDog/datadog-operator/blob/main/examples/datadogagent/datadog-agent-with-logs-apm.yaml
{{% /tab %}}
{{% tab "Helm" %}}

Helm でログ収集を有効にするには、[datadog-values.yaml][1] ファイルを以下のログ収集構成で更新します。次に、Datadog Helm チャートをアップグレードします。

```yaml
datadog:
  logs:
    enabled: true
    containerCollectAll: true
```

`datadog.logs.containerCollectAll` を `true` に設定すると、デフォルトですべての検出されたコンテナからログを収集できます。`false`（デフォルト）に設定されている場合、ログ収集を有効にするには Autodiscovery のログ構成を指定する必要があります。詳細については、[Log discovery - Filtering](#filtering)を参照してください。

[1]: https://github.com/DataDog/helm-charts/blob/master/charts/datadog/values.yaml
{{% /tab %}}
{{< /tabs >}}

### 非特権{#unprivileged}

{{< tabs >}}
{{% tab "Datadog Operator" %}}
(オプション) 非特権インストールを実行するには、[DatadogAgent カスタムリソース][1]に以下を追加します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiKey: <DATADOG_API_KEY>

  features:
    logCollection:
      enabled: true
      containerCollectAll: true

  override:
    nodeAgent:
      securityContext:
        runAsUser: <USER_ID>
        supplementalGroups:
          - <DOCKER_GROUP_ID>
```

- `<USER_ID>`を、Agent を実行する UID に置き換えます。
- `<DOCKER_GROUP_ID>`を、Docker または containerd のソケットを所有するグループ ID に置き換えます。

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/configuration.v2alpha1.md#override
{{% /tab %}}
{{% tab "Helm" %}}

(オプション) 非特権インストールを実行するには、`values.yaml` ファイルに以下を追加します。

```yaml
datadog:
  securityContext:
    runAsUser: <USER_ID>
    supplementalGroups:
      - <DOCKER_GROUP_ID>
```

- `<USER_ID>`を、Agent を実行する UID に置き換えます。
- `<DOCKER_GROUP_ID>`を、Docker または containerd のソケットを所有するグループ ID に置き換えます。

{{% /tab %}}
{{< /tabs >}}

<div class="alert alert-danger">
<strong>非特権インストールに関する警告</strong>
<br/><br/>
非特権インストールを実行する場合、Agent がログファイルを読み取れる必要がある場所は <code>/var/log/pods</code>.
<br/><br/>
containerd ランタイムを使用している場合、次の場所にあるログファイルは <code>/var/log/pods</code> 次のグループのメンバーが読み取れます。 <code>root</code> グループ上記の手順に従うと、Agent は次のグループに属して実行されます。 <code>root</code> グループ操作は不要です。
<br/><br/>
Docker ランタイムを使用している場合、次の場所にあるログファイルは <code>/var/log/pods</code> へのシンボリックリンクで、 <code>/var/lib/docker/containers</code>をたどれるのは、次のユーザーだけです。 <code>root</code> ユーザーそのため、Docker ランタイムでは、非<code>root</code> Agent が次の場所にあるログを読み取ることはできません <code>/var/log/pods</code>。Docker ソケットを Agent コンテナにマウントし、Docker デーモン経由で Pod のログを取得できるようにする必要があります。
<br/><br/>
からログを収集するには、 <code>/var/log/pods</code> Dockerソケットがマウントされている場合、環境変数 <code>DD_LOGS_CONFIG_K8S_CONTAINER_USE_FILE</code> （または <code>logs_config.k8s_container_use_file</code> 内の <code>datadog.yaml</code>）を <code>true</code>に設定します。これにより、エージェントは強制的にファイル収集モードを使用します。
</div>

## ログの検出 {#log-discovery}

Kubernetes 上の Datadog Agent は、DaemonSet (Datadog Operator または Helm で管理)によってデプロイされます。このDaemonSetは、クラスターの各ノードにAgent Podのレプリカを1つずつスケジュールします。各Agent Podは、それぞれのノード上の他のPodやコンテナのログを報告する役割を担います。[Container Collect All] 機能が有効な場合、Agent は検出されたすべてのコンテナのログをデフォルトのタグセットとともに報告します。

### フィルタリング {#filtering}

[Container Collect All] が有効な場合、ログを収集するコンテナを設定できます。これは、必要に応じてDatadog Agentのログの収集を防ぐのに役立ちます。これを行うには、Datadog Agentに構成を渡して取得対象を制御するか、Kubernetes Podに構成を渡して特定のログをより明示的に除外します。

`DD_CONTAINER_EXCLUDE_LOGS`や`ad.datadoghq.com/logs_exclude`などの除外設定は、[`DatadogInstrumentation` CRD][23]、[Autodiscoveryアノテーション][19]、[Autodiscovery設定ファイル][20]からの設定を含む、明示的なログ収集設定よりも優先されます。

[Container Collect All] が無効な場合(デフォルト)、Agent は明示的なログ設定があるコンテナからのみログを収集します。選択したワークロードからログを収集するには、[`DatadogInstrumentation` CRD][23]、[Autodiscovery アノテーション][19]、または [Autodiscovery 構成ファイル][20]を使用してそれらを構成します。

フィルタリングの詳細については、[Container Discovery Management][8]を参照してください。

### タグ付け {#tagging}

Datadog Agentは、Kubernetesコンテナからのログにデフォルトの[Kubernetesタグ][14]および抽出されたカスタムタグを付与します。[Container Collect All] が有効な場合、Agent はコンテナの短いイメージ名と一致する `source` タグと `service` タグを付けて、そのコンテナのログを報告します。たとえば、`gcr.io/owner/example-image:latest` コンテナイメージを使用するコンテナのログでは、`source`、`service`、および `short_image` タグの値が `example-image` になります。

`service` タグは、[Unified Service Tagging][4] Pod ラベル `tags.datadoghq.com/service: "<SERVICE>"` によって設定することもできます。`source` および `service` 属性の詳細については、[Reserved Attributes][11] を参照してください。

[out of box log pipelines][15] はこのタグを使用してフィルタリングされるため、`source` タグはログにとって重要になる場合があります。ただし、これらのパイプラインは必要に応じて完全にカスタマイズできます。ログのタグをさらにカスタマイズする手順については、以下の [インテグレーションログ](#integration-logs) セクションを参照してください。

## インテグレーションログ {#integration-logs}

[Autodiscovery][10] を使用すると、テンプレートを使用してコンテナ上のログ収集やその他の機能を構成できます。ログ収集を構成するには、次のいずれかの方法を使用します。

- [`DatadogInstrumentation` CRD](#datadoginstrumentation-crd)（推奨）
- [Autodiscovery アノテーション](#autodiscovery-annotations)
- [Autodiscovery 構成ファイル](#autodiscovery-configuration-files)

これらのログ構成に `source` タグと `service` タグを設定することを強く推奨します。`source` タグを Datadog の [標準搭載のログパイプライン][15] のいずれかに一致させると、ログが自動的に強化されます。また、[Datadog のパイプラインライブラリ][16] も参照できます。`service` タグは [Unified Service Tagging][4] を支え、ログを同じサービスのメトリクスやトレースと関連付けます。`source` と `service` が省略された場合、Agent は Unified Service Tagging の `service` タグ (設定されている場合) を使用し、設定されていなければコンテナの短いイメージ名を使用します。

<!-- vale Datadog.headings = NO -->
### `DatadogInstrumentation` CRD {#datadoginstrumentation-crd}
<!-- vale Datadog.headings = YES -->

`DatadogInstrumentation` リソースを使用して、アプリケーション Pod テンプレートを変更せずにログ収集を構成します。この方法では、[Agent のログ収集](#log-collection) を有効にする必要があります。ターゲットワークロードと同じ名前空間にリソースを作成します。

次の例では、`example` Deployment の `app` コンテナからログを収集します。

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: java-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: example
  config:
    logs:
      - containerName: app
        source: java
        service: example-app
        tags:
          - foo:bar
```

リソースを `java-logs.yaml` として保存し、適用して、ステータスを確認します: 

```shell
kubectl apply -f java-logs.yaml
kubectl describe datadoginstrumentation java-logs -n <WORKLOAD_NAMESPACE>
```

#### 複数のコンテナの構成 {#configure-multiple-containers}

同じ Deployment 内の `app` コンテナと `proxy` コンテナの両方からログを収集するには、`spec.config` の下の `logs` セクションを次のように置き換えます。

```yaml
logs:
  - containerName: app
    source: java
    service: example-app
    tags:
      - foo:bar
  - containerName: proxy
    source: nginx
    service: example-proxy
```

更新されたリソースを適用して、アプリケーション Pod を再起動せずにログ収集を変更します。

### Autodiscovery アノテーション {#autodiscovery-annotations}

Autodiscovery を使用すると、Agent はすべての Pod アノテーションからインテグレーションテンプレートを自動的に検索します。

特定のコンテナに特定の構成を適用するには、JSON 形式のログ構成を含むアノテーション `ad.datadoghq.com/<CONTAINER_NAME>.logs` を Pod に追加します。

**注**: Autodiscovery アノテーションは、イメージ**ではなく**名前でコンテナを識別します。これは `<CONTAINER_NAME>` を `.spec.containers[i].name` と照合しようとしますが、`.spec.containers[i].image` とは照合しません。

<div class="alert alert-info">
Kubernetes Pod を <i>直接</i> 定義する場合 ( <code>kind:Pod</code>)、各 Pod のアノテーションをその <code>metadata</code> セクションに、次のセクションに示すように追加します。
<br/><br/>
Kubernetes Pod を <i>間接的に</i> 定義する場合 (レプリケーションコントローラー、ReplicaSet、または Deployment を使用する場合)、Pod テンプレートの下の <code>.spec.template.metadata</code>.</div>

#### 単一コンテナの構成 {#configure-a-single-container}
Pod 内の特定のコンテナのログ収集を構成するには、次のアノテーションを Pod に追加します。

```yaml
apiVersion: v1
kind: Pod
# (...)
metadata:
  name: '<POD_NAME>'
  annotations:
    ad.datadoghq.com/<CONTAINER_NAME>.logs: '[<LOG_CONFIG>]'
    # (...)
spec:
  containers:
    - name: '<CONTAINER_NAME>'
# (...)
```

#### ログの Autodiscovery アノテーションの例 {#example-log-autodiscovery-annotations}

次の Pod アノテーションは、サンプルコンテナのインテグレーションテンプレートを定義します。これは、Deployment 自体ではなく、Pod テンプレートのアノテーション内で定義されます。このログ構成は、`app` コンテナからのすべてのログに `source:java`、`service:example-app`、および追加の `foo:bar` タグを設定します。

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: example
  labels:
    app: example-app
spec:
  selector:
    matchLabels:
      app: example-app
  template:
    metadata:
      labels:
        app: example-app
      annotations:
        ad.datadoghq.com/app.logs: '[{"source":"java", "service":"example-app", "tags":["foo:bar"]}]'
    spec:
      containers:
        - name: app
          image: owner/example-image:latest
```

#### 2 つの異なるコンテナの構成 {#configure-two-different-containers}
Pod 内の 2 つの異なるコンテナ `<CONTAINER_NAME_1>` と `<CONTAINER_NAME_2>` にそれぞれ異なるインテグレーションテンプレートを適用するには、次のアノテーションを Pod に追加します。

```yaml
apiVersion: v1
kind: Pod
# (...)
metadata:
  name: '<POD_NAME>'
  annotations:
    ad.datadoghq.com/<CONTAINER_NAME_1>.logs: '[<LOG_CONFIG_1>]'
    # (...)
    ad.datadoghq.com/<CONTAINER_NAME_2>.logs: '[<LOG_CONFIG_2>]'
spec:
  containers:
    - name: '<CONTAINER_NAME_1>'
    # (...)
    - name: '<CONTAINER_NAME_2>'
# (...)
```

### Autodiscovery 構成ファイル {#autodiscovery-configuration-files}
Datadog Agent に構成ファイルを渡すと、Agent が一致するイメージ識別子を持つコンテナを検出したときに、指定したインテグレーションを実行できます。これにより、一連のコンテナイメージに適用する汎用的なログ構成を作成できます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}
`override.nodeAgent.extraConfd.configDataMap`で、統合ごとにログ収集をカスタマイズできます。この方法では、ConfigMap を作成し、目的の構成ファイルを Agent コンテナにマウントします。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  #(...)
  override:
    nodeAgent:
      extraConfd:
        configDataMap:
          <INTEGRATION_NAME>.yaml: |-
            ad_identifiers:
            - <CONTAINER_IMAGE>

            logs:
            - source: example-source
              service: example-service
```

`<CONTAINER_IMAGE>` は、この構成を適用するコンテナの短いイメージ名と一致させる必要があります。その他の例については、[ConfigMap マッピングを使用したサンプルマニフェスト][1] を参照してください。

[1]: https://github.com/DataDog/datadog-operator/blob/main/examples/datadogagent/datadog-agent-with-extraconfd.yaml
{{% /tab %}}

{{% tab "Helm" %}}
`datadog.confd`内で、統合ごとにログ収集をカスタマイズできます。この方法では、ConfigMap を作成し、目的の構成ファイルを Agent コンテナにマウントします。

```yaml
datadog:
  #(...)
  confd:
    <INTEGRATION_NAME>.yaml: |-
      ad_identifiers:
      - <CONTAINER_IMAGE>
      logs:
      - source: example-source
        service: example-service
```

`<CONTAINER_IMAGE>` は、この構成を適用するコンテナの短いイメージ名と一致させる必要があります。

{{% /tab %}}

{{% tab "キーバリューストア" %}}
次の etcd コマンドは、カスタム `password` パラメーターを持つ Redis インテグレーションテンプレートを作成し、ログに正しい `source` 属性と `service` 属性をタグとして付けます。

```conf
etcdctl mkdir /datadog/check_configs/redis
etcdctl set /datadog/check_configs/redis/logs '[{"source": "redis", "service": "redis", "tags": ["env:prod"]}]'
```

3つの値はそれぞれリストであることに注意してください。Autodiscovery は、共通のリストインデックスに基づいてリスト項目をインテグレーション構成にまとめます。この場合、`check_names[0]`、`init_configs[0]`、`instances[0]` から最初の (かつ唯一の) チェック構成を作成します。

自動構成ファイルとは異なり、**キーバリューストアではコンテナ識別子として短いイメージ名と長いイメージ名のどちらも使用でき**、例えば `redis` または `redis:latest` を指定できます。

Autodiscovery は、[Consul][1]、Etcd、Zookeeper をインテグレーションテンプレートのソースとして使用できます。

キーバリューストアを使用するには、Agent の `datadog.yaml` 構成ファイルで設定し、このファイルをコンテナ化された Agent 内にマウントします。または、キーバリューストアを環境変数としてコンテナ化された Agent に渡します。

#### `datadog.yaml` 内 {#in-datadogyaml}

`datadog.yaml` ファイルで、キーバリューストアの `<KEY_VALUE_STORE_IP>` アドレスと `<KEY_VALUE_STORE_PORT>` を設定します。

  ```yaml
  config_providers:
    - name: etcd
      polling: true
      template_dir: /datadog/check_configs
      template_url: '<KV_STORE_IP>:<KV_STORE_PORT>'
      username:
      password:

    - name: consul
      polling: true
      template_dir: datadog/check_configs
      template_url: '<KV_STORE_IP>:<KV_STORE_PORT>'
      ca_file:
      ca_path:
      cert_file:
      key_file:
      username:
      password:
      token:

    - name: zookeeper
      polling: true
      template_dir: /datadog/check_configs
      template_url: '<KV_STORE_IP>:<KV_STORE_PORT>'
      username:
      password:
  ```

次に、[Agent を再起動][2] して構成の変更を適用します。

#### 環境変数で{#in-environment-variables}

キーバリューストアをテンプレートソースとして有効にすると、Agent は `/datadog/check_configs` キーの下でテンプレートを検索します。Autodiscovery は、次のようなキーと値の階層構造を想定しています。

```yaml
/datadog/
  check_configs/
    <CONTAINER_IMAGE>/
      - logs: ["<LOGS_CONFIG>"]
    ...
```

**注**: キーバリューストアを使用して特定のコンテナに構成を適用する場合、Autodiscovery は `<CONTAINER_IMAGE>` と `.spec.containers[0].image` の照合を試み、コンテナを **イメージ** で識別します。

[1]: /ja/integrations/consul/
[2]: /ja/agent/configuration/agent-commands/
{{% /tab %}}
{{< /tabs >}}

コンテナの短いイメージ名よりも詳細な条件でログ構成をコンテナ群に適用するには、[Autodiscovery コンテナ識別子][22] を参照してください。

## 高度なログ収集{#advanced-log-collection}

例えば次の高度なログ処理を適用するには、`DatadogInstrumentation` リソースまたは Autodiscovery ログアノテーションで `spec.config.logs` を使用します: 

* [Datadog に送信する前にログをフィルタリングする][5]。
* [ログから機密データを除去する][6]。
* [複数行ログの集約に進む][7]。

### コンテナのローカルログファイルから{#from-a-container-local-log-file}

Datadog では、ログ収集をより自動的に設定できるよう、コンテナ化されたアプリケーションに `stdout` および `stderr` 出力ストリームを使用することを推奨します。

ファイルからログを収集するには、`DatadogInstrumentation` ログエントリまたは Autodiscovery ログアノテーションで `type: file` と `path` を設定します。Agent は、コンテナの出力ストリームから収集したログと同じコンテナタグを追加します。詳しくは、[推奨構成](#recommended-configurations) セクションを参照してください。

これらのファイルパスは、Agent コンテナに対して **相対的**です。そのため、Agent がログファイルに適切にアクセスできるよう、ログファイルを含むディレクトリをアプリケーションコンテナと Agent コンテナの両方にマウントする必要があります。

例えば、`/var/log/example/app.log` に書き込むアプリケーションには、共有 `hostPath` ボリュームを使用します: 

{{< tabs >}}
{{% tab "DatadogInstrumentation CRD" %}}

ターゲットとなるワークロードのネームスペースに、以下のリソースを適用します。[**Annotations**](アノテーション) タブに示されているように、`logger` ワークロードも `hostPath` ボリューム上の `/var/log/example` にログを書き込む必要があります: 

```yaml
apiVersion: datadoghq.com/v1alpha1
kind: DatadogInstrumentation
metadata:
  name: logger-logs
  namespace: <WORKLOAD_NAMESPACE>
spec:
  targetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: logger
  config:
    logs:
      - containerName: busybox
        type: file
        path: /var/log/example/app.log
        source: example-source
        service: example-service
```

{{% /tab %}}
{{% tab "[Annotations]" %}}

```yaml
apiVersion: v1
kind: Pod
metadata:
  name: logger
  annotations:
    ad.datadoghq.com/busybox.logs: |
      [{
          "type": "file",
          "path": "/var/log/example/app.log",
          "source": "example-source",
          "service": "example-service"
      }]
spec:
  containers:
   - name: busybox
     image: busybox
     command: [ "/bin/sh", "-c", "--" ]
     args: [ "while true; do sleep 1; echo `date` example file log >> /var/log/example/app.log; done;" ]
     volumeMounts:
     - name: applogs
       mountPath: /var/log/example
  volumes:
     - name: applogs
       hostPath:
         path: /var/log/example
```

{{% /tab %}}
{{< /tabs >}}

いずれの方法でも、Agent がログファイルを読み取れるように、同じホストディレクトリを Agent コンテナにマウントします: 

```yaml
  containers:
  - name: agent
    # (...)
    volumeMounts:
    - mountPath: /var/log/example
      name: applogs
    # (...)
  volumes:
  - name: applogs
    hostPath:
      path: /var/log/example
    # (...)
```
#### 推奨構成 {#recommended-configurations}
- この戦略は特定のポッドには有効ですが、複数のアプリでこの戦略を使用すると煩雑になる可能性があります。また、複数のレプリカが同じログパスを使用している場合、問題が発生する可能性があります。可能であれば、Datadog では [Autodiscovery テンプレート変数][17] `%%kube_pod_name%%` を活用することを推奨します。例えば、`path` がこの変数を参照するように設定できます: `"path": "/var/log/example/%%kube_pod_name%%/app.log"`。その場合、アプリケーションポッドもこの新しいパスに従ってログファイルを書き込む必要があります。[Downward API][18] を使用して、アプリケーションが自身の Pod 名を特定できるようにすることができます。

- ファイルログ構成は、そのコンテナの`stdout`および`stderr`の自動収集を置き換えます。両方を収集するには、コンテナ出力ストリーム用に 2 つ目のログエントリを追加します。`DatadogInstrumentation` については、次の `spec.config.logs` エントリを使用します: 

  ```yaml
  logs:
    - containerName: busybox
      type: file
      path: /var/log/example/app.log
      source: file
      service: example-service
    - containerName: busybox
      source: container
      service: example-service
  ```

  アノテーションについては、以下を使用します: 

  ```yaml
  ad.datadoghq.com/<CONTAINER_NAME>.logs: |
    [
      {"type":"file","path":"/var/log/example/app.log","source":"file","service":"example-service"},
      {"source":"container","service":"example-service"}
    ]
  ```

- `source` と `service` にはデフォルト値がないため、ファイルログエントリではこれらを明示的に設定します。

## トラブルシューティング {#troubleshooting}

トラブルシューティングの手順については、[Container Log Collection Troubleshooting][21] を参照します。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/agent/faq/log-collection-with-docker-socket/
[2]: /ja/agent/kubernetes/
[3]: /ja/integrations/#cat-autodiscovery
[4]: /ja/getting_started/tagging/unified_service_tagging/?tab=kubernetes
[5]: /ja/agent/logs/advanced_log_collection/?tab=annotations#filter-logs
[6]: /ja/agent/logs/advanced_log_collection/?tab=annotations#scrub-sensitive-data-from-your-logs
[7]: /ja/agent/logs/advanced_log_collection/?tab=annotations#manually-aggregate-multi-line-logs
[8]: /ja/agent/guide/autodiscovery-management/
[9]: /ja/containers/guide/kubernetes_daemonset/#log-collection
[10]: /ja/getting_started/containers/autodiscovery
[11]: /ja/logs/log_configuration/attributes_naming_convention/
[12]: /ja/getting_started/tagging/assigning_tags/#integration-inheritance
[13]: https://kubernetes.io/docs/concepts/cluster-administration/logging/#log-location-node
[14]: /ja/containers/kubernetes/tag
[15]: /ja/logs/log_configuration/pipelines/?tab=source#integration-pipelines
[16]: https://app.datadoghq.com/logs/pipelines/pipeline/library
[17]: /ja/containers/guide/template_variables/
[18]: https://kubernetes.io/docs/tasks/inject-data-application/environment-variable-expose-pod-information/
[19]: /ja/containers/kubernetes/log/?tab=helm#autodiscovery-annotations
[20]: /ja/containers/kubernetes/log/?tab=helm#autodiscovery-configuration-files
[21]: /ja/containers/troubleshooting/log-collection/?tab=datadogoperator
[22]: /ja/containers/guide/ad_identifiers/
[23]: /ja/containers/guide/configure-autodiscovery-with-the-datadoginstrumentation-crd/