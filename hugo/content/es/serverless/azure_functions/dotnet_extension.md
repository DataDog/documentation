---
title: Extensión de APM de .NET para Azure Functions
---
## Descripción general {#overview}

La extensión de APM de .NET de Datadog proporciona rastreo de APM completo para Azure Functions de .NET que se ejecutan en Windows con un plan Dedicated (App Service) o Premium.

**Requisitos**
- Tiempo de ejecución de .NET
- SO Windows
- Plan de alojamiento Dedicated (App Service) o Premium
- Una ranura de implementación (altamente recomendada; necesaria para instalaciones y actualizaciones confiables)

Para todas las demás configuraciones de Azure Functions (diferente tiempo de ejecución, SO o plan de alojamiento), utilice la [capa de compatibilidad Serverless][1].

Si aún no lo ha hecho, configure primero la [integración de Datadog-Azure][2].

## Instalación {#installation}

<div class="alert alert-warning">Tanto la instalación inicial como las actualizaciones requieren que la aplicación esté completamente detenida. Si está utilizando una ranura de implementación, instale la extensión en esa ranura y luego intercámbiela con la de producción. <code>WEBSITE_PRIVATE_EXTENSIONS=0</code> es necesario en la ranura para evitar errores de MoveDirectory, pero también evita que el tiempo de ejecución cargue extensiones privadas. La extensión se activará después de que intercambie la ranura con la de producción. No establezca <code>WEBSITE_PRIVATE_EXTENSIONS=0</code> en producción.</div>

{{< tabs >}}
{{% tab "Bicep" %}}

Utilice la [plantilla de Bicep de la ranura de Function App](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.bicep):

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

Implemente:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.bicep
```

**Nota:** El recurso `slotConfigNames` reemplaza por completo la lista de configuraciones persistentes, por lo que debe incluir todas las configuraciones existentes de la aplicación en la ranura en la matriz `appSettings`. Proporcione en `existingStickyAppSettingNames` los nombres de las configuraciones persistentes existentes de la ranura o proporcione `[]` si se trata de una aplicación nueva. Cualquier nombre omitido en `existingStickyAppSettingNames` dejará de ser persistente.

Una vez completada la implementación, intercambie la ranura con la de producción:

```shell
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**La extensión solo se carga después del intercambio.** Debido a que configuramos `WEBSITE_PRIVATE_EXTENSIONS=0`, el tiempo de ejecución no carga extensiones privadas. El entorno de producción no debe tener `WEBSITE_PRIVATE_EXTENSIONS=0`. El entorno de producción cargará la extensión y enviará datos según lo previsto.

{{% /tab %}}
{{% tab "Plantilla ARM" %}}

Utilice la [plantilla ARM de la ranura de Function App](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.json):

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

Implemente:

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.json
```

**Nota:** El recurso `slotConfigNames` reemplaza por completo la lista de configuraciones persistentes, por lo que debe incluir todas las configuraciones existentes de la aplicación en la ranura en la matriz `appSettings`. Proporcione en `existingStickyAppSettingNames` los nombres de las configuraciones persistentes existentes de la ranura o proporcione `[]` si se trata de una aplicación nueva. Cualquier nombre omitido en `existingStickyAppSettingNames` dejará de estar marcado como persistente.

Una vez completada la implementación, intercambie la ranura con la de producción:

```bash
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**La extensión solo se carga después del intercambio.** Debido a que configuramos `WEBSITE_PRIVATE_EXTENSIONS=0`, el tiempo de ejecución no carga extensiones privadas. El entorno de producción no debe tener `WEBSITE_PRIVATE_EXTENSIONS=0`. El entorno de producción cargará la extensión y enviará datos según lo previsto.

{{% /tab %}}
{{% tab "Manual" %}}

1. En el [Portal de Azure][5], vaya a su Function App y abra {{< ui >}}Deployment slots{{< /ui >}}. Seleccione su ranura de implementación.

