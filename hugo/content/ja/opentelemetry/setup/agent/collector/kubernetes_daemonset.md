---
aliases:
- /ja/opentelemetry/agent/install_agent_with_collector
- /ja/opentelemetry/setup/ddot_collector/install/kubernetes
- /ja/opentelemetry/setup/ddot_collector/install/kubernetes_daemonset/
- /ja/opentelemetry/setup/ddot_collector/install/
code_lang: kubernetes_daemonset
code_lang_weight: 1
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: ドキュメント
  text: Agent's Collector にコンポーネントを追加する
title: Agent's Collector を Kubernetes DaemonSet としてセットアップする
type: multi-code-lang
---
## 概要 {#overview}

Helm または Datadog Operator を使用して、Agent's Collector を Kubernetes DaemonSet としてデプロイします。Agent's Collector は、Datadog Agent と並行して別のプロセスとして実行される OpenTelemetry Collector です。Datadog Agent なしで DDOT Collector を実行するには、[Kubernetes への DDOT Collector のインストール][59]を参照します。

<div class="alert alert-info">
  <strong>追加の OpenTelemetry コンポーネントが必要ですか？</strong>デフォルトパッケージに含まれるもの以外のコンポーネントが必要な場合は、<a href="/opentelemetry/setup/agent/custom_components">Agent's Collector にコンポーネントを追加する</a>に従って、Datadog Agent の機能を拡張します。デフォルトで含まれるコンポーネントのリストについては、<a href="/opentelemetry/agent/#opentelemetry-collector-components">OpenTelemetry Collector コンポーネント</a>を参照します。
</div>

## 要件 {#requirements}

このガイドを完了するには、以下が必要です。

**Datadog アカウント**: 
1. Datadog アカウントをお持ちでない場合は、[Datadog アカウントを作成][1]します。
1. [Datadog API キー][2]を探すか、作成します。

**ソフトウェア**: 
マシンに以下をインストールしてセットアップします。

- Kubernetes クラスター (v1.29+)
- [Helm (v3+)][54]
- [kubectl][5]

**ネットワーク**: {{% otel-network-requirements %}}

## OpenTelemetry Collector を使用して Datadog Agent をインストールする {#install-the-datadog-agent-with-opentelemetry-collector}

### インストール方法を選択する {#select-installation-method}

以下のいずれかのインストール方法を選択します。

- [Datadog Operator][55]: Datadog のセットアップを自動的に調整・維持する、[Kubernetes ネイティブ][56]なアプローチです。デプロイのステータス、正常性、エラーをカスタムリソースのステータスで報告し、より高レベルの設定オプションによって設定ミスのリスクを軽減します。
- [Helm チャート][4]: Datadog Agent をデプロイするための簡単な方法です。バージョニング、ロールバック、テンプレート機能を提供し、デプロイの一貫性を保ち、複製を容易にします。

{{< tabs >}}
{{% tab "Datadog Operator" %}}
### Datadog Operator をインストールする {#install-the-datadog-operator}

[Datadog Operator Helm チャート][1]を使用して、クラスターに Datadog Operator をインストールできます: 

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
helm install datadog-operator datadog/datadog-operator
```

[1]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog-operator/README.md
{{% /tab %}}
{{% tab "Helm" %}}
### Datadog Helm リポジトリを追加する {#add-the-datadog-helm-repository}

Datadog リポジトリを Helm リポジトリに追加するには、以下を実行します。

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

{{% /tab %}}
{{< /tabs >}}

### Datadog API キーを設定する {#set-up-datadog-api-key}

1. Datadog [API キー][2]を取得します。
1. API キーを Kubernetes シークレットとして保存します: 
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>
   ```
   `<DD_API_KEY>`を実際の Datadog API キーに置き換えます。

### Datadog Agent を設定する {#configure-the-datadog-agent}

{{< tabs >}}
{{% tab "Datadog Operator" %}}
Datadog Operator をデプロイした後、Kubernetes クラスター内の Datadog Agent、Cluster Agent、Cluster Checks Runners (使用する場合)のデプロイを開始する `DatadogAgent` リソースを作成します。Datadog Agent は DaemonSet としてデプロイされ、クラスターのすべてのノードでポッドを実行します。

1. `datadog-agent.yaml` ファイルを使用して、`DatadogAgent` のデプロイ構成を指定します。

