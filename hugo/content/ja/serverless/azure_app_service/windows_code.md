---
aliases:
- /ja/infrastructure/serverless/azure_app_services/
- /ja/serverless/azure_app_services/azure_app_services_windows
further_reading:
- link: /integrations/guide/azure-native-integration/
  tag: ドキュメント
  text: Azure Native インテグレーションガイド
- link: https://www.datadoghq.com/blog/azure-app-service-extension/
  tag: ブログ
  text: Datadog Azure App Service 拡張機能を使用した .NET Web アプリの監視
- link: https://www.datadoghq.com/pricing/?product=apm--continuous-profiler#apm--continuous-profiler-what-is-considered-as-a-host-for-azure-app-services
  tag: 料金
  text: Azure App Service APM Pricing
- link: https://www.datadoghq.com/blog/deploy-dotnet-core-azure-app-service/
  tag: ブログ
  text: ASP.NET Core アプリケーションを Azure App Service にデプロイする
- link: /serverless/azure_functions/dotnet_extension/
  tag: ドキュメント
  text: Azure Functions .NET APM 拡張機能
title: Azure App Service - Windows コード
---
## 概要 {#overview}

Azure App Service 用 Datadog 拡張機能は、メトリクスとログを提供する [Datadog-Azure インテグレーション][5] に加えて、監視機能を提供します。

- 自動インスツルメンテーションを使用した完全な分散 APM トレース。
- 関連する Azure App Service のメトリクスとメタデータを表示する、カスタマイズされた APM サービスおよびトレースビュー。
- スパンをカスタマイズするための手動 APM インスツルメンテーションのサポート。
- `Trace_ID`アプリケーションログへのインジェクション。
- [DogStatsD][1] を使用したカスタムメトリクスの送信のサポート。

<div class="alert alert-info">
この拡張機能は以下をサポートしています。
<ul>
  <li>App Service Web Apps: Basic、Standard、Premium プランでの .NET、Java、Node.js ランタイムでサポートされています。</li>
  <li>Azure Functions: Dedicated (App Service) または Premium プランでの .NET ランタイムでのみサポートされています。<a href="/serverless/azure_functions/dotnet_extension/">Azure Functions での Windows 拡張機能に関する具体的な構成とトラブルシューティングを参照します</a></li>
</ul>

.NET 以外の Azure Functions、または Dedicated/Premium プラン以外の .NET 構成については、<a href="/serverless/azure_functions">Serverless Compatibility Layer</a>を使用する必要があります。

<strong>他の App Service リソースタイプやランタイムのサポートに関心がありますか。</strong><a href="https://forms.gle/n4nQcxEyLqDBMCDA7">サインアップ</a>して、プレビューが利用可能になったときに通知を受け取ります。</div>

### サポートされているランタイム {#supported-runtimes}

Datadog の .NET、Java、および Node.js APM 拡張機能は、以下のランタイムをサポートしています。

| フレームワーク | サポートされているランタイム |
| --------- | ------------------ |
| .NET      | `ASPNET:V3.5`, `ASPNET:V4.8`, `dotnet:8`, `dotnet:9`, `dotnet:10`  |
| Java      | `JAVA:8`, `JAVA:11`, `JAVA:17`, `JAVA:21`, `TOMCAT:9.0-java8`, `TOMCAT:9.0-java11`, `TOMCAT:9.0-java17`, `TOMCAT:9.0-java21`, `TOMCAT:10.1-java8`, `TOMCAT:10.1-java11`, `TOMCAT:10.1-java17`, `TOMCAT:10.1-java21`, `TOMCAT:11.0-java8`, `TOMCAT:11.0-java11`, `TOMCAT:11.0-java17`, `TOMCAT:11.0-java21` |
| Node.js   | `NODE:20LTS`, `NODE:22LTS` |

### 拡張機能固有の注記 {#extension-specific-notes}

{{< tabs >}}
{{% tab ".NET" %}}

Datadog の自動インスツルメンテーションは、.NET CLR(共通言語ランタイム) プロファイリング API(アプリケーションプログラミングインターフェース) に依存しています。この API では、サブスクライバーは 1 つだけです(例: プロファイラーを有効にした Datadog の .NET トレーサー)。最大限の可視性を確保するため、アプリケーション環境内では APM ソリューションを 1 つだけ実行します。

さらに、Azure Native インテグレーションを使用している場合は、Azure の Datadog リソースを使用して、.NET アプリに拡張機能を追加できます。手順については、Datadog の [Azure Native インテグレーションガイド][2] の [App Service 拡張機能セクション][1] を参照します。

[1]: /ja/integrations/guide/azure-native-integration/#app-service-extension
[2]: /ja/integrations/guide/azure-native-integration/

{{% /tab %}}
{{< /tabs >}}

## インストール {#installation}

最適なパフォーマンス、安定性、および機能の可用性を確保するため、Datadogでは拡張機能を定期的に最新バージョンに更新することを推奨しています。初回インストールと後続の更新の両方において、正常にインストールまたは更新を行うには、Web アプリを完全に停止する必要があることに注意してください。

まだ設定していない場合は、[Datadog-Azure インテグレーション][3] を設定します。Datadog で `azure.app_services.count` または `azure.functions.count` のメトリクスが表示されていることを確認することで、Azure インテグレーションが正しく構成されていることを検証できます。

<div class="alert alert-info">このステップは、メトリクスとトレースの相関付けや、トレースパネルが正常に表示されるようにするために極めて重要であり、Azure App Services で Datadog を使用する際の全体的なエクスペリエンスを向上させます。
</div>

{{< tabs >}}
{{% tab "エージェントスキル" %}}