2. En la ranura, abra {{< ui >}}Configuration{{< /ui >}} y agregue las siguientes configuraciones de la aplicación:

   `WEBSITE_PRIVATE_EXTENSIONS`
   : **Valor**: `0`<br>
   Evita que el tiempo de ejecución de Functions mantenga bloqueos de archivos en `C:\home\SiteExtensions\` durante la instalación de la extensión. Debe marcarse como {{< ui >}}Deployment slot setting{{< /ui >}} (persistente) en el paso 3.<br>

   `DD_API_KEY`
   : **Valor**: Su [clave de API de Datadog][6].<br>

   `DD_SITE`
   : **Valor**: Su [sitio de Datadog][7]. Se establece de forma predeterminada en `datadoghq.com`.<br>

   `DD_SERVICE`
   : **Valor**: El nombre del servicio de su aplicación.<br>

   `DD_ENV`
   : **Valor**: El entorno de su aplicación (por ejemplo, `staging`).<br>

   `DD_VERSION`
   : **Valor**: La versión de su aplicación.<br>

3. Haga clic en {{< ui >}}Save{{< /ui >}}. Luego abra {{< ui >}}Configuration{{< /ui >}} → {{< ui >}}General settings{{< /ui >}} → {{< ui >}}Deployment slot settings{{< /ui >}} y marque `WEBSITE_PRIVATE_EXTENSIONS` como una configuración de ranura. Esto asegura que permanezca en esta ranura después de los intercambios y nunca se propague a producción.

4. **Detenga la ranura**: vaya a la página {{< ui >}}Overview{{< /ui >}} de la ranura y haga clic en {{< ui >}}Stop{{< /ui >}}.
   <div class="alert alert-danger">Debe detener la ranura antes de instalar la extensión.</div>

5. Vaya a {{< ui >}}Extensions{{< /ui >}} y agregue la extensión Datadog APM para su tiempo de ejecución.

6. **Inicie la ranura** haciendo clic en {{< ui >}}Start{{< /ui >}} en la página {{< ui >}}Overview{{< /ui >}} de la ranura.

7. **Intercambie la ranura con la de producción.** En la página {{< ui >}}Overview{{< /ui >}} de la ranura, haga clic en {{< ui >}}Swap{{< /ui >}} y seleccione `production` como destino, o ejecute:

   ```shell
   az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
   ```
**La extensión solo se carga después del intercambio.** Debido a que configuramos `WEBSITE_PRIVATE_EXTENSIONS=0`, el tiempo de ejecución no carga extensiones privadas. El entorno de producción no debe tener `WEBSITE_PRIVATE_EXTENSIONS=0`. El entorno de producción cargará la extensión y enviará datos según lo previsto.

[5]: https://portal.azure.com/
[6]: /es/account_management/api-app-keys/
[7]: /es/getting_started/site/

{{% /tab %}}
{{< /tabs >}}

## Métricas personalizadas {#custom-metrics}

La extensión de Azure App Service incluye una instancia de [DogStatsD][dogstatsd], el servicio de agregación de métricas de Datadog. Esto le permite enviar métricas personalizadas, comprobaciones de servicio y eventos directamente a Datadog desde Azure Function Apps con la extensión.

{{% aas-custom-metrics-dotnet %}}

**Nota**: Para enviar solo métricas personalizadas (mientras deshabilita el rastreo), establezca las siguientes variables en la configuración de su aplicación:
  - Establezca `DD_TRACE_ENABLED` en `false`.
  - Establezca `DD_AAS_ENABLE_CUSTOM_METRICS` en `true`.

Más información sobre [métricas personalizadas][5].

## Registro {#logging}

### Registro de aplicaciones {#application-logging}

{{% aas-logging-dotnet %}}

### Variables de entorno para el registro {#environment-variables-for-logging}

Configure estas variables de entorno en la Configuración de la aplicación de Azure App Service para una recopilación de registros óptima:

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `DD_SERVICE` | El nombre del servicio de su aplicación | `my-function-app` |
| `DD_ENV` | El entorno de su aplicación | `production`, `staging`, `development` |
| `DD_LOGS_INJECTION` | Habilitar la correlación de registros de traza | `true` |

### Prácticas recomendadas de registro {#logging-best-practices}

- **Habilitar la correlación de traza**: Establezca `DD_LOGS_INJECTION=true` para correlacionar registros con trazas
- **Establecer nombres de servicio adecuados**: Use `DD_SERVICE` para asegurarse de que los registros aparezcan con el nombre de servicio correcto
- **Usar registro estructurado**: Implemente el registro estructurado en su aplicación para un mejor parseo de registros

**Nota**: La inyección de ID de traza ocurre dentro de su aplicación. Los registros de recursos de Azure son generados por Azure en el plano de administración y, por lo tanto, no incluyen el ID de traza.

**Ejemplo de código**

Un ejemplo de cómo configurar el registro en una aplicación .NET usando ILogger:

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

**Configuración de Program.cs**

```csharp
using Microsoft.Extensions.Hosting;

