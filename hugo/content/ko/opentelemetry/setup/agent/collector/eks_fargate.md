---
aliases:
- /ko/opentelemetry/setup/ddot_collector/install/eks_fargate/
code_lang: eks_fargate
code_lang_weight: 7
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: 설명서
  text: Agent의 Collector에 구성 요소 추가
title: EKS Fargate에서 Agent의 Collector 설정
type: multi-code-lang
---
## 개요 {#overview}

Amazon EKS Fargate에 Agent의 Collector를 배포합니다. Agent의 Collector는 Datadog Agent와 별도의 프로세스로 함께 실행되는 OpenTelemetry Collector입니다. EKS Fargate는 DaemonSet을 지원하지 않으므로, Datadog Agent는 각 애플리케이션 포드에서 사이드카 컨테이너로 실행됩니다.

<div class="alert alert-info">
  <strong>추가 OpenTelemetry 구성 요소가 필요하신가요?</strong> 기본 패키지에 포함된 구성 요소 외에 추가 구성 요소가 필요한 경우 <a href="/opentelemetry/setup/agent/custom_components">Agent의 Collector에 구성 요소 추가</a>를 참조하여 Datadog Agent 기능을 확장하세요. 기본적으로 포함되는 구성 요소 목록은 <a href="/opentelemetry/agent/#opentelemetry-collector-components">OpenTelemetry Collector 구성 요소</a>를 참조하세요.
</div>

## 요구 사항 {#requirements}

이 가이드를 완료하려면 다음이 필요합니다.

**Datadog 계정**:
1. Datadog 계정이 없는 경우 [Datadog 계정을 생성][1]합니다.
1. [Datadog API 키][2]를 확인하거나 생성합니다.

**소프트웨어**:
- [Fargate 프로필][3]이 구성된 EKS 클러스터.
- [kubectl][4]

**네트워크**: {{% otel-network-requirements %}}

## Datadog Agent와 OpenTelemetry Collector 설치 {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">이 설치는 Datadog SDK + Agent의 Collector 및 업스트림 OpenTelemetry SDK + Agent의 Collector 구성 모두에 필요합니다. 이 경로에서 Agent의 Collector는 OTLP 메트릭과 로그를 수신하고 전달합니다.</div>

### Datadog API 키 설정 {#set-up-datadog-api-key}

Datadog API 키를 Kubernetes 시크릿으로 저장합니다.

```shell
kubectl create secret generic datadog-secret \
  --from-literal api-key=<DD_API_KEY>
```

`<DD_API_KEY>`를 실제 Datadog API 키로 교체합니다.

### 포드 사양에 Datadog Agent 사이드카 추가 {#add-the-datadog-agent-sidecar-to-your-pod-spec}

애플리케이션의 포드 사양에 Datadog Agent를 사이드카 컨테이너로 추가합니다. Agent와 애플리케이션 컨테이너는 동일한 포드 네트워크 네임스페이스를 공유하므로, 애플리케이션은 `localhost`로 OTLP 데이터를 보냅니다.

<div class="alert alert-info">
  Datadog Agent 이미지는 반드시 <code>public.ecr.aws/datadog/agent:latest-full</code>. 이 <code>latest-full</code> 이미지에는 Agent의 Collector가 포함되어 있습니다. 표준 <code>latest</code> 이미지에는 포함되어 있지 않습니다.
</div>

{{< code-block lang="yaml" filename="deployment.yaml" collapsible="true" >}}
apiVersion: apps/v1
kind: Deployment
metadata:
  name: <SERVICE>
spec:
  selector:
    matchLabels:
      app: <SERVICE>
  template:
    metadata:
      labels:
        app: <SERVICE>
    spec:
      containers:
        - name: <SERVICE>
          image: <APP_IMAGE>
          env:
            - name: OTEL_EXPORTER_OTLP_ENDPOINT
              value: "http://localhost:4317"
            - name: OTEL_EXPORTER_OTLP_PROTOCOL
              value: "grpc"
            - name: OTEL_SERVICE_NAME
              value: "<SERVICE>"
            - name: OTEL_RESOURCE_ATTRIBUTES
              value: "service.version=<VERSION>,deployment.environment.name=<ENV>"
        - name: datadog-agent
          image: public.ecr.aws/datadog/agent:latest-full
          env:
            - name: DD_API_KEY
              valueFrom:
                secretKeyRef:
                  name: datadog-secret
                  key: api-key
            - name: DD_SITE
              value: "<DATADOG_SITE>"
            - name: DD_OTELCOLLECTOR_ENABLED
              value: "true"
            - name: DD_OTELCOLLECTOR_INSTALLATION_METHOD
              value: "eks-fargate"
            - name: DD_EKS_FARGATE
              value: "true"
            - name: DD_LOGS_ENABLED
              value: "true"
            - name: DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL
              value: "true"
{{< /code-block >}}

다음 플레이스홀더를 바꿉니다.
- `<SERVICE>`: 서비스 이름입니다.
- `<APP_IMAGE>`: 애플리케이션 컨테이너 이미지입니다.
- `<VERSION>`: 서비스 버전입니다.
- `<ENV>`: 배포 환경입니다(예: `production`).
- `<DATADOG_SITE>`: [Datadog 사이트][5]입니다. 현재 사이트는 {{< region-param key="dd_site" code="true" >}}사이트입니다. 오른쪽에서 올바른 {{< ui >}}DATADOG SITE{{< /ui >}}가 선택되었는지 확인하세요.

### EKS 리소스 탐지 구성 {#configure-eks-resource-detection}