プロジェクトディレクトリから、Claude Code、Cursor、Codex などのコーディングアシスタントにこのプロンプトを貼り付けます。

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-azure-serverless/SKILL.md, set up Datadog Serverless Monitoring for my Azure App Service web apps.
{{< /code-block >}}

このスキルは、Web アプリのデプロイ方法(Terraform、Bicep または ARM( Azure Resource Manager)、Datadog CLI(コマンドラインインターフェース))を検出し、Datadog SDK(ソフトウェア開発キット)を含む Datadog サイト拡張機能をインストールします。コードと構成を編集しますがデプロイは行わず、Datadog CLI がライブリソースを変更する前に確認を求めます。

{{% /tab %}}
{{% tab "Datadog CLI" %}}

#### ローカルで {#locally}

[Datadog CLI][201] をインストールします

```shell
npm install -g @datadog/datadog-ci @datadog/datadog-ci-plugin-aas
```

[Azure CLI][202] をインストールし、`az login` で認証します。

次に、以下のコマンドを実行してサイドカーコンテナをセットアップします。

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
datadog-ci aas instrument -s <subscription-id> -g <resource-group-name> -n <app-service-name>
```

Datadog サイトを次の値に設定します {{< region-param key="dd_site" code="true" >}}。デフォルトは `datadoghq.com` です。

Datadog CLI は、アプリのランタイムを自動的に判別し、対応するアプリケーションをインストールします。何らかの理由で失敗した場合は、`--windows-runtime` フラグを使用してランタイムを指定することで、この動作を上書きできます。

`--service` や `--env` などの追加フラグを使用して、サービスおよび環境タグを設定できます。オプションの一覧については、`datadog-ci aas instrument --help` を実行します。

`datadog-ci aas instrument`インスツルメンテーションのセットアップには、1 回だけ実行すれば十分です。コードをデプロイするたびに再実行する必要はありません。Datadog の設定を変更する場合にのみ再実行します。

#### Azure Cloud Shell {#azure-cloud-shell}

[Azure Cloud Shell][203] で Datadog CLI を使用するには、クラウドシェルを開き、`DD_API_KEY` および `DD_SITE` 環境変数に API キーとサイトを設定し、`npx` を使用して CLI を直接実行します。

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx @datadog/datadog-ci aas instrument -s <subscription-id> -g <resource-group-name> -n <app-service-name>
```


[201]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli
[202]: https://learn.microsoft.com/en-us/cli/azure/install-azure-cli
[203]: https://portal.azure.com/#cloudshell/

{{% /tab %}}
{{% tab "Terraform" %}}

[Datadog Terraform module for Windows Web Apps][4] は、[azurerm_windows_web_app][5] リソースをラップし、必要な環境変数とランタイム用の Windows Web App 拡張機能を追加することで、Web App を Datadog Serverless Monitoring 用に自動的に構成します。

Terraform をまだセットアップしていない場合は、[Terraform をインストール][1] し、新しいディレクトリを作成して、`main.tf` という名前のファイルを作成します。

次に、Terraform 構成に以下を追加し、必要に応じて更新します。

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

resource "azurerm_service_plan" "my_asp" {
  name                = "my-app-service-plan" // Replace with your app service plan name
  resource_group_name = "my-resource-group"   // Replace with your resource group
  os_type             = "Windows"
  location            = "eastus"
  sku_name            = "P1v2"
}

module "my_web_app" {
  source  = "DataDog/web-app-datadog/azurerm//modules/windows"
  version = "~> 1.0"

  name                = "my-web-app"        // Replace with your web app name
  resource_group_name = "my-resource-group" // Replace with your resource group
  service_plan_id     = azurerm_service_plan.my_asp.id
  location            = "eastus"

  datadog_api_key = var.datadog_api_key
  datadog_service = "my-service" // Replace with your service name
  datadog_env     = "prod"       // Replace with your environment (e.g. prod, staging)
  datadog_version = "0.0.0"      // Replace with your application version

  site_config = {
    application_stack = {
      node_version = "~22" // change for your specific runtime
    }
  }
  app_settings = {
    DD_TRACE_ENABLED = "true" // Example setting
  }
}
```

最後に、`terraform apply` を実行し、プロンプトに従います。

[Datadog Windows Web App module][2] は Web App リソースと拡張機能のみをデプロイするため、別途 [コードをデプロイ][3] する必要があります。

[1]: https://developer.hashicorp.com/terraform/install
[2]: https://registry.terraform.io/modules/DataDog/web-app-datadog/azurerm/latest/submodules/windows
[3]: https://learn.microsoft.com/en-us/azure/app-service/getting-started
[4]: https://registry.terraform.io/modules/DataDog/web-app-datadog/azurerm/latest/submodules/windows
[5]: https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/windows_web_app

{{% /tab %}}
{{% tab "Bicep" %}}

既存の Web App を更新して、必要な Datadog App Settings と拡張機能を次のように含めます。

```bicep
// Version: 1.0.0
@secure()
param datadogApiKey string

resource webApp 'Microsoft.Web/sites@2025-03-01' = {
  // ...
  properties: {
    // ...
    siteConfig: {
      // ...
      appSettings: [
        //... Your existing app settings
        { name: 'DD_API_KEY', value: datadogApiKey }
        { name: 'DD_SITE', value: 'datadoghq.com' }  // Replace with your Datadog site
        { name: 'DD_SERVICE', value: 'my-service' }  // Replace with your service name
        { name: 'DD_ENV', value: 'prod' }            // Replace with your environment (e.g. prod, staging)
        { name: 'DD_VERSION', value: '0.0.0' }       // Replace with your application version
        // Add any additional options here
      ]
    }
  }
}

