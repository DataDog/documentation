---
aliases:
- /ko/opentelemetry/setup/ddot_collector/install/kubernetes_standalone/
description: OpenTelemetry Operator 또는 OpenTelemetry Collector Helm 차트를 사용하여 Kubernetes에
  DDOT Collector를 배포하고 데이터가 Datadog에 도달하는지 확인합니다.
further_reading:
- link: /opentelemetry/setup/ddot_collector/#opentelemetry-collector-components
  tag: 설명서
  text: DDOT에 포함된 OpenTelemetry Collector 구성 요소
title: Kubernetes에 DDOT Collector 설치
---
{{< callout header="false" btn_hidden="true" >}}
DDOT Collector는 미리 보기로 제공되고 있습니다.
{{< /callout >}}

## 개요 {#overview}

OpenTelemetry Operator 또는 OpenTelemetry Collector Helm 차트를 사용하여 Kubernetes에 Datadog OpenTelemetry(DDOT) Collector를 배포합니다. 완료되면 Collector가 각 노드에서 실행되어 애플리케이션으로부터 OTLP를 수신하고 텔레메트리 데이터를 Datadog으로 전송합니다. Datadog은 [Datadog Agent 추가](#install-the-core-datadog-agent-alongside-ddot)도 권장합니다.

Datadog 설치 스크립트로 Collector를 설치하고 애플리케이션을 계측하려면 [Kubernetes 퀵스타트][73]를 참조하세요.

이미 업스트림 OpenTelemetry Collector를 실행하고 있습니까? 이미지를 변경하여 DDOT Collector로 전환하려면 [DDOT Collector로 마이그레이션][72]을 참조하세요.

## 요구 사항 {#requirements}

**Datadog 계정**:
1. Datadog 계정이 없는 경우 [Datadog 계정을 생성][1]합니다.
1. [Datadog API 키][2]를 확인하거나 생성합니다.

**소프트웨어**:
- Kubernetes 클러스터(v1.29 이상)
- [Helm(v4 이상)][54]
- [kubectl][5]

**클러스터 정책**: Collector는 `hostPort`을 사용하여 각 노드에서 OTLP 포트를 게시하며, 컨테이너 로그 수집은 `hostPath` 볼륨을 사용하여 노드 파일을 읽습니다. Kubernetes [기준 포드 보안 표준][70]은 두 가지 모두 허용하지 않으므로, 이를 허용하는 네임스페이스에서 Collector를 실행합니다.

**네트워크**: 애플리케이션 포드는 다음 포트에서 Collector에 도달합니다.

| 프로토콜 | 전송 | 포트 |
|:---------|:----------|-----:|
| gRPC     | TCP       | 4317 |
| HTTP     | TCP       | 4318 |

## DDOT Collector 설치 {#install-the-ddot-collector}

이 가이드의 명령은 현재 네임스페이스를 사용합니다. Collector와 해당 API 키 보안 비밀을 동일한 네임스페이스에 생성합니다. cert-manager를 설치하는 경우, 자체 `cert-manager` 네임스페이스에 설치됩니다.

### 설치 방법 선택 {#choose-an-installation-method}

다음 설치 방법 중 하나를 선택합니다.

- [OpenTelemetry Operator][55]: Collector를 Kubernetes 리소스로 관리하고 선언한 대로 계속 실행되도록 합니다. Operator는 포드에 SDK를 주입할 수도 있습니다.
- [Helm 차트][4]: Operator 없이 values 파일에서 Collector를 설치합니다.

{{< tabs >}}
{{% tab "Operator" %}}
### OpenTelemetry Operator 설치 {#install-the-opentelemetry-operator}

기본 OpenTelemetry Operator 설치는 [cert-manager][64]를 사용하여 Operator의 어드미션 웹훅에 대한 TLS 인증서를 관리합니다. 클러스터에 cert-manager가 설치되어 있지 않으면 설치합니다.

```shell
helm repo add jetstack https://charts.jetstack.io
helm repo update
helm install cert-manager jetstack/cert-manager --version v1.21.3 \
     --namespace cert-manager --create-namespace \
     --set crds.enabled=true --wait
```

[OpenTelemetry Operator Helm 차트][1]를 사용하여 OpenTelemetry Operator를 설치합니다.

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
FED의 경우 태그를 설정( <code>{{% version key="ddot_version" %}}-fips</code> 설정을 통해 FIPS 규정 준수 DDOT 이미지를 사용합니다.
<a href="/agent/configuration/fips-compliance/">FIPS 규정 준수</a>를 참조하세요.
</div>
{{% /site-region %}}

계속하기 전에 Operator가 준비될 때까지 기다립니다.

```shell
kubectl rollout status deployment/opentelemetry-operator --timeout=5m
```

[1]: https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-operator/README.md
[64]: https://cert-manager.io/docs/installation/
{{% /tab %}}
{{% tab "Helm" %}}
### OpenTelemetry Helm 리포지토리 추가 {#add-the-opentelemetry-helm-repository}

OpenTelemetry Helm 리포지토리를 추가합니다.

```shell
helm repo add open-telemetry https://open-telemetry.github.io/opentelemetry-helm-charts
helm repo update
```

{{% /tab %}}
{{< /tabs >}}

### Datadog API 키 저장 {#store-your-datadog-api-key}

1. Datadog [API 키][2]를 가져옵니다.
1. 오른쪽에서 선택한 **DATADOG SITE**(현재 값: **{{< region-param key="dd_site_name" >}}**)가 [Datadog 사이트][52]와 일치하는지 확인합니다.
1. API 키를 Kubernetes 시크릿으로 저장합니다.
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
OTel Operator를 배포한 후 Collector 배포를 트리거하는 `OpenTelemetryCollector` 리소스를 생성하세요.

1. `node-collector.yaml` 파일을 사용하여 `OpenTelemetryCollector` DaemonSet 구성을 지정합니다.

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

`<CLUSTER_NAME>`을 클러스터 이름으로 바꿉니다.

[Datadog Extension][74]은 Collector를 Fleet Automation에 보고합니다. `hostname`이 `DD_HOSTNAME`와 일치하므로 Collector와 해당 텔레메트리가 동일한 호스트 아래에 표시됩니다.

이 구성은 Datadog Exporter를 사용하여 텔레메트리를 전송하며, 이는 Datadog에서 DDOT Collector에 권장하는 방식입니다. 기존 OTLP HTTP 파이프라인을 유지하려면 [DDOT Collector로 마이그레이션](/opentelemetry/migrate/upstream_to_ddot_collector/)을 참조하세요.

2. OTLP 수신기, Datadog 커넥터 및 cluster-name 프로세서를 추가하고 각 신호에 대한 파이프라인을 정의합니다. 애플리케이션 포드가 동일한 노드에서 실행 중인 Collector 인스턴스에 도달할 수 있도록 `hostPort`를 통해 노드에서 OTLP 포트를 게시합니다.

Datadog Connector는 트레이스에서 APM 트레이스 메트릭을 계산합니다. Datadog에서 서비스의 요청, 오류 및 지연 시간을 표시하려면 이러한 메트릭이 필요합니다. `resource/add-cluster-name` 프로세서는 모든 텔레메트리에 `k8s.cluster.name`를 추가하며, Datadog은 이를 `kube_cluster_name` 태그에 매핑합니다.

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

3. (선택 사항) 호스트 및 kubelet 메트릭을 수집하고 상태 확인을 추가합니다.

<div class="alert alert-warning">호스트 및 kubelet 메트릭은 더 많은 데이터를 Datadog으로 전송하며 비용이 증가할 수 있습니다. <a href="https://www.datadoghq.com/pricing/">가격 책정 페이지</a>를 참조하세요.</div>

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

4. (선택 사항) 노드의 파일 시스템에서 컨테이너 로그를 수집합니다.

<div class="alert alert-warning">컨테이너 로그는 Datadog으로 더 많은 데이터를 전송하며 비용이 증가할 수 있습니다. <a href="https://www.datadoghq.com/pricing/">가격 책정 페이지</a>를 참조하세요.</div>

`filelog` 수신기는 노드에서 컨테이너 로그를 읽습니다. Operator가 호스트 경로를 자동으로 마운팅하지 않으므로 로그 디렉터리를 읽기 전용 볼륨으로 추가합니다.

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

{{% collapse-content title="선택 사항인 호스트 메트릭, kubelet 메트릭, 컨테이너 로그를 포함한 node-collector.yaml 완성" level="p" %}}
`node-collector.yaml` 파일은 다음과 유사해야 합니다.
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

`<CLUSTER_NAME>`을 클러스터 이름으로 바꿉니다.

{{% /collapse-content %}}

[74]: /ko/opentelemetry/integrations/datadog_extension/

{{% /tab %}}
{{% tab "Helm" %}}
YAML 파일을 사용하여 [Collector 차트][1]의 Helm 차트 파라미터를 지정하세요.

1. 비어 있는 `node-collector-values.yaml` 파일을 생성합니다.

```shell
touch node-collector-values.yaml
```

<div class="alert alert-info">지정되지 않은 파라미터에는 <a href="https://github.com/open-telemetry/opentelemetry-helm-charts/blob/main/charts/opentelemetry-collector/values.yaml">values.yaml</a>의 기본값이 사용됩니다.</div>

2. DaemonSet 모드를 선택하고 DDOT를 컬렉터로 사용합니다.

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
<div class="alert alert-info">FED의 경우 <code>tag: {{% version key="ddot_version" %}}-fips</code> 설정을 통해 FIPS 규정 준수 DDOT 이미지를 사용합니다. <a href="/agent/configuration/fips-compliance/">FIPS 규정 준수</a>를 참조하세요.</div>
{{% /site-region %}}

<div class="alert alert-info">Collector Helm 차트는 기본적으로 각 노드에서 OTLP 포트를 게시하므로(<code>hostPort: 4317</code> - gRPC, <code>hostPort: 4318</code> - HTTP) 애플리케이션 포드가 동일한 노드에서 실행 중인 Collector 인스턴스에 도달할 수 있습니다. <a href="#instrument-your-application">애플리케이션 계측</a>을 참조하세요.</div>

3. Datadog 익스포터 및 API 키 시크릿을 구성합니다.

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

이 구성은 Datadog Exporter를 사용하여 텔레메트리를 전송하며, 이는 Datadog에서 DDOT Collector에 권장하는 방식입니다. 기존 OTLP HTTP 파이프라인을 유지하려면 [DDOT Collector로 마이그레이션](/opentelemetry/migrate/upstream_to_ddot_collector/)을 참조하세요.

`<CLUSTER_NAME>`을 클러스터 이름으로 바꿉니다.

4. (선택 사항) 차트의 프리셋을 사용하여 호스트 메트릭, kubelet 메트릭, 컨테이너 로그를 수집합니다.

<div class="alert alert-warning">호스트 메트릭, kubelet 메트릭, 컨테이너 로그는 Datadog으로 더 많은 데이터를 전송하며 비용이 증가할 수 있습니다. <a href="https://www.datadoghq.com/pricing/">가격 책정 페이지</a>를 참조하세요.</div>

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

5. OTLP 수신기를 사용하여 원하는 신호에 대한 파이프라인을 정의합니다.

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

6. Datadog Connector와 cluster-name 프로세서를 파이프라인에 추가합니다.

Datadog Connector는 트레이스에서 APM 트레이스 메트릭을 계산합니다. Datadog에서 서비스의 요청, 오류 및 지연 시간을 표시하려면 이러한 메트릭이 필요합니다. `resource/add-cluster-name` 프로세서는 모든 텔레메트리에 `k8s.cluster.name`을 추가하며, Datadog은 이를 `kube_cluster_name` 태그에 매핑합니다.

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

{{% collapse-content title="선택 사항인 호스트 메트릭, kubelet 메트릭, 컨테이너 로그를 포함한 node-collector-values.yaml 완성" level="p" %}}
`node-collector-values.yaml` 파일은 다음과 유사해야 합니다.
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

### Collector 배포 {#deploy-the-collector}

{{< tabs >}}
{{% tab "Operator" %}}
`node-collector.yaml` 파일을 적용하여 `OpenTelemetryCollector` 리소스를 생성하세요. Operator는 Collector를 DaemonSet로 배포하여 노드당 하나의 인스턴스를 실행합니다.

```shell
kubectl apply -f node-collector.yaml
```

모든 노드에서 Collector가 실행될 때까지 기다립니다.

```shell
kubectl rollout status daemonset/node-collector-collector --timeout=5m
```
{{% /tab %}}
{{% tab "Helm" %}}
값 파일을 사용하여 OpenTelemetry Collector 차트를 설치하세요.

```shell
helm install node-collector open-telemetry/opentelemetry-collector --version {{< version key="otel_collector_chart_version" >}} -f node-collector-values.yaml
```

모든 노드에서 Collector가 실행될 때까지 기다립니다.

```shell
kubectl rollout status daemonset/node-collector-opentelemetry-collector-agent --timeout=5m
```

나중에 변경 사항을 적용하려면 `helm upgrade node-collector open-telemetry/opentelemetry-collector --version을 실행합니다. {{% version key="otel_collector_chart_version" %}} -f node-collector-values.yaml`.
{{% /tab %}}
{{< /tabs >}}

## 애플리케이션 계측{#instrument-your-application}

DDOT SDK 또는 업스트림 OpenTelemetry SDK로 애플리케이션을 계측합니다. 어느 SDK를 사용하든 애플리케이션이 실행되는 노드에서 OTLP 포트를 게시하는 Collector로 OTLP를 전송합니다.

### DDOT SDK {#ddot-sdk}

[OTLP 내보내기 및 OpenTelemetry 의미 체계 활성화][66]에 설명된 대로 해당 언어에 맞는 DDOT SDK를 구성합니다. [업스트림 OpenTelemetry SDK](#upstream-opentelemetry-sdk) 예제와 같이 `OTEL_EXPORTER_OTLP_ENDPOINT`을 노드의 Collector로 설정합니다. 그런 다음 [설정 확인](#verify-the-setup)으로 계속 진행합니다.

### 업스트림 OpenTelemetry SDK {#upstream-opentelemetry-sdk}

[업스트림 OpenTelemetry SDK][12]로 애플리케이션을 계측합니다. 이 변수들을 애플리케이션 컨테이너의 `env` 목록에 추가합니다. 애플리케이션에서 이미 `OTEL_EXPORTER_OTLP_ENDPOINT`을 설정한 경우, 이 Collector를 가리키도록 업데이트합니다. 이 변수들은 HTTP를 통해 OTLP를 노드의 Collector로 전송하며, 데이터에 `service`, `env`, `version` 태그를 설정합니다.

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

`<SERVICE>`, `<VERSION>`, `<ENV>`을 서비스 이름, 버전, 환경으로 바꿉니다. 대신 gRPC를 통해 OTLP를 전송하려면 포트 `4317`을 사용하고 `OTEL_EXPORTER_OTLP_PROTOCOL`을 `grpc`로 설정합니다. 애플리케이션을 재배포해 변경 사항을 적용합니다.

Datadog에서 이러한 태그를 사용하는 방법은 [Unified service tagging][14]을 참조하세요.

## 설정 검증 {#verify-the-setup}

Collector 포드가 실행 중이 아니면 [문제 해결](#troubleshooting)을 참조하세요.

애플리케이션이 텔레메트리를 전송한 후 Datadog에서 확인합니다. 데이터가 표시되기까지 최대 5분이 소요될 수 있습니다. `<SERVICE>`, `<ENV>`, `<CLUSTER_NAME>`을 구성의 값으로 바꿉니다.

| 확인 | 확인 위치 | 표시 내용 |
|---|---|---|
| 서비스 | [Catalog][58]: 환경을 `<ENV>`로 설정하고 `<SERVICE>`를 검색합니다. | 요청, 오류 및 지연 시간이 포함된 서비스 페이지 |
| 트레이스 | [Trace Explorer][59]: `service:<SERVICE> env:<ENV>`을 검색합니다. | 서비스의 트레이스 |
| 호스트 | [Host List][60] | `<NODE_NAME>-<CLUSTER_NAME>`로 표시되는 각 노드 예시 구성과 같이 `DD_HOSTNAME`이 설정되어 있고 노드에 Datadog Agent가 없는 경우, 각 노드는 한 번씩 나타납니다. |
| 메트릭 | [Metrics Explorer][61]: `avg:k8s.pod.cpu.usage{kube_cluster_name:<CLUSTER_NAME>}`을 그래프로 표시합니다. | kubelet 메트릭(`kubelet_stats` 수신기 또는 `kubeletMetrics` 프리셋)을 켠 경우: 클러스터의 포드 CPU 사용량 |
| 애플리케이션 로그 | [Log Explorer][62]: `service:<SERVICE> env:<ENV>` 검색. | 애플리케이션이 OTLP를 통해 로그를 전송하는 경우: 서비스의 로그 |
| 컨테이너 로그 | [Log Explorer][62]: `<NAMESPACE>`이 애플리케이션의 네임스페이스인 경우 `kube_namespace:<NAMESPACE>`을 검색합니다. | 컨테이너 로그 수집(`filelog` 수신기 또는 `logsCollection` 프리셋)을 켠 경우: 해당 네임스페이스에 있는 컨테이너의 로그 예제 구성을 사용하면 이러한 로그에는 `service` 및 `env` 태그가 없습니다. |

## Datadog Agent 추가(권장) {#install-the-core-datadog-agent-alongside-ddot}

Datadog은 DDOT Collector와 함께 Datadog Agent를 실행할 것을 권장합니다. 일부 Datadog 기능에는 Datadog Agent가 필요합니다. 어떤 기능에 Datadog Agent가 필요한지는 [기능 호환성][68]을 참조하세요. Datadog Agent를 추가하려면 [Datadog Operator][57]를 사용하여 별도로 설치합니다.

DDOT Collector는 이미 Datadog Agent가 수집할 수 있는 일부 데이터를 수집하며, 모든 노드에서 호스트 포트를 사용합니다. Datadog Agent를 배포하기 전에 `DatadogAgent` 리소스에서 다음 설정을 확인합니다.

- **컨테이너 로그**: 예제 구성과 같이 Collector가 컨테이너 로그를 수집하는 경우 Datadog Agent의 컨테이너 로그 수집 기능을 꺼진 상태로 둡니다. 둘 다 수집하면 Datadog이 각 컨테이너 로그를 두 번 수신하게 되며, 두 복사본 모두에 대해 비용을 지불하게 됩니다. 대신 Datadog Agent로 컨테이너 로그를 수집하려면 `filelog` 수신기(OpenTelemetry Operator)를 제거하거나 `logsCollection` 프리셋(Helm)을 끕니다.
- **OTLP 포트**: 호스트 포트 `4317` 또는 `4318`에서 Datadog Agent의 OTLP 엔드포인트나 Agent의 Collector를 켜지 마세요. DDOT Collector는 모든 노드에서 해당 호스트 포트를 사용합니다. Kubernetes는 한 노드에서 동일한 호스트 포트를 사용하는 두 개의 포드를 예약할 수 없으므로 Datadog Agent 포드는 `Pending` 상태로 유지됩니다.
- **클러스터 이름**: `spec.global.clusterName`을 Collector에 사용하는 `<CLUSTER_NAME>`와 동일하게 설정합니다. 클러스터 이름이 설정되면 Datadog Agent는 노드의 호스트 별칭으로 `<NODE_NAME>-<CLUSTER_NAME>`을 보고합니다. 그것은 Collector가 사용하는 호스트 이름과 동일합니다.

기본적으로 Datadog Operator Helm 차트는 Datadog Operator가 설치된 네임스페이스(`watchNamespaces: []`)에 있는 `DatadogAgent` 리소스만 감시합니다. `OpenTelemetryCollector` 리소스와 분리하기 위해 `DatadogAgent` 리소스를 다른 네임스페이스에 생성할 수 있습니다. 그렇게 하는 경우 `watchNamespaces`에 두 네임스페이스를 모두 나열하도록 설정합니다. 이 목록은 기본값을 대체하므로 Datadog Operator 자체 네임스페이스를 포함합니다.

```shell
helm upgrade datadog-operator datadog/datadog-operator \
  -n <DATADOG_OPERATOR_NAMESPACE> \
  --reuse-values \
  --set 'watchNamespaces={<DATADOG_OPERATOR_NAMESPACE>,<DATADOG_AGENT_NAMESPACE>}'
```

Datadog Operator가 `DatadogAgent` 리소스를 생성한 네임스페이스를 감시하지 않으면 해당 리소스를 무시합니다.

## 문제 해결 {#troubleshooting}

### `no matches for kind "Certificate"` {#the-opentelemetry-operator-install-fails-with-no-matches-for-kind-certificate} 오류로 인한 OpenTelemetry Operator 설치 실패

cert-manager와 해당 사용자 지정 리소스 정의가 설치되어 있는지 확인합니다. 그런 다음 OpenTelemetry Operator를 다시 설치합니다.

### `kubectl apply -f node-collector.yaml` `failed calling webhook` {#kubectl-apply-f-node-collectoryaml-fails-with-failed-calling-webhook} 오류로 인한 실패

`kubectl rollout status deployment/opentelemetry-operator --timeout=5m`을 사용해 OpenTelemetry Operator가 준비되었는지 확인한 다음 파일을 다시 적용합니다. 여전히 실패하면 OpenTelemetry Operator의 웹훅 인증서와 웹훅에 대한 네트워크 경로를 확인합니다.

### OpenTelemetry Collector 포드에 표시되는 `CreateContainerConfigError` {#the-opentelemetry-collector-pod-shows-createcontainerconfigerror}

이 오류는 일반적으로 OpenTelemetry Collector가 API 키 시크릿을 읽을 수 없음을 의미합니다. Collector와 동일한 네임스페이스에 `api-key` 및 `site` 키를 포함하는 `datadog-secret`이 있는지 확인합니다.

```shell
kubectl describe secret datadog-secret
```

### `unable to reliably determine the host name` {#the-opentelemetry-collector-pod-exits-with-unable-to-reliably-determine-the-host-name} 오류로 인한 OpenTelemetry Collector 포드 종료

[Collector 구성](#configure-the-collector)에 설명된 대로 `DD_HOSTNAME` 값이 설정되어 있는지 확인합니다. 클라우드 공급자 메타데이터가 없는 노드에서와 같이 호스트 이름을 감지할 수 없을 때 Collector가 이 오류와 함께 종료됩니다.

### Datadog에 데이터 없음 {#no-data-in-datadog}

Collector 로그에서 내보내기 오류를 검색합니다. `403`은 일반적으로 API 키나 사이트가 잘못되었음을 의미합니다. Operator의 경우 `<DAEMONSET_NAME>`을 `node-collector-collector`로, Helm의 경우 `node-collector-opentelemetry-collector-agent`로 바꿉니다.

```shell
kubectl logs daemonset/<DAEMONSET_NAME> | grep -iE "403|forbidden|exporting failed"
```

## 설치 제거 {#uninstall}

Collector와 이를 위해 설치한 구성 요소를 제거합니다.

{{< tabs >}}
{{% tab "Operator" %}}

<div class="alert alert-warning">OpenTelemetry Operator를 제거하면 해당 사용자 정의 리소스 정의도 삭제됩니다. 그러면 클러스터의 모든 <code>OpenTelemetryCollector</code> 및 <code>Instrumentation</code> 리소스가 제거되며, 이 가이드에서 설치한 리소스만 제거되는 것은 아닙니다. 다른 팀이 이 클러스터에서 OpenTelemetry Operator를 사용하는 경우 제거하기 전에 해당 팀에 확인합니다.</div>

`OpenTelemetryCollector` 리소스를 삭제한 다음 OpenTelemetry Operator를 제거합니다.

```shell
kubectl delete -f node-collector.yaml
helm uninstall opentelemetry-operator
kubectl delete secret opentelemetry-operator-controller-manager-service-cert
```

이 가이드를 위해 cert-manager를 설치했고 클러스터의 다른 어떤 것도 이를 사용하지 않는다면 cert-manager도 제거합니다. cert-manager 사용자 정의 리소스 정의와 `cert-manager` 네임스페이스는 그대로 유지됩니다. 이를 제거하려면 [cert-manager 제거 가이드][65]를 참조하세요.

```shell
helm uninstall cert-manager --namespace cert-manager
```

[65]: https://cert-manager.io/docs/installation/helm/#uninstalling

{{% /tab %}}
{{% tab "Helm" %}}

Collector 릴리스를 제거합니다.

```shell
helm uninstall node-collector
```

{{% /tab %}}
{{< /tabs >}}

그런 다음 API 키 보안 비밀을 삭제합니다.

```shell
kubectl delete secret datadog-secret
```

Datadog Agent도 설치한 경우 `DatadogAgent` 리소스와 Datadog Operator를 별도로 제거합니다.

## 다음 단계 {#next-steps}

- **더 많은 애플리케이션 계측**: [DDOT SDKs][66] 또는 [업스트림 OpenTelemetry SDKs][12].
- **호스트 이름 및 태그 확인**: [호스트 이름 및 태그 지정][67].
- **설정 비교**: [기능 호환성][68].

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[4]: https://opentelemetry.io/docs/platforms/kubernetes/helm/collector/
[5]: https://kubernetes.io/docs/tasks/tools/#kubectl
[12]: /ko/opentelemetry/instrument/upstream_otel_sdks/
[14]: /ko/getting_started/tagging/unified_service_tagging
[52]: /ko/getting_started/site/
[54]: https://helm.sh
[55]: https://opentelemetry.io/docs/platforms/kubernetes/operator/
[57]: /ko/getting_started/containers/datadog_operator/
[58]: https://app.datadoghq.com/software
[59]: https://app.datadoghq.com/apm/traces
[60]: https://app.datadoghq.com/infrastructure
[61]: https://app.datadoghq.com/metric/explorer
[62]: https://app.datadoghq.com/logs
[66]: /ko/opentelemetry/instrument/ddot_sdks/#enable-otlp-trace-export
[67]: /ko/opentelemetry/config/hostname_tagging/
[68]: /ko/opentelemetry/compatibility/
[70]: https://kubernetes.io/docs/concepts/security/pod-security-standards/#baseline
[72]: /ko/opentelemetry/migrate/upstream_to_ddot_collector/
[73]: /ko/opentelemetry/getting_started/kubernetes/?tab=ddot