var host = new HostBuilder()
    .ConfigureFunctionsWorkerDefaults()
    .Build();

await host.RunAsync();
```

Con el [registro Agentless][6] habilitado, el rastreador de .NET envía estos registros directamente a Datadog sin necesidad de configuración de almacenamiento u otras canalizaciones. Configure `DD_LOGS_INJECTION=true` para incluir la correlación de trazas.

## Administración programática {#programmatic-management}

Datadog proporciona un script de PowerShell para instalar o actualizar la extensión por aplicación. Este script puede manejar la configuración de variables como `DD_SERVICE` y `DD_ENV`. Cuando se proporciona `-SlotName`, el script aplica automáticamente la configuración persistente de la ranura `WEBSITE_PRIVATE_EXTENSIONS=0` antes de detener la aplicación e instalar la extensión. La administración de extensiones mediante scripts le permite [actualizar extensiones de forma masiva por grupo de recursos](#powershell-resource-group) y [designar la instalación de versiones específicas de la extensión de sitio](#powershell-specific-version). También puede usar scripts para agregar la extensión mediante programación en canalizaciones de CI/CD, así como para descubrir y actualizar extensiones que ya están instaladas.

### Requisitos previos {#prerequisites}

- La [CLI de Azure](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) o [Azure Cloud Shell](https://docs.microsoft.com/en-us/azure/cloud-shell/overview).
- Azure App Service[credenciales de ámbito de usuario](https://docs.microsoft.com/en-us/azure/app-service/deploy-configure-credentials).

### Instalación de la extensión por primera vez {#powershell-first-time}

El script de instalación agrega la versión más reciente de la extensión a una Azure Web App o Azure Function App. Esto ocurre por aplicación, en lugar de a nivel de grupo de recursos.

1. Abra Azure CLI o Azure Cloud Shell.
2. Descargue el script de instalación mediante el siguiente comando:

    ```
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. Ejecute el siguiente comando, pasando los argumentos obligatorios y opcionales según sea necesario.

    ```
    .\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -DDSite <DATADOG_SITE> -DDEnv <DATADOG_ENV> -DDService <DATADOG_SERVICE> -DDVersion <DATADOG_VERSION> [-SlotName <SLOT_NAME>]
    ```

**Nota**: Los siguientes argumentos son obligatorios para el comando anterior:

- `<USERNAME>`: Su nombre de usuario de contexto de usuario de Azure.
- `<PASSWORD>`: Su contraseña de contexto de usuario de Azure.
- `<SUBSCRIPTION_ID>`: Su [ID de suscripción](https://docs.microsoft.com/en-us/azure/media-services/latest/setup-azure-subscription-how-to) de Azure.
- `<RESOURCE_GROUP_NAME>`: El nombre de su grupo de recursos de Azure.
- `<SITE_NAME>`: El nombre de su aplicación.
- `<DATADOG_API_KEY>`: Su [clave de API de Datadog](https://app.datadoghq.com/organization-settings/api-keys).

Además, establezca `DATADOG_SITE` en su [sitio de Datadog][32]. `DATADOG_SITE` se establece de forma predeterminada en `datadoghq.com`. Su sitio es: {{< region-param key="dd_site" code="true" >}}.

Para apuntar a una ranura de implementación en lugar de a la aplicación principal, agregue `-SlotName <SLOT_NAME>`. En Azure Function Apps, esto también aplica automáticamente la configuración de ranura fija `WEBSITE_PRIVATE_EXTENSIONS=0` para evitar errores de instalación de la extensión.

Después de que finalice el script, intercambie la ranura con la de producción:

```shell
az webapp deployment slot swap --resource-group <RESOURCE_GROUP_NAME> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**La extensión solo se carga después del intercambio.** Debido a que configuramos `WEBSITE_PRIVATE_EXTENSIONS=0`, el tiempo de ejecución no carga extensiones privadas. El entorno de producción no debe tener `WEBSITE_PRIVATE_EXTENSIONS=0`. El entorno de producción cargará la extensión y enviará datos según lo previsto.

[32]: /es/getting_started/site/

### Actualización de la extensión para un grupo de recursos {#powershell-resource-group}

El script de actualización se aplica a todo un grupo de recursos. Este script actualiza todas las aplicaciones que tienen la extensión instalada. Las aplicaciones que no tienen instalada la extensión de Datadog no se ven afectadas.

1. Abra Azure CLI o Azure Cloud Shell.
2. Descargue el script de actualización mediante el siguiente comando:

    ```
    $baseUri="https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension"; Invoke-WebRequest -Uri "$baseUri/update-all-site-extensions.ps1" -OutFile "update-all-site-extensions.ps1"; Invoke-WebRequest -Uri "$baseUri/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. Ejecute el siguiente comando. Todos los argumentos son obligatorios.

    ```
    .\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD>
    ```

### Instale una versión específica de la extensión {#powershell-specific-version}

La interfaz de usuario de Azure App Service no admite la capacidad de instalar una versión específica de una extensión. Puede hacerlo con el script de instalación o actualización.

#### Instalar una versión específica en un solo recurso {#install-specific-version-on-a-single-resource}

Para instalar una versión específica en una sola instancia, siga las [instrucciones para instalar la extensión por primera vez](#powershell-first-time) y agregue el parámetro `-ExtensionVersion` al comando de instalación.

```
.\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -ExtensionVersion <EXTENSION_VERSION>
```

Reemplace `<EXTENSION_VERSION>` con la versión de la extensión que desea instalar. Por ejemplo, `1.4.0`.

#### Instalar una versión específica en todo un grupo de recursos {#install-specific-version-on-an-entire-resource-group}

Para instalar una versión específica para un grupo de recursos, siga las [instrucciones para actualizar la extensión para un grupo de recursos](#powershell-resource-group) y agregue el parámetro `-ExtensionVersion` al comando de instalación.

```
.\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD> -ExtensionVersion <EXTENSION_VERSION>
```

Reemplace `<EXTENSION_VERSION>` con la versión de la extensión que desea instalar. Por ejemplo, `1.4.0`.

## Solución de problemas {#troubleshooting}

### La instalación de la extensión falla con "Could not execute MoveDirectory" {#extension-install-fails-with-could-not-execute-movedirectory}

Las Azure Function Apps pueden fallar con un error "Could not execute MoveDirectory" durante la instalación de la extensión. Esto sucede porque el tiempo de ejecución de Functions mantiene bloqueos de archivos en `C:\home\SiteExtensions\` después de una implementación de código, lo que impide que Kudu mueva la extensión preparada a su lugar.

La solución es establecer `WEBSITE_PRIVATE_EXTENSIONS=0` como una **configuración persistente de ranura** en la ranura de implementación. Si está utilizando el script de PowerShell con `-SlotName`, la solución alternativa se aplica automáticamente. Si está utilizando ARM o Bicep, confirme que las plantillas anteriores estén implementadas antes de intentar la instalación de la extensión y que la configuración `WEBSITE_PRIVATE_EXTENSIONS` esté presente y sea persistente en su ranura.

Después de la instalación, **intercambie la ranura con la de producción**. La extensión no se cargará en la ranura en sí porque `WEBSITE_PRIVATE_EXTENSIONS=0` impide la carga de extensiones privadas; esto es lo esperado. La telemetría solo comienza después del intercambio, cuando se instala la extensión en producción.

**Sin una ranura (instalaciones directas en producción):** Detenga completamente la Function App antes de instalar la extensión y luego iníciela. No configure `WEBSITE_PRIVATE_EXTENSIONS=0` en producción: la extensión se carga normalmente después de que se inicia la aplicación.

### Las trazas de APM no aparecen {#apm-traces-are-not-appearing}

1. Verifique que `DD_SITE` y `DD_API_KEY` estén configurados correctamente en la aplicación de producción.
2. Si realizó la instalación a través de una ranura de implementación, confirme que intercambió la ranura con producción.
3. Detenga por completo la aplicación de producción y vuelva a iniciarla.
4. Si el problema persiste, desinstale y reinstale la extensión; luego, vuelva a intercambiar la ranura con producción.

¿Aún necesita ayuda? Comuníquese con el [soporte de Datadog][4].

### Function App no se inicia o tarda en iniciarse en un plan pequeño {#function-app-fails-to-start-or-starts-slowly-on-a-small-plan}

Si su Function App no inicia y registra `Exceeded language worker restart retry count`, es posible que la aplicación haya excedido el límite fijo de 60 segundos para el inicio del worker del servidor de Functions. A pesar del mensaje, no se realizan reintentos. 

En planes de Windows de 1 vCPU, como S1 o B1, la extensión añade aproximadamente entre 15 y 20 segundos al inicio del servidor de Functions, y `DD_TRACE_DEBUG=true` añade aproximadamente entre 15 y 20 segundos más. Esta sobrecarga se suma al tiempo de inicio de su aplicación, por lo que las aplicaciones que ya inician lentamente tienen más probabilidades de exceder el límite.

Para reducir el tiempo de inicio:

- Utilice un plan con más vCPU, como S2. Esto reduce el tiempo que añade la extensión, pero no el tiempo que añade `DD_TRACE_DEBUG=true`.
- Rastree solo el worker con `DD_PROFILER_PROCESSES=dotnet.exe`. Con esta configuración, Datadog no recopila spans ni métricas de tiempo de ejecución del servidor de Functions.
- Si habilitó `DD_TRACE_DEBUG` para la solución de problemas, configure `DD_TRACE_DEBUG=false` cuando haya terminado.

Si la aplicación aún no inicia, comuníquese con el [soporte de Datadog][4].

### Function App inicia normalmente, pero no envía trazas ni métricas {#function-app-starts-normally-but-does-not-send-traces-or-metrics}

Un reinicio de Azure, un escalado hacia arriba o hacia abajo, o un traslado de instancia a veces pueden provocar la pérdida de la configuración de la instancia si ocurren bajo una alta presión de memoria y CPU. A diferencia del error `Exceeded language worker restart retry count`, la aplicación inicia normalmente, pero sin la configuración que necesita la instrumentación. Se trata de un problema del proceso de instalación de la extensión de Azure que generalmente ocurre 60 segundos después de iniciado el proceso. Azure no reintenta ni informa de un error en este caso.

Para verificar si esto sucedió, descargue los registros de transformación desde `%HOME%\LogFiles\Transform` en Kudu. Los archivos se nombran por instancia y hora de inicio. Un registro completado termina con `sandboxproc.exe complete successfully`. Si un registro termina unos 60 segundos después de comenzar sin esa línea, la configuración no se aplicó, incluso si el registro incluye `Successful ... site extension transform`.

Para reducir la frecuencia con la que esto sucede:

- Actualice a la versión de extensión 3.58.000 o posterior. Esta versión acorta el paso de instalación, pero este aún puede exceder el tiempo de espera bajo una carga de CPU elevada.
- Aumente la escala del plan o mueva las aplicaciones que consumen mucha CPU a un plan separado.
- Configure el App Setting experimental `DD_AAS_DOTNET_ONE_STEP_XDT_ENABLED=true`; luego, desinstale y vuelva a instalar la versión 3.58.000 o posterior de la extensión. Esta configuración acorta el paso aún más. **Nota**: Es posible que esta configuración no funcione bien con otras extensiones de Azure o con cambios en los entornos de ejecución subyacentes de Azure, por lo que sigue siendo experimental.

Si una aplicación ya está afectada, reiníciela cuando haya capacidad de CPU disponible. Un reinicio aplica la configuración nuevamente. Para encontrar aplicaciones afectadas, cree un [monitor de métricas][7] que alerte cuando las métricas de traza de una aplicación caigan a cero pero Azure aún informe tráfico.

Si la aplicación aún no envía trazas, comuníquese con el [soporte de Datadog][4].

[1]: /es/serverless/azure_functions/
[2]: /es/integrations/azure/
[3]: /es/getting_started/site/
[4]: /es/help
[5]: /es/metrics/custom_metrics/
[6]: /es/logs/log_collection/csharp/#agentless-logging-with-apm
[7]: /es/monitors/types/metric/
[dogstatsd]: /extend/dogstatsd/