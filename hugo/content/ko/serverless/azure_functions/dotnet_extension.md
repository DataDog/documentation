---
title: Azure Functions .NET APM Extension
---
## 개요 {#overview}

Datadog .NET APM Extension은 전용(App Service) 또는 프리미엄 플랜을 사용하여 Windows에서 실행되는 .NET Azure Functions에 대한 전체 APM 추적을 제공합니다.

**요구 사항:**
- .NET 런타임
- Windows OS
- 전용(App Service) 또는 프리미엄 호스팅 플랜
- 배포 슬롯(강력 권장 — 안정적인 설치 및 업그레이드에 필요)

기타 모든 Azure Functions 구성(다른 런타임, OS 또는 호스팅 플랜)의 경우 [Serverless Compatibility Layer][1]를 사용하세요.

아직 설정하지 않았다면 [Datadog-Azure 통합][2]을 먼저 설정하세요.

## 설치 {#installation}

<div class="alert alert-warning">초기 설치 및 업그레이드 모두 앱을 완전히 중지해야 합니다. 배포 슬롯을 사용하는 경우 슬롯에 설치한 다음 슬롯을 프로덕션으로 전환하세요. <code>WEBSITE_PRIVATE_EXTENSIONS=0</code> MoveDirectory 오류를 방지하기 위해 슬롯에 필요하지만, 런타임이 프라이빗 확장을 로드하는 것도 방지합니다. 슬롯을 프로덕션으로 전환하면 확장이 활성화됩니다. 설정하지 마세요 <code>WEBSITE_PRIVATE_EXTENSIONS=0</code> 프로덕션에서.</div>

{{< tabs >}}
{{% tab "Bicep" %}}

[Function App 슬롯 Bicep 템플릿](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.bicep)을 사용하세요.

```bicep
// Version: 1.0.0
// Description: Install Datadog APM extension on an Azure Function App deployment slot.

@secure()
param datadogApiKey string

param webAppName string
param slotName string

@description('Names of app settings already marked slot-sticky on this Function App. Pass [] for a new app with no existing sticky settings. This template does a full replace of slotConfigNames — omitting an existing sticky setting name will de-sticky it.')
param existingStickyAppSettingNames array
param ddSite string = 'datadoghq.com'
param ddService string = ''
@description('Environment tag — set a distinct value for each slot')
param ddEnv string = 'staging'
param ddVersion string = ''

resource webApp 'Microsoft.Web/sites@2025-03-01' existing = {
  name: webAppName
}

// WEBSITE_PRIVATE_EXTENSIONS=0 prevents the Functions runtime from holding file locks
// on C:\home\SiteExtensions\ so Kudu can complete the MoveDirectory step during install.
// Include all your existing slot app settings in this resource — ARM replaces the full set.
resource slot 'Microsoft.Web/sites/slots@2025-03-01' = {
  parent: webApp
  name: slotName
  properties: {
    siteConfig: {
      appSettings: [
        // Add your existing slot app settings here (e.g. AzureWebJobsStorage, FUNCTIONS_WORKER_RUNTIME)
        { name: 'WEBSITE_PRIVATE_EXTENSIONS', value: '0' }
        { name: 'DD_API_KEY', value: datadogApiKey }
        { name: 'DD_SITE', value: ddSite }
        { name: 'DD_SERVICE', value: ddService }
        { name: 'DD_ENV', value: ddEnv }
        { name: 'DD_VERSION', value: ddVersion }
      ]
    }
  }
}

// Marks WEBSITE_PRIVATE_EXTENSIONS as slot-sticky. Replaces the full slotConfigNames list —
// existingStickyAppSettingNames must include any settings already marked sticky or they will be de-stickied.
resource stickySettings 'Microsoft.Web/sites/config@2025-03-01' = {
  name: 'slotConfigNames'
  parent: webApp
  properties: {
    appSettingNames: union(existingStickyAppSettingNames, ['WEBSITE_PRIVATE_EXTENSIONS'])
  }
  dependsOn: [slot]
}

// Only .NET is supported for Azure Function Apps.
resource datadogExtension 'Microsoft.Web/sites/slots/siteextensions@2025-03-01' = {
  parent: slot
  name: 'Datadog.AzureAppServices.DotNet'
  dependsOn: [stickySettings]
}
```

