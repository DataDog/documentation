---
code_lang: kubernetes_gateway
code_lang_weight: 2
further_reading:
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: ドキュメント
  text: Agent の Collector にコンポーネントを追加
- link: https://www.datadoghq.com/blog/ddot-gateway
  tag: ブログ
  text: DDOT ゲートウェイを使用して OpenTelemetry パイプラインを一元管理および統制
- link: https://www.datadoghq.com/blog/otel-gateway-topology-view/
  tag: ブログ
  text: Datadog Fleet Automation を使用した OTel ゲートウェイのトラブルシューティング
- link: https://opentelemetry.io/docs/collector/deployment/gateway/
  tag: OpenTelemetry
  text: 'Collector のデプロイメント: ゲートウェイ'
- link: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/exporter/loadbalancingexporter
  tag: OpenTelemetry
  text: 負荷分散エクスポーター
- link: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/processor/tailsamplingprocessor
  tag: OpenTelemetry
  text: テールサンプリングプロセッサー
title: Kubernetes 上で Agent の Collector をゲートウェイとしてセットアップ
type: multi-code-lang
---
<div class="alert alert-info">
このガイドは、Datadog Agent と並行して別プロセスとして実行される OpenTelemetry Collector である Agent の Collector を、DaemonSet としてデプロイする方法を理解していることを前提としています。詳細については、<a href="/opentelemetry/setup/ddot_collector/install/kubernetes_daemonset">Kubernetes DaemonSet として Agent の Collector をセットアップする</a>を参照してください。
</div>

## 概要 {#overview}

OpenTelemetry Collector は、複数の方法でデプロイできます。*daemonset* パターンは、Collector インスタンスがすべての Kubernetes ノード上でコア Datadog Agent と並行して実行される一般的なデプロイメントです。

{{< img src="opentelemetry/embedded_collector/ddot_daemonset.png" alt="OpenTelemetry Collector daemonset パターンのアーキテクチャ図。Kubernetes クラスターには 3 つのノードが含まれています。各ノードで、OpenTelemetry でインスツルメントされたアプリケーションが、ローカルの Agent DaemonSet に OTLP データを送信します。次に、Agent DaemonSet はこのデータを Datadog バックエンドに直接転送します。" style="width:100%;" >}}

[ゲートウェイ][6] パターンは、一元化されたスタンドアロンの Collector サービスを使用する追加のデプロイメントオプションを提供します。このゲートウェイレイヤーは、データを Datadog などの 1 つ以上のバックエンドにエクスポートする前に、テールベースのサンプリング、集計、フィルタリング、ルーティングなどを実行できます。これは、オブザーバビリティポリシーを管理および適用するための中心点として機能します。

{{< img src="opentelemetry/embedded_collector/ddot_gateway_diagram.png" alt="OpenTelemetry Collector ゲートウェイパターンのアーキテクチャ図。アプリケーションは、各ノードで実行されているローカルの Datadog Agent DaemonSet に OTLP データを送信します。DaemonSet はこのデータを中央のロードバランサーに転送し、ロードバランサーがそれをゲートウェイポッドの個別のデプロイメントに分散します。これらのゲートウェイポッドは、テレメトリデータを Datadog に送信します。" style="width:100%;" >}}

ゲートウェイを有効にする場合: 
1.  Kubernetes Deployment (`<RELEASE_NAME>-datadog-otel-agent-gateway-deployment`) が、スタンドアロンの **ゲートウェイ Collector ポッド**を管理します。
2.  Kubernetes Service (`<RELEASE_NAME>-datadog-otel-agent-gateway`) がゲートウェイポッドを公開し、負荷分散を提供します。
3.  既存の **DaemonSet Collector ポッド**は、デフォルトで、テレメトリデータを Datadog に直接送信するのではなく、ゲートウェイサービスに送信するように構成されています。

ゲートウェイデプロイメントでは、テレメトリがゲートウェイに到達する前にホスト情報を付加します。推奨されるホスト名の構成については、[ホスト名とタグ付け][12]を参照してください。

## 要件{#requirements}

開始する前に、以下のものがあることを確認してください。

* **Datadog アカウント**: 
    * [Datadog アカウント][1]。
    * お使いの Datadog [API キー][2]。
* **ソフトウェア**: 
    * Kubernetes クラスター (v1.29 以降)。EKS Fargate および GKE Autopilot はサポートされていません。
    * [Helm][3] (v3 以降)。
    * Datadog Helm チャートバージョン 3.160.1 以降、または Datadog Operator バージョン 1.23.0 以降。
    * [kubectl][4].
* **ネットワーク**: 
  {{% otel-network-requirements %}}