Kubernetes 리소스 속성이 있으면 Agent의 Collector에 있는 `infraattributes` 프로세서가 EKS 인프라 태그로 텔레메트리 데이터를 보강합니다. OpenTelemetry SDK에 EKS 리소스 탐지기를 추가하거나 Collector 구성에서 `resourcedetection` 프로세서를 구성합니다.

**OpenTelemetry SDK 사용(권장)**: 애플리케이션에 AWS EKS 리소스 탐지기를 추가합니다. 이는 `cloud.provider`, `cloud.platform`, `k8s.cluster.name` 및 Fargate 관련 메타데이터와 같은 속성을 제공합니다.

**Collector의 `resourcedetection` 프로세서 사용**: Collector 구성을 제어하는 경우 `eks` 및 `env` 탐지기를 추가합니다.

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
processors:
  resourcedetection:
    detectors: [env, eks]
    timeout: 2s
    override: false
{{< /code-block >}}

`infraattributes`와 함께 파이프라인 프로세서에 `resourcedetection`을 추가합니다.

{{< code-block lang="yaml" filename="otel-config.yaml" collapsible="true" >}}
service:
  pipelines:
    traces:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog, datadog/connector]
    metrics:
      receivers: [otlp, datadog/connector]
      processors: [resourcedetection, infraattributes, cumulativetodelta]
      exporters: [datadog]
    logs:
      receivers: [otlp]
      processors: [resourcedetection, infraattributes]
      exporters: [datadog]
{{< /code-block >}}

## Datadog으로 텔레메트리 전송 {#send-your-telemetry-to-datadog}

텔레메트리 데이터를 Datadog으로 전송하려면 다음 단계를 따르세요.

1. [애플리케이션을 계측](#instrument-the-application)합니다.
2. [관측 가능성 데이터 상관관계 설정](#correlate-observability-data)
3. [애플리케이션 실행](#run-the-application)

### 애플리케이션 계측 {#instrument-the-application}

[OpenTelemetry API를 사용하여][6] 애플리케이션을 계측합니다.

{{% collapse-content title="OpenTelemetry API로 계측된 예시 애플리케이션" level="p" %}}
예시로는 이미 계측이 완료된 [Calendar 샘플 애플리케이션][7]을 사용할 수 있습니다. 다음 코드에서는 OpenTelemetry 주석 및 API를 사용하여 [CalendarService.getDate()][8] 메서드를 계측합니다.
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### 관측 가능성 데이터 상관관계 설정 {#correlate-observability-data}

[Unified Service Tagging][9]은 Datadog에서 관측 가능성 데이터를 서로 연결하여 일관된 태그로 메트릭, 트레이스 및 로그를 탐색할 수 있도록 해줍니다.

컨테이너화된 환경에서는 OpenTelemetry Resource Attributes 환경 변수를 사용하여 `env`, `service`, `version`을 설정합니다. Agent의 Collector는 이러한 태깅 구성을 탐지하고 컨테이너에서 수집한 데이터에 적용합니다.

위 배포 매니페스트의 `OTEL_SERVICE_NAME` 및 `OTEL_RESOURCE_ATTRIBUTES` 환경 변수는 통합 서비스 태깅을 구성합니다.

### 애플리케이션 실행 {#run-the-application}

업데이트된 배포 매니페스트를 적용합니다.

```shell
kubectl apply -f deployment.yaml
```

업데이트된 포드가 실행되면 메트릭, 트레이스 및 로그 전반에서 통합 서비스 태깅이 완전히 활성화됩니다.

### 배포 확인{#validate-the-deployment}

1. 포드의 모든 컨테이너가 실행 중인지 확인합니다.

   ```shell
   kubectl get pods -l app=<SERVICE>

Use Datadog to explore the observability data for your application.

### 로그 {#logs}

로그를 조회하여 애플리케이션 및 시스템 운영을 모니터링하고 문제를 해결하세요.

{{< img src="/opentelemetry/embedded_collector/logs.png" alt="Log Explorer에서 로그를 조회하세요." style="width:100%;" >}}

### 트레이스 {#traces}

트레이스와 스팬을 조회하여 애플리케이션이 처리하는 요청의 상태 및 성능을 관찰할 수 있습니다. 동일한 트레이스 내에서 인프라 메트릭도 함께 연관되어 표시됩니다.

{{< img src="/opentelemetry/embedded_collector/traces.png" alt="Trace Explorer에서 트레이스를 조회하세요." style="width:100%;" >}}

### 런타임 메트릭 {#runtime-metrics}

애플리케이션의 런타임(JVM) 메트릭을 모니터링하세요.

{{< img src="/opentelemetry/embedded_collector/metrics.png" alt="JVM Metrics 대시보드에서 JVM 메트릭을 조회하세요." style="width:100%;" >}}

### Collector 상태 메트릭 {#collector-health-metrics}

Agent의 Collector 메트릭을 조회하여 Collector의 상태를 모니터링하세요.

{{< img src="/opentelemetry/embedded_collector/dashboard.png" alt="OTel 대시보드에서 Collector 상태 메트릭을 조회하세요." style="width:100%;" >}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://www.datadoghq.com/free-datadog-trial/
[2]: https://app.datadoghq.com/organization-settings/api-keys/
[3]: https://docs.aws.amazon.com/eks/latest/userguide/fargate-profile.html
[4]: https://kubernetes.io/docs/tasks/tools/#kubectl
[5]: /ko/getting_started/site
[6]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[7]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[8]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[9]: /ko/getting_started/tagging/unified_service_tagging