배포:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.bicep
```

**참고:** `slotConfigNames` 리소스는 고정 설정 목록을 완전히 대체하므로 `appSettings` 배열에 기존 슬롯 앱 설정을 모두 포함해야 합니다. 기존 슬롯 고정 설정 이름을 `existingStickyAppSettingNames`에 전달하거나 새 앱의 경우 `[]`을 전달하세요. `existingStickyAppSettingNames`에서 생략된 이름은 고정이 해제됩니다.

배포가 완료되면 슬롯을 프로덕션으로 전환하세요.

```shell
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**확장은 전환 후에만 로드됩니다.** `WEBSITE_PRIVATE_EXTENSIONS=0`을 설정했기 때문에 런타임이 프라이빗 확장을 로드하지 않습니다. 프로덕션에는 `WEBSITE_PRIVATE_EXTENSIONS=0`이 없어야 합니다. 프로덕션에서 확장을 로드하고 예상대로 데이터를 전송합니다.

{{% /tab %}}
{{% tab "ARM 템플릿" %}}

[Function App 슬롯 ARM 템플릿](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.json)을 사용하세요.

```jsonc
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "metadata": {
    "description": "Install Datadog APM extension on an Azure Function App deployment slot. Applies WEBSITE_PRIVATE_EXTENSIONS=0 as a sticky slot setting to prevent MoveDirectory file-lock failures.",
    "version": "1.0.0"
  },
  "parameters": {
    "webAppName": {
      "type": "string",
      "metadata": { "description": "Name of the Azure Function App" }
    },
    "slotName": {
      "type": "string",
      "metadata": { "description": "Name of the deployment slot (e.g. staging)" }
    },
    "datadogApiKey": {
      "type": "securestring",
      "metadata": { "description": "Your Datadog API key" }
    },
    "ddSite": {
      "type": "string",
      "defaultValue": "datadoghq.com",
      "metadata": { "description": "Your Datadog site (e.g. datadoghq.com, datadoghq.eu)" }
    },
    "ddService": {
      "type": "string",
      "defaultValue": "",
      "metadata": { "description": "Service name for unified service tagging" }
    },
    "ddEnv": {
      "type": "string",
      "defaultValue": "staging",
      "metadata": { "description": "Environment tag — set a distinct value for each slot" }
    },
    "ddVersion": {
      "type": "string",
      "defaultValue": "",
      "metadata": { "description": "Version for unified service tagging" }
    },
    "existingStickyAppSettingNames": {
      "type": "array",
      "metadata": { "description": "Names of app settings already marked slot-sticky on this Function App. Pass [] for a new app with no existing sticky settings. This template does a full replace of slotConfigNames — omitting an existing sticky setting name will de-sticky it." }
    }
  },
  "resources": [
    {
      "type": "Microsoft.Web/sites/slots/config",
      "apiVersion": "2025-03-01",
      "name": "[concat(parameters('webAppName'), '/', parameters('slotName'), '/appsettings')]",
      "properties": {
        "WEBSITE_PRIVATE_EXTENSIONS": "0",
        "DD_API_KEY": "[parameters('datadogApiKey')]",
        "DD_SITE": "[parameters('ddSite')]",
        "DD_SERVICE": "[parameters('ddService')]",
        "DD_ENV": "[parameters('ddEnv')]",
        "DD_VERSION": "[parameters('ddVersion')]"
      }
    },
    {
      "type": "Microsoft.Web/sites/config",
      "apiVersion": "2025-03-01",
      "name": "[concat(parameters('webAppName'), '/slotConfigNames')]",
      "properties": {
        "appSettingNames": "[union(parameters('existingStickyAppSettingNames'), createArray('WEBSITE_PRIVATE_EXTENSIONS'))]"
      },
      "dependsOn": [
        "[resourceId('Microsoft.Web/sites/slots/config', parameters('webAppName'), parameters('slotName'), 'appsettings')]"
      ]
    },
    {
      "type": "Microsoft.Web/sites/slots/siteextensions",
      "apiVersion": "2025-03-01",
      "name": "[concat(parameters('webAppName'), '/', parameters('slotName'), '/Datadog.AzureAppServices.DotNet')]",
      "dependsOn": [
        "[resourceId('Microsoft.Web/sites/config', parameters('webAppName'), 'slotConfigNames')]",
        "[resourceId('Microsoft.Web/sites/slots/config', parameters('webAppName'), parameters('slotName'), 'appsettings')]"
      ]
    }
  ]
}
```