resource datadogExtension 'Microsoft.Web/sites/siteextensions@2025-03-01' = {
  parent: webApp
  // Uncomment the extension for your runtime:
  // name: 'Datadog.AzureAppServices.Node.Apm'
  // name: 'Datadog.AzureAppServices.DotNet'
  // name: 'Datadog.AzureAppServices.Java.Apm'
}
```

更新したテンプレートをデプロイします。

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

**注**: アプリを手動(またはスクリプト)で停止してから起動する必要があります。そうしないと、自動トレーシングは機能しません。更新時には、テンプレートをデプロイする前にアプリが停止していることを確認し、デプロイ完了後に再度起動します。

すべての環境変数の説明については、[{{< ui >}}Manual{{< /ui >}} タブ](?tab=manual#instrumentation)を参照します。


{{% /tab %}}
{{% tab "ARM テンプレート" %}}

既存の Web App を更新して、必要な Datadog App Settings とサイドカーを次のように含めます。

```jsonc
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "metadata": { "version": "1.0.0" },
  "parameters": {
    "webAppName": {
      "type": "string"
    },
    // ...
    "datadogApiKey": {
      "type": "securestring"
    }
  },
  "resources": {
    "webApp": {
      "type": "Microsoft.Web/sites",
      "apiVersion": "2025-03-01",
      "name": "[parameters('webAppName')]",
      // ...
      "properties": {
        // ...
        "siteConfig": {
          // ...
          "appSettings": [
            //... Your existing app settings
            { "name": "DD_API_KEY", "value": "[parameters('datadogApiKey')]" },
            { "name": "DD_SITE", "value": "datadoghq.com" }, // Replace with your Datadog site
            { "name": "DD_SERVICE", "value": "my-service" }, // Replace with your service name
            { "name": "DD_ENV", "value": "prod" },           // Replace with your environment (e.g. prod, staging)
            { "name": "DD_VERSION", "value": "0.0.0" },      // Replace with your application version
            // Add any additional options here
          ]
        }
      }
    },
    "datadogExtension": {
      "type": "Microsoft.Web/sites/siteextensions",
      "apiVersion": "2025-03-01",
      // Uncomment the extension for your runtime:
      // "name": "[concat(parameters('webAppName'), '/Datadog.AzureAppServices.Node.Apm')]"
      // "name": "[concat(parameters('webAppName'), '/Datadog.AzureAppServices.DotNet')]"
      // "name": "[concat(parameters('webAppName'), '/Datadog.AzureAppServices.Java.Apm')]"
    }
  }
}
```

更新したテンプレートをデプロイします。

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

**注**: アプリを手動(またはスクリプト)で停止してから起動する必要があります。そうしないと、自動トレーシングは機能しません。更新時には、テンプレートをデプロイする前にアプリが停止していることを確認し、デプロイ完了後に再度起動します。

すべての環境変数の説明については、[{{< ui >}}Manual{{< /ui >}} タブ](?tab=manual#instrumentation)を参照します。

{{% /tab %}}
{{% tab "手動" %}}

1. [Azure Portal][1] で、Datadog を使用して計測する Azure アプリのダッシュボードに移動します。

2. 以下のアプリケーション設定を構成します。

   **必要な環境変数**

   `DD_API_KEY`
   : **値**: お使いの Datadog API キー。<br>
   Datadog の [{{< ui >}}Organization Settings{{< /ui >}} > {{< ui >}}API Keys{{< /ui >}}][2] を参照します。<br>

   `DD_SITE`
   : **値**: お使いの Datadog サイト<br>
   お使いの [Datadog サイト][3]。デフォルトは`datadoghq.com`です。<br>

   **統合サービスタグ付け**

   Datadog では、[統合サービスタグ付け][4] のために、アプリケーションに `env`、`service`、および `version` タグを付けることを推奨しています。

   `DD_SERVICE`
   : **値**: アプリケーションのサービス名。<br>

   `DD_ENV`
   : **値**: アプリケーションの環境名。<br>
   このフィールドにデフォルト値はありません。<br>

   `DD_VERSION`
   : **値**: アプリケーションのバージョン。<br>
   このフィールドにデフォルト値はありません。<br>

   **追加の環境変数**

   `DD_LOGS_INJECTION`
   : **値**: `true` (推奨)<br>
   アプリケーションログにトレース ID を挿入することで、トレースとログの相関付けを有効にします。<br>
   これにより、Datadog UI でログとトレースを関連付けることができます。<br>

3. {{< ui >}}Save{{< /ui >}}をクリックします。これにより、アプリケーションが再起動されます。

4. {{< ui >}}Stop{{< /ui >}}をクリックして、アプリケーションを停止します。
   <div class="alert alert-danger">Datadog を正常にインストールするには、アプリケーションを停止する <u>必要があります</u>。</div>

5. Azure Portal で、{{< ui >}}Extensions{{< /ui >}} ページに移動し、Datadog APM 拡張機能を選択します。

   {{< img src="infrastructure/serverless/azure_app_services/choose_extension.png" alt=".NET Datadog APM 拡張機能が表示されている、Azure portal の拡張機能ページの例。" style="width:100%;" >}}

6. 利用規約に同意し、{{< ui >}}OK{{< /ui >}} をクリックして、インストールが完了するまで待ちます。
   <div class="alert alert-danger">この手順では、アプリケーションが停止状態である必要があります。</div>

7.  メインアプリケーションを起動し、{{< ui >}}Start{{< /ui >}} をクリックします:

    {{< img src="infrastructure/serverless/azure_app_services/start.png" alt="Azure のスタートボタン" style="width:100%;" >}}

8.  Azure Portal の {{< ui >}}Extensions{{< /ui >}} ページを確認して、拡張機能がインストールされ、実行されていることを確認します。

<div class="alert alert-info">ダウンタイムを回避するには、<a href="https://learn.microsoft.com/en-us/azure/app-service/deploy-best-practices#use-deployment-slots">デプロイメントスロット</a>を使用します。<a href="https://github.com/marketplace/actions/azure-cli-action">GitHub Action for Azure CLI</a>を使用するワークフローを作成できます。サンプルの<a href="/resources/yaml/serverless/aas-workflow-windows.yaml">GitHubワークフロー</a>を参照してください。</div>

[1]: https://portal.azure.com/
[2]: /ja/account_management/api-app-keys/
[3]: /ja/getting_started/site/
[4]: /ja/getting_started/tagging/unified_service_tagging

{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

### デプロイメントスロット {#deployment-slots}

<div class="alert alert-info">デプロイメントスロットのインストルメンテーションはプレビュー版です。プレビュー期間中、スロットからのテレメトリはメインのWebアプリの下に表示されます。スロットと本番環境のテレメトリを区別するには、各スロットに異なる値を設定して <a href="/getting_started/tagging/unified_service_tagging/">統合サービスタグ付け</a> を構成します。</div>

{{% collapse-content title="デプロイメントスロットをインストルメント化する" level="h4" %}}

メインのWebアプリではなく[デプロイメントスロット][101]をインストルメント化するには、以下のいずれかの方法を使用します。

[101]: https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots

{{< tabs >}}
{{% tab "Datadog CLI" %}}

[Datadog CLI][1] (v5.9.0 以降) を使用して、`--slot` フラグを追加します。`--service`、`--env`、および`--version`を使用して、スロットに個別の統合サービスタグ付け値を設定します。

デプロイメントスロットの名前を確認するには、以下を実行します:

```shell
az webapp deployment slot list --query '[].name' -o tsv -g <resource-group> -n <web-app>
```

```shell
datadog-ci aas instrument -s <subscription-id> -g <resource-group-name> -n <app-service-name> \
  --slot <slot-name> \
  --service <service-name> --env <slot-env> --version <app-version>
