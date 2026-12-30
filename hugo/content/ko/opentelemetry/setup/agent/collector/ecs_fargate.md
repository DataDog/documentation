---
aliases:
- /ko/opentelemetry/setup/ddot_collector/install/ecs_fargate/
code_lang: ecs_fargate
code_lang_weight: 6
further_reading:
- link: /opentelemetry/setup/agent/custom_components
  tag: 설명서
  text: Agent의 Collector에 구성 요소 추가
title: ECS Fargate에서 Agent의 Collector 설정
type: multi-code-lang
---
## 개요 {#overview}

Amazon ECS Fargate에 Agent의 Collector를 배포하세요. Agent의 Collector는 Datadog Agent와 별도의 프로세스로 함께 실행되는 OpenTelemetry Collector입니다. ECS Fargate는 호스트 기반 배포를 지원하지 않으므로, Datadog Agent는 애플리케이션과 동일한 ECS 작업 내에서 사이드카 컨테이너로 실행됩니다.

<div class="alert alert-info">
  <strong>추가 OpenTelemetry 구성 요소가 필요하신가요?</strong> 기본 패키지에 포함된 구성 요소 외에 추가 구성 요소가 필요한 경우 <a href="/opentelemetry/setup/agent/custom_components">Agent의 Collector에 구성 요소 추가</a>를 참조하여 Datadog Agent 기능을 확장하세요. 기본적으로 포함되는 구성 요소 목록은 <a href="/opentelemetry/agent/#opentelemetry-collector-components">OpenTelemetry Collector 구성 요소</a>를 참조하세요.
</div>

## 요구 사항 {#requirements}

이 가이드를 완료하려면 다음이 필요합니다.

**Datadog 계정**:
1. Datadog 계정이 없는 경우 [Datadog 계정을 생성][1]합니다.
1. [Datadog API 키][2]를 확인하거나 생성합니다.

**AWS**:
- Amazon ECS Fargate에 액세스할 수 있는 AWS 계정.
- ECS 작업 정의 및 서비스를 생성하고 관리할 수 있는 권한이 구성된 [AWS CLI][3].

**네트워크**: {{% otel-network-requirements %}}

## Datadog Agent와 OpenTelemetry Collector 설치 {#install-the-datadog-agent-with-opentelemetry-collector}

<div class="alert alert-info">이 설치는 Datadog SDK + Agent의 Collector 및 업스트림 OpenTelemetry SDK + Agent의 Collector 구성 모두에 필요합니다. 이 경로에서 Agent의 Collector는 OTLP 메트릭과 로그를 수신하고 전달합니다.</div>

### ECS 작업 정의 생성 {#create-an-ecs-task-definition}

ECS Fargate에서 Datadog Agent와 애플리케이션은 동일한 ECS 작업 내의 컨테이너로 실행됩니다. 두 컨테이너를 모두 포함하는 ECS 작업 정의를 생성하세요.

<div class="alert alert-info">
  Datadog Agent 이미지는 다음이어야 합니다 <code>public.ecr.aws/datadog/agent:latest-full</code>. 해당  <code>latest-full</code>  이미지는 Agent의 Collector를 포함합니다. 표준  <code>latest</code>  이미지는 포함하지 않습니다.
</div>

다음 작업 정의를 시작점으로 사용하세요.

