---
aliases:
- /ko/opentelemetry/agent/migration/
- /ko/opentelemetry/guide/migrate/ddot_collector
further_reading:
- link: /opentelemetry/setup/ddot_collector/custom_components
  tag: 설명서
  text: Agent의 Collector에 구성 요소 추가
- link: /opentelemetry/setup/ddot_collector/install/
  tag: 설명서
  text: Agent의 Collector 설정
title: Agent의 컬렉터로 마이그레이션
---
파이프라인을 업스트림 OpenTelemetry(OTel) Collector에서 Datadog Agent와 별도의 프로세스로 함께 실행되는 OpenTelemetry Collector인 Agent의 Collector로 이동하세요. Agent의 Collector는 OpenTelemetry 파이프라인과 함께 통합 및 Live Containers와 같은 Agent 기능을 제공합니다. Agent를 파이프라인에서 제외하려면 대신 [DDOT Collector로 마이그레이션][12]하세요.

마이그레이션하려면 Agent의 Collector를 설정하고 애플리케이션이 텔레메트리를 해당 Collector로 보내도록 구성하세요.

<div class="alert alert-info">
Agent의 Collector는 DaemonSet 배포를 지원합니다(<a href="https://opentelemetry.io/docs/collector/deployment/agent/">Agent 배포 패턴</a>을 따름). <a href="https://opentelemetry.io/docs/collector/deployment/gateway/">게이트웨이</a> 배포는 미리 보기로 제공됩니다. 게이트웨이 아키텍처를 사용하는 경우, 이 가이드를 사용하여 DaemonSet Collector를 먼저 마이그레이션하세요. 그런 다음 <a href="https://docs.datadoghq.com/opentelemetry/setup/ddot_collector/install/kubernetes_gateway/?code-lang=kubernetes_gateway">Kubernetes에서 Agent의 Collector를 게이트웨이로 설정하기</a>를 사용하여 게이트웨이 계층을 마이그레이션하세요.
</div>

## 전제 조건 {#prerequisites}

마이그레이션 프로세스를 시작하기 전에 다음 항목을 갖추었는지 확인하세요.

- 유효한 Datadog 계정
- 텔레메트리 데이터를 보낼 준비가 된 OpenTelemetry로 계측된 애플리케이션
- 현재 업스트림 OpenTelemetry Collector 구성에 대한 액세스 권한
- Kubernetes 클러스터에 대한 관리자 액세스 권한(Kubernetes v1.29 이상 필요)
  - **참고**: EKS Fargate 환경은 지원되지 않습니다.
- Helm v3 이상

## 기존 구성 검토 {#review-existing-configuration}

시작하기 전에 구성을 검토하여 기존 구성이 기본적으로 지원되는지 확인하세요.

1. 기존 업스트림 OpenTelemetry Collector 구성 파일(`otel-config.yaml`)을 검토하세요.
1. Datadog Agent에 기본적으로 포함된 [구성 요소 목록][1]과 비교하세요.
1. 설정에 Agent에 기본적으로 포함되지 않은 구성 요소가 사용되는 경우, [Agent의 Collector에 구성 요소 추가][4]를 따르세요.
1. 구성에 `span_name_as_resource_name` 또는 `span_name_remappings`이 사용되는 경우, [새 작업 이름 매핑 가이드][11]를 검토하세요. Agent의 Collector는 이러한 새 매핑을 기본적으로 활성화합니다.

<div class="alert alert-info">Agent의 Collector는 업스트림 OpenTelemetry Collector와 다른 구성 기본값을 사용할 수 있습니다. 이는 다음과 같은 구성 요소의 동작에 영향을 줄 수 있습니다. <code>filelogreceiver</code>. 업스트림 Collector에서 마이그레이션할 때 구성을 면밀히 검토하세요.</div>

### 구성 예시 {#example-configuration}

다음은 두 가지 Collector 구성 파일 예시입니다.

{{< tabs >}}
{{% tab "사용자 지정 Collector 구성 요소" %}}