## インストールと構成 {#installation-and-configuration}

このガイドでは、Datadog Operator または Helm チャートを使用して、Agent の Collector をゲートウェイとして構成する方法を説明します。

<div class="alert alert-info">このインストールは、Datadog SDK + Agent の Collector 構成と、アップストリームの OpenTelemetry SDK + Agent の Collector 構成の両方に必要です。このルートでは、Agent の Collector が OTLP メトリクスとログを受信して転送します。</div>

次のいずれかのインストール方法を選択します。

- **Datadog Operator**: Datadog のセットアップを自動的に調整および維持する、Kubernetes ネイティブなアプローチです。デプロイのステータス、正常性、エラーをカスタムリソースのステータスで報告し、より上位レベルの構成オプションによって設定ミスのリスクを軽減します。
- **Helm チャート**: Datadog Agent をデプロイするための簡単な方法です。バージョン管理、ロールバック、テンプレート機能を提供し、デプロイの一貫性を保ち、複製を容易にします。

### Datadog Operator または Helm のインストール {#install-the-datadog-operator-or-helm}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Datadog Operator をまだインストールしていない場合は、Datadog Operator Helm チャートを使用してクラスターにインストールできます: 

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
helm install datadog-operator datadog/datadog-operator
```

詳細については、[Datadog Operator ドキュメント][1]を参照してください。

[1]: https://kubernetes.io/docs/concepts/extend-kubernetes/operator/

{{% /tab %}}
{{% tab "Helm" %}}

Datadog Helm リポジトリをまだ追加していない場合は、追加します: 

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

Helm の構成オプションの詳細については、[Datadog Helm チャートの README][1]を参照してください。

[1]: http://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md

{{% /tab %}}
{{< /tabs >}}

### DaemonSet を使用したゲートウェイのデプロイ {#deploying-the-gateway-with-a-daemonset}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

開始するには、`DatadogAgent`リソースでゲートウェイと DaemonSet Collector の両方を有効にします。これが最も一般的なセットアップです。

`datadog-agent.yaml`という名前のファイルを作成します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    # Enable the Agent's Collector in the Agent DaemonSet
    otelCollector:
      enabled: true

    # Enable the standalone Gateway Deployment
    otelAgentGateway:
      enabled: true

  override:
    otelAgentGateway:
      # Number of replicas
      replicas: 3
      # Control placement of gateway pods
      nodeSelector:
        gateway: "true"
```

設定を適用します。

```shell
kubectl apply -f datadog-agent.yaml
```

{{% /tab %}}
{{% tab "Helm" %}}

開始するには、`values.yaml`ファイルでゲートウェイとDaemonSet Collectorの両方を有効にします。これが最も一般的なセットアップです。

```yaml
# values.yaml
targetSystem: "linux"
datadog:
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  # Enable the Agent's Collector Daemonset
  otelCollector:
    enabled: true

# Enable the standalone Gateway Deployment
otelAgentGateway:
  enabled: true
  replicas: 3
  nodeSelector:
    # Example selector to place gateway pods on specific nodes
    gateway: "true"
```

{{% /tab %}}
{{< /tabs >}}

この場合、daemonset Collector は、OTLP データをゲートウェイの Kubernetes サービスに送信するデフォルト設定を使用します: 

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
exporters:
  debug:
    verbosity: detailed
  otlphttp:
    endpoint: http://<release>-datadog-otel-agent-gateway:4318
    tls:
      insecure: true
    sending_queue:
      batch:
        flush_timeout: 10s
processors:
  infraattributes:
    cardinality: 2
connectors:
  datadog/connector:
    traces:
      compute_top_level_by_span_kind: true
      peer_tags_aggregation: true
      compute_stats_by_span_kind: true
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes]
      exporters: [otlphttp, datadog/connector]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [infraattributes]
      exporters: [otlphttp]
    logs:
      receivers: [otlp]
      processors: [infraattributes]
      exporters: [otlphttp]
```

ゲートウェイ Collector は、サービスポートでリッスンし、データを Datadog に送信するデフォルト設定を使用します: 

```yaml
receivers:
  otlp:
    protocols:
      grpc:
        endpoint: 0.0.0.0:4317
      http:
        endpoint: 0.0.0.0:4318
exporters:
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    sending_queue:
      batch:
        flush_timeout: 10s
extensions:
  health_check:
    endpoint: 0.0.0.0:13133
  datadog:
    api:
      key: ${env:DD_API_KEY}
      site: {{< region-param key="dd_site" >}}
    deployment_type: gateway
service:
  extensions: [health_check, datadog]
  pipelines:
    traces:
      receivers: [otlp]
      exporters: [datadog]
    metrics:
      receivers: [otlp]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      exporters: [datadog]
