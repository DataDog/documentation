<!--
ACA sidecar install methods (Datadog CLI, Terraform, Bicep, ARM template, Manual).
Includes the shared serverless-init image reference. No content_filters required.
-->

{% partial file="serverless/serverless-init-image.mdoc.md" /%}

{% tabs %}

{% tab label="Datadog CLI" %}

#### ローカルで {% #locally %}

Datadog CLI をインストールします:

```shell
npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-container-app
```

[Azure CLI](https://learn.microsoft.com/en-us/cli/azure/install-azure-cli) をインストールし、`az login` で認証します。

アプリケーションの Datadog サイドカーをセットアップするには、[Datadog site](/getting_started/site/) と Datadog API キーを設定し、通常のデプロイの *後* に `instrument` コマンドを実行します:

```shell
export DD_SITE="<DATADOG_SITE>"
export DD_API_KEY="<DATADOG_API_KEY>"
datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

完全なリソース ID を使用して、複数のアプリケーションをインスツルメントすることもできます:

```shell
datadog-ci container-app instrument \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-1>/providers/Microsoft.App/containerApps/<container-app-name-1>" \
  --resource-id "/subscriptions/<subscription-id>/resourceGroups/<resource-group-name-2>/providers/Microsoft.App/containerApps/<container-app-name-2>"
```

##### Azure Cloud Shell {% #azure-cloud-shell %}

[Azure Cloud Shell](https://portal.azure.com/#cloudshell/) で Datadog CLI を使用するには、クラウドシェルを開き、`DD_API_KEY` および `DD_SITE` 環境変数に API キーとサイトを設定し、`npx` を使用して CLI を直接実行します。

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx @datadog/datadog-ci container-app instrument -s <AZURE-SUBSCRIPTION-ID> -g <AZURE-RESOURCE-GROUP-NAME> -n <CONTAINER-APP-NAME>
```

[CLI ドキュメント](https://github.com/DataDog/datadog-ci/tree/master/packages/plugin-container-app#arguments)でその他のパラメータを確認できます。

{% /tab %}

{% tab label="Terraform" %}

[Datadog Terraform module for Container Apps](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) は、[`azurerm_container_app`](https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/container_app) リソースをラップし、必要な環境変数と serverless-init サイドカーを追加することで、Datadog Serverless Monitoring 用に Azure Container App を自動的に構成します。

Terraform をまだ設定していない場合は、[Terraform をインストール](https://developer.hashicorp.com/terraform/install)し、新しいディレクトリと `main.tf` という名前のファイルを作成します。

次に、必要に応じて内容を調整し、以下を Terraform の構成に追加します:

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

最後に、`terraform apply` を実行し、表示されるプロンプトに従います。

[Datadog Container App module](https://registry.terraform.io/modules/DataDog/container-app-datadog/azurerm/latest) は Container App リソースのみをデプロイするため、コンテナを個別にビルドしてプッシュする必要があります。

`env` を通じて利用できる設定オプションの詳細については、[環境変数](#environment-variables)セクションを参照してください。

メインコンテナのコンテナポートが、Dockerfile/サービスで公開されているポートと一致していることを確認してください。

まだの場合は、Terraform プロジェクトを初期化します:

```shell
terraform init
```

アプリをデプロイするには、以下を実行します:

```shell
terraform apply
```

{% /tab %}

{% tab label="Bicep" %}

既存の Container App の Bicep を更新し、必要な Datadog App Settings とサイドカーを次のように含めます:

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

更新したテンプレートを再デプロイします:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

すべての環境変数の説明については、[**Manual**](マニュアル) タブを参照してください。

{% /tab %}

{% tab label="ARM テンプレート" %}

既存の Container App の ARM テンプレートを更新し、必要な Datadog App Settings とサイドカーを次のように含めます:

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

更新したテンプレートを再デプロイします:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

すべての環境変数の説明については、[**Manual**] タブを参照してください。

{% /tab %}

{% tab label="Manual" %}

#### アプリケーション環境変数 {% #application-environment-variables %}

Azure Container Apps は Kubernetes 上に構築されているため、コンテナ間で環境変数を共有することはできません。

| 名前 | 説明 |
| ---- | ----------- |
| `DD_SERVICE` | サービスに付けるタグ。例: `sidecar-azure`。|
| `DD_ENV` | 環境に付けるタグ。例: `prod`。|
| `DD_VERSION` | アプリケーションのバージョンに付けるタグ。|

#### サイドカーコンテナ {% #sidecar-container %}

1. Azure Portal で、[**Application**](アプリケーション) > [**Revisions and replicas**](リビジョンとレプリカ) に移動します。[**Create new revision**](新しいリビジョンの作成) を選択します。
2. [**Container**](コンテナ) タブの [**Container image**](コンテナイメージ) で、[**Add**](追加) を選択します。[**App container**](アプリコンテナ) を選択します。
3. [**Add a container**](コンテナの追加) フォームで、以下を入力します:
   [- **Name**](名前): `datadog`
   [- **Image source**](イメージソース): [Docker Hub or other registries](Docker Hub またはその他のレジストリ)
   [- **Image type**](イメージタイプ): `Public`
   [- **Registry login server**](レジストリログインサーバー): `datadoghq.azurecr.io`
   [- **Image and tag**](イメージとタグ): `serverless-init:<YOUR_TAG>`
   - 使用状況に基づいてコンテナのリソース割り当てを定義します。
4. [レプリカスコープのストレージ](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage)を使用してボリュームマウントを追加します。ボリュームの作成時は、["Ephemeral storage"](エフェメラルストレージ) タイプを使用します。名前とマウントパスが、アプリケーションコンテナで構成したマウントと一致していることを確認してください。
5. 以下の表に示す環境変数を設定します:

##### サイドカー環境変数 {% #sidecar-environment-variables %}

| 名前 | 説明 |
| ---- | ----------- |
| `DD_AZURE_SUBSCRIPTION_ID` | **必須**。Azure サブスクリプション ID。 |
| `DD_AZURE_RESOURCE_GROUP` | **必須**。Azure リソースグループ。|
| `DD_API_KEY` | **必須**。[Datadog API キー](https://app.datadoghq.com/organization-settings/api-keys)。|
| `DD_SITE`  | [Datadogサイト](/getting_started/site/)。例: `datadoghq.com`。|
| `DD_SERVICE` | サービスに付けるタグ。例えば、`sidecar-azure`。|
| `DD_ENV` | 環境に付けるタグ。例えば、`prod`。|
| `DD_VERSION` | アプリケーションバージョンに付けるタグ。|
| `DD_SERVERLESS_LOG_PATH` | ログ収集にエージェントを使用している場合、ログの書き込み先。例えば、`/LogFiles/*.log`。これは、アプリケーションコンテナで設定されたログパスと一致している必要があります。|

#### ログ収集{% #logging %}

ログ収集に Datadog Agent を使用している場合は、[レプリカスコープのストレージ](https://learn.microsoft.com/en-us/azure/container-apps/storage-mounts?pivots=azure-cli&tabs=smb#replica-scoped-storage)を使用して、サイドカーコンテナ *と* アプリケーションコンテナにボリュームマウントを追加します。ボリュームの作成時は、[**Ephemeral storage**] タイプを使用します。このページの例では、ボリューム名`logs`とマウントパス`/LogFiles`を使用しています。

{% img src="serverless/azure_container_apps/aca-volume-mount.png" alt="Azureのコンテナへのボリュームマウントの追加" style="width:60%;" /%}

{% /tab %}

{% /tabs %}
