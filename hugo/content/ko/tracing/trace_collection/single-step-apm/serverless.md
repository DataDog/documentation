---
code_lang: serverless
code_lang_weight: 40
further_reading:
- link: /tracing/trace_collection/single-step-apm/compatibility/
  tag: 설명서
  text: 단일 단계 계측 호환성
- link: /tracing/metrics/runtime_metrics/
  tag: 설명서
  text: 런타임 메트릭 활성화
- link: /getting_started/tagging/unified_service_tagging/
  tag: 설명서
  text: Unified Service Tagging
title: Serverless에서의 단일 단계 APM 계측
type: multi-code-lang
---
## 개요 {#overview}

<div class="alert alert-info">Serverless 플랫폼을 위한 단일 단계 계측은 Preview 상태입니다.</div>

지원되는 Serverless 플랫폼에서 단일 단계 계측(SSI)은 Datadog CLI, Terraform 또는 AWS CDK를 사용하여 Datadog Agent 사이드카를 추가하고 Datadog SDK를 설치합니다. 애플리케이션 코드를 변경하거나 컨테이너 이미지를 다시 빌드할 필요가 없습니다.

{{< skill-callout
    title="에이전트로 APM 설정"
    text="Install the `dd-apm` skill in your AI coding agent for guided APM setup."
    action_name="copy_dd_apm_skill_install_cmd" >}}
npx skills add https://github.com/datadog-labs/agent-skills --skill dd-apm --full-depth -y
{{< /skill-callout >}}

## 애플리케이션에서 APM 활성화 {#enable-apm-on-your-applications}

<div class="alert alert-info">계속 진행하기 전에 <a href="/tracing/trace_collection/single-step-apm/compatibility/?tab=serverless">SSI 호환성 가이드</a>를 검토하여 환경이 호환되는지 확인하세요.</div>

설정 지침을 보려면 Serverless 플랫폼을 선택하세요.

{{< tabs >}}
{{% tab "Amazon ECS Fargate" %}}

### Datadog CLI {#datadog-cli}

[Datadog API 키][101]를 AWS Secrets Manager에 저장한 다음, [AWS CloudShell][106] 또는 AWS 자격 증명이 있는 로컬 셸에서 [Datadog CLI][102]를 실행하세요.

```shell
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest ecs-fargate instrument \
  --task-definition <TASK_DEFINITION> \
  --region <AWS_REGION> \
  --api-key-secret-arn <SECRET_ARN> \
  --tracing inject \
  --language <LANGUAGE>
```

`DD_SITE`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}} (기본값: `datadoghq.com`)입니다. `--ecs-service <SERVICE_NAME>` 및 `--cluster <CLUSTER_NAME>`을 전달하여 새 작업 정의 개정을 서비스에 배포합니다. 다중 언어 자동 감지를 활성화하려면 `--language`을 생략하세요.

### Terraform {#terraform}

`v1.3.0` 이상 버전의 [Datadog ECS Fargate Terraform 모듈][103]을 `dd_apm` 및 `dd_apm_instrumentation`와 함께 사용하세요. `dd_site`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}}:

```hcl
module "ecs_fargate_task" {
  source  = "DataDog/ecs-datadog/aws//modules/ecs_fargate"
  version = "~> 1.3"

  dd_api_key = var.dd_api_key
  dd_site    = "<DATADOG_SITE>"
  dd_apm = {
    enabled = true
  }
  dd_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  family                = "<TASK_FAMILY>"
  container_definitions = jsonencode([/* ... */])
}
```

### AWS CDK {#aws-cdk}

`v5.3.0` 이상 버전의 [`datadog-cdk-constructs-v2`][104]을 `apmInstrumentation`와 함께 사용하세요. `site`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}}:

```typescript
import { ContainerImage } from "aws-cdk-lib/aws-ecs";
import { DatadogECSFargate, TracerLanguage } from "datadog-cdk-constructs-v2";

const ecsDatadog = new DatadogECSFargate({
  apiKeySecret: secret,
  site: "<DATADOG_SITE>",
});

const taskDefinition = ecsDatadog.fargateTaskDefinition(
  this,
  "DatadogTask",
  { /* FargateTaskDefinitionProps */ },
  {
    apm: { isEnabled: true },
    apmInstrumentation: {
      language: TracerLanguage.NODEJS, // JAVA, NODEJS, DOTNET, PYTHON, RUBY, or PHP
    },
  },
);

taskDefinition.addContainer("app", {
  image: ContainerImage.fromRegistry("<CONTAINER_IMAGE>"),
});
```