```

または、`--resource-id`フラグを使用して完全なスロットリソースIDを指定します:

```shell
datadog-ci aas instrument --resource-id /subscriptions/<subscription-id>/resourceGroups/<resource-group>/providers/Microsoft.Web/sites/<app-name>/slots/<slot-name> \
  --service <service-name> --env <slot-env> --version <app-version>
```

**注**: `--env`を渡すと、CLIは自動的に`DD_ENV`をスティッキー設定としてマークするため、`env`タグはスロットの入れ替え後も保持されます。

[1]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli

{{% /tab %}}
{{% tab "Terraform" %}}

[Datadog Windows Web App Slot module][1]を使用します。

```tf
module "my_web_app_slot" {
  source  = "DataDog/web-app-datadog/azurerm//modules/windows-slot"
  version = "~> 1.0"

  name                = "staging"             // Replace with your slot name
  app_service_id      = module.my_web_app.id  // Reference to your main web app
  resource_group_name = "my-resource-group"   // Replace with your resource group

  datadog_api_key = var.datadog_api_key
  datadog_service = "my-service" // Replace with your service name
  datadog_env     = "staging"    // Set a distinct value for each slot
  datadog_version = "0.0.0"      // Replace with your application version

  site_config = {
    application_stack = {
      node_version = "~22" // change for your specific runtime
    }
  }
  app_settings = {
    DD_TRACE_ENABLED = "true" // Example setting
  }
}
```

`terraform apply`を実行し、プロンプトに従ってください。

**注**: `datadog_env` がメインの Web アプリモジュールに設定されている場合、モジュールは `DD_ENV` をスティッキー設定としてマークするため、`env` タグはスロットの入れ替え後も保持されます。

[1]: https://registry.terraform.io/modules/DataDog/web-app-datadog/azurerm/latest/submodules/windows-slot

{{% /tab %}}
{{% tab "Bicep" %}}

メインの Web アプリではなく、デプロイメントスロットをターゲットにするようにテンプレートを更新します:

```bicep
// Version: 1.0.0
@secure()
param datadogApiKey string

param webAppName string
param slotName string

@description('Names of app settings already marked slot-sticky on this web app. Pass [] for a new app with no existing sticky settings. This template does a full replace of slotConfigNames — omitting an existing sticky setting name will de-sticky it.')
param existingStickyAppSettingNames array = []

resource webApp 'Microsoft.Web/sites@2025-03-01' existing = {
  name: webAppName
}

resource slot 'Microsoft.Web/sites/slots@2025-03-01' = {
  parent: webApp
  name: slotName
  // ...
  properties: {
    // ...
    siteConfig: {
      // ...
      appSettings: [
        //... Your existing app settings
        { name: 'DD_API_KEY', value: datadogApiKey }
        { name: 'DD_SITE', value: 'datadoghq.com' }  // Replace with your Datadog site
        { name: 'DD_SERVICE', value: 'my-service' }  // Replace with your service name
        { name: 'DD_ENV', value: 'staging' }          // Set a distinct value for each slot
        { name: 'DD_VERSION', value: '0.0.0' }       // Replace with your application version
        // Add any additional options here
      ]
    }
  }
}

// Marks DD_ENV as slot-sticky so your `env` tag persists across slot swaps. Replaces the
// full slotConfigNames list — existingStickyAppSettingNames must include any settings already
// marked sticky or they will be de-stickied.
resource stickySettings 'Microsoft.Web/sites/config@2025-03-01' = {
  parent: webApp
  name: 'slotConfigNames'
  properties: {
    appSettingNames: union(existingStickyAppSettingNames, ['DD_ENV'])
  }
  dependsOn: [slot]
}