{{< code-block lang="json" filename="task-definition.json" collapsible="true" >}}
{
    "family": "<TASK_FAMILY>",
    "containerDefinitions": [
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest-full",
            "essential": true,
            "cpu": 0,
            "environment": [
                {
                    "name": "ECS_FARGATE",
                    "value": "true"
                },
                {
                    "name": "DD_LOGS_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_OTELCOLLECTOR_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_OTELCOLLECTOR_INSTALLATION_METHOD",
                    "value": "ecs-fargate"
                },
                {
                    "name": "DD_SITE",
                    "value": "<DATADOG_SITE>"
                },
                {
                    "name": "DD_LOGS_CONFIG_CONTAINER_COLLECT_ALL",
                    "value": "true"
                }
            ],
            "secrets": [
                {
                    "name": "DD_API_KEY",
                    "valueFrom": "<DD_API_KEY_SECRET_ARN>"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/<TASK_FAMILY>",
                    "awslogs-create-group": "true",
                    "awslogs-region": "<AWS_REGION>",
                    "awslogs-stream-prefix": "ecs"
                }
            },
            "mountPoints": [],
            "portMappings": [],
            "volumesFrom": []
        },
        {
            "name": "<APP_CONTAINER_NAME>",
            "image": "<APP_IMAGE>",
            "essential": true,
            "cpu": 0,
            "environment": [
                {
                    "name": "OTEL_SERVICE_NAME",
                    "value": "<SERVICE_NAME>"
                },
                {
                    "name": "OTEL_RESOURCE_ATTRIBUTES",
                    "value": "service.version=<VERSION>,deployment.environment.name=<ENV>"
                }
            ],
            "logConfiguration": {
                "logDriver": "awslogs",
                "options": {
                    "awslogs-group": "/ecs/<TASK_FAMILY>",
                    "awslogs-create-group": "true",
                    "awslogs-region": "<AWS_REGION>",
                    "awslogs-stream-prefix": "ecs"
                }
            },
            "mountPoints": [],
            "portMappings": [],
            "volumesFrom": []
        }
    ],
    "executionRoleArn": "<EXECUTION_ROLE_ARN>",
    "networkMode": "awsvpc",
    "volumes": [],
    "requiresCompatibilities": [
        "FARGATE"
    ],
    "cpu": "256",
    "memory": "512"
}
{{< /code-block >}}

다음 플레이스홀더를 바꾸세요.
- `<TASK_FAMILY>`: ECS 작업 정의 패밀리 이름입니다.
- `<DD_API_KEY_SECRET_ARN>`: Datadog API 키가 포함된 AWS Secrets Manager 보안 암호 또는 SSM Parameter Store 파라미터의 ARN입니다. 작업 실행 역할에는 보안 암호를 검색하기 위한 `secretsmanager:GetSecretValue`(Secrets Manager) 또는 `ssm:GetParameters`(SSM) 권한이 있어야 합니다.
- `<DATADOG_SITE>`: [Datadog 사이트][4]입니다. 현재 사이트는 {{< region-param key="dd_site" code="true" >}}사이트입니다. 오른쪽에서 올바른 {{< ui >}}DATADOG SITE{{< /ui >}}가 선택되었는지 확인하세요.
- `<AWS_REGION>`: ECS 작업이 실행되는 AWS 리전입니다(예: `us-east-1`).
- `<APP_CONTAINER_NAME>`: 애플리케이션 컨테이너 이름입니다.
- `<APP_IMAGE>`: 애플리케이션 컨테이너 이미지입니다.
- `<SERVICE_NAME>`: 서비스 이름입니다.
- `<VERSION>`: 서비스 버전입니다.
- `<ENV>`: 배포 환경(예: `production`).
- `<EXECUTION_ROLE_ARN>`: ECS 작업 실행 IAM 역할의 ARN입니다.

### ECS 리소스 탐지 구성 {#configure-ecs-resource-detection}

Agent의 Collector에 있는 `infraattributes` 프로세서는 `aws.ecs.task.arn` 리소스 속성이 있을 때 ECS 인프라 태그로 텔레메트리 데이터를 보강합니다. 이 속성을 제공하려면 OpenTelemetry SDK에 ECS 리소스 탐지기를 추가하세요.

ECS 리소스 탐지기는 다음 속성을 자동으로 채웁니다.
- `aws.ecs.task.arn`
- `aws.ecs.launchtype` (`fargate`로 설정)
- `cloud.provider`

사용 중인 언어의 OpenTelemetry SDK 설명서를 참조하여 ECS 리소스 탐지기를 추가하세요. 예를 들면 다음과 같습니다.
- **Go**: [go.opentelemetry.io/contrib/detectors/aws/ecs][5]
- **모든 언어**: OpenTelemetry Collector contrib 저장소의 [ECS 리소스 탐지기 설명서][6]를 참조하세요.