```

<div class="alert alert-tip">
<strong>Helm ユーザーの場合:</strong>設定するのは <code>otelAgentGateway.affinity</code> または <code>otelAgentGateway.nodeSelector</code> を設定してポッドの配置を制御し、 <code>otelAgentGateway.replicas</code> を調整してゲートウェイをスケーリングします。<br>
<strong>Operator ユーザーの場合:</strong>使用するのは <code>override.otelAgentGateway.affinity</code>,<code>override.otelAgentGateway.nodeSelector</code>、および <code>override.otelAgentGateway.replicas</code> を使用します。</div>

### スタンドアロンゲートウェイのデプロイ {#deploying-a-standalone-gateway}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

既存の DaemonSet デプロイメントがある場合は、他のコンポーネントを無効にすることで、ゲートウェイを個別にデプロイできます: 

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog-gateway
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelAgentGateway:
      enabled: true

  override:
    otelAgentGateway:
      # Number of replicas
      replicas: 3
      # Control placement of gateway pods
      nodeSelector:
        gateway: "true"

    # Disable the Agent DaemonSet
    nodeAgent:
      disabled: true
    # Disable the Cluster Agent
    clusterAgent:
      disabled: true
```

ゲートウェイをデプロイした後、既存の DaemonSet Collector の設定を更新して、新しいゲートウェイサービスエンドポイント (例: `http://datadog-gateway-otel-agent-gateway:4318`) にデータを送信するようにする必要があります。

{{% /tab %}}
{{% tab "Helm" %}}

既存の DaemonSet デプロイメントがある場合は、ゲートウェイを個別にデプロイできます。

```yaml
# values.yaml
targetSystem: "linux"
fullnameOverride: "gw-only"
agents:
  enabled: false
clusterAgent:
  enabled: false
datadog:
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
otelAgentGateway:
  enabled: true
  replicas: 3
  nodeSelector:
    gateway: "true"
```

ゲートウェイをデプロイした後、既存の DaemonSet Collector の構成を更新して、新しいゲートウェイサービスエンドポイント (例: `http://gw-only-otel-agent-gateway:4318`) にデータを送信するようにする必要があります。

{{% /tab %}}
{{< /tabs >}}

### Collector 構成のカスタマイズ {#customizing-collector-configurations}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

ConfigMap を使用して、ゲートウェイ Collector の構成をカスタマイズできます。カスタム構成で ConfigMap を作成します: 

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-gateway-config
data:
  otel-gateway-config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "0.0.0.0:4317"
          http:
            endpoint: "0.0.0.0:4318"
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
      sending_queue:
        batch:
          flush_timeout: 10s
    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [datadog]
        metrics:
          receivers: [otlp]
          exporters: [datadog]
        logs:
          receivers: [otlp]
          exporters: [datadog]
```

次に、`DatadogAgent`リソースでそれを参照します: 

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelAgentGateway:
      enabled: true
      # Reference the custom ConfigMap
      config:
        configMap:
          name: otel-gateway-config

  override:
    otelAgentGateway:
      replicas: 3
```

複数の項目を含む ConfigMap またはインライン構成については、[DatadogAgent の例][1]を参照してください。

[1]: https://github.com/DataDog/datadog-operator/tree/main/examples/datadogagent

{{% /tab %}}
{{% tab "Helm" %}}

`datadog.otelCollector.config`と `otelAgentGateway.config` の値を使用して、DaemonSet Collector とゲートウェイ Collector のデフォルト構成をそれぞれ上書きできます。

```yaml
# values.yaml
targetSystem: "linux"
fullnameOverride: "my-gw"
datadog:
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  # Enable and configure the DaemonSet Collector
  otelCollector:
    enabled: true
    config: |
      receivers:
        otlp:
          protocols:
            grpc:
              endpoint: "localhost:4317"
      exporters:
        otlp:
          endpoint: http://my-gw-otel-agent-gateway:4317
          tls:
            insecure: true
      service:
        pipelines:
          traces:
            receivers: [otlp]
            exporters: [otlp]
          metrics:
            receivers: [otlp]
            exporters: [otlp]
          logs:
            receivers: [otlp]
            exporters: [otlp]

# Enable and configure the gateway Collector
otelAgentGateway:
  enabled: true
  replicas: 3
  nodeSelector:
    gateway: "true"
  ports:
    - containerPort: 4317
      name: "otel-grpc"
  config: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "0.0.0.0:4317"
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
        sending_queue:
          batch:
            flush_timeout: 10s
    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [datadog]
        metrics:
          receivers: [otlp]
          exporters: [datadog]
        logs:
          receivers: [otlp]
          exporters: [datadog]
```