resource datadogExtension 'Microsoft.Web/sites/slots/siteextensions@2025-03-01' = {
  parent: slot
  // Uncomment the extension for your runtime:
  // name: 'Datadog.AzureAppServices.Node.Apm'
  // name: 'Datadog.AzureAppServices.DotNet'
  // name: 'Datadog.AzureAppServices.Java.Apm'
}
```

更新したテンプレートをデプロイします。

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

**注**: 拡張機能を有効にするには、メインアプリではなくスロットを停止してから開始する必要があります。

**注**: Azure アプリ設定は、デフォルトでスロット間で入れ替わります。上記の`slotConfigNames`リソースは`DD_ENV`をスティッキーとしてマークするため、`env`タグはスロットの入れ替え後も保持されます。

`slotConfigNames`リソースは、スティッキー設定リストを完全に置き換えます。`existingStickyAppSettingNames`ですでにスティッキーとしてマークされている設定、または新しいアプリの場合は`[]`を渡します。省略された名前はスティッキー設定から除外されます。

{{% /tab %}}
{{% tab "ARMテンプレート" %}}

メインの Web アプリではなく、デプロイメントスロットをターゲットにするようにテンプレートを更新します:

```jsonc
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "metadata": { "version": "1.0.0" },
  "parameters": {
    "webAppName": {
      "type": "string"
    },
    "slotName": {
      "type": "string"
    },
    // ...
    "datadogApiKey": {
      "type": "securestring"
    },
    "existingStickyAppSettingNames": {
      "type": "array",
      "defaultValue": [],
      "metadata": { "description": "Names of app settings already marked slot-sticky on this web app. Pass [] for a new app with no existing sticky settings. This template does a full replace of slotConfigNames — omitting an existing sticky setting name will de-sticky it." }
    }
  },
  "resources": {
    "slot": {
      "type": "Microsoft.Web/sites/slots",
      "apiVersion": "2025-03-01",
      "name": "[concat(parameters('webAppName'), '/', parameters('slotName'))]",
      // ...
      "properties": {
        // ...
        "siteConfig": {
          // ...
          "appSettings": [
            //... Your existing app settings
            { "name": "DD_API_KEY", "value": "[parameters('datadogApiKey')]" },
            { "name": "DD_SITE", "value": "datadoghq.com" }, // Replace with your Datadog site
            { "name": "DD_SERVICE", "value": "my-service" }, // Replace with your service name
            { "name": "DD_ENV", "value": "staging" },        // Set a distinct value for each slot
            { "name": "DD_VERSION", "value": "0.0.0" },      // Replace with your application version
            // Add any additional options here
          ]
        }
      }
    },
    "datadogExtension": {
      "type": "Microsoft.Web/sites/slots/siteextensions",
      "apiVersion": "2025-03-01",
      // Uncomment the extension for your runtime:
      // "name": "[concat(parameters('webAppName'), '/', parameters('slotName'), '/Datadog.AzureAppServices.Node.Apm')]"
      // "name": "[concat(parameters('webAppName'), '/', parameters('slotName'), '/Datadog.AzureAppServices.DotNet')]"
      // "name": "[concat(parameters('webAppName'), '/', parameters('slotName'), '/Datadog.AzureAppServices.Java.Apm')]"
    },
    // Marks DD_ENV as slot-sticky so your `env` tag persists across slot swaps. Replaces the
    // full slotConfigNames list — existingStickyAppSettingNames must include any settings
    // already marked sticky or they will be de-stickied.
    "stickySettings": {
      "type": "Microsoft.Web/sites/config",
      "apiVersion": "2025-03-01",
      "name": "[concat(parameters('webAppName'), '/slotConfigNames')]",
      "properties": {
        "appSettingNames": "[union(parameters('existingStickyAppSettingNames'), createArray('DD_ENV'))]"
      },
      "dependsOn": [
        "[resourceId('Microsoft.Web/sites/slots', parameters('webAppName'), parameters('slotName'))]"
      ]
    }
  }
}
```

更新したテンプレートをデプロイします。

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

**注**: 拡張機能を有効にするには、メインアプリではなくスロットを停止してから開始する必要があります。

**注**: Azure アプリ設定は、デフォルトでスロット間で入れ替わります。上記の`slotConfigNames`リソースは`DD_ENV`をスティッキーとしてマークするため、`env`タグはスロットの入れ替え後も保持されます。

`slotConfigNames`リソースは、スティッキー設定リストを完全に置き換えます。`existingStickyAppSettingNames`ですでにスティッキーとしてマークされている設定、または新しいアプリの場合は`[]`を渡します。省略された名前はスティッキー設定から除外されます。

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

<div class="alert alert-info">Azure Functionsを使用していますか？拡張機能のインストール中にファイルロックエラーが発生しないようにするためのガイダンスなど、Function App固有のインストール手順については、<a href="/serverless/azure_functions/dotnet_extension/">Azure Functions .NET APM拡張機能</a>を参照してください。</div>

## カスタムメトリクス {#custom-metrics}

Azure App Service拡張機能には、Datadogのメトリクス集約サービスである[DogStatsD][1]のインスタンスが含まれています。これにより、拡張機能を使用して、Azure Web AppsおよびFunctionsからDatadogへ、カスタムメトリクス、サービスチェック、イベントを直接送信できるようになります。

Azure App Serviceでカスタムメトリクスやチェックを作成する手順は、Datadog Agentを実行しているホスト上のアプリケーションで作成する場合と似ています。[標準的な DogStatsD の設定手順][1] **とは異なり**、DogStatsD の設定を初期化する際にポートやサーバー名を設定する必要はありません。Azure App Service には、メトリクスの送信方法を決定する環境変数が存在します (DogStatsD クライアントの v6.0.0 以降が必要です)。

拡張機能を使用してAzure App ServiceからDatadogにカスタムメトリクスを送信するには、次の手順を実行します。

{{< tabs >}}
{{% tab ".NET" %}}

{{% aas-custom-metrics-dotnet %}}

{{% /tab %}}
{{% tab "Java" %}}

1. [DogStatsDクライアント](https://search.maven.org/artifact/com.datadoghq/java-dogstatsd-client)をプロジェクトに追加します。
2. DogStatsDを初期化し、アプリケーションでカスタムメトリクスを記述します。
3. サポートされているAzure Webアプリにコードをデプロイします。
4. まだインストールしていない場合は、Datadog App Service 拡張機能をインストールします。

メトリクスを送信するには、次のコードを使用します。

```java
// Configure your DogStatsd client and configure any tags
StatsDClient client = new NonBlockingStatsDClientBuilder()
                            .constantTags("app:sample.service")
                            .build();