배포:

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.json
```

**참고:** `slotConfigNames` 리소스는 고정 설정 목록을 완전히 대체하므로 `appSettings` 배열에 기존 슬롯 앱 설정을 모두 포함해야 합니다. 기존 슬롯 고정 설정 이름을 `existingStickyAppSettingNames`에 전달하거나 새 앱의 경우 `[]`을 전달하세요. `existingStickyAppSettingNames`에서 생략된 이름은 고정이 해제됩니다.

배포가 완료되면 슬롯을 프로덕션으로 전환하세요.

```bash
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**확장은 전환 후에만 로드됩니다.** `WEBSITE_PRIVATE_EXTENSIONS=0`을 설정했기 때문에 런타임이 프라이빗 확장을 로드하지 않습니다. 프로덕션에는 `WEBSITE_PRIVATE_EXTENSIONS=0`이 없어야 합니다. 프로덕션에서 확장을 로드하고 예상대로 데이터를 전송합니다.

{{% /tab %}}
{{% tab "수동" %}}

1. [Azure Portal][5]에서 Function App으로 이동하여 {{< ui >}}Deployment slots{{< /ui >}}을 엽니다. 배포 슬롯을 선택합니다.

2. 슬롯에서 {{< ui >}}Configuration{{< /ui >}}을 열고 다음 애플리케이션 설정을 추가합니다.

   `WEBSITE_PRIVATE_EXTENSIONS`
   : **값**: `0`<br>
   확장 설치 중에 Functions 런타임이 `C:\home\SiteExtensions\`에 대한 파일 잠금을 유지하지 못하도록 합니다. 3단계에서 {{< ui >}}Deployment slot setting{{< /ui >}}(고정)으로 표시해야 합니다.<br>

   `DD_API_KEY`
   : **값**: [Datadog API 키][6]<br>

   `DD_SITE`
   : **값**: [Datadog 사이트][7] 기본값은 `datadoghq.com`입니다.<br>

   `DD_SERVICE`
   : **값**: 애플리케이션의 서비스 이름입니다.<br>

   `DD_ENV`
   : **값**: 애플리케이션의 환경(예: `staging`)<br>

   `DD_VERSION`
   : **값**: 애플리케이션의 버전입니다.<br>

3. {{< ui >}}Save{{< /ui >}}를 클릭합니다. 그런 다음 {{< ui >}}Configuration{{< /ui >}} → {{< ui >}}General settings{{< /ui >}} → {{< ui >}}Deployment slot settings{{< /ui >}}을 열고 `WEBSITE_PRIVATE_EXTENSIONS`을 슬롯 설정으로 표시합니다. 이렇게 하면 스왑 후에도 이 슬롯에 유지되며 프로덕션으로 전파되지 않습니다.

슬롯의 {{< ui >}}Overview{{< /ui >}} 페이지로 이동하여 {{< ui >}}Stop{{< /ui >}}을 클릭해 4. **슬롯을 중지합니다**.
   <div class="alert alert-danger">확장을 설치하기 전에 슬롯을 중지해야 합니다.</div>

5. {{< ui >}}Extensions{{< /ui >}}로 이동하여 런타임에 맞는 Datadog APM 확장을 추가합니다.

슬롯의 {{< ui >}}Overview{{< /ui >}} 페이지에서 {{< ui >}}Start{{< /ui >}}을 클릭하여 6. **슬롯을 시작합니다**.

7. **슬롯을 프로덕션으로 전환합니다.** 슬롯의 {{< ui >}}Overview{{< /ui >}} 페이지에서 {{< ui >}}Swap{{< /ui >}}을 클릭하고 `production`을 대상으로 선택하거나 다음을 실행합니다.

   ```shell
   az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
   ```
**확장은 전환 후에만 로드됩니다.** `WEBSITE_PRIVATE_EXTENSIONS=0`을 설정했기 때문에 런타임이 프라이빗 확장을 로드하지 않습니다. 프로덕션에는 `WEBSITE_PRIVATE_EXTENSIONS=0` 항목이 없어야 합니다. 프로덕션에서 확장을 로드하고 예상대로 데이터를 전송합니다.

[5]: https://portal.azure.com/
[6]: /ko/account_management/api-app-keys/
[7]: /ko/getting_started/site/

{{% /tab %}}
{{< /tabs >}}

## 사용자 지정 메트릭 {#custom-metrics}

Azure App Service 확장 프로그램에는 Datadog의 메트릭 집계 서비스인 [DogStatsD][dogstatsd] 인스턴스가 포함되어 있습니다. 이 확장 프로그램을 사용하면 Azure Function Apps에서 Datadog으로 사용자 지정 메트릭, 서비스 검사 및 이벤트를 직접 전송할 수 있습니다.

{{% aas-custom-metrics-dotnet %}}

**참고**: 트레이싱을 비활성화하고 사용자 지정 메트릭만 전송하려면 애플리케이션 구성에 다음 변수를 설정하세요.
  - `DD_TRACE_ENABLED`를 `false`로 설정합니다.
  - `DD_AAS_ENABLE_CUSTOM_METRICS`를 `true`로 설정합니다.

[사용자 지정 메트릭][5]에 대해 자세히 알아보세요.

## 로깅 {#logging}

### 애플리케이션 로깅 {#application-logging}

{{% aas-logging-dotnet %}}

### 로깅용 환경 변수 {#environment-variables-for-logging}

최적의 로그 수집을 위해 Azure App Service Application Settings에서 다음 환경 변수를 구성하세요.

| 변수 | 설명 | 예시 |
|----------|-------------|---------|
| `DD_SERVICE` | 애플리케이션의 서비스 이름 | `my-function-app` |
| `DD_ENV` | 애플리케이션의 환경 | `production`, `staging`, `development` |
| `DD_LOGS_INJECTION` | 트레이스-로그 상관관계 활성화 | `true` |

### 로깅 모범 사례 {#logging-best-practices}

- **트레이스 상관관계 활성화**: 로그와 트레이스를 연결하려면 `DD_LOGS_INJECTION=true`를 설정하세요.
- **적절한 서비스 이름 설정**: 로그가 올바른 서비스 이름으로 표시되도록 `DD_SERVICE`를 사용하세요.
- **구조적 로깅 사용**: 더 나은 로그 구문 분석을 위해 애플리케이션에 구조적 로깅을 구현하세요.

**참고**: 트레이스 ID 인젝션은 애플리케이션 내부에서 발생합니다. Azure 리소스 로그는 관리 평면에서 Azure에 의해 생성되므로 트레이스 ID를 포함하지 않습니다.

**코드 예시:**

ILogger를 사용하여 .NET 애플리케이션에서 로깅을 설정하는 방법의 예입니다.

```csharp
using Microsoft.Azure.Functions.Worker;
using Microsoft.Azure.Functions.Worker.Http;
using Microsoft.Extensions.Logging;
using System.Net;