{{% otel-infraattributes-prereq %}}

<div class="alert alert-info">
を設定すると、 <code>fullnameOverride</code>、ゲートウェイの Kubernetes サービス名は <code><fullnameOverride>-otel-agent-gateway</code>になります。次に定義されたポートは、 <code>otelAgentGateway.ports</code> このサービスで公開されます。これらのポートが、ゲートウェイの OTLP レシーバー構成および DaemonSet の OTLP エクスポーター構成と一致していることを確認します。
</div>

{{% /tab %}}
{{< /tabs >}}

構成例では、簡略化のために安全でない TLS を使用しています。TLS を有効にする場合は、[OTel configtls の手順][7]に従います。

### 高度な構成オプション{#advanced-configuration-options}

{{< tabs >}}
{{% tab "Datadog Operator" %}}

Datadog Operator では、`override.otelAgentGateway` の下に OTel Agent Gateway の追加の構成オプションが用意されています (**NOT** `features.otelAgentGateway` の下ではなく、`featureGates` は例外です): 

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelAgentGateway:
      enabled: true

      # Feature gates for OTel collector (feature-specific configuration)
      featureGates: "telemetry.UseLocalHostAsDefaultMetricsAddress"

  override:
    otelAgentGateway:
      # Number of replicas
      replicas: 3

      # Node selector for pod placement
      nodeSelector:
        kubernetes.io/os: linux
        gateway: "true"

      # Affinity configuration
      affinity:
        podAntiAffinity:
          preferredDuringSchedulingIgnoredDuringExecution:
          - weight: 100
            podAffinityTerm:
              labelSelector:
                matchExpressions:
                - key: app
                  operator: In
                  values:
                  - datadog-otel-agent-gateway
              topologyKey: kubernetes.io/hostname

      # Tolerations for tainted nodes
      tolerations:
      - key: "dedicated"
        operator: "Equal"
        value: "otel-gateway"
        effect: "NoSchedule"

      # Priority class for scheduling
      priorityClassName: high-priority

      # Environment variables
      env:
      - name: OTEL_LOG_LEVEL
        value: "info"

      # Environment variables from ConfigMaps or Secrets
      envFrom:
      - configMapRef:
          name: otel-gateway-config

      # Custom image (optional)
      image:
        name: ddot-collector
        tag: "{{< version key="agent_version" >}}"
        pullPolicy: IfNotPresent

      # Pod-level security context
      securityContext:
        runAsUser: 1000
        runAsGroup: 1000
        fsGroup: 1000

      # Configure resources
      containers:
        otel-agent:
          resources:
            requests:
              cpu: 200m
              memory: 512Mi
            limits:
              cpu: 500m
              memory: 1Gi

      # Additional labels and annotations
      labels:
        team: observability
      annotations:
        prometheus.io/scrape: "true"
```

利用可能なすべてのオプションの完全なリファレンスについては、[DatadogAgent v2alpha1 構成ドキュメント][1]を参照します。

[1]: https://github.com/DataDog/datadog-operator/blob/main/docs/configuration.v2alpha1.md

{{% /tab %}}
{{% tab "Helm" %}}

Helm ベースのデプロイメントでは、これらの高度な構成オプションの多くを `values.yaml` ファイルの `otelAgentGateway` セクションで直接設定できます。完全なリファレンスについては、[Datadog Helm チャートの README][1]を参照します。

[1]: http://github.com/DataDog/helm-charts/blob/main/charts/datadog/README.md

{{% /tab %}}
{{< /tabs >}}

## 高度なユースケース{#advanced-use-cases}

### ロードバランシングエクスポーターを使用したテールサンプリング{#tail-sampling-with-the-load-balancing-exporter}

ゲートウェイの主なユースケースは、テールベースのサンプリングです。特定のトレースのすべてのスパンが同じゲートウェイポッドで処理されるように、DaemonSet コレクターで **ロードバランシングエクスポーター**を使用します。このエクスポーターは、`traceID`などのキーに基づいてスパンを一貫してルーティングします。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

DaemonSet コレクターは `loadbalancing` エクスポーターで構成されており、このエクスポーターは Kubernetes サービスリゾルバーを使用してゲートウェイポッドを検出し、そこにデータをルーティングします。ゲートウェイコレクターは `tail_sampling` プロセッサを使用し、定義済みのポリシーに基づいてトレースをサンプリングしてから Datadog にエクスポートします。

**注**: loadbalancing エクスポーターの k8s リゾルバーには、RBAC (ロールベースのアクセス制御) 権限が必要です。

ロードバランシングエクスポーターを使用する DaemonSet コレクター構成用の ConfigMap を作成します。

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-daemonset-config
data:
  otel-config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "localhost:4317"
    exporters:
      loadbalancing:
        routing_key: "traceID"
        protocol:
          otlp:
            tls:
              insecure: true
        resolver:
          k8s:
            service: datadog-otel-agent-gateway
            ports:
              - 4317
    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [loadbalancing]
```