// Send a metric
client.Increment("sample.startup");
```

{{% /tab %}}
{{% tab "Node.js" %}}

1. アプリケーションで[DogStatsDを初期化し、カスタムメトリクスを記述します][1]。
2. サポートされている Azure Web App にコードをデプロイします。
3. まだインストールしていない場合は、Datadog の Azure App Service Node.js 拡張機能をインストールします。

<div class="alert alert-info">Node.js DogStatsD クライアントは Node.js トレーサー (<code>dd-trace</code>) に含まれており、このトレーサーは Azure App Service 拡張機能に同梱されているため、クライアントをインストールする必要はありません。</div>

メトリクスを送信するには、次のコードを使用します。

```javascript
const tracer = require('dd-trace');
tracer.init();

tracer.dogstatsd.increment('example_metric.increment', 1, { environment: 'dev' });
tracer.dogstatsd.decrement('example_metric.decrement', 1, { environment: 'dev' });
```

<div class="alert alert-info">Datadog の Node.js トレーサー<code>dd-trace</code>は、Azure App Services 拡張機能に同梱されています。これは自動的に <code>NODE_PATH</code>に追加されます。<br/><br/> <strong>追加する必要はありません</strong><code>dd-trace</code> <strong>を</strong>の依存関係として<code>package.json</code>。明示的に <code>dd-trace</code> を依存関係として追加すると、拡張機能によって提供されるバージョンが上書きされる可能性があります。ローカルテストでは、<a href="https://github.com/DataDog/datadog-aas-extension/releases">リリースノート</a>を参照し、使用している Azure App Service 拡張機能のバージョンに適した Node.js トレーサーのバージョンを確認します。</div>

[1]: /ja/extend/dogstatsd/

{{% /tab %}}
{{< /tabs >}}

**注**: トレーシングを無効にしてカスタムメトリクスのみを送信するには、アプリケーションの構成で次の変数を設定します。
  - `DD_TRACE_ENABLED` を `false` に設定します。
  - `DD_AAS_ENABLE_CUSTOM_METRICS` を `true` に設定します。

[カスタムメトリクス][2] の詳細を参照します。

## ログ記録{#logging}

### アプリケーションのログ記録{#application-logging}

{{< tabs >}}
{{% tab ".NET" %}}

{{% aas-logging-dotnet %}}

{{% /tab %}}
{{% tab "Java" %}}

Azure App Service のアプリケーションから Datadog にログを送信するには、アプリから Datadog に直接ログをストリーミングする必要があります。この方法でログを送信するとトレース ID のインジェクションが可能になり、Datadog でログとトレースを関連付けられるようになります。

{{% /tab %}}
{{% tab "Node.js" %}}

Azure App Service のアプリケーションから Datadog にログを送信するには、アプリから Datadog に直接ログをストリーミングする必要があります。この方法でログを送信するとトレース ID のインジェクションが可能になり、Datadog でログとトレースを関連付けられるようになります。

{{% /tab %}}
{{< /tabs >}}

<br/>

### ログ記録用の環境変数{#environment-variables-for-logging}

ログ収集を最適化するため、Azure App Service の [Application Settings](アプリケーション設定) でこれらの環境変数を構成します。

| 変数| 説明| 例|
|----------|-------------|---------|
| `DD_SERVICE` | アプリケーションのサービス名| `my-web-app` |
| `DD_ENV` | アプリケーションの環境| `production`、`staging`、`development` |
| `DD_LOGS_INJECTION` | トレースとログの関連付けを有効にする| `true` |

### ログ記録のベストプラクティス{#logging-best-practices}

- **トレースの関連付けの有効化**: `DD_LOGS_INJECTION=true` を設定して、ログとトレースを関連付けます
- **適切なサービス名の設定**: `DD_SERVICE` を使用して、ログが正しいサービス名で表示されるようにします
- **構造化ログの使用**: ログの解析を改善するため、アプリケーションで構造化ログを実装します

**注**: トレース ID のインジェクションは、アプリケーション内で行われます。Azure リソースログは Azure の管理プレーンで生成されるため、トレース ID は含まれません。

{{< tabs >}}
{{% tab ".NET" %}}

**コード例: Microsoft のネイティブログ**

Microsoft.Extensions.Logging を使用して .NET アプリケーションでログ記録を設定する方法の例です。

```csharp
using Microsoft.Extensions.Logging;

public class WeatherForecastController : ControllerBase
{
    private readonly ILogger<WeatherForecastController> _logger;

    public WeatherForecastController(ILogger<WeatherForecastController> logger)
    {
        _logger = logger;
    }

    [HttpGet]
    public IActionResult Get()
    {
        _logger.LogInformation("Processing weather forecast request");

        // Your business logic here
        var forecast = GetWeatherForecast();

        _logger.LogInformation("Weather forecast retrieved for user: {UserId}", userId);

        return Ok(forecast);
    }
}
```

**Program.cs の構成**

```csharp
using Microsoft.Extensions.Logging;

