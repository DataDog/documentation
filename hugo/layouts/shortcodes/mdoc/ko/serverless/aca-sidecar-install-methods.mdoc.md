<!--
ACA sidecar install methods (Datadog CLI, Terraform, Bicep, ARM template, Manual).
Includes the shared serverless-init image reference. No content_filters required.
-->

{% partial file="serverless/serverless-init-image.mdoc.md" /%}

{% tabs %}

{% tab label="Datadog CLI" %}

#### 로컬 환경 {% #locally %}

Datadog CLI를 설치합니다.

```shell
npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-container-app
```

[Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli)를 설치하고 `az login`으로 인증합니다.

애플리케이션용 Datadog 사이드카를 설정하려면 [Datadog 사이트](/getting_started/site/)와 Datadog API 키를 구성하고 일반 배포 *후*에 `instrument` 명령을 실행합니다.

```shell
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

전체 리소스 ID를 사용하여 여러 애플리케이션을 계측할 수도 있습니다.

```shell
datadog-ci container-app instrument \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-1>/providers/Microsoft.App/containerApps/<container-app-name-1>" \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-2>/providers/Microsoft.App/containerApps/<container-app-name-2>"
```

##### Azure Cloud Shell {% #azure-cloud-shell %}

[Azure Cloud Shell](https://portal.azure.com/#cloudshell/)에서 Datadog CLI를 사용하려면 클라우드 셸을 열고 `DD_API_KEY` 및 `DD_SITE` 환경 변수에 API 키와 사이트를 설정한 다음, `npx`를 사용하여 CLI를 직접 실행합니다.

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx @datadog/datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

추가 매개변수는 [CLI 문서](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app#arguments)에서 확인할 수 있습니다.

{% /tab %}

{% tab label="Terraform" %}

[Container Apps용 Datadog Terraform 모듈](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest)은 [`azurerm_container_app`](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_app) 리소스를 래핑하고 필수 환경 변수 및 serverless-init 사이드카를 추가하여 Datadog Serverless Monitoring을 위해 Azure Container App을 자동으로 구성합니다.

Terraform을 아직 설정하지 않은 경우, [Terraform을 설치](https://developer.hashicorp.com/terraform/install)하고 새 디렉터리를 만든 후 `main.tf`라는 파일을 생성합니다.

그런 다음 필요에 따라 업데이트하여 Terraform 구성에 다음을 추가하세요.

```tf
variable "datadog_api_key" {
  description = "Your Datadog API key"
  type        = string
  sensitive   = true
}

provider "azurerm" {
  features {}
  subscription_id = "00000000-0000-0000-0000-000000000000" // Replace with your subscription ID
}

resource "azurerm_container_app_environment" "my_env" {
    name                = "my-container-app-env" // Replace with your container app environment name
    resource_group_name = "my-resource-group"    // Replace with your resource group name
    location            = "eastus"
}

module "my_container_app" {
  source  = "DataDog/container-app-datadog/azurerm"
  version = "~> 1.0"

  name                         = "my-container-app" // Replace with your container app name
  resource_group_name          = "my-resource-group" // Replace with your resource group name
  container_app_environment_id = azurerm_container_app_environment.my_env.id

  datadog_api_key = var.datadog_api_key
  datadog_site    = "datadoghq.com" // Replace with your Datadog site
  datadog_service = "my-service"    // Replace with your service name
  datadog_env     = "dev"           // Replace with your environment (e.g. prod, staging, dev)
  datadog_version = "0.1.0"         // Replace with your application version

  revision_mode         = "Single"
  workload_profile_name = "Consumption"
  ingress = {
    external_enabled = true
    target_port      = 8080
    traffic_weight = [{
      percentage      = 100
      latest_revision = true
    }]
  }
  template = {
    container = [{
      cpu    = 0.5
      memory = "1Gi"
      image  = "docker.io/your-docker-image:latest" // Replace with your Docker image
      name   = "main"
    }]
  }
}
```

마지막으로 `terraform apply`를 실행하고 프롬프트를 따르세요.

[Datadog Container App 모듈](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest)은 Container App 리소스만 배포하므로, 컨테이너를 개별적으로 빌드 및 푸시해야 합니다.

`env`를 통해 사용할 수 있는 구성 옵션에 대한 자세한 내용은 [환경 변수](#environment-variables) 섹션을 참조하세요.

메인 컨테이너의 컨테이너 포트가 Dockerfile/서비스에 노출된 포트와 일치하는지 확인합니다.

아직 수행하지 않았다면 Terraform 프로젝트를 초기화합니다.

```shell
terraform init
```

앱을 배포하려면 다음을 실행합니다.

```shell
terraform apply
```

{% /tab %}

{% tab label="Bicep" %}

다음과 같이 기존 Container App Bicep을 업데이트하여 필요한 Datadog 앱 설정과 사이드카를 포함합니다.

```bicep
@secure()
param datadogApiKey string
param datadogSite string
param service string = 'my-service'
param env string = 'dev'
param version string = '0.0.0'

