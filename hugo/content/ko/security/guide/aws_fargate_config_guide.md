---
aliases:
- /ko/security/cloud_security_management/setup/fargate
- /ko/security/cloud_security_management/setup/serverless
disable_toc: false
further_reading:
- link: https://www.datadoghq.com/blog/threat-detection-fargate/
  tag: 블로그
  text: Datadog Cloud Security를 사용하여 AWS Fargate ECS 및 EKS 환경에서 실시간 위협 탐지하기
title: Datadog Security를 위한 AWS Fargate 구성 가이드
---
이 가이드는 AWS Fargate에서 [Cloud Security][3], [Software Composition Analysis (SCA)][22], [Threat Detection and Protection (AAP)][4] 및 [Cloud SIEM][5]을 구성하는 방법을 안내합니다.

{{< img src="security/datadog_security_coverage_aws_fargate2.png" alt="AWS Fargate에서 Cloud Security, AAP 및 Cloud SIEM이 구성되는 방식을 보여주는 흐름도" width="90%">}}

## AWS Fargate를 위한 풀 스택 적용 범위 {#full-stack-coverage-for-aws-fargate}

Datadog Security는 AWS Fargate에 대한 다중 계층 가시성을 제공합니다. 다음 표와 같이 제품을 조합하여 풀 스택 적용 범위를 확보하세요.

### Fargate 자산 {#fargate-assets}

<table>
    <thead>
    <th>자산</th>
    <th>관측 가능성</th>
    <th>취약성 및 잘못된 구성 수정</th>
    <th>위협 탐지 및 대응</th>
    </thead>
    <tr>
    </tr>
    <tr>
        <td>Fargate 애플리케이션</td>
        <td>Application Performance Monitoring</td>
        <td>Software Composition Analysis(SCA) 및 Code Security</td>
        <td>AAP - Threat Detection and Protection</td>
    </tr>
    <tr>
        <td>Fargate 인프라</td>
        <td>Infrastructure Monitoring</td>
        <td>Cloud Security</td>
        <td>Workload Protection</td>
    </tr>
</table>

### Fargate 관련 리소스 {#fargate-related-resources}

<table>
    <thead>
    <th>자산</th>
    <th>관측 가능성</th>
    <th>취약성 및 잘못된 구성 수정</th>
    <th>위협 탐지 및 대응</th>
    </thead>
    <tr>
        <td>AWS IAM 역할 및 정책</td>
        <td>Log Management</td>
        <td>Cloud Security</td>
        <td>Cloud SIEM</td>
    </tr>
    <tr>
        <td>AWS 데이터베이스</td>
        <td>Log Management</td>
        <td>Cloud Security</td>
        <td>Cloud SIEM</td>
    </tr>
    <tr>
        <td>AWS S3 버킷</td>
        <td>Log Management</td>
        <td>Cloud Security</td>
        <td>Cloud SIEM</td>
    </tr>
</table>

## Cloud Security {#cloud-security}

### 전제 조건 {#prerequisites}

- Datadog AWS 통합이 AWS 계정에 설치 및 구성되어 있음
- AWS Management Console에 대한 액세스 권한
- AWS Fargate ECS 또는 EKS 워크로드

<div class="alert alert-info">추가적인 성능 및 안정성 인사이트를 얻으려면 Datadog은 Cloud Security와 함께 Infrastructure Monitoring을 활성화할 것을 권장합니다.</div>

### 이미지 {#images}

* `cws-instrumentation-init`: `public.ecr.aws/datadog/cws-instrumentation:latest`
* `datadog-agent`: `public.ecr.aws/datadog/agent:latest`

### 설치 {#installation}

{{< tabs >}}
{{% tab "Amazon ECS" %}}

#### AWS Console {#aws-console}