テールサンプリングを使用するゲートウェイコレクター構成用の ConfigMap を作成します。

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: otel-gateway-tailsampling-config
data:
  otel-gateway-config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "0.0.0.0:4317"
    processors:
      tail_sampling:
        decision_wait: 10s
        policies:
          # Add your sampling policies here
          - name: sample-errors
            type: status_code
            status_code:
              status_codes: [ERROR]
          - name: sample-slow-traces
            type: latency
            latency:
              threshold_ms: 1000
    connectors:
      datadog/connector:
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
    service:
      pipelines:
        traces/sample:
          receivers: [otlp]
          processors: [tail_sampling]
          exporters: [datadog]
        traces:
          receivers: [otlp]
          exporters: [datadog/connector]
        metrics:
          receivers: [datadog/connector]
          exporters: [datadog]
```

DatadogAgent 構成を適用します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelCollector:
      enabled: true
      # Reference the custom DaemonSet config
      config:
        configMap:
          name: otel-daemonset-config
      # RBAC permissions for the k8s resolver
      rbac:
        create: true

    otelAgentGateway:
      enabled: true
      # Reference the custom gateway config
      config:
        configMap:
          name: otel-gateway-tailsampling-config

  override:
    otelAgentGateway:
      replicas: 3
```

DaemonSet がエンドポイントにアクセスするための ClusterRole を作成します。

```yaml
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRole
metadata:
  name: otel-collector-k8s-resolver
rules:
- apiGroups: [""]
  resources: ["endpoints"] # for v0.139.0 and before
  verbs: ["get", "watch", "list"]
- apiGroups: ["discovery.k8s.io"]
  resources: ["endpointslices"] # for v0.140.0 and after
  verbs: ["get", "watch", "list"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: otel-collector-k8s-resolver
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: otel-collector-k8s-resolver
subjects:
- kind: ServiceAccount
  name: datadog-agent
  namespace: default
```

<div class="alert alert-warning">
サンプリング前に APM (アプリケーションパフォーマンスモニタリング) Stats がトレースの 100% に対して計算されるように、 <code>datadog/connector</code> は、別のパイプラインで <code>tail_sampling</code> プロセッサなしで実行されます。コネクタは、DaemonSet レイヤーまたはゲートウェイレイヤーのいずれかで実行できます。
</div>

{{% /tab %}}
{{% tab "Helm" %}}

以下の構成では、

1.  DaemonSet コレクター (`datadog.otelCollector`) は `loadbalancing` エクスポーターで構成されており、このエクスポーターは Kubernetes サービスリゾルバーを使用してゲートウェイポッドを検出し、そこにデータをルーティングします。
2.  ゲートウェイコレクター (`otelAgentGateway`) は `tail_sampling` プロセッサを使用し、定義済みのポリシーに基づいてトレースをサンプリングしてから Datadog にエクスポートします。

```yaml
# values.yaml
targetSystem: "linux"
fullnameOverride: "my-gw"
datadog:
  apiKey: <DATADOG_API_KEY>
  appKey: <DATADOG_APP_KEY>
  otelCollector:
    enabled: true
    # RBAC permissions are required for the k8s resolver in the loadbalancing exporter
    rbac:
      create: true
      rules:
        - apiGroups: [""]
          resources: ["endpoints"] # for v0.139.0 and before
          verbs: ["get", "watch", "list"]
        - apiGroups: ["discovery.k8s.io"]
          resources: ["endpointslices"] # for v0.140.0 and after
          verbs: ["get", "watch", "list"]
    config: |
      receivers:
        otlp:
          protocols:
            grpc:
              endpoint: "localhost:4317"
      exporters:
        loadbalancing:
          routing_key: "traceID"
          protocol:
            otlp:
              tls:
                insecure: true
          resolver:
            k8s:
              service: my-gw-otel-agent-gateway
              ports:
                - 4317
      service:
        pipelines:
          traces:
            receivers: [otlp]
            exporters: [loadbalancing]

otelAgentGateway:
  enabled: true
  replicas: 3
  ports:
    - containerPort: 4317
      name: "otel-grpc"
  config: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "0.0.0.0:4317"
    processors:
      tail_sampling:
        decision_wait: 10s
        policies: <Add your sampling policies here>
    connectors:
      datadog/connector:
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
    service:
      pipelines:
        traces/sample:
          receivers: [otlp]
          processors: [tail_sampling]
          exporters: [datadog]
        traces:
          receivers: [otlp]
          exporters: [datadog/connector]
        metrics:
          receivers: [datadog/connector]
          exporters: [datadog]
```