전체 설정, IAM 권한, 로그 수집 및 구성 옵션은 [Amazon ECS on AWS Fargate 문서][105]를 참조하세요.

[101]: https://app.datadoghq.com/organization-settings/api-keys
[102]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-ecs-fargate
[103]: https://registry.terraform.io/modules/DataDog/ecs-datadog/aws/latest/submodules/ecs_fargate
[104]: https://github.com/DataDog/datadog-cdk-constructs/tree/main/src/ecs/fargate
[105]: /ko/integrations/ecs_fargate/
[106]: https://console.aws.amazon.com/cloudshell/home

{{% /tab %}}

{{% tab "Google Cloud Run" %}}

### Datadog CLI {#datadog-cli-1}

Cloud Run 서비스를 배포한 후 [Google Cloud Shell][205] 또는 GCP 자격 증명이 있는 로컬 셸에서 [Datadog CLI][201]를 실행하세요.

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest cloud-run instrument \
  -p <GCP_PROJECT> \
  -r <GCP_REGION> \
  -s <SERVICE_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

`DD_SITE`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}} (기본값: `datadoghq.com`)입니다. 다중 언어 자동 감지를 활성화하려면 `--language`를 생략하세요.

### Terraform {#terraform-1}

[Datadog Cloud Run Terraform 모듈][202] (`v2.3.0` 이상)을 `datadog_apm_instrumentation`와 함께 사용하세요. `datadog_site`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}}:

```hcl
module "cloud_run_service" {
  source  = "DataDog/cloud-run-datadog/google"
  version = "~> 2.3"

  name     = "<SERVICE_NAME>"
  location = "<GCP_REGION>"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    containers = [{
      image = "<CONTAINER_IMAGE>"
      ports = {
        container_port = 8080 // Replace with your application's port
      }
    }]
  }
}
```

기본적으로 Cloud Run의 SSI는 추적기를 메모리 내 볼륨으로 복사하며, 이로 인해 인스턴스당 메모리 오버헤드가 발생하고 콜드 스타트 지연이 늘어납니다. 대신 10 GiB 임시 디스크 볼륨을 사용하려면 CLI에서 `--tracer-volume-medium disk`을 설정하거나 `datadog_apm_instrumentation`에서 `volume_medium = "DISK"`을 설정하세요. 임시 디스크 볼륨을 사용하려면 2세대 실행 환경과 `BETA` 출시 스테이지가 필요합니다.

전체 설정, 필수 구성 요소 및 언어별 세부 정보는 [Google Cloud Run 사이드카 계측 문서][203] 및 [Cloud Run 함수 문서][204]를 참조하세요.

[201]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-cloud-run
[202]: https://registry.terraform.io/modules/DataDog/cloud-run-datadog/google/latest
[203]: /ko/serverless/google_cloud_run/containers/sidecar/
[204]: /ko/serverless/google_cloud_run/functions/
[205]: https://shell.cloud.google.com/

{{% /tab %}}

{{% tab "Azure Container 앱" %}}

### Datadog CLI {#datadog-cli-2}

[Azure Cloud Shell][304] 또는 Azure로 인증된 로컬 셸(예: `az login` 실행 후)에서 [Datadog CLI][301]를 실행하세요.

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest container-app instrument \
  --subscription-id <SUBSCRIPTION_ID> \
  --resource-group <RESOURCE_GROUP> \
  --name <CONTAINER_APP_NAME> \
  --tracing inject \
  --language <LANGUAGE>
```

`DD_SITE`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}} (기본값: `datadoghq.com`)입니다. 다중 언어 자동 감지를 활성화하려면 `--language`를 생략하세요.

### Terraform {#terraform-2}

[Datadog Azure Container Apps Terraform 모듈][302](`v1.3.0` 이상)을 `datadog_apm_instrumentation`와 함께 사용하세요. `datadog_site`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}}:

```hcl
module "container_app" {
  source  = "DataDog/container-app-datadog/azurerm"
  version = "~> 1.3"