이 예시는 사용자 지정 `metricstransform` 구성 요소를 사용합니다.

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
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
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  metricstransform:
    transforms:
      - include: system.cpu.usage
        action: insert
        new_name: host.cpu.utilization
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [metricstransform, infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

이 경우, [Agent의 Collector에 구성 요소 추가][4]를 따르세요.

[4]: /ko/opentelemetry/setup/ddot_collector/custom_components
{{% /tab %}}

{{% tab "기본 Agent 구성 요소" %}}

이 예시는 Datadog Agent에 기본적으로 포함된 구성 요소만 사용합니다.

{{< code-block lang="yaml" filename="collector-config.yaml" disable_copy="true" collapsible="true" >}}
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
      site: ${env:DD_SITE}
processors:
  infraattributes:
    cardinality: 2
  batch:
    timeout: 10s
  cumulativetodelta:
connectors:
  datadog/connector:
    traces:
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog/connector, datadog]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [infraattributes, batch, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [infraattributes, batch]
      exporters: [datadog]
{{< /code-block >}}

이 경우, Agent의 Collector 설치를 진행할 수 있습니다.

{{% /tab %}}
{{< /tabs >}}

## Agent의 Collector 설치 {#install-the-agent-with-opentelemetry-collector}

다음 단계에 따라 Agent의 Collector를 설치하세요.

### Datadog Helm 리포지토리 추가 {#add-the-datadog-helm-repository}

Datadog 리포지토리를 Helm 리포지토리 목록에 추가하려면 다음을 실행하세요.

```shell
helm repo add datadog https://helm.datadoghq.com
helm repo update
```

### Datadog API 키 설정 {#set-up-datadog-api-key}

1. Datadog [API 키][8]를 가져옵니다.
1. API 키를 Kubernetes 시크릿으로 저장합니다.
   ```shell
   kubectl create secret generic datadog-secret \
     --from-literal api-key=<DD_API_KEY>
   ```
   `<DD_API_KEY>`를 실제 Datadog API 키로 교체합니다.

### Datadog Agent 구성 {#configure-the-datadog-agent}

YAML 파일을 사용하여 [Datadog Agent 차트][4]의 Helm 차트 파라미터를 지정하세요.

1. 비어 있는 `datadog-values.yaml` 파일을 생성합니다.
   ```shell
   touch datadog-values.yaml
   ```
   <div class="alert alert-info">지정되지 않은 파라미터에는 <a href="https://github.com/DataDog/helm-charts/blob/main/charts/datadog/values.yaml">values.yaml</a>의 기본값이 사용됩니다.</div>
1. Datadog API 키 시크릿 구성:
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  site: <DATADOG_SITE>
  apiKeyExistingSecret: datadog-secret
   {{< /code-block >}}
   `<DATADOG_SITE>`을 [Datadog 사이트][10]로 설정하세요. 설정하지 않으면 기본값으로 US1 사이트(`datadoghq.com`)가 사용됩니다.

1. Agent의 Collector를 활성화하고 필수 포트를 구성합니다.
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
   컨테이너 포트가 외부 네트워크에 노출되도록 하려면 `hostPort`을 설정해야 합니다. 이를 통해 OTLP Exporter가 Datadog Agent가 배치된 노드의 IP 주소를 사용하도록 구성할 수 있습니다.

   포트를 노출하고 싶지 않은 경우 Agent 서비스를 사용할 수도 있습니다.
   1. 제거하세요 <code>hostPort</code> 항목을 <code>datadog-values.yaml</code> 파일에서 제거하세요.
   1. 애플리케이션 배포 파일(`deployment.yaml`)에서는 OTLP Exporter가 Agent 서비스를 사용하도록 구성하세요.
      ```sh
      env:
        - name: OTEL_EXPORTER_OTLP_ENDPOINT
          value: 'http://<SERVICE_NAME>.<SERVICE_NAMESPACE>.svc.cluster.local'
        - name: OTEL_EXPORTER_OTLP_PROTOCOL
          value: 'grpc'
      ```

1. (선택 사항) 추가 Datadog 기능 활성화:
   <div class="alert alert-warning">이 기능을 활성화하면 추가 비용이 발생할 수 있습니다. 진행하기 전에 <a href="https://www.datadoghq.com/pricing/">가격 페이지</a>를 확인하고 고객 성공 관리자와 상담하세요.</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  apm:
    portEnabled: true
    peer_tags_aggregation: true
    compute_stats_by_span_kind: true
    peer_service_aggregation: true
  orchestratorExplorer:
    enabled: true
  processAgent:
    enabled: true
    processCollection: true
   {{< /code-block >}}
1. (선택 사항) 포드 레이블을 수집하여 메트릭, 트레이스 및 로그에 연결되는 태그로 사용:
   <div class="alert alert-warning">사용자 지정 메트릭은 과금에 영향을 줄 수 있습니다. 자세한 내용은 <a href="https://docs.datadoghq.com/account_management/billing/custom_metrics">사용자 지정 메트릭 과금 페이지</a>를 참조하세요.</div>
   {{< code-block lang="yaml" filename="datadog-values.yaml" collapsible="true" >}}
datadog:
  ...
  podLabelsAsTags:
    app: kube_app
    release: helm_release
{{< /code-block >}}

## Agent의 Collector 배포 {#deploy-the-agent-with-opentelemetry-collector}

1. Kubernetes 환경에 Datadog Agent 및 Agent의 Collector를 설치하거나 업그레이드합니다.
   ```sh
   helm upgrade -i <RELEASE_NAME> datadog/datadog \
     -f datadog-values.yaml \
     --set-file datadog.otelCollector.config=collector-config.yaml
   ```
1. {{< ui >}}Integrations{{< /ui >}} > {{< ui >}}Fleet Automation{{< /ui >}}로 이동합니다.
1. {{< ui >}}OTel Collector Version{{< /ui >}} 패싯을 선택합니다.
1. Agent를 선택하고 구성을 검사하여 Agent의 Collector가 성공적으로 설치되었는지 확인합니다.

## 애플리케이션 구성 {#configure-your-application}

기존 애플리케이션에서 업스트림 Collector 대신 Datadog Agent로 텔레메트리를 보내려면 올바른 OTLP 엔드포인트 호스트 이름을 설정하세요. Datadog Agent는 DaemonSet으로 실행되므로 애플리케이션은 현재 호스트를 대상으로 해야 합니다.

1. 애플리케이션의 Deployment 매니페스트 파일(`deployment.yaml`)로 이동합니다.
1. 다음 환경 변수를 추가하여 OTLP 엔드포인트를 구성합니다.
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

### 작업 이름 매핑 차이 {#operation-name-mapping-differences}

이전에 업스트림 Collector에서 `span_name_as_resource_name` 또는 `span_name_remappings` 구성을 사용했다면 구성을 조정해야 합니다.

1. Datadog Exporter 및 Connector 설정에서 이러한 구성을 제거합니다.
2. Agent 구성에서 `enable_operation_and_resource_name_logic_v2` 기능 플래그를 활성화합니다.

새 작업 이름 매핑으로 마이그레이션하는 방법에 대한 자세한 지침은 [Migrate to New Operation Name Mappings][11]을 참조하세요.

## 관측 가능성 데이터 상관관계 설정 {#correlate-observability-data}

[통합 서비스 태깅][3]은 Datadog의 관측 가능성 데이터를 연결하여 메트릭, 트레이스 및 로그를 일관된 태그로 탐색할 수 있도록 합니다.

애플리케이션에 통합 서비스 태깅을 구성하려면 `OTEL_RESOURCE_ATTRIBUTES` 환경 변수를 설정하세요.

1. 애플리케이션의 Deployment 매니페스트 파일로 이동합니다.
1. 다음 줄을 추가하여 애플리케이션 트레이스와 다른 관측 가능성 데이터 간의 상관관계를 설정합니다.
   {{< code-block lang="yaml" filename="deployment.yaml" disable_copy="true" collapsible="true" >}}
env:
  ...
  - name: OTEL_SERVICE_NAME
    value: {{ include "calendar.fullname" . }}
  - name: OTEL_K8S_NAMESPACE
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.namespace
  - name: OTEL_K8S_NODE_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: spec.nodeName
  - name: OTEL_K8S_POD_NAME
    valueFrom:
      fieldRef:
        apiVersion: v1
        fieldPath: metadata.name
  - name: OTEL_EXPORTER_OTLP_PROTOCOL
    value: 'grpc'
  - name: OTEL_RESOURCE_ATTRIBUTES
    value: >-
      service.name=$(OTEL_SERVICE_NAME),
      k8s.namespace.name=$(OTEL_K8S_NAMESPACE),
      k8s.node.name=$(OTEL_K8S_NODE_NAME),
      k8s.pod.name=$(OTEL_K8S_POD_NAME),
      k8s.container.name={{ .Chart.Name }},
      host.name=$(OTEL_K8S_NODE_NAME),
      deployment.environment=$(OTEL_K8S_NAMESPACE)
{{< /code-block >}}

## 데이터 흐름 확인 {#verify-data-flow}

애플리케이션을 구성한 후 데이터가 Datadog으로 올바르게 흐르고 있는지 확인하세요.

1. 애플리케이션을 재배포하여 구성 변경 사항을 적용합니다.
   ```sh
   kubectl apply -f deployment.yaml
   ```
1. Datadog 계정에서 텔레메트리 데이터가 수신되고 있는지 확인합니다. 로그, 트레이스 및 메트릭을 확인하여 데이터가 올바르게 수집되고 상호 연관되는지 확인하세요.

## 업스트림 Collector 제거 {#uninstall-the-upstream-collector}

모든 데이터가 Datadog에서 올바르게 수집되고 있음을 확인한 후, 업스트림 OpenTelemetry Collector를 제거할 수 있습니다.

1. 필요한 모든 데이터가 수집되어 Datadog에 표시되는지 확인합니다.
1. 환경에서 업스트림 OpenTelemetry Collector를 제거합니다.
   ```sh
   kubectl delete deployment old-otel-collector
   ```

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/opentelemetry/setup/ddot_collector/#included-components
[2]: /ko/opentelemetry/setup/ddot_collector/install/#install-the-datadog-agent-with-opentelemetry-collector
[3]: /ko/getting_started/tagging/unified_service_tagging
[4]: /ko/opentelemetry/setup/ddot_collector/custom_components
[5]: /ko/opentelemetry/setup/ddot_collector/install/?tab=helm#add-the-datadog-helm-repository
[6]: /ko/opentelemetry/setup/ddot_collector/install/#set-up-datadog-api-and-application-keys
[7]: /ko/opentelemetry/setup/ddot_collector/install/#configure-the-datadog-agent
[8]: https://app.datadoghq.com/organization-settings/api-keys/
[9]: https://app.datadoghq.com/organization-settings/application-keys
[10]: /ko/getting_started/site/
[11]: /ko/opentelemetry/guide/migrate/migrate_operation_names/
[12]: /ko/opentelemetry/migrate/upstream_to_ddot_collector/