1. [AWS Management Console][6]에 로그인합니다.
2. ECS 섹션으로 이동합니다.
3. 왼쪽 메뉴에서 **Task Definitions**를 선택한 다음, **Create new Task Definition with JSON**을 선택합니다. 또는 기존 Fargate 작업 정의를 선택합니다.
4. 새 작업 정의를 생성하려면 JSON 정의 또는 [AWS CLI 메서드](#aws-cli)를 사용합니다.
5. **Create**를 클릭하여 작업 정의를 생성합니다.

#### AWS CLI {#aws-cli}

1. [datadog-agent-cws-ecs-fargate.json][7]을 다운로드합니다.
{{< code-block lang="json" filename="datadog-agent-cws-ecs-fargate.json" collapsible="true" >}}
{
    "family": "<YOUR_TASK_NAME>",
    "cpu": "256",
    "memory": "512",
    "networkMode": "awsvpc",
    "pidMode": "task",
    "requiresCompatibilities": [
        "FARGATE"
    ],
    "containerDefinitions": [
        {
            "name": "cws-instrumentation-init",
            "image": "public.ecr.aws/datadog/cws-instrumentation:latest",
            "essential": false,
            "user": "0",
            "command": [
                "/cws-instrumentation",
                "setup",
                "--cws-volume-mount",
                "/cws-instrumentation-volume"
            ],
            "mountPoints": [
                {
                    "sourceVolume": "cws-instrumentation-volume",
                    "containerPath": "/cws-instrumentation-volume",
                    "readOnly": false
                }
            ]
        },
        {
            "name": "datadog-agent",
            "image": "public.ecr.aws/datadog/agent:latest",
            "essential": true,
            "environment": [
                {
                    "name": "DD_API_KEY",
                    "value": "<DD_API_KEY>"
                },
                {
                    "name": "DD_SITE",
                    "value": "datadoghq.com"
                },
                {
                    "name": "ECS_FARGATE",
                    "value": "true"
                },
                {
                    "name": "DD_RUNTIME_SECURITY_CONFIG_ENABLED",
                    "value": "true"
                },
                {
                    "name": "DD_RUNTIME_SECURITY_CONFIG_EBPFLESS_ENABLED",
                    "value": "true"
                }
            ],
            "healthCheck": {
                "command": [
                    "CMD-SHELL",
                    "/probe.sh"
                ],
                "interval": 30,
                "timeout": 5,
                "retries": 2,
                "startPeriod": 60
            }
        },
        {
            "name": "<YOUR_APP_NAME>",
            "image": "<YOUR_APP_IMAGE>",
            "entryPoint": [
                "/cws-instrumentation-volume/cws-instrumentation",
                "trace",
                "--",
                "<ENTRYPOINT>"
            ],
            "mountPoints": [
                {
                    "sourceVolume": "cws-instrumentation-volume",
                    "containerPath": "/cws-instrumentation-volume",
                    "readOnly": true
                }
            ],
            "linuxParameters": {
                "capabilities": {
                    "add": [
                        "SYS_PTRACE"
                    ]
                }
            },
            "dependsOn": [
                {
                    "containerName": "datadog-agent",
                    "condition": "HEALTHY"
                },
                {
                    "containerName": "cws-instrumentation-init",
                    "condition": "SUCCESS"
                }
            ]
        }
    ],
    "volumes": [
        {
            "name": "cws-instrumentation-volume"
        }
    ]
}
{{< /code-block >}}

2. JSON 파일에서 다음 항목을 업데이트합니다.
    - `TASK_NAME`
    - `DD_API_KEY`
    - `DD_SITE`
    - `YOUR_APP_NAME`
    - `YOUR_APP_IMAGE`
    - `ENTRYPOINT`

    다음 명령을 사용하여 워크로드의 진입점을 확인할 수 있습니다.

    ```shell
    docker inspect <YOUR_APP_IMAGE> -f '{{json .Config.Entrypoint}}'
    ```

    or

    ```shell
    docker inspect <YOUR_APP_IMAGE> -f '{{json .Config.Cmd}}'
    ```

    **Note**: The environment variable `ECS_FARGATE` is already set to "true".

3. 다른 애플리케이션 컨테이너를 작업 정의에 추가합니다. 통합 메트릭 수집에 대한 자세한 내용은 [ECS Fargate 통합 설정][8]을 참조하세요.
4. 다음 명령을 실행하여 ECS 작업 정의를 등록합니다.

{{< code-block lang="shell" collapsible="true" >}}
aws ecs register-task-definition --cli-input-json file://<PATH_TO_FILE>/datadog-agent-ecs-fargate.json
{{< /code-block >}}

#### Datadog Cloud Security {#datadog-cloud-security}
1. Datadog에서 [Cloud Security > Setup > Cloud Integrations > AWS][9]로 이동합니다.
2. Amazon ECR 리포지토리를 호스팅하는 AWS 계정에서 [Agentless Scanning][10]을 활성화하여 Vulnerability Management를 사용하도록 설정합니다.

[6]: /ko/integrations/eks_fargate/?tab=manual#amazon-eks-fargate-rbac
[7]: /ko/resources/json/datadog-agent-cws-ecs-fargate.json
[8]: /ko/integrations/faq/integration-setup-ecs-fargate/?tab=rediswebui
[9]: https://app.datadoghq.com/security/configuration/csm/setup?active_steps=cloud-accounts&active_sub_step=aws&vuln_container_enabled=true&vuln_host_enabled=true&vuln_lambda_enabled=true
[10]: /ko/security/cloud_security_management/setup/agentless_scanning/enable/


{{% /tab %}}

{{% tab "Amazon EKS" %}}

AWS Fargate 포드에서 데이터를 수집하려면 Agent를 애플리케이션 포드의 사이드카로 실행하고 Role-Based Access Control(RBAC) 규칙을 설정해야 합니다.

<div class="alert alert-info">Agent가 사이드카로 실행 중인 경우, 동일한 포드에 있는 컨테이너와만 통신할 수 있습니다. 모니터링하려는 모든 포드에서 Agent를 실행하세요.</div>

#### RBAC 규칙 설정 {#set-up-rbac-rules}

Agent를 사이드카로 배포하기 전에 다음 [Agent RBAC 배포 지침][6]을 따릅니다.

#### Agent를 사이드카로 배포 {#deploy-the-agent-as-a-sidecar}

다음 매니페스트는 Workload Protection을 활성화하고 Datadog Agent를 사이드카로 사용하여 애플리케이션을 배포하는 데 필요한 최소 구성을 보여줍니다.

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
 name: "<APPLICATION_NAME>"
 namespace: default
spec:
 replicas: 1
 selector:
   matchLabels:
     app: "<APPLICATION_NAME>"
 template:
   metadata:
     labels:
       app: "<APPLICATION_NAME>"
     name: "<POD_NAME>"
   spec:
     initContainers:
     - name: cws-instrumentation-init
       image: public.ecr.aws/datadog/cws-instrumentation:latest
       command:
         - "/cws-instrumentation"
         - "setup"
         - "--cws-volume-mount"
         - "/cws-instrumentation-volume"
       volumeMounts:
         - name: cws-instrumentation-volume
           mountPath: "/cws-instrumentation-volume"
       securityContext:
         runAsUser: 0
     containers:
     - name: "<YOUR_APP_NAME>"
       image: "<YOUR_APP_IMAGE>"
       command:
         - "/cws-instrumentation-volume/cws-instrumentation"
         - "trace"
         - "--"
         - "<ENTRYPOINT>"
       volumeMounts:
         - name: cws-instrumentation-volume
           mountPath: "/cws-instrumentation-volume"
           readOnly: true
     - name: datadog-agent
       image: public.ecr.aws/datadog/agent:latest
       env:
         - name: DD_API_KEY
           value: "<DD_API_KEY>"
         - name: DD_RUNTIME_SECURITY_CONFIG_ENABLED
           value: "true"
         - name: DD_RUNTIME_SECURITY_CONFIG_EBPFLESS_ENABLED
           value: "true"
         - name: DD_EKS_FARGATE
           value: "true"
         - name: DD_CLUSTER_NAME
           value: "<CLUSTER_NAME>"
         - name: DD_KUBERNETES_KUBELET_NODENAME
           valueFrom:
             fieldRef:
               apiVersion: v1
               fieldPath: spec.nodeName
     volumes:
       - name: cws-instrumentation-volume
     serviceAccountName: datadog-agent
     shareProcessNamespace: true
```

[6]: /ko/integrations/eks_fargate/?tab=manual#amazon-eks-fargate-rbac

{{% /tab %}}
{{< /tabs >}}

### Agent의 Cloud Security 이벤트 전송 여부 검증 {#verify-that-the-agent-is-sending-events-to-cloud-security}

AWS Fargate ECS 또는 EKS에서 Cloud Security를 활성화하면 Agent가 기본 규칙 세트의 성공적인 배포를 확인하는 Agent 이벤트를 Datadog으로 전송합니다. Agent 이벤트를 보려면 Datadog의 [Agent Events][9] 페이지로 이동하여 `@agent.rule_id:ruleset_loaded`를 검색하세요.

<div class="alert alert-info">AWS Fargate 보안 신호를 수동으로 트리거하여 Agent가 Cloud Security로 이벤트를 전송하는지 검증할 수도 있습니다.</div>

작업 정의에서 'workload' 컨테이너를 다음으로 바꾸세요.

{{< code-block lang="yaml" collapsible="true" >}}
            "name": "cws-signal-test",
            "image": "ubuntu:latest",
            "entryPoint": [
                "/cws-instrumentation-volume/cws-instrumentation",
                "trace",
                "--verbose",
                "--",
                "/usr/bin/bash",
                "-c",
                "apt update;apt install -y curl; while true; do curl https://google.com; sleep 5; done"
            ],
{{< /code-block >}}

## App and API Protection {#app-and-api-protection}

### 전제 조건 {#prerequisites-1}

- Datadog Agent는 애플리케이션의 운영 체제나 컨테이너, 클라우드 또는 가상 환경에 맞게 설치 및 구성됩니다.
- Datadog APM은 애플리케이션 또는 서비스에 맞게 구성됩니다.

<div class="alert alert-info"> 추가적인 성능 및 안정성 인사이트를 얻으려면 Datadog은 App and API Protection과 함께 Application Performance Monitoring을 활성화할 것을 권장합니다.</div>

### 설치 {#installation-1}

#### Software Composition Analysis (SCA) {#software-composition-analysis-sca}
[Software Composition Analysis (SCA)][22]는 Fargate에서 작동합니다. [기존 호스트에서 실행되는 애플리케이션에 대한 설치 단계][23]를 따르세요.

#### Threat Detection and Protection {#threat-detection-and-protection}

단계별 지침을 보려면 다음 문서를 참조하세요.

- [Java][10]
- [.NET][11]
- [Go][12]
- [Ruby][13]
- [Node.js][14]
- [Python][15]

#### Code Security {#code-security}

단계별 지침을 보려면 다음 문서를 참조하세요.

- [Java][18]
- [.NET][19]
- [Node.js][20]

## Cloud SIEM {#cloud-siem}

### 전제 조건 {#prerequisites-2}

- [로그 수집][21]이 사용자의 소스에서 로그를 수집하도록 구성되어 있습니다.

### 설치 {#installation-2}

단계별 지침은 [Cloud SIEM을 위한 AWS 구성 가이드][17]를 참조하세요.

#### AWS CloudTrail 로깅 활성화 {#enable-aws-cloudtrail-logging}

{{% cloud-siem-aws-cloudtrail-enable %}}

#### AWS CloudTrail 로그를 Datadog으로 전송 {#send-aws-cloudtrail-logs-to-datadog}

{{% cloud-siem-aws-cloudtrail-send-logs %}}

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ko/integrations/ecs_fargate/
[2]: /ko/integrations/eks_fargate/
[3]: /ko/security/cloud_security_management/
[4]: /ko/security/application_security/
[5]: /ko/security/cloud_siem/
[6]: /ko/integrations/eks_fargate/#amazon-eks-fargate-rbac
[7]: /ko/resources/json/datadog-agent-cws-ecs-fargate.json
[8]: /ko/integrations/faq/integration-setup-ecs-fargate/?tab=rediswebui
[9]: https://app.datadoghq.com/security/agent-events
[10]: /ko/security/application_security/setup/java/aws-fargate
[11]: /ko/security/application_security/setup/dotnet/aws-fargate
[12]: /ko/security/application_security/setup/aws/fargate
[13]: /ko/security/application_security/setup/ruby/aws-fargate
[14]: /ko/security/application_security/setup/nodejs/aws-fargate
[15]: /ko/security/application_security/setup/python/aws-fargate
[16]: /ko/security/application_security/
[17]: /ko/security/cloud_siem/guide/aws-config-guide-for-cloud-siem/
[18]: /ko/security/code_security/iast/setup/java/
[19]: /ko/security/code_security/iast/setup/dotnet/
[20]: /ko/security/code_security/iast/setup/nodejs/
[21]: https://app.datadoghq.com/security/configuration/siem/setup
[22]: /ko/security/code_security/software_composition_analysis/
[23]: /ko/security/code_security/software_composition_analysis/