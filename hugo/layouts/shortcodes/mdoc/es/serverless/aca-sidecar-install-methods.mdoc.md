<!--
ACA sidecar install methods (Datadog CLI, Terraform, Bicep, ARM template, Manual).
Includes the shared serverless-init image reference. No content_filters required.
-->

{% partial file="serverless/serverless-init-image.mdoc.md" /%}

{% tabs %}

{% tab label="Datadog CLI" %}

#### Localmente {% #locally %}

Instale Datadog CLI:

```shell
npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-container-app
```

Instale [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli) y autentíquese con `az login`.

Para configurar el sidecar de Datadog para sus aplicaciones, configure el [sitio de Datadog](/getting_started/site/) y la clave de API de Datadog, y ejecute el comando `instrument` *después* de su implementación normal:

```shell
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

También puede instrumentar varias aplicaciones utilizando los ID de recurso completos:

```shell
datadog-ci container-app instrument \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-1>/providers/Microsoft.App/containerApps/<container-app-name-1>" \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-2>/providers/Microsoft.App/containerApps/<container-app-name-2>"
```

##### Azure Cloud Shell {% #azure-cloud-shell %}

Para usar Datadog CLI en [Azure Cloud Shell](https://portal.azure.com/#cloudshell/), abra un cloud shell, establezca su clave de API y sitio en las variables de entorno `DD_API_KEY` y `DD_SITE`, y use `npx` para ejecutar la CLI directamente.

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx @datadog/datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

Puede encontrar parámetros adicionales en la [documentación de la CLI](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app#arguments).

{% /tab %}

{% tab label="Terraform" %}

El [módulo de Terraform de Datadog para Container Apps](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) envuelve el recurso [`azurerm_container_app`](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_app) y configura automáticamente su Azure Container App para Datadog Serverless Monitoring agregando las variables de entorno requeridas y el sidecar serverless-init.

Si aún no tiene configurado Terraform, [instale Terraform](https://developer.hashicorp.com/terraform/install), cree un nuevo directorio y cree un archivo llamado `main.tf`.

Luego, agregue lo siguiente a su configuración de Terraform, actualizándolo según sea necesario según sus necesidades:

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

Finalmente, ejecute `terraform apply` y siga las instrucciones.

El [módulo de Datadog Container App](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) solo implementa el recurso Container App, por lo que debe compilar y subir su contenedor por separado.

Consulte la sección [Variables de entorno](#environment-variables) para obtener más información sobre las opciones de configuración disponibles a través del `env`.

Asegúrese de que el puerto del contenedor para el contenedor principal coincida con el expuesto en su Dockerfile/servicio.

Si aún no lo ha hecho, inicialice su proyecto de Terraform:

```shell
terraform init
```

Para implementar su aplicación, ejecute:

```shell
terraform apply
```

{% /tab %}

{% tab label="Bicep" %}

Actualice su archivo Bicep existente de Container App para incluir los Datadog App Settings y el sidecar necesarios, de la siguiente manera:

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

Vuelva a implementar su plantilla actualizada:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

Consulte la pestaña **Manual** para ver las descripciones de todas las variables de entorno.

{% /tab %}

{% tab label="Plantilla ARM" %}

Actualice su plantilla ARM de Container App existente para incluir los Datadog App Settings y el sidecar necesarios, de la siguiente manera:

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

Vuelva a implementar su plantilla actualizada:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

Consulte la pestaña **Manual** para ver las descripciones de todas las variables de entorno.

{% /tab %}

{% tab label="Manual" %}

#### Variables de entorno de la aplicación {% #application-environment-variables %}

Debido a que Azure Container Apps está construido sobre Kubernetes, no puede compartir variables de entorno entre contenedores.

| Nombre | Descripción |
| ---- | ----------- |
| `DD_SERVICE` | Cómo desea etiquetar su servicio. Por ejemplo, `sidecar-azure`. |
| `DD_ENV` | Cómo desea etiquetar su entorno. Por ejemplo, `prod`. |
| `DD_VERSION` | Cómo desea etiquetar la versión de su aplicación. |

#### Contenedor sidecar {% #sidecar-container %}

1. En Azure Portal, navegue a **Application** > **Revisions and replicas**. Seleccione **Create new revision**.
2. En la pestaña **Container**, en **Container image**, seleccione **Add**. Elija **App container**.
3. En el formulario **Add a container**, proporcione lo siguiente:
   - **Name**: `datadog`
   - **Image source**: Docker Hub u otros registros
   - **Image type**: `Public`
   - **Registry login server**: `datadoghq.azurecr.io`
   - **Image and tag**: `serverless-init:<YOUR_TAG>`
   - Defina la asignación de recursos de su contenedor según su uso.
4. Agregue un montaje de volumen usando [almacenamiento con ámbito de réplica](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage). Use el tipo "Ephemeral storage" al crear su volumen. Asegúrese de que el nombre y la ruta de montaje coincidan con el montaje que configuró en el contenedor de la aplicación.
5. Establezca las variables de entorno en la siguiente tabla:

##### Variables de entorno del sidecar {% #sidecar-environment-variables %}

| Nombre | Descripción |
| ---- | ----------- |
| `DD_AZURE_SUBSCRIPTION_ID` | **Obligatorio**. Su ID de suscripción de Azure. |
| `DD_AZURE_RESOURCE_GROUP` | **Obligatorio**. Su grupo de recursos de Azure. |
| `DD_API_KEY` | **Obligatorio**. Su [clave de API de Datadog](https://app.datadoghq.com/organization-settings/api-keys). |
| `DD_SITE`  | Su [sitio de Datadog](/getting_started/site/). Por ejemplo, `datadoghq.com`. |
| `DD_SERVICE` | Cómo desea etiquetar su servicio. Por ejemplo, `sidecar-azure`. |
| `DD_ENV` | Cómo desea etiquetar su entorno. Por ejemplo, `prod`. |
| `DD_VERSION` | Cómo desea etiquetar la versión de su aplicación. |
| `DD_SERVERLESS_LOG_PATH` | Si utiliza el agente para la recopilación de registros, dónde escribe sus registros. Por ejemplo, `/LogFiles/*.log`. Esto debe coincidir con la ruta de registro configurada en el contenedor de su aplicación. |

#### Registro {% #logging %}

Si utiliza el Datadog Agent para la recopilación de registros, añada un montaje de volumen al contenedor sidecar *y* a los contenedores de su aplicación utilizando [almacenamiento con ámbito de réplica](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage). Use el tipo **Ephemeral storage** al crear su volumen. Los ejemplos en esta página utilizan el nombre de volumen `logs` y la ruta de montaje `/LogFiles`.

{% img src="serverless/azure_container_apps/aca-volume-mount.png" alt="Agregar un montaje de volumen a un contenedor en Azure" style="width:60%;" /%}

{% /tab %}

{% /tabs %}