var builder = WebApplication.CreateBuilder(args);

// Configure logging
builder.Logging.ClearProviders();
builder.Logging.AddConsole();
builder.Logging.AddDebug();

// Add structured logging with JSON format
builder.Logging.AddJsonConsole(options =>
{
    options.JsonWriterOptions = new JsonWriterOptions
    {
        Indented = true
    };
});

var app = builder.Build();
// ... rest of your application configuration
```

**appsettings.json configuration**

```json
{
  "Logging": {
    "LogLevel": {
      "Default": "Information",
      "Microsoft.AspNetCore": "Warning"
    },
    "Console": {
      "FormatterName": "json",
      "FormatterOptions": {
        "IncludeScopes": true,
        "TimestampFormat": "yyyy-MM-dd HH:mm:ss "
      }
    }
  }
}
```

この設定では、Azure App Service のアプリケーション設定で `DD_LOGS_INJECTION=true` が設定されている場合、トレース相関が自動的に含まれます。

{{% /tab %}}
{{% tab "Java" %}}

Azure App Service で Java のアプリケーションログを構成するには、[Stream logs directly to the Agent][1] を参照してください。

## [1]: /logs/log_collection/java/ stream-logs-directly-to-the-agent
{{% /tab %}}
{{% tab "Node.js" %}}

Azure App Service で Node.js のアプリケーションログを構成するには、[Agentless logging with Node.js][1] を参照してください。

[1]: /ja/logs/log_collection/nodejs/#agentless-logging

{{% /tab %}}
{{< /tabs >}}

## プログラムによる管理 {#programmatic-management}

{{< tabs >}}
{{% tab ".NET" %}}

Datadog は、PowerShell を使用して Azure App Service 拡張機能を更新またはインストールするためのスクリプトを提供しています。スクリプトによる拡張機能の管理により、[リソースグループごとに拡張機能を一括更新](#powershell-resource-group)したり、[サイト拡張機能の特定のバージョンを指定してインストール](#powershell-specific-version)したりできます。スクリプトを使用して、CI/CD パイプラインに拡張機能をプログラムで追加したり、既にインストールされている拡張機能を検出および更新したりすることもできます。

### 前提条件 {#prerequisites}

- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) または [Azure Cloud Shell](https://docs.microsoft.com/en-us/azure/cloud-shell/overview)。
- Azure App Service [ユーザースコープの資格情報](https://docs.microsoft.com/en-us/azure/app-service/deploy-configure-credentials)。資格情報をまだ取得していない場合は、[Azure ポータル](https://portal.azure.com/)に移動し、Web App または Function App にアクセスします。[{{< ui >}}Deployment{{< /ui >}}] > [{{< ui >}}Deployment Center{{< /ui >}}] に移動して、ユーザースコープの資格情報を作成または取得します。

### 拡張機能の初回インストール {#powershell-first-time}

インストールスクリプトは、拡張機能の最新バージョンを Azure Web App または Azure Function App に追加します。これはリソースグループ単位ではなく、アプリ単位で行われます。

1. Azure CLI または Azure Cloud Shell を開きます。
2. 次のコマンドを使用してインストールスクリプトをダウンロードします。

    ```
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. 次のコマンドを実行し、必要に応じて必須およびオプションの引数を渡します。

    ```
    .\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -DDSite <DATADOG_SITE> -DDEnv <DATADOG_ENV> -DDService <DATADOG_SERVICE> -DDVersion <DATADOG_VERSION> [-SlotName <SLOT_NAME>]
    ```

**注**: 上記のコマンドには、次の引数が必要です。