public class HttpTrigger
{
    private readonly ILogger<HttpTrigger> _logger;

    public HttpTrigger(ILogger<HttpTrigger> logger)
    {
        _logger = logger;
    }

    [Function("HttpTrigger")]
    public HttpResponseData Run(
        [HttpTrigger(AuthorizationLevel.Anonymous, "get")] HttpRequestData req)
    {
        _logger.LogInformation("Processing request for {FunctionName}", "HttpTrigger");
        return req.CreateResponse(HttpStatusCode.OK);
    }
}
```

**Program.cs 구성**

```csharp
using Microsoft.Extensions.Hosting;

var host = new HostBuilder()
    .ConfigureFunctionsWorkerDefaults()
    .Build();

await host.RunAsync();
```

[Agentless 로깅][6]을 사용하도록 설정하면 .NET 트레이서가 추가 스토리지 구성이나 다른 파이프라인 없이 이러한 로그를 Datadog으로 직접 전송합니다. 추적 상관 관계를 포함하려면 `DD_LOGS_INJECTION=true` 값을 설정하세요.

## 프로그래밍 방식의 관리 {#programmatic-management}

Datadog은 앱별로 확장 프로그램을 설치하거나 업데이트하기 위한 PowerShell 스크립트를 제공합니다. 이 스크립트는 `DD_SERVICE` 및 `DD_ENV`와 같은 변수에 대한 구성을 처리할 수 있습니다. `-SlotName` 값이 제공되면 스크립트가 중지 및 설치 전에 `WEBSITE_PRIVATE_EXTENSIONS=0` 고정 슬롯 설정을 자동으로 적용합니다. 스크립트 기반 확장 프로그램 관리를 통해 [리소스 그룹별로 확장 프로그램을 일괄 업데이트](#powershell-resource-group)하고 [특정 버전의 사이트 확장 프로그램을 설치하도록 지정](#powershell-specific-version)할 수 있습니다. 또한 스크립트를 사용하여 CI/CD 파이프라인에 확장 프로그램을 프로그래밍 방식으로 추가하고, 이미 설치된 확장 프로그램을 검색하고 업데이트할 수 있습니다.

### 전제 조건 {#prerequisites}

- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) 또는 [Azure Cloud Shell](https://docs.microsoft.com/en-us/azure/cloud-shell/overview)
- Azure App Service [사용자 범위 자격 증명](https://docs.microsoft.com/en-us/azure/app-service/deploy-configure-credentials).

### 확장 프로그램 최초 설치 {#powershell-first-time}

설치 스크립트는 Azure Web App 또는 Azure Function App에 최신 버전의 확장 프로그램을 추가합니다. 이는 리소스 그룹 단위가 아닌 앱 단위로 수행됩니다.

1. Azure CLI 또는 Azure Cloud Shell을 엽니다.
2. 다음 명령을 사용하여 설치 스크립트를 다운로드합니다.

    ```
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. 다음 명령을 실행하고 필요에 따라 필수 및 선택적 인수를 전달합니다.

    ```
    .\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -DDSite <DATADOG_SITE> -DDEnv <DATADOG_ENV> -DDService <DATADOG_SERVICE> -DDVersion <DATADOG_VERSION> [-SlotName <SLOT_NAME>]
    ```