### 사용자 지정 Collector 구성 사용{#use-a-custom-collector-configuration}

Agent의 Collector 기본 구성은 표준 OTLP 수집을 지원합니다. 파이프라인을 사용자 지정하려면(예: 특정 메트릭을 삭제하는 프로세서 추가), 자체 `otel-config.yaml`를 제공하세요.

Agent의 Collector는 항상 컨테이너 내부의 고정 경로인 `/etc/datadog-agent/otel-config.yaml`에서 구성을 로드합니다. ECS Fargate는 호스트 볼륨을 지원하지 않으므로 이 경로에 구성이 포함된 사용자 지정 이미지를 빌드하세요.

1. 필요한 파이프라인이 포함된 `otel-config.yaml` 파일을 만드세요.
1. 구성을 Datadog Agent 이미지로 복사하는 `Dockerfile`을 만드세요.

   {{< code-block lang="dockerfile" filename="Dockerfile" collapsible="true" >}}
FROM public.ecr.aws/datadog/agent:latest-full
COPY otel-config.yaml /etc/datadog-agent/otel-config.yaml
{{< /code-block >}}

1. 이미지를 빌드하고 Amazon ECR과 같이 ECS 작업이 액세스할 수 있는 컨테이너 레지스트리로 푸시하세요.

   {{< code-block lang="bash" >}}
docker build -t <YOUR_REGISTRY>/datadog-agent-ddot:<TAG> .
docker push <YOUR_REGISTRY>/datadog-agent-ddot:<TAG>
{{< /code-block >}}

1. 작업 정의에서 `datadog-agent` 컨테이너의 `image` 필드를 `public.ecr.aws/datadog/agent:latest-full` 대신 사용자 지정 이미지로 설정하세요.

Agent의 Collector 버전이 이미지의 나머지 부분과 호환되도록 유지하려면 각 Agent 버전 업그레이드마다 이 과정을 반복하세요.

<div class="alert alert-info">
  Datadog Agent의 진입점은 항상 Agent의 Collector를 다음 명령으로 시작합니다 <code>--config /etc/datadog-agent/otel-config.yaml</code>. OpenTelemetry Collector <code>env:</code>  구성 공급자와 같은 환경 변수를 통해 구성을 전달하는 것은 ECS Fargate에서 지원되지 않습니다.
</div>

기본적으로 포함되지 않은 OpenTelemetry 구성 요소를 추가하려면 [Agent의 Collector에 구성 요소 추가][11]를 참조하세요.

## Datadog으로 텔레메트리 전송 {#send-your-telemetry-to-datadog}

텔레메트리 데이터를 Datadog으로 전송하려면 다음 단계를 따르세요.