<div class="alert alert-warning">
サンプリング前に APM (アプリケーションパフォーマンスモニタリング) Stats がトレースの 100% に対して計算されるように、 <code>datadog/connector</code> は、別のパイプラインで <code>tail_sampling</code> プロセッサなしで実行されます。コネクタは、DaemonSet レイヤーまたはゲートウェイレイヤーのいずれかで実行できます。
</div>

{{% /tab %}}
{{< /tabs >}}

### カスタムコレクターイメージの使用 {#using-a-custom-collector-image}

ゲートウェイにカスタムビルドのコレクターイメージを使用するには、イメージリポジトリとタグを指定します。カスタムイメージの構築手順については、[Agent の Collector にコンポーネントを追加する][5]を参照します。

<div class="alert alert-info">
<strong>注:</strong> Datadog Operator は以下のイメージ名の形式をサポートしています。
<ul>
  <li><code>name</code> - イメージ名 (例: <code>ddot-collector</code>)</li>
  <li><code>name:tag</code> - タグ付きイメージ名 (例: <code>ddot-collector:{{% version key="agent_version" %}}</code>)</li>
  <li><code>registry/name:tag</code> - 完全なイメージ参照 (例: <code>gcr.io/datadoghq/ddot-collector:{{% version key="agent_version" %}}</code>)</li>
</ul>
この <code>registry/name</code> 形式 (名前フィールドにタグを含まない形式) は、別のフィールドを使用する場合、<strong>サポートされません</strong>。 <code>tag</code> フィールド。フィールドにタグ付きの完全なイメージ参照を指定するか、別の <code>name</code> フィールドを使用してイメージ名を指定します。 <code>tag</code> フィールド。
</div>

{{< tabs >}}
{{% tab "Datadog Operator" %}}

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelAgentGateway:
      enabled: true

  override:
    otelAgentGateway:
      image:
        name: <YOUR REPO>:<IMAGE TAG>
```

{{% /tab %}}
{{% tab "Helm" %}}

```yaml
# values.yaml
targetSystem: "linux"
agents:
  enabled: false
clusterAgent:
  enabled: false
otelAgentGateway:
  enabled: true
  image:
    repository: <YOUR REPO>
    tag: <IMAGE TAG>
    doNotCheckTag: true
  ports:
    - containerPort: "4317"
      name: "otel-grpc"
  config: | <YOUR CONFIG>
```

{{% /tab %}}
{{< /tabs >}}

### Horizontal Pod Autoscaler (HPA) によるオートスケーリングの有効化 {#enable-autoscaling-with-horizontal-pod-autoscaler-hpa}

Agent の Collector ゲートウェイは、Kubernetes Horizontal Pod Autoscaler (HPA) 機能によるオートスケーリングをサポートしています。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

**注**: Datadog Operator は、HPA リソースを直接管理しません。HPA リソースを個別に作成し、OTel Agent Gateway デプロイメントをターゲットにするように構成する必要があります。

HPA リソースを作成します: 

```yaml
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: datadog-otel-agent-gateway-hpa
spec:
  scaleTargetRef:
    apiVersion: apps/v1
    kind: Deployment
    name: datadog-otel-agent-gateway
  minReplicas: 2
  maxReplicas: 10
  metrics:
  # Aim for high CPU utilization for higher throughput
  - type: Resource
    resource:
      name: cpu
      target:
        type: Utilization
        averageUtilization: 80
  behavior:
    scaleUp:
      stabilizationWindowSeconds: 30
    scaleDown:
      stabilizationWindowSeconds: 60
```

リソース要求と制限 (HPA に必要) を指定して DatadogAgent 構成を適用します: 

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelAgentGateway:
      enabled: true

  override:
    otelAgentGateway:
      replicas: 4  # Initial replicas, HPA will override based on metrics
      containers:
        otel-agent:
          resources:
            requests:
              cpu: 200m
              memory: 512Mi
            limits:
              cpu: 500m
              memory: 1Gi
```

{{% /tab %}}
{{% tab "Helm" %}}

HPA を有効にするには、`otelAgentGateway.autoscaling` を構成します: 