**참고**: 위 명령을 실행할 때 다음 인수가 필요합니다.

- `<USERNAME>`: Azure 사용자 범위 사용자 이름입니다.
- `<PASSWORD>`: Azure 사용자 범위 비밀번호입니다.
- `<SUBSCRIPTION_ID>`: Azure [구독 ID](https://docs.microsoft.com/en-us/azure/media-services/latest/setup-azure-subscription-how-to)입니다.
- `<RESOURCE_GROUP_NAME>`: Azure 리소스 그룹 이름입니다.
- `<SITE_NAME>`: 앱 이름입니다.
- `<DATADOG_API_KEY>`: [Datadog API 키](https://app.datadoghq.com/organization-settings/api-keys)입니다.

또한 `DATADOG_SITE`를 [Datadog 사이트][32]로 설정하세요. `DATADOG_SITE`의 기본값은 `datadoghq.com`입니다. 현재 사이트는 {{< region-param key="dd_site" code="true" >}}.

기본 앱 대신 배포 슬롯을 대상으로 지정하려면 `-SlotName <SLOT_NAME>`을 추가하세요. Azure Function Apps에서는 확장 프로그램 설치 실패를 방지하기 위해 `WEBSITE_PRIVATE_EXTENSIONS=0` 고정 슬롯 설정도 자동으로 적용됩니다.

스크립트가 완료되면 슬롯을 프로덕션으로 전환하세요.

```shell
az webapp deployment slot swap --resource-group <RESOURCE_GROUP_NAME> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**확장은 전환 후에만 로드됩니다.** `WEBSITE_PRIVATE_EXTENSIONS=0` 값을 설정했기 때문에 런타임이 프라이빗 확장을 로드하지 않습니다. 프로덕션에는 `WEBSITE_PRIVATE_EXTENSIONS=0` 항목이 없어야 합니다. 프로덕션에서 확장을 로드하고 예상대로 데이터를 전송합니다.

[32]: /ko/getting_started/site/

### 리소스 그룹의 확장 프로그램 업데이트 {#powershell-resource-group}

업데이트 스크립트는 전체 리소스 그룹에 적용됩니다. 이 스크립트는 확장 프로그램이 설치된 모든 앱을 업데이트합니다. Datadog 확장 프로그램이 설치되지 않은 앱에는 영향을 주지 않습니다.

1. Azure CLI 또는 Azure Cloud Shell을 엽니다.
2. 다음 명령을 실행하여 업데이트 스크립트를 다운로드합니다.

    ```
    $baseUri="https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension"; Invoke-WebRequest -Uri "$baseUri/update-all-site-extensions.ps1" -OutFile "update-all-site-extensions.ps1"; Invoke-WebRequest -Uri "$baseUri/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. 다음 명령을 실행합니다. 모든 인수는 필수입니다.

    ```
    .\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD>
    ```

### 특정 버전의 확장 프로그램 설치 {#powershell-specific-version}

Azure App Service UI에서는 특정 버전의 확장 프로그램을 설치할 수 없습니다. 설치 또는 업데이트 스크립트를 사용하면 특정 버전을 설치할 수 있습니다.

#### 단일 리소스에 특정 버전 설치 {#install-specific-version-on-a-single-resource}

단일 인스턴스에 특정 버전을 설치하려면 [확장 프로그램 최초 설치 지침](#powershell-first-time)을 따르고 설치 명령에 `-ExtensionVersion` 파라미터를 추가합니다.

```
.\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -ExtensionVersion <EXTENSION_VERSION>
```

`<EXTENSION_VERSION>`을 설치하려는 확장 프로그램 버전으로 바꿉니다. 예를 들어, `1.4.0`입니다.

#### 전체 리소스 그룹에 특정 버전 설치 {#install-specific-version-on-an-entire-resource-group}

리소스 그룹에 특정 버전을 설치하려면 [리소스 그룹의 확장 프로그램 업데이트 지침](#powershell-resource-group)을 따르고 설치 명령에 `-ExtensionVersion` 파라미터를 추가합니다.

```
.\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD> -ExtensionVersion <EXTENSION_VERSION>
```

`<EXTENSION_VERSION>`을 설치하려는 확장 프로그램 버전으로 바꿉니다. 예를 들어, `1.4.0`입니다.

## 문제 해결 {#troubleshooting}

### 'Could not execute MoveDirectory' 오류로 인한 확장 프로그램 설치 실패{#extension-install-fails-with-could-not-execute-movedirectory}

Azure Function Apps는 확장 프로그램 설치 중에 'Could not execute MoveDirectory' 오류로 실패할 수 있습니다. 이는 코드 배포 후 Functions 런타임이 `C:\home\SiteExtensions\`에 대한 파일 잠금을 유지하여 Kudu가 스테이징된 확장 프로그램을 제자리로 이동하지 못하게 하기 때문에 발생합니다.

해결 방법은 배포 슬롯에서 `WEBSITE_PRIVATE_EXTENSIONS=0` 값을 **고정 슬롯 설정**으로 지정하는 것입니다. `-SlotName` 옵션을 사용하여 PowerShell 스크립트를 실행하는 경우 해결 방법이 자동으로 적용됩니다. ARM 또는 Bicep을 사용하는 경우 확장 설치를 시도하기 전에 위 템플릿이 배포되었고 `WEBSITE_PRIVATE_EXTENSIONS` 설정이 슬롯에 있으며 고정되어 있는지 확인합니다.

설치 후 **슬롯을 프로덕션으로 전환합니다**. `WEBSITE_PRIVATE_EXTENSIONS=0`가 프라이빗 확장 로드를 방지하므로 확장이 슬롯 자체에서는 로드되지 않으며, 이는 예상된 동작입니다. 텔레메트리는 슬롯을 프로덕션으로 전환한 후 프로덕션에서 확장을 설치할 때만 시작됩니다.

**슬롯이 없는 경우(프로덕션에 직접 설치):** 설치 전에 Function App을 완전히 중지한 다음 설치 후 다시 시작합니다. 프로덕션에는 `WEBSITE_PRIVATE_EXTENSIONS=0`을 설정하지 마세요. 앱이 시작된 후 확장이 정상적으로 로드됩니다.

### APM 추적 미표시{#apm-traces-are-not-appearing}

1. 프로덕션 앱에서 `DD_SITE` 및 `DD_API_KEY` 설정이 올바른지 확인합니다.
2. 배포 슬롯을 통해 설치한 경우, 슬롯을 프로덕션으로 스왑했는지 확인하세요.
3. 프로덕션 앱을 완전히 중지했다가 다시 시작하세요.
4. 문제가 해결되지 않으면 확장을 제거하고 다시 설치한 다음 다시 스왑하세요.

도움이 더 필요하신가요? [Datadog 지원팀][4]에 문의하세요.

### 소규모 플랜에서 Function App이 시작되지 않거나 느리게 시작됨 {#function-app-fails-to-start-or-starts-slowly-on-a-small-plan}

Function App이 시작되지 않고 `Exceeded language worker restart retry count`를 로그에 기록한다면, 앱이 Functions 호스트의 고정된 60초 작업자 시작 제한을 초과했을 수 있습니다. 메시지에도 불구하고 재시도는 발생하지 않습니다. 

S1 또는 B1과 같은 1-vCPU Windows 플랜에서 확장은 Functions 호스트 시작에 약 15-20초를 추가하며, `DD_TRACE_DEBUG=true`은 약 15-20초를 추가로 더합니다. 이 오버헤드는 앱 자체의 시작 시간에 추가되는 것이므로, 이미 느리게 시작되는 앱은 제한을 초과할 가능성이 더 높습니다.

시작 시간을 줄이는 방법:

- S2와 같이 vCPU가 더 많은 플랜을 사용하세요. 이렇게 하면 확장이 추가하는 시간은 줄어들지만 `DD_TRACE_DEBUG=true`가 추가하는 시간은 줄어들지 않습니다.
- `DD_PROFILER_PROCESSES=dotnet.exe`를 사용하여 작업자만 추적하세요. 이 설정을 사용하면 Datadog은 Functions 호스트에서 스팬이나 런타임 메트릭을 수집하지 않습니다.
- 문제 해결을 위해 `DD_TRACE_DEBUG` 설정을 활성화했다면, 완료 후 `DD_TRACE_DEBUG=false` 설정을 적용하세요.

앱이 여전히 시작되지 않으면 [Datadog 지원][4]에 문의하세요.

### Function App이 정상적으로 시작되지만 트레이스나 메트릭을 보내지 않음 {#function-app-starts-normally-but-does-not-send-traces-or-metrics}

Azure 재시작, 확장/축소 또는 인스턴스 이동이 높은 메모리 및 CPU 부하 상태에서 발생하면 인스턴스 설정이 손실될 수 있습니다. `Exceeded language worker restart retry count` 실패와 달리 앱은 정상적으로 시작되지만 계측에 필요한 설정 없이 시작됩니다. 이는 Azure 확장 프로그램 설치 프로세스 내의 문제로, 일반적으로 프로세스 시작 60초 후에 발생합니다. 이 경우 Azure는 재시도하지 않으며 오류를 보고하지 않습니다.

이 문제가 발생했는지 확인하려면 Kudu의 `%HOME%\LogFiles\Transform`에서 변환 로그를 다운로드하세요. 파일은 인스턴스 및 시작 시간별로 이름이 지정됩니다. 완료된 로그의 마지막 줄은 `sandboxproc.exe complete successfully`입니다. 로그가 시작된 후 약 60초 뒤에 해당 줄 없이 끝난다면, 로그에 `Successful ... site extension transform`도 포함되어 있더라도 설정이 적용되지 않은 것입니다.

이러한 현상의 빈도를 줄이는 방법:

- 확장 프로그램 버전 3.58.000 이상으로 업그레이드하세요. 이 버전은 설치 단계를 단축하지만, CPU 부하가 높으면 여전히 시간 초과가 발생할 수 있습니다.
- 플랜을 확장하거나 CPU 집약적인 앱을 별도의 플랜으로 이동하세요.
- 실험적 앱 설정 `DD_AAS_DOTNET_ONE_STEP_XDT_ENABLED=true` 항목을 설정한 다음, 확장 프로그램 버전 3.58.000 이상을 제거하고 다시 설치하세요. 이 설정은 해당 단계를 더 단축합니다. **참고**: 이 설정은 다른 Azure 확장 프로그램이나 Azure의 기본 런타임 변경 사항과 잘 작동하지 않을 수 있으므로 실험적 상태로 유지됩니다.

앱이 이미 영향을 받은 경우, CPU 용량이 확보되었을 때 앱을 다시 시작하세요. 다시 시작하면 설정이 다시 적용됩니다. 영향을 받는 앱을 찾으려면 앱의 트레이스 메트릭이 0으로 떨어지는데 Azure는 여전히 트래픽을 보고하는 경우 알림을 보내는 [메트릭 모니터][7]를 만드세요.

앱이 여전히 트레이스를 보내지 않으면 [Datadog 지원][4]에 문의하세요.

[1]: /ko/serverless/azure_functions/
[2]: /ko/integrations/azure/
[3]: /ko/getting_started/site/
[4]: /ko/help
[5]: /ko/metrics/custom_metrics/
[6]: /ko/logs/log_collection/csharp/#agentless-logging-with-apm
[7]: /ko/monitors/types/metric/
[dogstatsd]: /extend/dogstatsd/