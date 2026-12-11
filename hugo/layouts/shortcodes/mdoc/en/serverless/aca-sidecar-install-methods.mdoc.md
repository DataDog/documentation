<!--
ACA sidecar install methods (Datadog CLI, Terraform, Bicep, ARM template, Manual).
Includes the shared serverless-init image reference.

Pages using this partial must declare these filters:

content_filters:
  - trait_id: prog_lang
    option_group_id: aca_runtime_options
-->

{% partial file="serverless/serverless-init-image.mdoc.md" /%}

{% tabs %}

{% tab label="Datadog CLI" %}

Use the latest [Datadog CLI](https://github.com/DataDog/datadog-ci#how-to-install-the-cli) from a shell authenticated with Azure (such as [Azure Cloud Shell](https://portal.azure.com/#cloudshell/) or locally after running `az login` with the [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli)).

{% if equals($prog_lang, "go") %}
Run the command *after* your normal deployment to configure the sidecar container:

```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
npx -y @datadog/datadog-ci@latest container-app instrument \
  -s <AZURE-SUBSCRIPTION-ID> \
  -g <AZURE-RESOURCE-GROUP-NAME> \
  -n <CONTAINER-APP-NAME>
```
{% /if %}
{% if includes($prog_lang, ["python", "node_js", "java", "dot_net", "ruby", "php"]) %}
Run the following command *after* your normal deployment to configure the sidecar container and install the Datadog SDK with Single Step Instrumentation (Preview):
{% /if %}
{% if equals($prog_lang, "python") %}
```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
npx -y @datadog/datadog-ci@latest container-app instrument \
  -s <AZURE-SUBSCRIPTION-ID> \
  -g <AZURE-RESOURCE-GROUP-NAME> \
  -n <CONTAINER-APP-NAME> \
  --tracing inject --language python
```
{% /if %}
{% if equals($prog_lang, "node_js") %}
```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
npx -y @datadog/datadog-ci@latest container-app instrument \
  -s <AZURE-SUBSCRIPTION-ID> \
  -g <AZURE-RESOURCE-GROUP-NAME> \
  -n <CONTAINER-APP-NAME> \
  --tracing inject --language nodejs
```
{% /if %}
{% if equals($prog_lang, "java") %}
```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
npx -y @datadog/datadog-ci@latest container-app instrument \
  -s <AZURE-SUBSCRIPTION-ID> \
  -g <AZURE-RESOURCE-GROUP-NAME> \
  -n <CONTAINER-APP-NAME> \
  --tracing inject --language java
```
{% /if %}
{% if equals($prog_lang, "dot_net") %}
```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
npx -y @datadog/datadog-ci@latest container-app instrument \
  -s <AZURE-SUBSCRIPTION-ID> \
  -g <AZURE-RESOURCE-GROUP-NAME> \
  -n <CONTAINER-APP-NAME> \
  --tracing inject --language csharp
```
{% /if %}
{% if equals($prog_lang, "ruby") %}
```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
npx -y @datadog/datadog-ci@latest container-app instrument \
  -s <AZURE-SUBSCRIPTION-ID> \
  -g <AZURE-RESOURCE-GROUP-NAME> \
  -n <CONTAINER-APP-NAME> \
  --tracing inject --language ruby
```
{% /if %}
{% if equals($prog_lang, "php") %}
```shell
export DD_API_KEY="<DATADOG_API_KEY>"
export DD_SITE="<DATADOG_SITE>"
npx -y @datadog/datadog-ci@latest container-app instrument \
  -s <AZURE-SUBSCRIPTION-ID> \
  -g <AZURE-RESOURCE-GROUP-NAME> \
  -n <CONTAINER-APP-NAME> \
  --tracing inject --language php
```
{% /if %}

Set `DD_SITE` to {% region-param key="dd_site" code=true /%} (defaults to `datadoghq.com`). Use flags such as `--service`, `--env`, and `--version` for unified service tagging. To instrument multiple container apps, replace `-s`, `-g`, and `-n` with one `--resource-id` flag for each app and use the format `/subscriptions/<SUBSCRIPTION-ID>/resourceGroups/<RESOURCE-GROUP-NAME>/providers/Microsoft.App/containerApps/<CONTAINER-APP-NAME>`.

{% if includes($prog_lang, ["python", "node_js", "java", "dot_net", "ruby", "php"]) %}
**Single Step Instrumentation (Preview)**: `--tracing inject` installs the Datadog SDK automatically, so you can skip the **Set up APM tracing** step. See [Single Step Instrumentation compatibility](/tracing/trace_collection/single-step-apm/compatibility/#supported-language-runtimes) for supported runtimes.

{% if equals($prog_lang, "ruby") %}
- Single Step Instrumentation is not supported for Ruby apps on musl images. In this case, either use a glibc-based image or manually install the SDK in the **Set up APM tracing** step.
{% else /%}
- If your application image uses musl (for example, Alpine), add `--tracer-libc musl`.
{% /if %}
- If your container app has more than one application container, add `--container-name <CONTAINER-NAME>` to select the container to instrument.
- Include `--tracing inject` every time you run `instrument`. Without it, the CLI removes the injected SDK.

To avoid extra cold-start latency on scale to zero container apps, or to manage the SDK yourself, pass `--tracing manual` instead of `--tracing inject`, then install the SDK in the **Set up APM tracing** step.
{% /if %}

To stop sending data and remove all Datadog instrumentation, run `npx -y @datadog/datadog-ci@latest container-app uninstrument` with the same `-s`, `-g`, and `-n` flags.

For all options, see the [CLI documentation](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app#arguments).

{% /tab %}

{% tab label="Terraform" %}

The [Datadog Terraform module for Container Apps](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) wraps the [`azurerm_container_app`](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_app) resource and automatically configures your Azure Container App for Datadog Serverless Monitoring by adding required environment variables and the serverless-init sidecar.

If you don't already have Terraform set up, [install Terraform](https://developer.hashicorp.com/terraform/install), create a new directory, and make a file called `main.tf`.

Then, add the following to your Terraform configuration, updating it as necessary based on your needs:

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
  version = "~> 1.3"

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

{% if includes($prog_lang, ["python", "node_js", "java", "dot_net", "ruby", "php"]) %}
To install the Datadog SDK with Single Step Instrumentation (Preview), add `datadog_apm_instrumentation` to the module:
{% if equals($prog_lang, "python") %}
```tf
  datadog_apm_instrumentation = {
    language = "python"
  }
```
{% /if %}
{% if equals($prog_lang, "node_js") %}
```tf
  datadog_apm_instrumentation = {
    language = "js"
  }
```
{% /if %}
{% if equals($prog_lang, "java") %}
```tf
  datadog_apm_instrumentation = {
    language = "java"
  }
```
{% /if %}
{% if equals($prog_lang, "dot_net") %}
```tf
  datadog_apm_instrumentation = {
    language = "dotnet"
  }
```
{% /if %}
{% if equals($prog_lang, "ruby") %}
```tf
  datadog_apm_instrumentation = {
    language = "ruby"
  }
```
{% /if %}
{% if equals($prog_lang, "php") %}
```tf
  datadog_apm_instrumentation = {
    language = "php"
  }
```
{% /if %}

**Single Step Instrumentation (Preview)**: `datadog_apm_instrumentation` installs the Datadog SDK automatically, so you can skip the **Set up APM tracing** step. See [Single Step Instrumentation compatibility](/tracing/trace_collection/single-step-apm/compatibility/#supported-language-runtimes) for supported runtimes.

{% if equals($prog_lang, "ruby") %}
- Single Step Instrumentation is not supported for Ruby apps on musl images. In this case, either use a glibc-based image or manually install the SDK in the **Set up APM tracing** step.
{% else /%}
- If your application image uses musl (for example, Alpine), set `tracer_libc = "musl"` in `datadog_apm_instrumentation`.
{% /if %}
- If the template has more than one application container, set `container_name` in `datadog_apm_instrumentation` to the container to instrument.

To avoid extra cold-start latency on scale to zero container apps, or to manage the SDK yourself, omit (or remove) `datadog_apm_instrumentation` and run `terraform apply`, then install the SDK in the **Set up APM tracing** step.
{% /if %}

The [Datadog Container App module](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) only deploys the Container App resource, so you need to build and push your container separately.

See the [Environment variables](#environment-variables) section for more information on the configuration options available through the `env`.

Make sure the container port for the main container matches the one exposed in your Dockerfile/service.

If you haven't already, initialize your Terraform project:

```shell
terraform init
```

To deploy your app, run:

```shell
terraform apply
```

{% /tab %}

{% tab label="Bicep" %}

Update your existing Container App bicep to include the necessary Datadog App Settings and sidecar, as follows:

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
          image: 'index.docker.io/datadog/serverless-init:latest'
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

Redeploy your updated template:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

See the **Manual** tab for descriptions of all environment variables.

{% /tab %}

{% tab label="ARM Template" %}

Update your existing Container App ARM Template to include the necessary Datadog App Settings and sidecar, as follows:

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
              "image": "index.docker.io/datadog/serverless-init:latest",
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

Redeploy your updated template:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

See the **Manual** tab for descriptions of all environment variables.

{% /tab %}

{% tab label="Manual" %}

#### Application environment variables

Because Azure Container Apps is built on Kubernetes, you cannot share environment variables between containers.

| Name | Description |
| ---- | ----------- |
| `DD_SERVICE` | How you want to tag your service. For example, `sidecar-azure`. |
| `DD_ENV` | How you want to tag your env. For example, `prod`. |
| `DD_VERSION` | How you want to tag your application version. |

#### Sidecar container

1. In the Azure Portal, navigate to **Application** > **Revisions and replicas**. Select **Create new revision**.
2. On the **Container** tab, under **Container image**, select **Add**. Choose **App container**.
3. In the **Add a container** form, provide the following:
   - **Name**: `datadog`
   - **Image source**: Docker Hub or other registries
   - **Image type**: `Public`
   - **Registry login server**: `docker.io`
   - **Image and tag**: `datadog/serverless-init:<YOUR_TAG>`
   - Define your container resource allocation based on your usage.
4. Add a volume mount using [replica-scoped storage](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage). Use type "Ephemeral storage" when creating your volume. Make sure the name and mount path match the mount you configured in the application container.
5. Set the environment variables in the following table:

##### Sidecar environment variables

| Name | Description |
| ---- | ----------- |
| `DD_AZURE_SUBSCRIPTION_ID` | **Required**. Your Azure subscription ID. |
| `DD_AZURE_RESOURCE_GROUP` | **Required**. Your Azure resource group. |
| `DD_API_KEY` | **Required**. Your [Datadog API key](https://app.datadoghq.com/organization-settings/api-keys). |
| `DD_SITE`  | Your [Datadog site](/getting_started/site/). For example, `datadoghq.com`. |
| `DD_SERVICE` | How you want to tag your service. For example, `sidecar-azure`. |
| `DD_ENV` | How you want to tag your env. For example, `prod`. |
| `DD_VERSION` | How you want to tag your application version. |
| `DD_SERVERLESS_LOG_PATH` | If using the agent for log collection, where you write your logs. For example, `/LogFiles/*.log`. This must match the logging path set up in your application container. |

#### Logging

If using the Datadog Agent for log collection, add a volume mount to the sidecar container *and* your application containers using [replica-scoped storage](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage). Use type **Ephemeral storage** when creating your volume. The examples on this page use the volume name `logs` and the mount path `/LogFiles`.

{% img src="serverless/azure_container_apps/aca-volume-mount.png" alt="Adding a volume mount to a container in Azure" style="width:60%;" /%}

{% /tab %}

{% /tabs %}