  name                         = "<CONTAINER_APP_NAME>"
  resource_group_name          = "<RESOURCE_GROUP>"
  container_app_environment_id = azurerm_container_app_environment.example.id
  revision_mode                = "Single"

  datadog_api_key = var.dd_api_key
  datadog_site    = "<DATADOG_SITE>"
  datadog_apm_instrumentation = {
    language = "python" // java, js, dotnet, python, ruby, or php
  }

  template = {
    container = [{
      name   = "main"
      image  = "<CONTAINER_IMAGE>"
      cpu    = 0.5
      memory = "1Gi"
    }]
  }
}
```

자동 계측은 컨테이너 앱의 인스턴스 수가 0으로 줄어들 때 콜드 스타트 지연을 증가시킬 수 있습니다. 전체 설정 및 Azure 통합 단계는 [Azure Container Apps 문서][303]를 참조하세요.

[301]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app
[302]: https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest
[303]: /ko/serverless/azure_container_apps/
[304]: https://portal.azure.com/#cloudshell/

{{% /tab %}}

{{% tab "Azure App Service (Linux Code)" %}}

Datadog CLI를 사용하여 Azure App Service에서 SSI를 설정하세요. Terraform 및 Bicep은 지원되지 않습니다.

[Azure Cloud Shell][403] 또는 Azure로 인증된 로컬 셸(예: `az login` 실행 후)에서 [Datadog CLI][401]를 실행하세요.

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest aas instrument \
  -s <SUBSCRIPTION_ID> \
  -g <RESOURCE_GROUP> \
  -n <APP_SERVICE_NAME> \
  --apm-enabled
```

`DD_SITE`을 다음으로 설정: {{< region-param key="dd_site" code="true" >}} (기본값: `datadoghq.com`)입니다. CLI는 웹 앱의 구성된 런타임 스택(`linuxFxVersion`)을 감지하고 앱의 SCM(Kudu) 사이트를 통해 일치하는 Datadog SDK를 설치합니다. 계측은 코드를 배포한 후에도 유지됩니다.

자동 계측은 Azure App Service의 배포 시간을 증가시킬 수 있습니다. 전체 설정, 필수 구성 요소 및 수동 계측 지침은 [Azure App Service - Linux Code 문서][402]를 참조하세요.

[401]: https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-aas
[402]: /ko/serverless/azure_app_service/linux_code/
[403]: https://portal.azure.com/#cloudshell/

{{% /tab %}}
{{< /tabs >}}

### 단일 언어 및 다중 언어 주입 {#single-language-and-multi-language-injection}

컨테이너 플랫폼(Amazon ECS Fargate, Google Cloud Run 및 Azure Container Apps)에서는 애플리케이션이 시작되기 전에 `datadog-tracer` 컨테이너가 SDK를 공유 볼륨으로 복사합니다.

- **단일 언어 주입(권장)**: Datadog CLI의 `--language`, Terraform의 `language` 또는 AWS CDK의 `TracerLanguage`을 사용하여 언어를 지정하세요. 단일 언어 주입은 더 낮은 시작 지연 시간과 메모리 오버헤드를 위해 하나의 언어 트레이서 이미지를 복사합니다. 단일 언어 주입을 사용하면 트레이서 버전(`--tracer-version`, `tracer_version` 또는 `tracerVersion`)을 고정하거나 Alpine 기반 이미지(`--tracer-libc`, `tracer_libc` 또는 `tracerLibc`)에 대해 `musl`를 선택할 수도 있습니다.
- **다중 언어 자동 감지(Datadog CLI 전용)**: `--tracing inject`와 함께 `--language`을 생략하여 시작 시 런타임을 감지하는 복합 트레이서 이미지를 복사하세요. 자동 감지는 서비스별로 언어를 지정할 필요가 없지만, 이미지 크기가 커지고 메모리 오버헤드가 높아지며 콜드 스타트가 느려지는 단점이 있습니다.

Serverless 플랫폼의 SSI에서는 Go가 지원되지 않습니다. 대신 애플리케이션 이미지에 `dd-trace-go`을 설치하세요.