```yaml
# values.yaml
targetSystem: "linux"
agents:
  enabled: false
clusterAgent:
  enabled: false
otelAgentGateway:
  enabled: true
  ports:
    - containerPort: "4317"
      name: "otel-grpc"
  config: | <YOUR CONFIG>
  replicas: 4  # 4 replicas to begin with and HPA may override it based on the metrics
  autoscaling:
    enabled: true
    minReplicas: 2
    maxReplicas: 10
    metrics:
      # Aim for high CPU utilization for higher throughput
      - type: Resource
        resource:
          name: cpu
          target:
            type: Utilization
            averageUtilization: 80
    behavior:
      scaleUp:
        stabilizationWindowSeconds: 30
      scaleDown:
        stabilizationWindowSeconds: 60
```

{{% /tab %}}
{{< /tabs >}}

オートスケーリングの入力には、リソースメトリクス (CPU またはメモリ)、カスタムメトリクス (Kubernetes Pod または Object)、外部メトリクスを使用できます。リソースメトリクスを使用する場合は、クラスター内で [Kubernetes metrics server][9] が実行されていることを確認します。カスタムメトリクスまたは外部メトリクスを使用する場合は、[Datadog Cluster Agent metrics provider][10] の構成を検討します。

### マルチレイヤーゲートウェイのデプロイ {#deploying-a-multi-layer-gateway}

高度なシナリオでは、複数のゲートウェイレイヤーをデプロイして処理チェーンを作成できます。

{{< tabs >}}
{{% tab "Datadog Operator" %}}

各レイヤーを個別の `DatadogAgent` リソースとして、最終レイヤーから順に逆方向にデプロイします。

1.  **レイヤー 1 (最終レイヤー) のデプロイ:** このレイヤーはレイヤー 2 からデータを受信し、Datadog にエクスポートします。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog-gw-layer-1
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelAgentGateway:
      enabled: true
      config:
        configMap:
          name: gw-layer-1-config

  override:
    otelAgentGateway:
      replicas: 3
      nodeSelector:
        gateway: "gw-node-1"

    nodeAgent:
      disabled: true
    clusterAgent:
      disabled: true
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: gw-layer-1-config
data:
  otel-gateway-config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "0.0.0.0:4317"
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [datadog]
        metrics:
          receivers: [otlp]
          exporters: [datadog]
        logs:
          receivers: [otlp]
          exporters: [datadog]
```

2.  **レイヤー 2 (中間レイヤー) のデプロイ:** このレイヤーは DaemonSet からデータを受信し、レイヤー 1 にエクスポートします。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog-gw-layer-2
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelAgentGateway:
      enabled: true
      config:
        configMap:
          name: gw-layer-2-config

  override:
    otelAgentGateway:
      replicas: 3
      nodeSelector:
        gateway: "gw-node-2"

    nodeAgent:
      disabled: true
    clusterAgent:
      disabled: true
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: gw-layer-2-config
data:
  otel-gateway-config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "0.0.0.0:4317"
    exporters:
      otlp:
        endpoint: http://datadog-gw-layer-1-otel-agent-gateway:4317
        tls:
          insecure: true
    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [otlp]
        metrics:
          receivers: [otlp]
          exporters: [otlp]
        logs:
          receivers: [otlp]
          exporters: [otlp]
```

3.  **DaemonSet のデプロイ:** DaemonSet がレイヤー 2 にエクスポートするように構成します。

```yaml
apiVersion: datadoghq.com/v2alpha1
kind: DatadogAgent
metadata:
  name: datadog
spec:
  global:
    credentials:
      apiSecret:
        secretName: datadog-secret
        keyName: api-key

  features:
    otelCollector:
      enabled: true
      config:
        configMap:
          name: daemonset-layer2-config
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: daemonset-layer2-config
data:
  otel-config.yaml: |
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: "localhost:4317"
    exporters:
      otlp:
        endpoint: http://datadog-gw-layer-2-otel-agent-gateway:4317
        tls:
          insecure: true
    service:
      pipelines:
        traces:
          receivers: [otlp]
          exporters: [otlp]
        metrics:
          receivers: [otlp]
          exporters: [otlp]
        logs:
          receivers: [otlp]
          exporters: [otlp]
```

{{% /tab %}}
{{% tab "Helm" %}}

各レイヤーを個別の Helm リリースとして、最終レイヤーから順に逆方向にデプロイします。

1.  **レイヤー 1 (最終レイヤー) のデプロイ:** このレイヤーはレイヤー 2 からデータを受信し、Datadog にエクスポートします。

    ```yaml
    # layer-1-values.yaml
    targetSystem: "linux"
    fullnameOverride: "gw-layer-1"
    agents:
      enabled: false
    clusterAgent:
      enabled: false
    otelAgentGateway:
      enabled: true
      replicas: 3
      nodeSelector:
        gateway: "gw-node-1"
      ports:
        - containerPort: "4317"
          hostPort: "4317"
          name: "otel-grpc"
      config: |
        receivers:
          otlp:
            protocols:
              grpc:
                endpoint: "0.0.0.0:4317"
        exporters:
          datadog:
            api:
              key: <API Key>
        service:
          pipelines:
            traces:
              receivers: [otlp]
              exporters: [datadog]
            metrics:
              receivers: [otlp]
              exporters: [datadog]
            logs:
              receivers: [otlp]
              exporters: [datadog]
    ```