{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="true" >}}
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
{{< /code-block >}}

  - `<CLUSTER_NAME>` をクラスター名に置き換えます。
  - `<DATADOG_SITE>` を[Datadog サイト][1]に置き換えます。サイトは {{< region-param key="dd_site" code="true" >}}。(右側で正しい {{< ui >}}DATADOG SITE{{< /ui >}} が選択されていることを確認してください。)

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">FED の場合は、これも設定します <code>useFIPSAgent: true</code> の下で <code>spec.global</code> FIPS 準拠の Agent イメージを使用するために。<a href="/agent/configuration/fips-compliance/">FIPS コンプライアンス</a>を参照します。</div>
{{% /site-region %}}

2. OpenTelemetry Collector を有効にします: 

{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="true" >}}
  # Enable Features
  features:
    otelCollector:
      enabled: true
{{< /code-block >}}

Datadog Operator は、デフォルトで OpenTelemetry Collector をポート `4317` (名前は `otel-grpc`)と `4318` (名前は `otel-http`)にバインドします。

3. (オプション)追加の Datadog 機能を有効にします: 

<div class="alert alert-warning">これらの機能を有効にすると、追加料金が発生する場合があります。続行する前に、<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を確認し、カスタマーサクセスマネージャーに相談してください。</div>

{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="true" >}}
  # Enable Features
  features:
  ...
    apm:
      enabled: true
    orchestratorExplorer:
      enabled: true
    processDiscovery:
      enabled: true
    liveProcessCollection:
      enabled: true
    usm:
      enabled: true
    clusterChecks:
      enabled: true
{{< /code-block >}}

追加の Datadog 機能を有効にする際は、Datadog の環境変数に依存せず、常に Datadog または OpenTelemetry Collector の構成ファイルを使用します。

**注**: Operator `v1.22.0` 以降、Agent's Collector コンテナは `-full` Agent イメージの代わりに `ddot-collector` イメージを使用します。
- ノード Agent のイメージタグをオーバーライドする場合は、OTel コンテナがスケジュールされるように `7.67.0` 以上のタグを使用します (`ddot-collector` イメージは `7.67.0` 以上でのみサポートされます)。
- `ddot-collector` イメージには `-full` バリアントはありません。`-full` イメージが必要な場合は、`spec.override.nodeAgent.image.name` を完全な Agent イメージ (例: `registry.datadoghq.com/agent:{{% version key="agent_version" %}}-full`)。

[1]: /ja/getting_started/site
[2]: /ja/containers/guide/changing_container_registry/
{{% /tab %}}
{{% tab "Helm" %}}
YAML ファイルを使用して、[Datadog Agent チャート][1]の Helm チャートパラメーターを指定します。

1. 空の `datadog-values.yaml` ファイルを作成します: 

```shell
touch datadog-values.yaml
```

<div class="alert alert-info">指定されていないパラメーターには、<a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/values.yaml">values.yaml</a> のデフォルト値が使用されます。</div>

2. Datadog API キーのシークレットを設定します: 

