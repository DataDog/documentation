---
aliases:
- /ja/opentelemetry/setup/ddot_collector/install/kubernetes_standalone/
description: OpenTelemetry Operator または OpenTelemetry Collector Helm チャートを使用して Kubernetes
  上に DDOT Collector をデプロイし、データが Datadog に到達することを確認します。
further_reading:
- link: /opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
  tag: ドキュメント
  text: DDOT に含まれる OpenTelemetry Collector コンポーネント
title: Kubernetes への DDOT Collector のインストール
---
{{< callout header="false" btn_hidden="true" >}}
DDOT Collector はプレビュー版です。
{{< /callout >}}

## 概要 {#overview}

OpenTelemetry Operator または OpenTelemetry Collector Helm チャートを使用して、Kubernetes 上に Datadog OpenTelemetry (DDOT) Collector をデプロイします。完了すると、各ノードで Collector が実行され、アプリケーションから OTLP を受信し、テレメトリを Datadog に送信します。Datadog では、[Datadog Agent の追加](#install-the-core-datadog-agent-alongside-ddot)も推奨しています。

Datadog のインストーラースクリプトを使用して Collector をインストールし、アプリケーションをインスツルメントする方法については、[Kubernetes クイックスタート][73]を参照します。

すでにアップストリームの OpenTelemetry Collector を実行していますか？イメージを変更して DDOT Collector に切り替える方法については、[DDOT Collector への移行][72]を参照します。

## 要件 {#requirements}

**Datadog アカウント**: 
1. アカウントをお持ちでない場合は、[Datadog アカウントを作成][1]します。
1. [Datadog API キー][2]を確認するか、作成します。

**ソフトウェア**: 
- Kubernetes クラスター (v1.29+)
- [Helm (v4+)][54]
- [kubectl][5]

**クラスターポリシー**: Collector は各ノードで `hostPort` を使用して OTLP ポートを公開し、コンテナーログ収集では `hostPath` ボリュームを使用してノード上のファイルを読み取ります。Kubernetes の[ベースライン Pod セキュリティ標準][70]ではどちらも許可されていないため、それらを許可する名前空間で Collector を実行します。

**ネットワーク**: アプリケーションポッドは、以下のポートで Collector に接続します。

| プロトコル | トランスポート | ポート |
|:---------|:----------|-----:|
| gRPC     | TCP       | 4317 |
| HTTP     | TCP       | 4318 |

## DDOT Collector のインストール {#install-the-ddot-collector}

このガイドのコマンドは、現在の名前空間を使用します。Collector とその API キーシークレットを同じ名前空間に作成します。cert-manager をインストールする場合は、専用の `cert-manager` 名前空間にインストールします。

### インストール方法の選択 {#choose-an-installation-method}

以下のいずれかのインストール方法を選択します。

- [OpenTelemetry Operator][55]: Collector を Kubernetes リソースとして管理し、宣言したとおりに実行し続けます。Operator は、ポッドに SDK を注入することもできます。
- [Helm chart][4]: Operator を使用せず、values ファイルから Collector をインストールします。

{{< tabs >}}
{{% tab "Operator" %}}
### OpenTelemetry Operator のインストール {#install-the-opentelemetry-operator}

OpenTelemetry Operator のデフォルトのインストールでは、[cert-manager][64]を使用して Operator の Admission Webhook 用の TLS 証明書を管理します。クラスターに cert-manager がインストールされていない場合は、インストールします。

```shell
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm install cert-manager jetstack/cert-manager --version v1.21.3 \
     --namespace cert-manager --create-namespace \
     --set crds.enabled=true --wait
```

[OpenTelemetry Operator Helm chart][1]を使用して OpenTelemetry Operator をインストールします。

```shell
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
helm install opentelemetry-operator open-telemetry/opentelemetry-operator   \
     --version {{< version key="otel_operator_chart_version" >}}                                                      \
     --set "manager.createRbacPermissions=true"                             \
     --set "manager.collectorImage.repository=datadog/ddot-collector"       \
     --set "manager.collectorImage.tag={{< version key="ddot_version" >}}"
```

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">
FED の場合は、タグを次の値に設定して <code>{{% version key="ddot_version" %}}-fips</code> FIPS 準拠の DDOT イメージを使用します。
<a href="/agent/configuration/fips-compliance/">FIPS コンプライアンス</a>を参照します。
</div>
{{% /site-region %}}

続行する前に、Operator の準備が整うまで待機します。

```shell
kubectl rollout status deployment/opentelemetry-operator --timeout=5m
```

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-operator/README.md
[64]: https://cert-manager.io/docs/installation/
{{% /tab %}}
{{% tab "Helm" %}}
### OpenTelemetry Helm リポジトリの追加 {#add-the-opentelemetry-helm-repository}

OpenTelemetry Helm リポジトリを追加します。

```shell
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
```

{{% /tab %}}
{{< /tabs >}}

### Datadog API キーの保存 {#store-your-datadog-api-key}

1. Datadog の[API キー][2]を取得します。
1. 右側で選択されている **DATADOG SITE** (現在の値: **{{< region-param key="dd_site_name" >}}**) が[Datadog サイト][52]と一致していることを確認します。
1. API キーを Kubernetes シークレットとして保存します。
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>        \
     --from-literal site={{< region-param key="dd_site" >}}
   ```
   Replace `<DD_API_KEY>` with your Datadog API key.

### Configure the Collector 

Set `DD_HOSTNAME` so that each node reports a consistent hostname. The Operator example on this page builds it from the `K8S_NODE_NAME` and `K8S_CLUSTER_NAME` variables:

```yaml
- name: K8S_CLUSTER_NAME
  value: <CLUSTER_NAME>
- name: K8S_NODE_NAME
  valueFrom:
    fieldRef:
      fieldPath: spec.nodeName
- name: DD_HOSTNAME
  value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
```

Keep `K8S_CLUSTER_NAME` and `K8S_NODE_NAME` above `DD_HOSTNAME`, because Kubernetes expands variable references only from variables defined earlier in the list. The Collector Helm chart already defines `OTEL_K8S_NODE_NAME` before your `extraEnvs`, so the Helm example sets `DD_HOSTNAME` to `$(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)` without defining a node name variable. Replace `<CLUSTER_NAME>` with your cluster's name. Datadog uses the same `<NODE_NAME>-<CLUSTER_NAME>` name for the node's Kubernetes metrics, so each node appears as one host.

{{< tabs >}}
{{% tab "Operator" %}}
OTel Operator をデプロイした後、Collector のデプロイをトリガーする `OpenTelemetryCollector` リソースを作成します。

1. `node-collector.yaml` ファイルを使用して、`OpenTelemetryCollector` デーモンセット構成を指定します。

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: node-collector
spec:
  # Deploy 1 instance per node, that will collect telemetry from that node's pods
  mode: daemonset
  config:
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    extensions:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        deployment_type: daemonset
        hostname: ${env:DD_HOSTNAME}
    service:
      telemetry:
        resource:
          k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
      extensions: ['datadog']
  env:
    - name: DD_API_KEY
      valueFrom:
        secretKeyRef:
          key: api-key
          name: datadog-secret
    - name: DD_SITE
      valueFrom:
        secretKeyRef:
          key: site
          name: datadog-secret
    - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
      value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
    - name: K8S_CLUSTER_NAME
      value: <CLUSTER_NAME>
    - name: K8S_NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    - name: DD_HOSTNAME
      value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
{{< /code-block >}}

`<CLUSTER_NAME>` をクラスター名に置き換えます。

[Datadog Extension][74]は、Collector を Fleet Automation に報告します。その `hostname` は `DD_HOSTNAME` と一致するため、Collector とそのテレメトリは同じホストの下に表示されます。

この構成では、DDOT Collector 向けに Datadog が推奨する Datadog Exporter を使用してテレメトリを送信します。既存の OTLP HTTP パイプラインを維持するには、[DDOT Collector への移行](/opentelemetry/migrate/upstream_to_ddot_collector/)を参照します。

2. OTLP レシーバー、Datadog Connector、および cluster-name プロセッサーを追加し、各シグナルのパイプラインを定義します。アプリケーションポッドが同じノードで実行されている Collector インスタンスに到達できるように、`hostPort` を使用してノード上の OTLP ポートを公開します。

Datadog Connector は、トレースから APM トレースメトリクスを計算します。Datadog は、サービスのリクエスト、エラー、レイテンシを表示するためにこれらのメトリクスを必要とします。`resource/add-cluster-name` プロセッサーはすべてのテレメトリに `k8s.cluster.name` を追加し、Datadog はそれを `kube_cluster_name` タグにマッピングします。

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
# [...]
spec:
  # [...]
  # Publish the OTLP ports on the node's network interface
  ports:
    - name: otlp-grpc
      port: 4317
      protocol: TCP
      hostPort: 4317
    - name: otlp-http
      port: 4318
      protocol: TCP
      hostPort: 4318
  config:
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
    processors:
      infraattributes:
        cardinality: 2
      resource/add-cluster-name:
        attributes:
          - key: k8s.cluster.name
            value: ${env:K8S_CLUSTER_NAME}
            action: upsert
    connectors:
      datadog/connector:
        traces:
          compute_top_level_by_span_kind: true
          peer_tags_aggregation: true
          compute_stats_by_span_kind: true
    # [...]
    service:
      # [...]
      pipelines:
        logs:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        metrics:
          receivers: ['otlp', 'datadog/connector']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        traces:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog', 'datadog/connector']
{{< /code-block >}}

3. (オプション) ホストメトリクスと kubelet メトリクスを収集し、ヘルスチェックを追加します: 

<div class="alert alert-warning">ホストメトリクスと kubelet メトリクスはより多くのデータを Datadog に送信するため、請求額が増加する可能性があります。<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を参照します。</div>

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
spec:
  config:
    receivers:
      host_metrics:
        collection_interval: 15s
        scrapers:
          cpu: {}
          load: {}
          memory: {}
          network: {}
          disk: {}
      kubelet_stats:
        auth_type: serviceAccount
        collection_interval: 15s
        endpoint: ${env:K8S_NODE_NAME}:10250
        node: ${env:K8S_NODE_NAME}
        metric_groups:
          - pod
          - container
          - volume
    extensions:
      health_check:
        endpoint: "${env:K8S_POD_IP}:13133"
    # [...]
    service:
      # [...]
      # datadog is declared in step 1
      extensions: ['datadog', 'health_check']
      pipelines:
        metrics:
          receivers: ['host_metrics', 'otlp', 'kubelet_stats', 'datadog/connector']
          # [...]
  env:
    # [...]
    - name: K8S_POD_IP
      valueFrom:
        fieldRef:
          apiVersion: v1
          fieldPath: status.podIP
    # K8S_NODE_NAME is defined in step 1
{{< /code-block >}}

4. (オプション) ノードのファイルシステムからコンテナログを収集します: 

<div class="alert alert-warning">コンテナログはより多くのデータを Datadog に送信するため、請求額が増加する可能性があります。<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を参照します。</div>

`filelog` レシーバーはノードからコンテナログを読み取ります。Operator はホストパスを自動的にマウントしないため、ログディレクトリを読み取り専用ボリュームとして追加します: 

{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="true" >}}
spec:
  config:
    receivers:
      filelog:
        include:
          - /var/log/pods/*/*/*.log
        # Exclude the Collector's own logs to avoid a feedback loop
        exclude:
          - /var/log/pods/*_node-collector-collector-*_*/otc-container/*.log
        start_at: end
        include_file_path: true
        include_file_name: false
        retry_on_failure:
          enabled: true
        operators:
          - id: container-parser
            type: container
            max_log_size: 102400
    # [...]
    service:
      # [...]
      pipelines:
        logs:
          receivers: ['otlp', 'filelog']
          # [...]
  # Mount the node's log directories into the Collector pod (read-only)
  volumes:
    - name: varlogpods
      hostPath:
        path: /var/log/pods
    - name: varlibdockercontainers
      hostPath:
        path: /var/lib/docker/containers
  volumeMounts:
    - name: varlogpods
      mountPath: /var/log/pods
      readOnly: true
    - name: varlibdockercontainers
      mountPath: /var/lib/docker/containers
      readOnly: true
{{< /code-block >}}

{{% collapse-content title="オプションのホストメトリクス、kubelet メトリクス、コンテナログを含む node-collector.yaml の完成版" level="p" %}}
`node-collector.yaml` ファイルは次のようになります。
{{< code-block lang="yaml" filename="node-collector.yaml" collapsible="false" >}}
apiVersion: opentelemetry.io/v1beta1
kind: OpenTelemetryCollector
metadata:
  name: node-collector
spec:
  # Deploy 1 instance per node, that will collect telemetry from that node's pods
  mode: daemonset
  # Publish the OTLP ports on the node's network interface
  ports:
    - name: otlp-grpc
      port: 4317
      protocol: TCP
      hostPort: 4317
    - name: otlp-http
      port: 4318
      protocol: TCP
      hostPort: 4318
  config:
    receivers:
      otlp:
        protocols:
          grpc:
            endpoint: 0.0.0.0:4317
          http:
            endpoint: 0.0.0.0:4318
      host_metrics:
        collection_interval: 15s
        scrapers:
          cpu: {}
          load: {}
          memory: {}
          network: {}
          disk: {}
      kubelet_stats:
        auth_type: serviceAccount
        collection_interval: 15s
        endpoint: ${env:K8S_NODE_NAME}:10250
        node: ${env:K8S_NODE_NAME}
        metric_groups:
          - pod
          - container
          - volume
      filelog:
        include:
          - /var/log/pods/*/*/*.log
        exclude:
          - /var/log/pods/*_node-collector-collector-*_*/otc-container/*.log
        start_at: end
        include_file_path: true
        include_file_name: false
        retry_on_failure:
          enabled: true
        operators:
          - id: container-parser
            type: container
            max_log_size: 102400
    processors:
      infraattributes:
        cardinality: 2
      resource/add-cluster-name:
        attributes:
          - key: k8s.cluster.name
            value: ${env:K8S_CLUSTER_NAME}
            action: upsert
    connectors:
      datadog/connector:
        traces:
          compute_top_level_by_span_kind: true
          peer_tags_aggregation: true
          compute_stats_by_span_kind: true
    exporters:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        sending_queue:
          batch:
            flush_timeout: 10s
    extensions:
      datadog:
        api:
          key: ${env:DD_API_KEY}
          site: ${env:DD_SITE}
        deployment_type: daemonset
        hostname: ${env:DD_HOSTNAME}
      health_check:
        endpoint: "${env:K8S_POD_IP}:13133"
    service:
      telemetry:
        resource:
          k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
      extensions: ['datadog', 'health_check']
      pipelines:
        logs:
          receivers: ['otlp', 'filelog']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        metrics:
          receivers: ['host_metrics', 'otlp', 'kubelet_stats', 'datadog/connector']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog']
        traces:
          receivers: ['otlp']
          processors: ['resource/add-cluster-name', 'infraattributes']
          exporters: ['datadog', 'datadog/connector']
  env:
    - name: DD_API_KEY
      valueFrom:
        secretKeyRef:
          key: api-key
          name: datadog-secret
    - name: DD_SITE
      valueFrom:
        secretKeyRef:
          key: site
          name: datadog-secret
    - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
      value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
    - name: K8S_CLUSTER_NAME
      value: <CLUSTER_NAME>
    - name: K8S_NODE_NAME
      valueFrom:
        fieldRef:
          fieldPath: spec.nodeName
    - name: DD_HOSTNAME
      value: $(K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
    - name: K8S_POD_IP
      valueFrom:
        fieldRef:
          apiVersion: v1
          fieldPath: status.podIP
  # Mount the node's log directories for the filelog receiver (read-only)
  volumes:
    - name: varlogpods
      hostPath:
        path: /var/log/pods
    - name: varlibdockercontainers
      hostPath:
        path: /var/lib/docker/containers
  volumeMounts:
    - name: varlogpods
      mountPath: /var/log/pods
      readOnly: true
    - name: varlibdockercontainers
      mountPath: /var/lib/docker/containers
      readOnly: true
{{< /code-block >}}

`<CLUSTER_NAME>` をクラスター名に置き換えます。

{{% /collapse-content %}}

[74]: /ja/opentelemetry/integrations/datadog_extension/

{{% /tab %}}
{{% tab "Helm" %}}
YAML ファイルを使用して、[Collector chart][1]の Helm チャートのパラメータを指定します。

1. 空の `node-collector-values.yaml` ファイルを作成します: 

```shell
touch node-collector-values.yaml
```

<div class="alert alert-info">指定されていないパラメータには、<a href="https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml">values.yaml</a> のデフォルト値が使用されます。</div>

2. DaemonSet モードを選択し、コレクターとして DDOT を使用します: 

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
mode: daemonset
image:
  repository: datadog/ddot-collector
  tag: {{< version key="ddot_version" >}}
ports:
  jaeger-compact:
    enabled: false
  jaeger-grpc:
    enabled: false
  jaeger-thrift:
    enabled: false
  zipkin:
    enabled: false
{{< /code-block >}}

{{% site-region region="gov,gov2" %}}
<div class="alert alert-info">FED の場合は、次の値を設定して <code>tag: {{% version key="ddot_version" %}}-fips</code> FIPS 準拠の DDOT イメージを使用します。<a href="/agent/configuration/fips-compliance/">FIPS コンプライアンス</a>を参照します。</div>
{{% /site-region %}}

<div class="alert alert-info">Collector Helm チャートは、デフォルトで各ノードの OTLP ポートを公開します (<code>hostPort: 4317</code> gRPC 用と <code>hostPort: 4318</code> HTTP 用)。そのため、アプリケーションポッドは同じノード上で実行されている Collector インスタンスに到達できます。<a href="#instrument-your-application">アプリケーションをインスツルメントする</a>を参照します。</div>

3. Datadog Exporter と API キーシークレットを設定します:

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  exporters:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      sending_queue:
        batch:
          flush_timeout: 10s
  extensions:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      deployment_type: daemonset
      hostname: ${env:DD_HOSTNAME}
  service:
    # Keep the chart's default health_check extension
    extensions: ['health_check', 'datadog']
extraEnvs:
  - name: DD_API_KEY
    valueFrom:
      secretKeyRef:
        key: api-key
        name: datadog-secret
  - name: DD_SITE
    valueFrom:
      secretKeyRef:
        key: site
        name: datadog-secret
  - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
    value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
  - name: K8S_CLUSTER_NAME
    value: <CLUSTER_NAME>
  # The chart defines OTEL_K8S_NODE_NAME before extraEnvs
  - name: DD_HOSTNAME
    value: $(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
{{< /code-block >}}

この構成では、DDOT Collector 向けに Datadog が推奨する Datadog Exporter を使用してテレメトリを送信します。既存の OTLP HTTP パイプラインを維持するには、[DDOT Collector への移行](/opentelemetry/migrate/upstream_to_ddot_collector/)を参照します。

`<CLUSTER_NAME>` をクラスター名に置き換えます。

4. (オプション) チャートのプリセットを使用して、ホストメトリクス、kubelet メトリクス、コンテナログを収集します:

<div class="alert alert-warning">ホストメトリクス、kubelet メトリクス、およびコンテナログは、より多くのデータを Datadog に送信するため、請求額が増加する可能性があります。<a href="https://www.datadoghq.com/pricing/">料金ページ</a>を参照してください。</div>

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
presets:
  hostMetrics:
    enabled: true
  kubeletMetrics:
    enabled: true
  logsCollection:
    enabled: true
    includeCollectorLogs: false
{{< /code-block >}}

5. OTLP レシーバーを使用して、目的のシグナルのパイプラインを定義します:

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  # [...]
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
  service:
    pipelines:
      logs:
        receivers: ['otlp']
        exporters: ['datadog']
      metrics:
        receivers: ['otlp']
        exporters: ['datadog']
      traces:
        receivers: ['otlp']
        exporters: ['datadog']
    telemetry:
      resource:
        k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
{{< /code-block >}}

6. Datadog コネクタと cluster-name プロセッサをパイプラインに追加します。

Datadog Connector は、トレースから APM トレースメトリクスを計算します。Datadog は、サービスのリクエスト、エラー、レイテンシを表示するためにこれらのメトリクスを必要とします。`resource/add-cluster-name` プロセッサはすべてのテレメトリに `k8s.cluster.name` を追加し、Datadog はそれを `kube_cluster_name` タグにマッピングします。

{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="true" >}}
config:
  # [...]
  processors:
    infraattributes:
      cardinality: 2
    resource/add-cluster-name:
      attributes:
        - key: k8s.cluster.name
          value: ${env:K8S_CLUSTER_NAME}
          action: upsert
  connectors:
    datadog/connector:
      traces:
        compute_top_level_by_span_kind: true
        peer_tags_aggregation: true
        compute_stats_by_span_kind: true
  service:
    pipelines:
      logs:
        # [...]
        processors: ['resource/add-cluster-name', 'infraattributes']
      metrics:
        receivers: ['otlp', 'datadog/connector']
        processors: ['resource/add-cluster-name', 'infraattributes']
        # [...]
      traces:
        # [...]
        processors: ['resource/add-cluster-name', 'infraattributes']
        exporters: ['datadog', 'datadog/connector']
{{< /code-block >}}

{{% collapse-content title="オプションのホストメトリクス、kubelet メトリクス、およびコンテナログを含めて node-collector-values.yaml を完成させます。" level="p" %}}
`node-collector-values.yaml`ファイルは次のようになります:
{{< code-block lang="yaml" filename="node-collector-values.yaml" collapsible="false" >}}
mode: daemonset
image:
  repository: datadog/ddot-collector
  tag: {{< version key="ddot_version" >}}
presets:
  hostMetrics: # Add an hostmetrics receiver to the metrics pipeline
    enabled: true
  kubeletMetrics: # Add a kubeletstats receiver to the metrics pipeline
    enabled: true
  logsCollection: # Add a filelog receiver to the logs pipeline
    enabled: true
    includeCollectorLogs: false
config:
  connectors:
    datadog/connector:
      traces:
        compute_top_level_by_span_kind: true
        peer_tags_aggregation: true
        compute_stats_by_span_kind: true
  exporters:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      sending_queue:
        batch:
          flush_timeout: 10s
  extensions:
    datadog:
      api:
        key: ${env:DD_API_KEY}
        site: ${env:DD_SITE}
      deployment_type: daemonset
      hostname: ${env:DD_HOSTNAME}
  processors:
    infraattributes:
      cardinality: 2
    resource/add-cluster-name:
      attributes:
        - key: k8s.cluster.name
          value: ${env:K8S_CLUSTER_NAME}
          action: upsert
  receivers:
    otlp:
      protocols:
        grpc:
          endpoint: 0.0.0.0:4317
        http:
          endpoint: 0.0.0.0:4318
  service:
    extensions:
      - health_check
      - datadog
    pipelines:
      logs:
        receivers:
          - otlp
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
      metrics:
        receivers:
          - otlp
          - datadog/connector
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
      traces:
        receivers:
          - otlp
        processors:
          - resource/add-cluster-name
          - infraattributes
        exporters:
          - datadog
          - datadog/connector
    telemetry:
      resource:
        k8s.cluster.name: ${env:K8S_CLUSTER_NAME}
extraEnvs:
  - name: DD_API_KEY
    valueFrom:
      secretKeyRef:
        key: api-key
        name: datadog-secret
  - name: DD_SITE
    valueFrom:
      secretKeyRef:
        key: site
        name: datadog-secret
  - name: DD_OTELCOLLECTOR_CONVERTER_FEATURES
    value: datadog,ddflare,pprof,zpages,prometheus,infraattributes
  - name: K8S_CLUSTER_NAME
    value: <CLUSTER_NAME>
  # The chart defines OTEL_K8S_NODE_NAME before extraEnvs
  - name: DD_HOSTNAME
    value: $(OTEL_K8S_NODE_NAME)-$(K8S_CLUSTER_NAME)
ports:
  jaeger-compact:
    enabled: false
  jaeger-grpc:
    enabled: false
  jaeger-thrift:
    enabled: false
  zipkin:
    enabled: false
{{< /code-block >}}

{{% /collapse-content %}}

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/README.md
{{% /tab %}}
{{< /tabs >}}

### コレクターをデプロイする{#deploy-the-collector}

{{< tabs >}}
{{% tab "オペレーター" %}}
`node-collector.yaml` ファイルを適用して `OpenTelemetryCollector` リソースを作成します。オペレーターはコレクターを DaemonSet としてデプロイし、ノードごとに 1 つのインスタンスを実行します:

```shell
kubectl apply -f node-collector.yaml
```

すべてのノードでコレクターが実行されるまで待ちます:

```shell
kubectl rollout status daemonset/node-collector-collector --timeout=5m
```
{{% /tab %}}
{{% tab "Helm" %}}
値ファイルを使用して OpenTelemetry Collector チャートをインストールします:

```shell
helm install node-collector open-telemetry/opentelemetry-collector --version {{< version key="otel_collector_chart_version" >}} -f node-collector-values.yaml
```

すべてのノードでコレクターが実行されるまで待ちます:

```shell
kubectl rollout status daemonset/node-collector-opentelemetry-collector-agent --timeout=5m
```

後の変更を適用するには、`helm upgrade node-collector open-telemetry/opentelemetry-collector --version {{% version key="otel_collector_chart_version" %}} -f node-collector-values.yaml`.
{{% /tab %}}
{{< /tabs >}}

## アプリケーションをインスツルメントする{#instrument-your-application}

DDOT SDK またはアップストリームの OpenTelemetry SDK を使用してアプリケーションをインスツルメントします。いずれかを使用すると、アプリケーションのノード上のコレクターに OTLP が送信され、コレクターがそのノード上で OTLP ポートを公開します。

### DDOT SDK {#ddot-sdk}

[OTLP エクスポートと OpenTelemetry セマンティクスを有効にする][66]の説明に従って、使用する言語向けに DDOT SDK を構成します。[アップストリーム OpenTelemetry SDK](#upstream-opentelemetry-sdk) の例と同様に、`OTEL_EXPORTER_OTLP_ENDPOINT` をノード上のコレクターに設定します。次に、[セットアップの検証](#verify-the-setup)に進みます。

### Upstream OpenTelemetry SDK {#upstream-opentelemetry-sdk}

[アップストリーム OpenTelemetry SDK][12] を使用して、アプリケーションをインスツルメントします。これらの変数をアプリケーションコンテナの `env` リストに追加します。アプリケーションで既に `OTEL_EXPORTER_OTLP_ENDPOINT` を設定している場合は、このコレクターを指すように更新します。これらの変数は、HTTP 経由で OTLP をノード上のコレクターに送信し、データに `service`、`env`、`version` タグを設定します:

{{< code-block lang="yaml" filename="deployment.yaml" collapsible="true" >}}
env:
  - name: HOST_IP
    valueFrom:
      fieldRef:
        fieldPath: status.hostIP
  - name: OTEL_EXPORTER_OTLP_ENDPOINT
    value: 'http://$(HOST_IP):4318'
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'http/protobuf'
  - name: OTEL_SERVICE_NAME
    value: '<SERVICE>'
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: 'service.version=<VERSION>,deployment.environment.name=<ENV>'
{{< /code-block >}}

`<SERVICE>`、`<VERSION>`、`<ENV>` を、サービス名、バージョン、環境に置き換えます。代わりに gRPC 経由で OTLP を送信するには、ポート `4317` を使用し、`OTEL_EXPORTER_OTLP_PROTOCOL` を `grpc` に設定します。アプリケーションを再デプロイして、変更を適用します。

Datadog がこれらのタグをどのように使用するかについては、[統合サービスタグ付け][14]を参照してください。

## セットアップの検証 {#verify-the-setup}

コレクターのポッドが実行されていない場合は、[トラブルシューティング](#troubleshooting)を参照してください。

アプリケーションからテレメトリが送信されたら、Datadog で確認します。データが表示されるまで最大 5 分かかる場合があります。`<SERVICE>`、`<ENV>`、`<CLUSTER_NAME>` を、構成で使用した値に置き換えます。

| 確認 | 確認場所 | 表示内容 |
|---|---|---|
| サービス | [Catalog][58](カタログ): 環境を `<ENV>` に設定し、`<SERVICE>` を検索します。| リクエスト、エラー、レイテンシを含むサービスページ。|
| トレース | [Trace Explorer][59](トレースエクスプローラー): `service:<SERVICE> env:<ENV>` を検索します。| サービスのトレース。|
| ホスト | [Host List][60](ホスト一覧) | 各ノードが `<NODE_NAME>-<CLUSTER_NAME>` として表示されます。`DD_HOSTNAME` をサンプル設定どおりに設定し、ノード上に Datadog Agent がない場合、各ノードは 1 回だけ表示されます。|
| メトリクス | [Metrics Explorer][61](メトリクスエクスプローラー): `avg:k8s.pod.cpu.usage{kube_cluster_name:<CLUSTER_NAME>}` をグラフ化します。| kubelet メトリクス(`kubelet_stats` レシーバーまたは `kubeletMetrics` プリセット)を有効にした場合: クラスターのポッドの CPU 使用率。|
| アプリケーションからのログ | [Log Explorer][62](ログエクスプローラー): `service:<SERVICE> env:<ENV>` を検索します。| アプリケーションが OTLP 経由でログを送信する場合: サービスのログ。|
| コンテナログ | [Log Explorer][62]: `<NAMESPACE>` をアプリケーションの名前空間として、`kube_namespace:<NAMESPACE>` を検索します。| コンテナログ収集(`filelog` レシーバーまたは `logsCollection` プリセット)を有効にした場合: その名前空間内のコンテナのログ。サンプル設定では、これらのログに `service` タグと `env` タグは付きません。|

## Datadog Agent を追加する(推奨){#install-the-core-datadog-agent-alongside-ddot}

Datadog は、DDOT Collector とともに Datadog Agent を実行することを推奨します。一部の Datadog 機能には Datadog Agent が必要です。該当する機能については、[機能の互換性][68]を参照してください。Datadog Agent を追加するには、[Datadog Operator][57] を使用して個別にインストールします。

DDOT Collector は Datadog Agent が収集できるデータの一部を既に収集しており、すべてのノードでホストポートを使用します。Datadog Agent をデプロイする前に、`DatadogAgent` リソースで次の設定を確認します:

- **コンテナログ**: サンプル設定と同様にコレクターがコンテナログを収集する場合は、Datadog Agent でのコンテナログ収集をオフのままにします。両方が収集すると、Datadog は各コンテナログを 2 回受信し、両方のコピーに対して料金が発生します。代わりに Datadog Agent でコンテナログを収集するには、`filelog` レシーバー(OpenTelemetry Operator)を削除するか、`logsCollection` プリセット(Helm)をオフにします。
- **OTLP ポート**: ホストポート `4317` または `4318` で Datadog Agent の OTLP エンドポイントや Agent の Collector を有効にしないでください。DDOT Collector は、すべてのノードでこれらのホストポートを使用します。Kubernetes は同じホストポートを使用する 2 つのポッドを 1 つのノードにスケジュールできないため、Datadog Agent のポッドは `Pending` のままになります。
- **クラスター名**: `spec.global.clusterName` をコレクターで使用する `<CLUSTER_NAME>` と同じ値に設定します。クラスター名が設定されている場合、Datadog Agent は `<NODE_NAME>-<CLUSTER_NAME>` をノードのホストエイリアスとして報告します。これはコレクターが使用するホスト名と同じです。

デフォルトでは、Datadog Operator Helm チャートは、Datadog Operator がインストールされている名前空間(`watchNamespaces: []`)内の `DatadogAgent` リソースのみを監視します。`DatadogAgent` リソースを別の名前空間に作成して、`OpenTelemetryCollector` リソースと分離しておくことができます。その場合は、両方の名前空間を指定するように `watchNamespaces` を設定します。このリストはデフォルトの設定を置き換えるため、Datadog Operator 自体の名前空間も含めます:

```shell
helm upgrade datadog-operator datadog/datadog-operator \
  -n <DATADOG_OPERATOR_NAMESPACE> \
  --reuse-values \
  --set 'watchNamespaces={<DATADOG_OPERATOR_NAMESPACE>,<DATADOG_AGENT_NAMESPACE>}'
```

Datadog Operator が `DatadogAgent` リソースを作成した名前空間を監視していない場合、そのリソースは無視されます。

## トラブルシューティング{#troubleshooting}

### OpenTelemetry Operator のインストールが `no matches for kind "Certificate"` {#the-opentelemetry-operator-install-fails-with-no-matches-for-kind-certificate} で失敗する

cert-manager とそのカスタムリソース定義がインストールされていることを確認します。その後、OpenTelemetry Operator を再度インストールします。

### `kubectl apply -f node-collector.yaml``failed calling webhook` {#kubectl-apply-f-node-collectoryaml-fails-with-failed-calling-webhook} で失敗する

`kubectl rollout status deployment/opentelemetry-operator --timeout=5m` で OpenTelemetry Operator の準備ができていることを確認してから、ファイルを再度適用します。それでも失敗する場合は、OpenTelemetry Operator の Webhook 証明書と、Webhook へのネットワークパスを確認します。

### OpenTelemetry Collector ポッドに `CreateContainerConfigError` {#the-opentelemetry-collector-pod-shows-createcontainerconfigerror} と表示される

このエラーは通常、OpenTelemetry Collector が API キーのシークレットを読み取れないことを意味します。`datadog-secret` が Collector と同じ名前空間に存在し、キー `api-key` と `site` が含まれていることを確認します: 

```shell
kubectl describe secret datadog-secret
```

### OpenTelemetry Collector ポッドが `unable to reliably determine the host name` {#the-opentelemetry-collector-pod-exits-with-unable-to-reliably-determine-the-host-name} で終了する

[Collector の設定](#configure-the-collector)で説明されているように、`DD_HOSTNAME` が設定されていることを確認します。クラウドプロバイダーのメタデータがないノードなど、ホスト名を検出できない場合、Collector はこのエラーで終了します。

### Datadog にデータがない{#no-data-in-datadog}

Collector のログでエクスポートエラーを検索します。`403` は通常、API キーまたはサイトが間違っていることを意味します。`<DAEMONSET_NAME>` を、Operator の場合は `node-collector-collector` に、Helm の場合は `node-collector-opentelemetry-collector-agent` に置き換えます: 

```shell
kubectl logs daemonset/<DAEMONSET_NAME> | grep -iE "403|forbidden|exporting failed"
```

## {#uninstall}をアンインストールする

Collector と、そのためにインストールしたコンポーネントを削除します: 

{{< tabs >}}
{{% tab "Operator" %}}

<div class="alert alert-warning">OpenTelemetry Operator をアンインストールすると、そのカスタムリソース定義も削除されます。これにより、すべての <code>OpenTelemetryCollector</code> および <code>Instrumentation</code> リソースが、このガイドで作成したものに限らず、クラスターから削除されます。他のチームがこのクラスターで OpenTelemetry Operator を使用している場合は、アンインストールする前にそのチームに確認してください。</div>

`OpenTelemetryCollector` リソースを削除してから、OpenTelemetry Operator をアンインストールします: 

```shell
kubectl delete -f node-collector.yaml
helm uninstall opentelemetry-operator
kubectl delete secret opentelemetry-operator-controller-manager-service-cert
```

このガイドのために cert-manager をインストールし、クラスター内の他のものがそれを使用していない場合は、それもアンインストールします。cert-manager のカスタムリソース定義と `cert-manager` 名前空間は残ります。それらを削除するには、[cert-manager アンインストールガイド][65] を参照します。

```shell
helm uninstall cert-manager --namespace cert-manager
```

[65]: https://cert-manager.io/docs/installation/helm/#uninstalling

{{% /tab %}}
{{% tab "Helm" %}}

Collector リリースをアンインストールします: 

```shell
helm uninstall node-collector
```

{{% /tab %}}
{{< /tabs >}}

次に、API キーシークレットを削除します: 

```shell
kubectl delete secret datadog-secret
```

Datadog Agent もインストールした場合は、`DatadogAgent` リソースと Datadog Operator を個別に削除します。

## 次のステップ {#next-steps}

- **より多くのアプリケーションにインスツルメンテーションを導入する**: [DDOT SDKs][66] または [アップストリーム OpenTelemetry SDK][12]。
- **ホスト名とタグの確認**: [ホスト名とタグ付け][67]。
- **セットアップの比較**: [機能の互換性][68]。

## 詳細情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[12]: /ja/opentelemetry/instrument/upstream_otel_sdks/
[14]: /ja/getting_started/tagging/unified_service_tagging
[52]: /ja/getting_started/site/
[54]: https://helm.sh
[55]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[57]: /ja/getting_started/containers/datadog_operator/
[58]: https://app.datadoghq.com/software
[59]: https://app.datadoghq.com/apm/traces
[60]: https://app.datadoghq.com/infrastructure
[61]: https://app.datadoghq.com/metric/explorer
[62]: https://app.datadoghq.com/logs
[66]: /ja/opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[67]: /ja/opentelemetry/config/hostname_tagging/
[68]: /ja/opentelemetry/compatibility/
[70]: https://kubernetes.io/docs/concepts/security/pod-security-standards/#baseline
[72]: /ja/opentelemetry/migrate/upstream_to_ddot_collector/
[73]: /ja/opentelemetry/getting_started/kubernetes/?tab=ddot