resource containerApp 'Microsoft.App/containerApps@2024-03-01' = {
  // ...
  properties: {
    template: {
      volumes: [
        {
          name: 'shared-volume'
          storageType: 'EmptyDir'
        }
        // Additional volumes
      ]
      containers: [
        {
          name: 'main'
          image: 'index.docker.io/your/image:tag' // Replace with your Application Image
          resources: {
            cpu: 1
            memory: '2Gi'
          }
          env: [
            { name: 'DD_ENV', value: env }
            { name: 'DD_SERVICE', value: name }
            { name: 'DD_VERSION', value: version }
            { name: 'DD_LOGS_INJECTION', value: 'true' }
            // Additional tracing/application env vars
          ]
          volumeMounts: [
            { volumeName: 'shared-volume', mountPath: '/shared-volume' }
            // Additional volume mounts
          ]
        }
        {
          name: 'datadog-sidecar'
          image: 'datadoghq.azurecr.io/serverless-init:1'
          resources: {
            cpu: '0.5'
            memory: '1Gi'
          }
          env: [
            { name: 'DD_AZURE_SUBSCRIPTION_ID', value: subscription().subscriptionId }
            { name: 'DD_AZURE_RESOURCE_GROUP', value: resourceGroup().name }
            { name: 'DD_API_KEY', value: datadogApiKey }
            { name: 'DD_SITE', value: datadogSite }
            { name: 'DD_SERVICE', value: service }
            { name: 'DD_ENV', value: env }
            { name: 'DD_VERSION', value: version }
            // set this to wherever you write logs in the shared volume:
            { name: 'DD_SERVERLESS_LOG_PATH', value: '/shared-volume/logs/app.log' }
          ]
          volumeMounts: [{ volumeName: 'shared-volume', mountPath: '/shared-volume' }]
        }
      ]
      scale: { minReplicas: 1, maxReplicas: 1, rules: [] }
    }
  }
}
```

업데이트된 템플릿을 다시 배포하세요.

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

모든 환경 변수에 대한 설명은 **Manual** 탭을 참조하세요.

{% /tab %}

{% tab label="ARM 템플릿" %}

다음과 같이 기존 Container App ARM 템플릿을 업데이트하여 필요한 Datadog 앱 설정과 사이드카를 포함합니다.

```json
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "datadogApiKey": {
      "type": "securestring"
    },
    "datadogSite": {
      "type": "string"
    },
    "service": {
      "type": "string",
      "defaultValue": "my-service"
    },
    "env": {
      "type": "string",
      "defaultValue": "dev"
    },
    "version": {
      "type": "string",
      "defaultValue": "0.0.0"
    }
  },
  "resources": [
    {
      "type": "Microsoft.App/containerApps",
      "apiVersion": "2024-03-01",
      // ...
      "properties": {
        "template": {
          "volumes": [
            {
              "name": "shared-volume",
              "storageType": "EmptyDir"
            }
            // Additional volumes
          ],
          "containers": [
            {
              "name": "main",
              "image": "index.docker.io/your/image:tag", // Replace with your Application Image
              "resources": {
                "cpu": 1,
                "memory": "2Gi"
              },
              "env": [
                {
                  "name": "DD_ENV",
                  "value": "[parameters('env')]"
                },
                {
                  "name": "DD_SERVICE",
                  "value": "[parameters('service')]"
                },
                {
                  "name": "DD_VERSION",
                  "value": "[parameters('version')]"
                },
                // Additional tracing/application env vars
                {
                  "name": "DD_LOGS_INJECTION",
                  "value": "true"
                }
              ],
              "volumeMounts": [
                {
                  "volumeName": "shared-volume",
                  "mountPath": "/shared-volume"
                }
                // Additional volume mounts
              ]
            },
            {
              "name": "datadog-sidecar",
              "image": "datadoghq.azurecr.io/serverless-init:1",
              "resources": {
                "cpu": "0.5",
                "memory": "1Gi"
              },
              "env": [
                {
                  "name": "DD_AZURE_SUBSCRIPTION_ID",
                  "value": "[subscription().subscriptionId]"
                },
                {
                  "name": "DD_AZURE_RESOURCE_GROUP",
                  "value": "[resourceGroup().name]"
                },
                {
                  "name": "DD_API_KEY",
                  "value": "[parameters('datadogApiKey')]"
                },
                {
                  "name": "DD_SITE",
                  "value": "[parameters('datadogSite')]"
                },
                {
                  "name": "DD_SERVICE",
                  "value": "[parameters('service')]"
                },
                {
                  "name": "DD_ENV",
                  "value": "[parameters('env')]"
                },
                {
                  "name": "DD_VERSION",
                  "value": "[parameters('version')]"
                },
                {
                  "name": "DD_SERVERLESS_LOG_PATH",
                  // set this to wherever you write logs in the shared volume:
                  "value": "/shared-volume/logs/app.log"
                }
              ],
              "volumeMounts": [
                {
                  "volumeName": "shared-volume",
                  "mountPath": "/shared-volume"
                }
              ]
            }
          ],
          "scale": {
            "minReplicas": 1,
            "maxReplicas": 1,
            "rules": []
          }
        }
      }
    }
  ]
}
```

업데이트된 템플릿을 다시 배포하세요.

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

모든 환경 변수에 대한 설명은 **Manual** 탭을 참조하세요.

{% /tab %}

{% tab label="Manual" %}

#### 애플리케이션 환경 변수 {% #application-environment-variables %}

Azure Container Apps는 Kubernetes를 기반으로 구축되었으므로 컨테이너 간에 환경 변수를 공유할 수 없습니다.

| 이름 | 설명 |
| ---- | ----------- |
| `DD_SERVICE` | 서비스에 태그를 지정하는 방법 예를 들어, `sidecar-azure`입니다. |
| `DD_ENV` | 환경에 태그를 지정하는 방법 예를 들어, `prod`입니다. |
| `DD_VERSION` | 애플리케이션 버전에 태그를 지정하는 방법 |

#### 사이드카 컨테이너 {% #sidecar-container %}

1. Azure Portal에서 **Application** > **Revisions and replicas**으로 이동합니다. **Create new revision**을 선택합니다.
2. **Container** 탭의 **Container image** 아래에서 **Add**를 선택합니다. **App container**를 선택합니다.
3. **Add a container** 양식에 다음 정보를 입력합니다.
   - **Name**: `datadog`
   - **Image source**: Docker Hub 또는 기타 레지스트리
   - **Image type**: `Public`
   - **Registry login server**: `datadoghq.azurecr.io`
   - **Image and tag**: `serverless-init:<YOUR_TAG>`
   - 사용량에 따라 컨테이너 리소스 할당을 정의합니다.
4. [복제본 범위 스토리지](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage)를 사용하여 볼륨 탑재를 추가합니다. 볼륨을 생성할 때 'Ephemeral storage' 유형을 사용합니다. 이름과 마운트 경로가 애플리케이션 컨테이너에 구성한 마운트와 일치하는지 확인합니다.
5. 다음 표에 환경 변수를 설정합니다.

##### 사이드카 환경 변수 {% #sidecar-environment-variables %}

| 이름 | 설명 |
| ---- | ----------- |
| `DD_AZURE_SUBSCRIPTION_ID` | **필수** 항목입니다. Azure 구독 ID입니다. |
| `DD_AZURE_RESOURCE_GROUP` | **필수** 항목입니다. Azure 리소스 그룹입니다. |
| `DD_API_KEY` | **필수** 항목입니다. [Datadog API 키](https://app.datadoghq.com/organization-settings/api-keys)입니다. |
| `DD_SITE`  | 귀하의 [Datadog 사이트](/getting_started/site/)입니다. 예를 들어, `datadoghq.com`입니다. |
| `DD_SERVICE` | 서비스에 태그를 지정하는 방법입니다. 예를 들어, `sidecar-azure`입니다. |
| `DD_ENV` | 환경에 태그를 지정하는 방법입니다. 예를 들어, `prod`입니다. |
| `DD_VERSION` | 애플리케이션 버전에 태그를 지정하는 방법입니다. |
| `DD_SERVERLESS_LOG_PATH` | 에이전트를 사용하여 로그를 수집하는 경우, 로그를 기록할 위치입니다. 예를 들어, `/LogFiles/*.log`입니다. 이는 애플리케이션 컨테이너에 설정된 로깅 경로와 일치해야 합니다. |

#### 로깅 {% #logging %}

Datadog Agent를 사용하여 로그를 수집하는 경우, [복제본 범위 스토리지](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage)를 사용하여 사이드카 컨테이너 *및* 애플리케이션 컨테이너에 볼륨 마운트를 추가합니다. 볼륨을 생성할 때 **Ephemeral storage** 유형을 사용합니다. 이 페이지의 예제에서는 볼륨 이름 `logs`과 마운트 경로 `/LogFiles`를 사용합니다.

{% img src="serverless/azure_container_apps/aca-volume-mount.png" alt="Azure 컨테이너에 볼륨 마운트 추가" style="width:60%;" /%}

{% /tab %}

{% /tabs %}