- `<USERNAME>`: Azure ユーザースコープのユーザー名です。
- `<PASSWORD>`: Azure ユーザースコープのパスワードです。
- `<SUBSCRIPTION_ID>`: Azure [サブスクリプション ID](https://docs.microsoft.com/en-us/azure/media-services/latest/setup-azure-subscription-how-to) です。
- `<RESOURCE_GROUP_NAME>`: Azure リソースグループ名です。
- `<SITE_NAME>`: アプリの名前です。
- `<DATADOG_API_KEY>`: [Datadog API キー](https://app.datadoghq.com/organization-settings/api-keys)です。

また、`DATADOG_SITE` を [Datadog サイト][32] に設定します。`DATADOG_SITE` のデフォルトは `datadoghq.com` です。サイトは次のとおりです: {{< region-param key="dd_site" code="true" >}}.

メインアプリではなくデプロイスロットを対象にするには、`-SlotName <SLOT_NAME>` を追加します。Azure Function Apps では、拡張機能のインストール失敗を防ぐため、`WEBSITE_PRIVATE_EXTENSIONS=0` のスロット固定設定も自動的に適用されます。詳細は [Azure Functions .NET APM Extension](/serverless/azure_functions/dotnet_extension/) を参照します。

[32]: /ja/getting_started/site/

### リソースグループの拡張機能の更新 {#powershell-resource-group}

更新スクリプトはリソースグループ全体に適用されます。このスクリプトは、拡張機能がインストールされているすべての Web App または Function App を更新します。Datadog 拡張機能がインストールされていない App Service アプリは影響を受けません。

1. Azure CLI または Azure Cloud Shell を開きます。
2. 次のコマンドを使用して更新スクリプトをダウンロードします。

    ```
    $baseUri="https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension"; Invoke-WebRequest -Uri "$baseUri/update-all-site-extensions.ps1" -OutFile "update-all-site-extensions.ps1"; Invoke-WebRequest -Uri "$baseUri/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. 次のコマンドを実行します。すべての引数が必要です。

    ```
    .\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD>
    ```

### 拡張機能の特定のバージョンのインストール {#powershell-specific-version}

Azure App Service UI は、拡張機能の特定のバージョンのインストールをサポートしていません。インストールスクリプトまたは更新スクリプトを使用してこれを行うことができます。

#### 単一のリソースへの特定のバージョンのインストール {#install-specific-version-on-a-single-resource}

単一のインスタンスに特定のバージョンをインストールするには、[拡張機能の初回インストール手順](#powershell-first-time)に従い、インストールコマンドに `-ExtensionVersion` パラメータを追加します。

```
.\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -ExtensionVersion <EXTENSION_VERSION>
```

`<EXTENSION_VERSION>` をインストールする拡張機能のバージョンに置き換えます。例: `1.4.0`。

#### リソースグループ全体への特定のバージョンのインストール {#install-specific-version-on-an-entire-resource-group}

リソースグループに特定のバージョンをインストールするには、[リソースグループの拡張機能を更新する手順](#powershell-resource-group)に従い、インストールコマンドに `-ExtensionVersion` パラメータを追加します。

```
.\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD> -ExtensionVersion <EXTENSION_VERSION>
```

`<EXTENSION_VERSION>` を、インストールする拡張機能のバージョンに置き換えます。例: `1.4.0`

### ARM(Azure Resource Management) テンプレート {#arm-template}

多くの組織では、Infrastructure as Code を実践するために、[Azure Resource Management (ARM) テンプレート](https://docs.microsoft.com/en-us/azure/azure-resource-manager/templates/overview)を使用しています。App Service 拡張機能をこれらのテンプレートに組み込むには、[Datadog の App Service 拡張機能インストールテンプレート](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates)をデプロイに組み込み、拡張機能を追加して App Service リソースとともに構成します。

{{% /tab %}}
{{% tab "Java" %}}

<div class="alert alert-danger">Java Web Apps では、プログラムによる管理は利用できません。<br/><br/>
    他の App Service リソースタイプやランタイムのサポートに関心がありますか？<a href="https://forms.gle/n4nQcxEyLqDBMCDA7">サインアップ</a>すると、プレビューが利用可能になった際に通知を受け取れます。</div>

{{% /tab %}}
{{< /tabs >}}

## プロファイリング {#profiling}

<div class="alert alert-info">
Datadog の Continuous Profiler は、Windows Azure App Service 上の .NET と Node.js 向けにプレビューとして提供されています。
</div>

[Continuous Profiler][6] を有効にするには、環境変数 `DD_PROFILING_ENABLED=true` を設定します。

## デプロイメント {#deployment}

{{% aas-workflow-windows %}}

## トラブルシューティング {#troubleshooting}

### [Serverless View](サーバーレスビュー) でアプリの設定が誤っていると判定された場合や、トレースに対応するメトリクスがない場合 {#if-your-apps-are-identified-as-being-misconfigured-in-the-serverless-view-andor-you-are-missing-corresponding-metrics-for-your-traces}

アプリケーションを監視するための Azure インテグレーションが設定されていない可能性があります。適切に設定すると、Datadog プラットフォームでメトリクス、トレース、ログを関連付けやすくなります。Azure インテグレーションが設定されていないと、トレースの重要なコンテキストが欠落します。修正するには: 

1. Azure インテグレーションのタイルに移動します。

2. アプリケーションが実行されている Azure サブスクリプションに [Azure インテグレーション][3] がインストールされていることを確認します。

3. 適用した App Service プランのフィルタリングルールに、アプリが実行されている App Service プランが含まれていることを確認します。App Service プランが含まれていない場合、そのプランでホストされているすべてのアプリと関数も含まれません。アプリ自体のタグは、Datadog によるフィルタリングには使用されません。

### APM(アプリケーションパフォーマンスモニタリング) トレースが Datadog に表示されない場合 {#if-apm-traces-are-not-appearing-in-datadog}

1. `DD_SITE` と `DD_API_KEY` が正しく設定されていることを確認します。

2. アプリケーションを完全に停止してから起動します。

3. 解決しない場合は、拡張機能をアンインストールして再インストールします(これにより、最新バージョンが実行されていることも確認できます)。

**注**: サポートチームによるアプリケーションエラーの調査を迅速に進めるため、`DD_TRACE_DEBUG:true` を設定し、Datadog のログディレクトリ (`%AzureAppServiceHomeDirectory%\LogFiles\datadog`) の内容をメールに添付します。

まだサポートが必要ですか？[Datadogサポート][4]にお問い合わせください。

### トレースに無関係なスパンが表示される場合 {#if-you-see-an-unrelated-span-in-a-trace}

App Service プランで自動スケーリングが有効になっており、無関係なトレースが結合されている場合、Azure プラットフォームのヘルスプローブ (`User-Agent: HttpScaleManager`) が古い W3C(World Wide Web Consortium) トレースコンテキストを保持している可能性があります。アプリへのすべての呼び出し元に Datadog の計測が導入されている場合は、影響を受けるアプリに `DD_TRACE_PROPAGATION_STYLE_EXTRACT=datadog` を設定し、トレースコンテキストの抽出を Datadog 形式に制限します。Datadog の計測が導入されていない呼び出し元があるアプリでは、この設定により Datadog はそれらの呼び出し元の W3C トレースコンテキストを無視し、リクエストを親トレースに結合せず、切り離されたトレースに分けます。

### 関連情報 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/extend/dogstatsd
[2]: /ja/metrics/custom_metrics/
[3]: /ja/integrations/azure/
[4]: /ja/help
[5]: https://app.datadoghq.com/integrations/azure
[6]: /ja/profiler/