{{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
{{< /code-block >}}

`<DATADOG_SITE>` を[Datadog サイト][2]に設定します。設定しない場合は、デフォルトで US1 サイトの `datadoghq.com` になります。

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">FED の場合は、これも設定します <code>useFIPSAgent: true</code> 使用するファイルのルートで <code>datadog-values.yaml</code> FIPS 準拠の Agent イメージを使用するために。<a href="/agent/configuration/fips-compliance/">FIPS コンプライアンス</a>を参照します。</div>
{{% /site-region %}}

3. OpenTelemetry Collector を有効にし、必要なポートを設定します: 

{{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  otelCollector:
    enabled: true
    ports:
      - containerPort: "4317" # default port for OpenTelemetry gRPC receiver.
        hostPort: "4317"
        name: otel-grpc
      - containerPort: "4318" # default port for OpenTelemetry HTTP receiver
        hostPort: "4318"
        name: otel-http
{{< /code-block >}}

`hostPort` を設定して、コンテナポートを外部ネットワークに公開します。これにより、Datadog Agent が割り当てられているノードの IP アドレスを指すように OTLP エクスポーターを設定できます。

ポートを公開しない場合は、代わりに Agent サービスを使用できます: 
   - 以下の <code>hostPort</code> エントリをお使いの <code>datadog-values.yaml</code> ファイルから削除します。
   - アプリケーションのデプロイファイル (`deployment.yaml`)で、Agent サービスを使用するように OTLP エクスポーターを設定します: 
      ```yaml
      env:
        - name: OTEL_EXPORTER_OTLP_ENDPOINT
          value: 'http://<SERVICE_NAME>.<SERVICE_NAMESPACE>.svc.cluster.local'
        - name: OTEL_EXPORTER_OTLP_PROTOCOL
          value: 'grpc'
      ```

4. (オプション)追加の Datadog 機能を有効にします: 

<div class="alert alert-warning">これらの機能を有効にすると、追加料金が発生する場合があります。続行する前に、<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を確認し、カスタマーサクセスマネージャーに相談してください。</div>

{{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  apm:
    portEnabled: true
    peer_service_aggregation: true
  orchestratorExplorer:
    enabled: true
  processAgent:
    enabled: true
    processCollection: true
{{< /code-block >}}

追加の Datadog 機能を有効にする際は、Datadog の環境変数に依存せず、常に Datadog または OpenTelemetry Collector の構成ファイルを使用します。

5. (オプション)ポッドのラベルを収集し、タグとしてメトリクス、トレース、ログに付与します: 

<div class="alert alert-warning">カスタムメトリクスは課金に影響する場合があります。詳細については、<a href="https://docs.datadoghq.com/account_management/billing/custom_metrics">カスタムメトリクスの課金ページ</a>を参照してください。</div>

{{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  podLabelsAsTags:
    app: kube_app
    release: helm_release
{{< /code-block >}}

{{% collapse-content title="完成した datadog-values.yaml ファイル" level="p" %}}
`datadog-values.yaml`ファイルは、以下のような内容になります。
{{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="false" >}}
datadog:
  site: datadoghq.com
  apiKeyExistingSecret: datadog-secret

  otelCollector:
    enabled: true
    ports:
      - containerPort: "4317"
        hostPort: "4317"
        name: otel-grpc
      - containerPort: "4318"
        hostPort: "4318"
        name: otel-http
  apm:
    portEnabled: true
    peer_service_aggregation: true
  orchestratorExplorer:
    enabled: true
  processAgent:
    enabled: true
    processCollection: true

  podLabelsAsTags:
    app: kube_app
    release: helm_release
   {{< /code-block >}}

{{% /collapse-content %}}

[1]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[2]: /ja/getting_started/site/
[3]: /ja/containers/guide/changing_container_registry/
{{% /tab %}}
{{< /tabs >}}

### OpenTelemetry Collector の設定 {#configure-the-opentelemetry-collector}

Agent's Collector は Datadog Agent とは別のプロセスとして実行されるため、受信したテレメトリのホスト名属性が Datadog Agent のホスト名とは異なる名前に解決される可能性があります。`infraattributes` プロセッサを使用すると、代わりに Datadog Agent のホスト名を適用できます。推奨される設定については、[ホスト名とタグ付け][58] を参照します。

{{< tabs >}}
{{% tab "Datadog Operator" %}}
Datadog Operator は、出発点として使用できる OpenTelemetry Collector 設定のサンプルを提供しています。この設定を変更する必要がある場合、Datadog Operator はカスタム Collector 設定を提供するための 2 つの方法をサポートしています。

- **インライン設定**: カスタム Collector 設定を `features.otelCollector.conf.configData` フィールドに直接追加します。
- **ConfigMap ベースの設定**: Collector 設定を ConfigMap に保存し、`features.otelCollector.conf.configMap` フィールドで参照します。このアプローチにより、Collector 設定を `DatadogAgent` リソースから分離した状態で保持できます。

####  インライン Collector 設定 {#inline-collector-configuration}

以下のスニペットでは、Collector 設定は `features.otelCollector.conf.configData` パラメーターの直下に配置されています。

{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="false" >}}
  ...
  # Enable Features
  features:
    otelCollector:
      enabled: true
      ports:
        - containerPort: 4317
          hostPort: 4317
          name: otel-grpc
        - containerPort: 4318
          hostPort: 4318
          name: otel-http
      conf:
        configData: |-
          receivers:
            prometheus:
              config:
                scrape_configs:
                  - job_name: "otelcol"
                    scrape_interval: 10s
                    static_configs:
                      - targets:
                          - 0.0.0.0:8888
            otlp:
              protocols:
                grpc:
                  endpoint: 0.0.0.0:4317
                http:
                  endpoint: 0.0.0.0:4318
          exporters:
            debug:
              verbosity: detailed
            datadog:
              api:
                key: ${env:DD_API_KEY}
                site: ${env:DD_SITE}
              sending_queue:
                batch:
                  flush_timeout: 10s
          processors:
            infraattributes:
              cardinality: 2
            cumulativetodelta:
          connectors:
            datadog/connector:
              traces:
          service:
            pipelines:
              traces:
                receivers: [otlp]
                processors: [infraattributes]
                exporters: [debug, datadog, datadog/connector]
              metrics:
                receivers: [otlp, datadog/connector, prometheus]
                processors: [infraattributes, cumulativetodelta]
                exporters: [debug, datadog]
              logs:
                receivers: [otlp]
                processors: [infraattributes]
                exporters: [debug, datadog]
{{< /code-block >}}

{{% otel-infraattributes-prereq %}}

この `DatadogAgent` リソースを含む `datadog-agent.yaml` ファイルを適用すると、Operator は Collector 設定を Agent DaemonSet に自動的にマウントします。

{{% collapse-content title="インライン Collector 設定を含む完成した datadog-agent.yaml ファイル" level="p" %}}
インライン Collector 設定を含む完成した `datadog-agent.yaml` は、以下のような内容になります。
{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="false" >}}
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

  # Enable Features
  features:
    apm:
      enabled: true
    orchestratorExplorer:
      enabled: true
    processDiscovery:
      enabled: true
    liveProcessCollection:
      enabled: true
    usm:
      enabled: true
    clusterChecks:
      enabled: true
    otelCollector:
      enabled: true
      ports:
        - containerPort: 4317
          hostPort: 4317
          name: otel-grpc
        - containerPort: 4318
          hostPort: 4318
          name: otel-http
      conf:
        configData: |-
          receivers:
            prometheus:
              config:
                scrape_configs:
                  - job_name: "datadog-agent"
                    scrape_interval: 10s
                    static_configs:
                      - targets:
                          - 0.0.0.0:8888
            otlp:
              protocols:
                grpc:
                  endpoint: 0.0.0.0:4317
                http:
                  endpoint: 0.0.0.0:4318
          exporters:
            debug:
              verbosity: detailed
            datadog:
              api:
                key: ${env:DD_API_KEY}
                site: ${env:DD_SITE}
              sending_queue:
                batch:
                  flush_timeout: 10s
          processors:
            infraattributes:
              cardinality: 2
            cumulativetodelta:
          connectors:
            datadog/connector:
              traces:
          service:
            pipelines:
              traces:
                receivers: [otlp]
                processors: [infraattributes]
                exporters: [debug, datadog, datadog/connector]
              metrics:
                receivers: [otlp, datadog/connector, prometheus]
                processors: [infraattributes, cumulativetodelta]
                exporters: [debug, datadog]
              logs:
                receivers: [otlp]
                processors: [infraattributes]
                exporters: [debug, datadog]
{{< /code-block >}}
{{% /collapse-content %}}

#### ConfigMap ベースの Collector 設定 {#configmap-based-collector-configuration}

より複雑な設定や頻繁に更新される設定の場合、Collector 設定を ConfigMap に保存することで、バージョン管理を簡素化できます。

1. Collector 設定を含む ConfigMap を作成します。

{{< code-block lang="yaml" filename="configmap.yaml" collapsible="false" >}}
apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-agent-config-map
data:
  # must be named otel-config.yaml
  otel-config.yaml: |-
    receivers:
      prometheus:
        config:
          scrape_configs:
            - job_name: "datadog-agent"
              scrape_interval: 10s
              static_configs:
                - targets:
                    - 0.0.0.0:8888
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    exporters:
      debug:
        verbosity: detailed
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    processors:
      infraattributes:
        cardinality: 2
      cumulativetodelta:
    connectors:
      datadog/connector:
        traces:
    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [infraattributes]
          exporters: [debug, datadog, datadog/connector]
        metrics:
          receivers: [otlp, datadog/connector, prometheus]
          processors: [infraattributes, cumulativetodelta]
          exporters: [debug, datadog]
        logs:
          receivers: [otlp]
          processors: [infraattributes]
          exporters: [debug, datadog]
{{< /code-block >}}

<div class="alert alert-danger">ConfigMap 内の Collector 設定用フィールドの名前は <code>otel-config.yaml</code>.</div>

2. `features.otelCollector.conf.configMap` パラメーターを使用して、`DatadogAgent` リソース内の `otel-agent-config-map` ConfigMap を参照します。
{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="false" >}}
  ...
  # Enable Features
  features:
    otelCollector:
      enabled: true
      ports:
        - containerPort: 4317
          hostPort: 4317
          name: otel-grpc
        - containerPort: 4318
          hostPort: 4318
          name: otel-http
      conf:
        configMap:
          name: otel-agent-config-map
{{< /code-block >}}

Operator は、ConfigMap から `otel-config.yaml` を Agent の OpenTelemetry Collector DaemonSet に自動的にマウントします。

{{% collapse-content title="Collector 設定を ConfigMap に保存した場合の完成した datadog-agent.yaml ファイル" level="p" %}}
ConfigMap として定義された Collector 設定を含む完成した `datadog-agent.yaml` は、次のようになります。
{{< code-block lang="yaml" filename="datadog-agent.yaml" collapsible="false" >}}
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

  # Enable Features
  features:
    apm:
      enabled: true
    orchestratorExplorer:
      enabled: true
    processDiscovery:
      enabled: true
    liveProcessCollection:
      enabled: true
    usm:
      enabled: true
    clusterChecks:
      enabled: true
    otelCollector:
      enabled: true
      ports:
        - containerPort: 4317
          hostPort: 4317
          name: otel-grpc
        - containerPort: 4318
          hostPort: 4318
          name: otel-http
      conf:
        configMap:
          name: otel-agent-config-map
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-agent-config-map
data:
  # must be named otel-config.yaml
  otel-config.yaml: |-
    receivers:
      prometheus:
        config:
          scrape_configs:
            - job_name: "datadog-agent"
              scrape_interval: 10s
              static_configs:
                - targets:
                    - 0.0.0.0:8888
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    exporters:
      debug:
        verbosity: detailed
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    processors:
      infraattributes:
        cardinality: 2
      cumulativetodelta:
    connectors:
      datadog/connector:
        traces:
    service:
      pipelines:
        traces:
          receivers: [otlp]
          processors: [infraattributes]
          exporters: [debug, datadog, datadog/connector]
        metrics:
          receivers: [otlp, datadog/connector, prometheus]
          processors: [infraattributes, cumulativetodelta]
          exporters: [debug, datadog]
        logs:
          receivers: [otlp]
          processors: [infraattributes]
          exporters: [debug, datadog]
{{< /code-block >}}
{{% /collapse-content %}}

{{% /tab %}}
{{% tab "Helm" %}}
Datadog Helm チャートには、開始点として使用できるサンプル OpenTelemetry Collector 設定が用意されています。このセクションでは、定義済みのパイプラインと含まれている OpenTelemetry コンポーネントについて説明します。

これは `otel-config.yaml` における完全な OpenTelemetry Collector 設定です。

{{< code-block lang="yaml" filename="otel-config.yaml" disable_copy="false" collapsible="true" >}}
receivers:
  prometheus:
    config:
      scrape_configs:
        - job_name: "otelcol"
          scrape_interval: 10s
          static_configs:
            - targets: ["0.0.0.0:8888"]
  otlp:
    protocols:
      grpc:
         endpoint: 0.0.0.0:4317
      http:
         endpoint: 0.0.0.0:4318
exporters:
  debug:
    verbosity: detailed
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
    sending_queue:
      batch:
        flush_timeout: 10s
processors:
  infraattributes:
    cardinality: 2
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes]
      exporters: [datadog, datadog/connector]
    metrics:
      receivers: [otlp, datadog/connector, prometheus]
      processors: [infraattributes, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes]
      exporters: [datadog]

{{< /code-block >}}

{{% otel-infraattributes-prereq %}}

{{% /tab %}}
{{< /tabs >}}

#### 主要コンポーネント{#key-components}

テレメトリデータを Datadog に送信するために、設定で以下のコンポーネントが定義されています。

{{< img src="/opentelemetry/embedded_collector/components-3.jpg" alt="エージェントのデプロイパターンを示す図" style="width:100%;" >}}

##### Datadog コネクタ{#datadog-connector}

[Datadog コネクタ][6] は、Datadog APM トレースメトリクスを計算します。

{{< code-block lang="yaml" filename="otel-config.yaml" disable_copy="false" collapsible="true" >}}
connectors:
  datadog/connector:
    traces:
{{< /code-block >}}

##### Datadog エクスポーター{#datadog-exporter}

[Datadog エクスポーター][7] は、トレース、メトリクス、およびログを Datadog にエクスポートします。

{{< code-block lang="yaml" filename="otel-config.yaml" disable_copy="false" collapsible="true" >}}
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: ${env:DD_SITE}
    sending_queue:
      batch:
        flush_timeout: 10s
{{< /code-block >}}

**注**: `key` が指定されていないかシークレットに設定されている場合、または `site` が指定されていない場合、システムはコアエージェント設定の値を使用します。デフォルトでは、コアエージェントはサイトを `datadoghq.com`（US1）に設定します。

##### Prometheus レシーバー{#prometheus-receiver}

[Prometheus レシーバー][8] は、メトリクスパイプライン用に OpenTelemetry Collector からヘルスメトリクスを収集します。

{{< code-block lang="yaml" filename="otel-config.yaml" disable_copy="false" collapsible="true" >}}
receivers:
  prometheus:
    config:
      scrape_configs:
        - job_name: "otelcol"
          scrape_interval: 10s
          static_configs:
            - targets: ["0.0.0.0:8888"]
{{< /code-block >}}

詳細については、[Collector Health Metrics][8] のドキュメントを参照します。

### OpenTelemetry Collector を使用した Agent のデプロイ {#deploy-the-agent-with-the-opentelemetry-collector}

{{< tabs >}}
{{% tab "Datadog Operator" %}}
設定ファイルを使用して Datadog Agent をデプロイします。

```shell
kubectl apply -f datadog-agent.yaml
```

これにより、Datadog Agent が Agent の Collector とともに DaemonSet としてデプロイされます。Collector は、[Agent デプロイパターン][1]に従い、アプリケーションと同じホスト上で実行されます。[Gateway デプロイパターン][2]については、[Kubernetes ゲートウェイインストールガイド][3]に従います。

[1]: https://opentelemetry.io/docs/collector/deployment/agent/
[2]: https://opentelemetry.io/docs/collector/deployment/gateway/
[3]: /ja/opentelemetry/setup/agent/collector/kubernetes_gateway/
{{% /tab %}}
{{% tab "Helm" %}}
Kubernetes 環境で OpenTelemetry Collector を伴う Datadog Agent をインストールまたはアップグレードするには、以下のいずれかの Helm コマンドを使用します。

- デフォルトの OpenTelemetry Collector 設定の場合:
   ```shell
   helm upgrade -i <RELEASE_NAME> datadog/datadog -f datadog-values.yaml
   ```

- カスタム OpenTelemetry Collector 設定の場合:
   ```shell
   helm upgrade -i <RELEASE_NAME> datadog/datadog \
     -f datadog-values.yaml \
     --set-file datadog.otelCollector.config=otel-config.yaml
   ```
   このコマンドを使用すると、独自の `otel-config.yaml` ファイルを指定できます。

`<RELEASE_NAME>` を使用している Helm リリース名に置き換えます。

<div class="alert alert-info">デプロイプロセス中に警告が表示される場合があります。これらの警告は無視して問題ありません。</div>

この Helm チャートは、OpenTelemetry Collector を備えた Datadog Agent を DaemonSet としてデプロイします。Collector は、[Agent デプロイパターン][1]に従い、アプリケーションと同じホスト上にデプロイされます。[Gateway デプロイパターン][2]については、[Kubernetes ゲートウェイインストールガイド][3]に従います。

[1]: https://opentelemetry.io/docs/collector/deployment/agent/
[2]: https://opentelemetry.io/docs/collector/deployment/gateway/
[3]: /ja/opentelemetry/setup/agent/collector/kubernetes_gateway/
{{% /tab %}}
{{< /tabs >}}

{{% collapse-content title="デプロイ図" level="p" %}}
{{< img src="/opentelemetry/embedded_collector/deployment-2.png" alt="エージェントのデプロイパターンを示す図" style="width:100%;" >}}
{{% /collapse-content %}}

## Datadog へのテレメトリの送信 {#send-your-telemetry-to-datadog}

テレメトリデータを Datadog に送信するには: 

1. [アプリケーションのインスツルメント](#instrument-the-application)
2. [アプリケーションの設定](#configure-the-application)
3. [オブザーバビリティデータの関連付け](#correlate-observability-data)
4. [アプリケーションの実行](#run-the-application)

### アプリケーションのインスツルメント {#instrument-the-application}

[OpenTelemetry API][12] を使用してアプリケーションをインスツルメントします。

{{% collapse-content title="OpenTelemetry API でインスツルメントされたアプリケーションの例" level="p" %}}
例として、すでにインスツルメント済みの [カレンダーサンプルアプリケーション][9] を使用できます。以下のコードは、OpenTelemetry のアノテーションと API を使用して、[CalendarService.getDate()][10] メソッドをインスツルメントします。
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### アプリケーションの設定 {#configure-the-application}

アプリケーションコンテナは、同じホスト上の Agent の Collector にデータを送信する必要があります。Collector は DaemonSet として実行されるため、ローカルホストを OTLP エンドポイントとして指定する必要があります。

`OTEL_EXPORTER_OTLP_ENDPOINT` 環境変数がまだ設定されていない場合は、アプリケーションの Deployment マニフェストファイルに追加します。
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: HOST_IP
    valueFrom:
     fieldRef:
        fieldPath: status.hostIP
  - name: OTLP_GRPC_PORT
    value: "4317"
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: 'http://$(HOST_IP):$(OTLP_GRPC_PORT)'
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
   {{< /code-block >}}

### オブザーバビリティデータの関連付け {#correlate-observability-data}

[統合サービスタグ付け][14] により、Datadog 内のオブザーバビリティデータが関連付けられるため、一貫したタグを使用してメトリクス、トレース、ログ間を移動できます。

コンテナ化された環境では、OpenTelemetry リソース属性の環境変数を使用して、`env`、`service`、および `version` を設定します。Agent の Collector はこのタグ付け設定を検出し、コンテナから収集するデータに適用します。

アプリケーションのデプロイメントマニフェストに、以下の環境変数を追加します。

{{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: <SERVICE>
spec:
  template:
    spec:
      containers:
      - name: <SERVICE>
        env:
          - name: OTEL_SERVICE_NAME
            value: "<SERVICE>"
          - name: OTEL_RESOURCE_ATTRIBUTES
            value: "service.version=<VERSION>,deployment.environment.name=<ENV>"
{{< /code-block >}}

<div class="alert alert-info">あるいは、<a href="/getting_started/tagging/unified_service_tagging/?tab=kubernetes#configuration">Datadog 固有の Kubernetes ラベル</a>を使用して、統合サービスタグ付けを設定することもできます。両方のアプローチを併用しないでください。タグが重複して作成されます。</div>

### アプリケーションの実行 {#run-the-application}

デプロイメントマニフェストに加えた変更を適用するために、アプリケーションを再デプロイします。更新された設定が有効になると、メトリクス、トレース、ログに対して統合サービスタグ付けが完全に有効になります。

## Datadog でのオブザーバビリティデータの調査 {#explore-observability-data-in-datadog}

Datadog を使用して、アプリケーションのオブザーバビリティデータを調査します。

### Fleet Automation {#fleet-automation}

Datadog Agent および Collector の構成を調査します。

{{< img src="/opentelemetry/embedded_collector/fleet_automation.png" alt="[Fleet Automation](フリートオートメーション) ページから Agent および Collector の構成を確認します。" style="width:100%;" >}}

### Live Container Monitoring {#live-container-monitoring}

Live Container Monitoring 機能を使用して、コンテナの健全性を監視します。

{{< img src="/opentelemetry/embedded_collector/containers.png" alt="[Containers](コンテナ) ページからコンテナの健全性を監視します。" style="width:100%;" >}}

### インフラストラクチャノードの健全性 {#infrastructure-node-health}

ランタイムおよびインフラストラクチャのメトリクスを表示して、ノードのパフォーマンスを可視化、監視、測定します。

{{< img src="/opentelemetry/embedded_collector/infrastructure.png" alt="[Host List](ホストリスト) からランタイムおよびインフラストラクチャのメトリクスを表示します。" style="width:100%;" >}}

### ログ {#logs}

ログを表示して、アプリケーションおよびシステムの運用を監視し、トラブルシューティングを行います。

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="[Log Explorer](ログエクスプローラー) でログを表示します。" style="width:100%;" >}}

### トレース {#traces}

トレースとスパンを表示し、同じトレースに関連付けられたインフラストラクチャメトリクスとともに、アプリケーションが処理したリクエストのステータスとパフォーマンスを観測します。

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="[Trace Explorer](トレースエクスプローラー) でトレースを表示します。" style="width:100%;" >}}

### ランタイムメトリクス {#runtime-metrics}

アプリケーションの JVM (Java 仮想マシン) ランタイムメトリクスを監視します。

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="[JVM Metrics](JVM メトリクス) ダッシュボードで JVM メトリクスを表示します。" style="width:100%;" >}}

### Collector の健全性メトリクス {#collector-health-metrics}

Agent の Collector のメトリクスを表示して、Collector の健全性を監視します。

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="OTel (OpenTelemetry) ダッシュボードで Collector の健全性メトリクスを表示します。" style="width:100%;" >}}

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://app.datadoghq.com/organization-settings/application-keys
[4]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/connector/datadogconnector
[7]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/datadogexporter
[8]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/receiver/prometheusreceiver
[9]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[10]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[11]: https://github.com/DataDog/datadog-agent/blob/386130a34dde43035c814f9a9b08bc72eb20e476/comp/otelcol/collector-contrib/impl/manifest.yaml
[12]: /ja/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[13]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/deploys/calendar/templates/deployment.yaml#L71-L72
[14]: /ja/getting_started/tagging/unified_service_tagging
[15]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/deploys/calendar/templates/deployment.yaml#L75-L83
[16]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/filelogreceiver/README.md
[17]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/fluentforwardreceiver/README.md
[18]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/hostmetricsreceiver/README.md
[19]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/jaegerreceiver/README.md
[20]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/receiver/otlpreceiver/README.md
[21]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/prometheusreceiver/README.md
[22]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/receivercreator/README.md
[23]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/receiver/zipkinreceiver/README.md
[24]: https://github.com/open-telemetry/opentelemetry-collector/tree/main/receiver/nopreceiver#readme
[25]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/attributesprocessor/README.md
[26]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/processor/batchprocessor/README.md
[27]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/cumulativetodeltaprocessor/README.md
[28]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/filterprocessor/README.md
[29]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/groupbyattrsprocessor/README.md
[30]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/k8sattributesprocessor/README.md
[31]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/processor/memorylimiterprocessor/README.md
[32]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/probabilisticsamplerprocessor/README.md
[33]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/README.md
[34]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourceprocessor/README.md
[36]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/tailsamplingprocessor/README.md
[37]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/transformprocessor/README.md
[38]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/datadogexporter/README.md
[39]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/debugexporter/README.md
[40]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/otlpexporter/README.md
[41]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/otlphttpexporter/README.md
[42]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/exporter/sapmexporter/README.md
[43]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/exporter/nopexporter/README.md
[44]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/connector/datadogconnector/README.md
[45]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/connector/spanmetricsconnector/README.md
[46]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/healthcheckextension/README.md
[47]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/observer/README.md
[48]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/extension/pprofextension/README.md
[49]: https://github.com/open-telemetry/opentelemetry-collector/blob/main/extension/zpagesextension/README.md
[50]: https://docs.docker.com/engine/install/
[51]: https://github.com/DataDog/datadog-agent/blob/main/comp/otelcol/collector-contrib/impl/manifest.yaml#L7
[52]: /ja/getting_started/site/
[53]: /ja/containers/guide/changing_container_registry/
[54]: https://helm.sh
[55]: /ja/containers/datadog_operator
[56]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/
[57]: https://github.com/DataDog/helm-charts/blob/main/charts/datadog-operator/README.md
[58]: /ja/opentelemetry/config/hostname_tagging/#ddot-collector-exporting-directly-to-datadog
[59]: /ja/opentelemetry/setup/ddot_collector/kubernetes/