## 설치 검증 {#verify-the-installation}

1. 업데이트된 작업 정의, 리비전 또는 웹 앱이 배포되어 실행 중인지 확인하세요.
1. 애플리케이션으로 트래픽을 보내세요.
1. 서비스와 트레이스가 [APM Services 페이지][1]에 나타나는지 확인하세요.

## 통합 서비스 태그 구성 {#configure-unified-service-tags}

Unified Service Tags(UST)는 Datadog 전반에서 트레이스, 메트릭, 로그를 상호 연결합니다. 계측 도구(Datadog CLI의 `--service` 또는 `--service-tag`, `--env` 및 `--version`, 또는 이에 상응하는 Terraform 및 AWS CDK 매개변수)를 사용하여 `service`, `env`, `version`을 설정하세요. [Unified Service Tagging][2]을 참조하세요.

## SDK 종속적 제품 및 기능 활성화 {#enable-sdk-dependent-products-and-features}

SSI가 Datadog SDK를 로드한 후, 애플리케이션 컨테이너 또는 웹 앱에서 환경 변수를 설정하여 SDK 종속 제품을 추가로 활성화하세요.

{{< ssi-products >}}

## Single Step APM 계측 제거 {#remove-single-step-apm-instrumentation}

Single Step APM 계측과 Datadog Agent 사이드카를 모두 제거하려면:
- **Datadog CLI**: 동일한 대상 지정자를 사용하여 일치하는 `uninstrument` 명령(`ecs-fargate uninstrument`, `cloud-run uninstrument`, `container-app uninstrument` 또는 `aas uninstrument`)을 실행하세요.
- **Terraform 또는 AWS CDK**: Datadog 모듈 또는 구성 요소를 기본 클라우드 리소스로 교체하고 다시 배포하세요.

## 수동 SDK 계측으로 전환 {#switch-to-manual-sdk-instrumentation}

[맞춤형 계측][4]과 같은 고급 설정을 사용하거나 시작 오버헤드를 줄이려면 자동 SDK 주입을 끄고 [Datadog SDK를 수동으로 설치][5]하세요. Datadog Agent 사이드카는 제자리에 유지되며 애플리케이션으로부터 트레이스를 계속 수신합니다. SDK 주입을 끄려면:

| 플랫폼 | Datadog CLI | Terraform 또는 AWS CDK |
| --- | --- | --- |
| **Amazon ECS Fargate** | `ecs-fargate instrument`를 `--tracing inject` 없이(또는 `--tracing manual`와 함께) 다시 실행하고 새 리비전을 배포합니다. | `dd_apm_instrumentation`(Terraform) 또는 `apmInstrumentation`(CDK)를 제거하고 다시 배포합니다. |
| **Google Cloud Run** | `cloud-run instrument`를 `--tracing manual` | 와 함께 다시 실행합니다. `datadog_apm_instrumentation`를 제거하고 `terraform apply` |를 실행합니다.
| **Azure Container Apps** | `container-app instrument`를 `--tracing manual` | 와 함께 다시 실행합니다. `datadog_apm_instrumentation`를 제거하고 `terraform apply` |를 실행합니다.
| **Azure App Service (Linux Code)** | `aas instrument`를 `--apm-enabled` |  없이 다시 실행합니다. 해당 사항 없음 |

## 문제 해결 {#troubleshooting}

몇 분 내에 트레이스가 나타나지 않는 경우:
- 컨테이너 플랫폼에서 `datadog-tracer` 및 Datadog Agent 사이드카 컨테이너 로그를 검사하여 복사 또는 시작 오류가 있는지 확인하세요.
- Azure App Service (Linux Code)에서 앱의 SCM (Kudu) 사이트에 연결할 수 있는지 확인하고 애플리케이션 로그를 확인하세요.
- [SSI 문제 해결 가이드][3]를 검토하세요.

## 추가 자료 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://app.datadoghq.com/apm/services
[2]: /ko/getting_started/tagging/unified_service_tagging/
[3]: /ko/tracing/trace_collection/single-step-apm/troubleshooting/
[4]: /ko/tracing/trace_collection/custom_instrumentation/
[5]: /ko/tracing/trace_collection/dd_libraries/