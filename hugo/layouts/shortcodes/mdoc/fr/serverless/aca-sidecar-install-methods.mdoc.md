<!--
ACA sidecar install methods (Datadog CLI, Terraform, Bicep, ARM template, Manual).
Includes the shared serverless-init image reference. No content_filters required.
-->

{% partial file="serverless/serverless-init-image.mdoc.md" /%}

{% tabs %}

{% tab label="Datadog CLI" %}

#### Localement {% #locally %}

Installez Datadog CLI :

```shell
npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-container-app
```

Installez [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli) et authentifiez-vous avec `az login`.

Pour configurer le sidecar Datadog pour vos applications, configurez le [site Datadog](/getting_started/site/) et la clé d'API Datadog, puis exécutez la commande `instrument` *après* votre déploiement normal :

```shell
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

Vous pouvez également instrumenter plusieurs applications en utilisant les ID de ressource complets :

```shell
datadog-ci container-app instrument \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-1>/providers/Microsoft.App/containerApps/<container-app-name-1>" \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-2>/providers/Microsoft.App/containerApps/<container-app-name-2>"
```

##### Azure Cloud Shell {% #azure-cloud-shell %}

Pour utiliser Datadog CLI dans [Azure Cloud Shell](https://portal.azure.com/#cloudshell/), ouvrez un cloud shell, définissez votre clé d'API et votre site Datadog dans les variables d'environnement `DD_API_KEY` et `DD_SITE`, et utilisez `npx` pour exécuter la CLI directement.

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx @datadog/datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

Des paramètres supplémentaires sont disponibles dans la [documentation de la CLI](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app#arguments).

{% /tab %}

{% tab label="Terraform" %}

Le [module Terraform Datadog pour Container Apps](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) encapsule la ressource [`azurerm_container_app`](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_app) et configure automatiquement votre Azure Container App pour Datadog Serverless Monitoring en ajoutant les variables d'environnement requises et le sidecar serverless-init.

Si vous n'avez pas encore configuré Terraform, [installez Terraform](https://developer.hashicorp.com/terraform/install), créez un nouveau répertoire et créez un fichier appelé `main.tf`.

Ensuite, ajoutez ce qui suit à votre configuration Terraform, en la mettant à jour si nécessaire selon vos besoins :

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

Enfin, exécutez `terraform apply` et suivez les instructions.

Le [module Datadog Container App](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) déploie uniquement la ressource Container App, vous devez donc construire et publier votre conteneur séparément.

Consultez la section [Variables d'environnement](#environment-variables) pour plus d'informations sur les options de configuration disponibles via le `env`.

Assurez-vous que le port du conteneur pour le conteneur principal correspond à celui exposé dans votre Dockerfile/service.

Si ce n'est pas déjà fait, initialisez votre projet Terraform :

```shell
terraform init
```

Pour déployer votre application, exécutez :

```shell
terraform apply
```

{% /tab %}

{% tab label="Bicep" %}

Mettez à jour votre fichier Bicep Container App existant pour inclure les Datadog App Settings et le sidecar nécessaires, comme suit :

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

Redéployez votre modèle mis à jour :

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

Consultez l'onglet **Manual** pour obtenir les descriptions de toutes les variables d'environnement.

{% /tab %}

{% tab label="Modèle ARM" %}

Mettez à jour votre modèle ARM Container App existant pour inclure les Datadog App Settings et le sidecar nécessaires, comme suit :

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

Redéployez votre modèle mis à jour :

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

Consultez l'onglet **Manual** pour obtenir les descriptions de toutes les variables d'environnement.

{% /tab %}

{% tab label="Manual" %}

#### Variables d'environnement de l'application {% #application-environment-variables %}

Comme Azure Container Apps est basé sur Kubernetes, vous ne pouvez pas partager de variables d'environnement entre les conteneurs.

| Nom | Description |
| ---- | ----------- |
| `DD_SERVICE` | Comment vous souhaitez taguer votre service. Par exemple, `sidecar-azure`. |
| `DD_ENV` | Comment vous souhaitez taguer votre environnement. Par exemple, `prod`. |
| `DD_VERSION` | Comment vous souhaitez taguer votre version d'application. |

#### Conteneur sidecar {% #sidecar-container %}

1. Dans le portail Azure, accédez à **Application** > **Revisions and replicas**. Sélectionnez **Create new revision**.
2. Dans l'onglet **Container**, sous **Container image**, sélectionnez **Add**. Choisissez **App container**.
3. Dans le formulaire **Add a container**, fournissez les éléments suivants :
   - **Name** : `datadog`
   - **Image source** : Docker Hub or other registries
   - **Image type** : `Public`
   - **Registry login server** : `datadoghq.azurecr.io`
   - **Image and tag** : `serverless-init:<YOUR_TAG>`
   - Définissez l'allocation des ressources de votre conteneur en fonction de votre utilisation.
4. Ajoutez un montage de volume en utilisant [un stockage à portée de réplica](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage). Utilisez le type Ephemeral storage lors de la création de votre volume. Assurez-vous que le nom et le chemin de montage correspondent au montage que vous avez configuré dans le conteneur d'application.
5. Définissez les variables d'environnement dans le tableau suivant :

##### Variables d'environnement du sidecar {% #sidecar-environment-variables %}

| Nom | Description |
| ---- | ----------- |
| `DD_AZURE_SUBSCRIPTION_ID` | **Requis**. Votre ID d'abonnement Azure. |
| `DD_AZURE_RESOURCE_GROUP` | **Requis**. Votre groupe de ressources Azure. |
| `DD_API_KEY` | **Requis**. Votre [clé d'API Datadog](https://app.datadoghq.com/organization-settings/api-keys). |
| `DD_SITE`  | Votre [site Datadog](/getting_started/site/). Par exemple, `datadoghq.com`. |
| `DD_SERVICE` | Comment vous souhaitez taguer votre service. Par exemple, `sidecar-azure`. |
| `DD_ENV` | Comment vous souhaitez taguer votre environnement. Par exemple, `prod`. |
| `DD_VERSION` | Comment vous souhaitez taguer votre version d'application. |
| `DD_SERVERLESS_LOG_PATH` | Si vous utilisez l'agent pour la collecte de logs, l'endroit où vous écrivez vos logs. Par exemple, `/LogFiles/*.log`. Cela doit correspondre au chemin de journalisation configuré dans votre conteneur d'application. |

#### Journalisation {% #logging %}

Si vous utilisez le Datadog Agent pour la collecte de logs, ajoutez un montage de volume au conteneur sidecar *et* à vos conteneurs d'application en utilisant [un stockage à portée de réplica](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage). Utilisez le type **Ephemeral storage** lors de la création de votre volume. Les exemples sur cette page utilisent le nom de volume `logs` et le chemin de montage `/LogFiles`.

{% img src="serverless/azure_container_apps/aca-volume-mount.png" alt="Ajout d'un montage de volume à un conteneur dans Azure" style="width:60%;" /%}

{% /tab %}

{% /tabs %}