2.  **レイヤー 2 (中間レイヤー) のデプロイ:** このレイヤーは DaemonSet からデータを受信し、レイヤー 1 にエクスポートします。

    ```yaml
    # layer-2-values.yaml
    targetSystem: "linux"
    fullnameOverride: "gw-layer-2"
    agents:
      enabled: false
    clusterAgent:
      enabled: false
    otelAgentGateway:
      enabled: true
      replicas: 3
      nodeSelector:
        gateway: "gw-node-2"
      ports:
        - containerPort: "4317"
          hostPort: "4317"
          name: "otel-grpc"
      config: |
        receivers:
          otlp:
            protocols:
              grpc:
                endpoint: "0.0.0.0:4317"
        exporters:
          otlp:
            endpoint: http://gw-layer-1-otel-agent-gateway:4317
            tls:
              insecure: true
        service:
          pipelines:
            traces:
              receivers: [otlp]
              exporters: [otlp]
            metrics:
              receivers: [otlp]
              exporters: [otlp]
            logs:
              receivers: [otlp]
              exporters: [otlp]
    ```

3.  **DaemonSet のデプロイ:** DaemonSet がレイヤー 2 にエクスポートするように構成します。

    ```yaml
    # daemonset-values.yaml
    targetSystem: "linux"
    datadog:
      apiKey: <DATADOG_API_KEY>
      appKey: <DATADOG_APP_KEY>
      otelCollector:
        enabled: true
        config: |
          receivers:
            otlp:
              protocols:
                grpc:
                  endpoint: "localhost:4317"
          exporters:
            otlp:
              endpoint: http://gw-layer-2-otel-agent-gateway:4317
              tls:
                insecure: true
          service:
            pipelines:
              traces:
                receivers: [otlp]
                exporters: [otlp]
              metrics:
                receivers: [otlp]
                exporters: [otlp]
              logs:
                receivers: [otlp]
                exporters: [otlp]
    ```

{{% /tab %}}
{{< /tabs >}}

## Fleet Automation でゲートウェイポッドを表示 {#view-gateway-pods-on-fleet-automation}

Agent の Collector ゲートウェイには、デフォルトで [Datadog 拡張機能][11]が含まれています。この拡張機能は、Collector のビルド情報と構成を Datadog にエクスポートするため、Infrastructure Monitoring と Fleet Automation からテレメトリパイプラインを監視できます。

ゲートウェイポッドを表示するには: 

1. [{{< ui >}}Integrations{{< /ui >}}] > [{{< ui >}}Fleet Automation{{< /ui >}}] に移動します。

  {{< img src="opentelemetry/embedded_collector/fleet_automation2.png" alt="ゲートウェイポッドを表示する Fleet Automation ページ" style="width:100%;" >}}

2. ゲートウェイポッドを選択して、詳細なビルド情報と実行中の Collector 構成を表示します。

  {{< img src="opentelemetry/embedded_collector/fleet_automation3.png" alt="1 つのゲートウェイポッドの Collector 構成を表示する Fleet Automation ページ" style="width:100%;" >}}

## 既知の制限事項 {#known-limitations}

  * **起動時の競合状態**: DaemonSet とゲートウェイを同じリリースでデプロイすると、ゲートウェイサービスが準備できる前に DaemonSet ポッドが起動し、初期接続エラーのログが出力されることがあります。OTLP エクスポーターは自動的に再試行するため、これらのログは無視しても問題ありません。あるいは、先にゲートウェイをデプロイし、準備が完了してから DaemonSet をデプロイします。

## 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://helm.sh
[4]: https://kubernetes.io/docs/tasks/tools/#kubectl
[5]: /ja/opentelemetry/setup/ddot_collector/custom_components
[6]: https://opentelemetry.io/docs/collector/deployment/gateway/
[7]: https://github.com/open-telemetry/opentelemetry-collector/tree/main/config/configtls
[9]: http://github.com/kubernetes-sigs/metrics-server
[10]: /ja/containers/guide/cluster_agent_autoscaling_metrics/?tab=helm
[11]: https://github.com/open-telemetry/opentelemetry-collector-contrib/tree/main/extension/datadogextension
[12]: /ja/opentelemetry/config/hostname_tagging/#collector-exporting-through-a-gateway