1. [애플리케이션을 계측](#instrument-the-application)합니다.
2. [애플리케이션 구성](#configure-the-application)
3. [관측 가능성 데이터 상관관계 설정](#correlate-observability-data)
4. [애플리케이션을 실행](#run-the-application)합니다.

### 애플리케이션 계측 {#instrument-the-application}

[OpenTelemetry API를 사용하여][7] 애플리케이션을 계측하세요.

{{% collapse-content title="OpenTelemetry API로 계측된 예시 애플리케이션" level="p" %}}
예를 들어, 이미 계측이 완료된 [Calendar 샘플 애플리케이션][8]을 사용할 수 있습니다. 다음 코드는 OpenTelemetry 주석 및 API를 사용하여 [CalendarService.getDate()][9] 메서드를 계측합니다.
   {{< code-block lang="java" filename="CalendarService.java" disable_copy="true" collapsible="false" >}}
@WithSpan(kind = SpanKind.CLIENT)
public String getDate() {
    Span span = Span.current();
    span.setAttribute("peer.service", "random-date-service");
    ...
}
{{< /code-block >}}
{{% /collapse-content %}}

### 애플리케이션 구성 {#configure-the-application}

Agent의 Collector가 동일한 ECS 작업의 사이드카 컨테이너에서 실행되므로 애플리케이션은 OTLP 데이터를 `localhost`로 보냅니다. 작업 정의의 애플리케이션 컨테이너에 다음 환경 변수를 추가하세요.

{{< code-block lang="json" filename="task-definition.json" disable_copy="true" collapsible="true" >}}
{
    "name": "OTEL_EXPORTER_OTLP_ENDPOINT",
    "value": "http://localhost:4317"
},
{
    "name": "OTEL_EXPORTER_OTLP_PROTOCOL",
    "value": "grpc"
}
{{< /code-block >}}

### 관측 가능성 데이터 상관관계 설정 {#correlate-observability-data}

[Unified service tagging][10]은 Datadog의 관측 가능성 데이터를 연결하여 메트릭, 트레이스 및 로그를 일관된 태그로 탐색할 수 있도록 합니다.

위 작업 정의의 `OTEL_SERVICE_NAME` 및 `OTEL_RESOURCE_ATTRIBUTES` 환경 변수는 통합 서비스 태깅을 구성합니다.

### 애플리케이션 실행 {#run-the-application}

1. AWS에 작업 정의를 등록하세요.

   {{< code-block lang="bash" >}}
aws ecs register-task-definition --cli-input-json file://task-definition.json
{{< /code-block >}}

1. ECS 클러스터가 없다면 생성하세요.

   {{< code-block lang="bash" >}}
aws ecs create-cluster --cluster-name <CLUSTER_NAME>
{{< /code-block >}}

1. 작업을 실행할 ECS 서비스를 생성하세요.

   {{< code-block lang="bash" >}}
aws ecs create-service \
  --cluster <CLUSTER_NAME> \
  --service-name <SERVICE_NAME> \
  --task-definition <TASK_FAMILY> \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[<SUBNET_IDS>],securityGroups=[<SECURITY_GROUP_IDS>],assignPublicIp=ENABLED}"
{{< /code-block >}}

   `<CLUSTER_NAME>` 대신 ECS 클러스터 이름을, `<SERVICE_NAME>` 대신 ECS 서비스 이름을, `<SUBNET_IDS>` 대신 서브넷 ID(쉼표로 구분)를, `<SECURITY_GROUP_IDS>` 대신 보안 그룹 ID를 입력하세요.

   기존 서비스를 새 작업 정의 개정판으로 업데이트하는 경우 다음을 실행하세요.

   {{< code-block lang="bash" >}}
aws ecs update-service \
  --cluster <CLUSTER_NAME> \
  --service <SERVICE_NAME> \
  --task-definition <TASK_FAMILY>
{{< /code-block >}}

작업이 시작된 후 메트릭, 트레이스 및 로그에 대해 통합 서비스 태깅이 완전히 활성화됩니다.

### 배포 유효성 검사 {#validate-the-deployment}

1. ECS 작업이 실행 중이고 두 컨테이너가 `RUNNING` 상태인지 확인하세요.

   ```shell
   aws ecs describe-tasks \
     --cluster <CLUSTER_NAME> \
     --tasks <TASK_ID> \
     --query "tasks[0].containers[*].{name:name,status:lastStatus}" \
     --output table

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
[3]: https://docs.aws.amazon.com/cli/latest/userguide/getting-started-install.html
[4]: /ko/getting_started/site
[5]: https://pkg.go.dev/go.opentelemetry.io/contrib/detectors/aws/ecs#NewResourceDetector
[6]: https://github.com/open-telemetry/opentelemetry-collector-contrib/blob/main/processor/resourcedetectionprocessor/internal/aws/ecs/documentation.md
[7]: /ko/tracing/trace_collection/custom_instrumentation/otel_instrumentation/
[8]: https://github.com/DataDog/opentelemetry-examples/tree/main/apps/rest-services/java/calendar
[9]: https://github.com/DataDog/opentelemetry-examples/blob/main/apps/rest-services/java/calendar/src/main/java/com/otel/service/CalendarService.java#L27-L48
[10]: /ko/getting_started/tagging/unified_service_tagging
[11]: /ko/opentelemetry/setup/agent/custom_components