---
aliases:
- /ja/serverless/azure_app_services/azure_app_services_linux
further_reading:
- link: /tracing/trace_collection/single-step-apm/
  tag: ドキュメント
  text: シングルステップ APM インスツルメンテーション
- link: https://www.datadoghq.com/blog/monitor-azure-app-service-linux/
  tag: ブログ
  text: Datadog を使用して Azure App Service 上の Linux Web アプリを監視する
title: Azure App Service - Linux コード
---
## 概要 {#overview}

このページでは、Datadog Agent を使用して Linux Azure App Service アプリケーションをインスツルメントする方法を説明します。このページの手順では、サイドカーコンテナと Linux Azure App Service のアプリケーション設定を使用して、アプリケーションをインスツルメントし、その構成を管理します。

サイドカー方式を使用したくない場合(非推奨)は、代わりに [Datadog ラッパーを使用した Azure App Service - Linux コードデプロイのインスツルメンテーション][1]の手順に従います。

**サポートされているランタイム**: Java、Node.js、.NET、PHP、Python

## セットアップ {#setup}

### Azure インテグレーション {#azure-integration}

まだインストールしていない場合は、[Datadog-Azure インテグレーション][10]をインストールして、メトリクスとログを収集します。

### インスツルメンテーション {#instrumentation}

{{< tabs >}}
{{% tab "Agent スキル" %}}

プロジェクトディレクトリから、Claude Code、Cursor、Codex などのコーディングアシスタントにこのプロンプトを貼り付けます。

{{< code-block lang="text" >}}
Using the skill at https://github.com/datadog-labs/agent-skills/blob/main/dd-instrument-azure-serverless/SKILL.md, set up Datadog Serverless Monitoring for my Azure App Service web apps.
{{< /code-block >}}

このスキルは、Web アプリのデプロイ方法(Terraform、Bicep、ARM、または Datadog CLI)を検出し、`serverless-init` サイドカーと Datadog SDK をアプリに追加します。このスキルはコードと構成を編集しますが、デプロイは行いません。また、Datadog CLI が稼働中のリソースを変更する前に確認を求めます。このスキルは SDK をインストールするため、[APM トレーシングのセットアップ](#set-up-apm-tracing)をスキップします。

{{% /tab %}}
{{% tab "Datadog CLI" %}}

Azure で認証されたシェル([Azure Cloud Shell][203]、または [Azure CLI][202] で `az login` を実行した後のローカル環境など)から、最新の [Datadog CLI][201] を使用します。

次のコマンドを実行してサイドカーコンテナを構成し、Single Step Instrumentation (Preview) を使用して Datadog SDK をインストールします。

```shell
export DD_API_KEY=<DATADOG_API_KEY>
export DD_SITE=<DATADOG_SITE>
npx -y @datadog/datadog-ci@latest aas instrument -s <subscription-id> -g <resource-group-name> -n <app-service-name> --apm-enabled
```

`DD_SITE` の設定値: {{< region-param key="dd_site" code="true" >}} (デフォルトは `datadoghq.com` です)。統合サービスタグ付けには、`--service`、`--env`、`--version` などのフラグを使用します。すべてのオプションを確認するには、コマンドに `--help` を追加します。

**Single Step Instrumentation (Preview)**: `--apm-enabled` は Datadog SDK を自動的にインストールするため、APM トレーシングのセットアップセクションをスキップできます。サポートされているランタイムについては、[Single Step Instrumentation の互換性][204]を参照してください。デプロイ時間を短縮する場合や SDK を自分で管理する場合は、`--apm-enabled` を省略し、[APM トレーシングのセットアップ](#set-up-apm-tracing)セクションで手動でインストールします。

`aas instrument` コマンドは 1 回だけ実行すればよく、その設定はデプロイ後も保持されます。自動トレースを停止する場合や Datadog SDK を自分で管理する場合は、`--apm-enabled` を指定せずにコマンドを再実行します。データの送信を停止し、この Web App からすべての Datadog インスツルメンテーションを削除するには、同じ指定子を使用して `npx -y @datadog/datadog-ci@latest aas uninstrument` を実行します。

[201]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli
[202]: https://learn.microsoft.com/en-us/cli/azure/install-azure-cli
[203]: https://portal.azure.com/#cloudshell/
[204]: /ja/tracing/trace_collection/single-step-apm/compatibility/#supported-language-runtimes

{{% /tab %}}
{{% tab "Terraform" %}}

[Linux Web App 用 Datadog Terraform モジュール][1]は、[azurerm_linux_web_app][2] リソースをラップし、必要な環境変数と serverless-init サイドカーを追加することで、Web App を Datadog Serverless Monitoring 用に自動的に構成します。

Terraform をまだセットアップしていない場合は、[Terraform をインストール][3]し、新しいディレクトリと `main.tf` という名前のファイルを作成します。

次に、Terraform 構成に以下を追加し、必要に応じて変更します。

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
  resource_group_name = "my-resource-group"   // Replace with your resource group name
  os_type             = "Linux"
  location            = "eastus"
  sku_name            = "P1v2"
}

module "my_web_app" {
  source  = "DataDog/web-app-datadog/azurerm//modules/linux"
  version = "~> 1.0"

  name                = "my-web-app"        // Replace with your web app name
  resource_group_name = "my-resource-group" // Replace with your resource group name
  service_plan_id     = azurerm_service_plan.my_asp.id
  location            = "eastus"

  datadog_api_key = var.datadog_api_key
  datadog_service = "my-service" // Replace with your service name
  datadog_env     = "prod"       // Replace with your environment (e.g. prod, staging)
  datadog_version = "0.0.0"      // Replace with your application version

  site_config = {
    application_stack = {
      python_version = "3.13" // change for your specific runtime
    }
  }
  app_settings = {
    DD_TRACE_ENABLED = "true" // Example setting
  }
}
```

最後に `terraform apply` を実行し、表示されるプロンプトに従います。

[Datadog Linux Web App モジュール][4]は Web App リソースのみをデプロイするため、[コードのデプロイ][5]は別途行う必要があります。

[1]: https://registry.terraform.io/modules/DataDog/web-app-datadog/azurerm/latest/submodules/linux
[2]: https://registry.terraform.io/providers/hashicorp/azurerm/latest/docs/resources/linux_web_app
[3]: https://developer.hashicorp.com/terraform/install
[4]: https://registry.terraform.io/modules/DataDog/web-app-datadog/azurerm/latest/submodules/linux
[5]: https://learn.microsoft.com/en-us/azure/app-service/getting-started

{{% /tab %}}
{{% tab "Bicep" %}}

既存の Web App を更新して、必要な Datadog アプリ設定とサイドカーを以下のように追加します。

```bicep
resource webApp 'Microsoft.Web/sites@2025-03-01' = {
  // ...
  properties: {
    // ...
    siteConfig: {
      // ...
      appSettings: concat(datadogAppSettings, [
        //... Your existing app settings
      ])
    }
  }
}

@secure()
param datadogApiKey string

var datadogAppSettings = [
  { name: 'DD_API_KEY', value: datadogApiKey }
  { name: 'DD_SITE', value: 'datadoghq.com' }  // Replace with your Datadog site
  { name: 'DD_SERVICE', value: 'my-service' }  // Replace with your service name
  { name: 'DD_ENV', value: 'prod' }            // Replace with your environment (e.g. prod, staging)
  { name: 'DD_VERSION', value: '0.0.0' }       // Replace with your application version
  { name: 'WEBSITES_ENABLE_APP_SERVICE_STORAGE', value: 'true' }
  // Uncomment for .NET applications
  // { name: 'DD_DOTNET_TRACER_HOME', value: '/datadog/tracer' }
  // { name: 'CORECLR_ENABLE_PROFILING', value: '1' }
  // { name: 'CORECLR_PROFILER', value: '{846F5F1C-F9AE-4B07-969E-05C26BC060D8}' }
  // { name: 'CORECLR_PROFILER_PATH', value: '/datadog/tracer/Datadog.Trace.ClrProfiler.Native.so' }
  { name: 'DD_LOGS_INJECTION', value: 'true' }
  { name: 'DD_TRACE_ENABLED', value: 'true' }
  // Add any additional options here
]

resource sidecar 'Microsoft.Web/sites/sitecontainers@2025-03-01' = {
  parent: webApp
  name: 'datadog-sidecar'
  properties: {
    image: 'index.docker.io/datadog/serverless-init:latest'
    isMain: false
    targetPort: '8126'
    environmentVariables: [for v in datadogAppSettings: { name: v.name, value: v.name }]
  }
}
```

更新したテンプレートを再デプロイします。

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

すべての環境変数の説明については、[[Manual](手動)タブ](?tab=manual#instrumentation)を参照してください。


{{% /tab %}}
{{% tab "ARMテンプレート" %}}

既存の Web App を更新して、必要な Datadog アプリ設定とサイドカーを以下のように追加します。

```jsonc
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
  "parameters": {
    "webAppName": {
      "type": "string"
    },
    // ...
    "datadogApiKey": {
      "type": "securestring"
    }
  },
  "variables": {
    "datadogAppSettings": [
      { "name": "DD_API_KEY", "value": "[parameters('datadogApiKey')]" },
      { "name": "DD_SITE", "value": "datadoghq.com" }, // Replace with your Datadog site
      { "name": "DD_SERVICE", "value": "my-service" }, // Replace with your service name
      { "name": "DD_ENV", "value": "prod" },           // Replace with your environment (e.g. prod, staging)
      { "name": "DD_VERSION", "value": "0.0.0" },      // Replace with your application version
      { "name": "WEBSITES_ENABLE_APP_SERVICE_STORAGE", "value": "true" },
      // Uncomment for .NET applications
      // { "name": "DD_DOTNET_TRACER_HOME", "value": "/datadog/tracer" }
      // { "name": "CORECLR_ENABLE_PROFILING", "value": "1" }
      // { "name": "CORECLR_PROFILER", "value": "{846F5F1C-F9AE-4B07-969E-05C26BC060D8}" }
      // { "name": "CORECLR_PROFILER_PATH", "value": "/datadog/tracer/Datadog.Trace.ClrProfiler.Native.so" }
      { "name": "DD_LOGS_INJECTION", "value": "true" },
      { "name": "DD_TRACE_ENABLED", "value": "true" }
      // Add any additional options here
    ],
    "yourAppSettings": [
      // Add your app settings here
    ]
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
          "appSettings": "[concat(variables('datadogAppSettings'), variables('yourAppSettings'))]"
        }
      }
    },
    "sidecar": {
      "type": "Microsoft.Web/sites/sitecontainers",
      "apiVersion": "2025-03-01",
      "name": "[concat(parameters('webAppName'), '/datadog-sidecar')]",
      "properties": {
        "image": "index.docker.io/datadog/serverless-init:latest",
        "isMain": false,
        "targetPort": "8126",
        "copy": [{
          "name": "environmentVariables", "count": "[length(variables('datadogAppSettings'))]",
          "input": {
            "name": "[variables('datadogAppSettings')[copyIndex('environmentVariables')].name]",
            "value": "[variables('datadogAppSettings')[copyIndex('environmentVariables')].name]"
          }
        }],
      }
    }
  }
}
```

更新したテンプレートを再デプロイします。

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

すべての環境変数の説明については、[[Manual] タブ](?tab=manual#instrumentation)を参照してください。

{{% /tab %}}
{{% tab "手動" %}}

1. **Datadog 用のサイドカーコンテナを構成します**。

   1. Azure で [{{< ui >}}Deployment{{< /ui >}}] > [{{< ui >}}Deployment Center{{< /ui >}}] に移動します。[{{< ui >}}Containers{{< /ui >}}] タブを選択します。
   1. [{{< ui >}}Add{{< /ui >}}] をクリックし、[{{< ui >}}Custom container{{< /ui >}}] を選択します。
   1. [{{< ui >}}Edit container{{< /ui >}}] フォームに以下を入力します。
      - [{{< ui >}}Image source{{< /ui >}}]: [Other container registries](その他のコンテナレジストリ)
      - [{{< ui >}}Image type{{< /ui >}}]: [Public](パブリック)
      - {{< ui >}}Registry server URL{{< /ui >}}: `index.docker.io`
      - {{< ui >}}Image and tag{{< /ui >}}: `datadog/serverless-init:latest`
      - [{{< ui >}}Port{{< /ui >}}]: 8126
      - [{{< ui >}}Environment variables{{< /ui >}}] で [{{< ui >}}Allow access to all app settings{{< /ui >}}] オプションを有効にします。

        {{< img src="serverless/azure_app_service/app_settings.png" alt="Azure の [Environment Variables](環境変数) セクション。[Allow access to all app settings](すべてのアプリ設定へのアクセスを許可する) オプションのチェックボックスがオンになっています。" >}}

   1. [{{< ui >}}Apply{{< /ui >}}] を選択します。

2. **環境変数を構成します**。
   Azure で、[{{< ui >}}Settings{{< /ui >}}] > [{{< ui >}}Environment Variables{{< /ui >}}] > [{{< ui >}}App Settings{{< /ui >}}] に以下のキーと値のペアを追加します: 

`DD_API_KEY`
: **値**: Datadog API キー。<br>
Datadog の [Organization Settings > API Keys][301] を参照してください。<br>

`DD_SITE`
: **値**:{{< region-param key="dd_site" code="true" >}}<br>
[Datadog サイト][302]。デフォルトは `datadoghq.com` です。<br>
このページの右側のナビゲーションバーにある [Datadog Site](Datadog サイト) ドロップダウンメニューを使用して、サイトを選択します。<br>

`DD_SERVICE`
: **値**: アプリケーションのサービス名。<br>
`package.json` の name フィールドの値がデフォルトになります。<br>
`service` タグの詳細については、[Unified Service Tagging][303] を参照してください。<br>

`DD_ENV`
: **値**: アプリケーションの環境名。<br>
このフィールドにデフォルト値はありません。<br>
`env` タグの詳細については、[Unified Service Tagging][303] を参照してください。<br>

`DD_VERSION`
: **値**: アプリケーションのバージョン。<br>
このフィールドにデフォルト値はありません。<br>
`version` タグの詳細については、[Unified Service Tagging][303] を参照してください。<br>

`WEBSITES_ENABLE_APP_SERVICE_STORAGE`
: **値**: `true`<br>
この環境変数を `true` に設定すると、`/home/` マウントが永続化され、サイドカーと共有できるようになります。<br>

`DD_SERVERLESS_LOG_PATH`
: **値**: サイドカーがログを収集するために使用するログパス。<br>
ログの書き込み先。例: `/home/LogFiles/*.log` または `/home/LogFiles/myapp/*.log`。<br>

`DD_AAS_INSTANCE_LOGGING_ENABLED`
: **値**: false <br>
`true` の場合、追加のファイルパスに対するログ収集が自動的に構成されます: `/home/LogFiles/*$COMPUTERNAME*.log`

`DD_AAS_INSTANCE_LOG_FILE_DESCRIPTOR`
: **値**: より正確なログテールのために使用されるオプションのファイル記述子。<br>
頻繁にログローテーションが発生するシナリオで推奨されます。例えば、`_default_docker` を設定すると、ログテーラーはローテーションされたファイルを無視し、Azure のアクティブなログファイルのみを対象とするように構成されます。<br>

<div class="alert alert-info">アプリケーションに複数のインスタンスがある場合は、アプリケーションのログファイル名に <code>$COMPUTERNAME</code> 変数を含めます。これにより、同じファイルを読み取る複数のインスタンスから、ログテーリングによって重複したログが作成されるのを防ぎます。この機能変数を有効にすると、 <code>DD_SERVERLESS_LOG_PATH</code> が設定されるのも防げます。これは、重複するログの取り込みを防ぐためです。</div>




{{% collapse-content title=".NET: 追加で必要な環境変数" level="h4" id="dotnet-additional-settings" %}}

.NETアプリケーションの場合、以下の環境変数が**必要**です。詳細は、`Datadog.Tracer.Bundle` [Nuget パッケージの README ファイル][1]を参照します。

`DD_DOTNET_TRACER_HOME`
: **値**: `/home/site/wwwroot/datadog`<br>
Datadog .NET SDK を含むディレクトリへのパス。<br>

`CORECLR_ENABLE_PROFILING`
: **値**: `1`<br>
.NET ランタイムでインストルメンテーション API を有効にします。<br>

`CORECLR_PROFILER`
: **値**: `{846F5F1C-F9AE-4B07-969E-05C26BC060D8}`<br>
Datadog の .NET インストルメンテーションライブラリの識別子。<br>

`CORECLR_PROFILER_PATH`
: **値**: `/home/site/wwwroot/datadog/`<br>
`linux-x64/Datadog.Trace.ClrProfiler.Native.so` (単一行)<br>
.NET ランタイムによって読み込まれるインストルメンテーションライブラリへのパス。<br>

[1]: https://www.nuget.org/packages/Datadog.Trace.Bundle#readme-body-tab

{{% /collapse-content %}}

[301]: https://app.datadoghq.com/organization-settings/api-keys
[302]: /ja/getting_started/site/
[303]: /ja/getting_started/tagging/unified_service_tagging

{{% /tab %}}
{{< /tabs >}}

{{% svl-tracing-env %}}

### APM トレーシングのセットアップ {#set-up-apm-tracing}

**注**: シングルステップインストルメンテーションを有効にした場合、またはエージェントスキルを使用してセットアップした場合は、このセクションをスキップします。

使用する言語の Datadog SDK をインストールします: 

{{< tabs >}}
{{% tab "Java" %}}

Java では、コマンドライン引数 `javaagent`を使用してインストルメンテーションコードを追加できます。

1. [Datadog Java SDK の最新バージョン][101]をダウンロードします。
1. SDK をプロジェクト内に配置します。デプロイメントに含める必要があります。
   `azure-webapp-maven`プラグインを使用している場合は、Java SDK をタイプ `lib`のリソースエントリとして追加できます。
1. 環境変数 `JAVA_OPTS`を `-javaagent:/home/site/libs/dd-java-agent.jar`に設定します。アプリケーションがデプロイされると、Java トレーサーが `/home/site/libs/dd-java-agent.jar`にコピーされます。

アプリケーションの起動時にインストルメンテーションが開始されます。

[101]: https://dtdg.co/latest-java-tracer

{{% /tab %}}
{{% tab "Node.js" %}}

1. `dd-trace`パッケージをインストールします
   ```
   npm install dd-trace
   ```
2. 環境変数 `NODE_OPTIONS`を使用して Node.js トレーサーを初期化します: 
   ```
   NODE_OPTIONS='--require dd-trace/init'
   ```

{{% /tab %}}
{{% tab ".NET" %}}

`Datadog.Trace.Bundle` Nuget パッケージをプロジェクトに追加します。詳細については、[Nuget パッケージページ][102]を参照します。

例: 

```shell
dotnet add package Datadog.Trace.Bundle --version 3.21.0
```

[102]: https://www.nuget.org/packages/Datadog.Trace.Bundle#readme-body-tab

{{% /tab %}}
{{% tab "PHP" %}}

以下のスクリプトを実行して、Datadog の PHP SDK をインストールします。
startup.sh:

```bash
#!/usr/bin/env bash

echo "Setting up Datadog tracing for PHP"
DD_PHP_TRACER_VERSION=1.8.3
DD_PHP_TRACER_URL=https://github.com/DataDog/dd-trace-php/releases/download/${DD_PHP_TRACER_VERSION}/datadog-setup.php

echo "Installing PHP tracer from ${DD_PHP_TRACER_URL}"
if curl -LO --fail "${DD_PHP_TRACER_URL}"; then
    eval "php datadog-setup.php --php-bin=all"
else
    echo "Downloading the tracer was unsuccessful"
    return
fi

# This line is can be uncommented if the project contains an nginx configuration in the project root
# cp /home/site/wwwroot/default /etc/nginx/sites-available/default && service nginx reload

service nginx reload
```

この bash スクリプトはスタートアップコマンドとして実行することを想定しており、PHP にトレーシングモジュールをインストールしてから NGINX サービスを再起動します。

{{% /tab %}}
{{% tab "Python" %}}

1. `ddtrace`をプロジェクトに追加します。
1. スタートアップコマンドを変更します。新しいコマンドでは、元のコマンドを引数として `ddtrace-run`を実行する必要があります。つまり、スタートアップコマンドが `foo`の場合は、`ddtrace-run foo`を実行するように変更します。

   例: 
   ```ssh
   ddtrace-run gunicorn --bind=0.0.0.0 --timeout 600 quickstartproject.wsgi
   ```

{{% /tab %}}
{{< /tabs >}}

### デプロイメントスロット{#deployment-slots}

<div class="alert alert-info">デプロイメントスロットのインストルメンテーションはプレビュー版です。プレビュー期間中、スロットからのテレメトリはメインの Web アプリケーションの下に表示されます。スロットと本番環境のテレメトリを区別するには、各スロットに異なる値を設定して <a href="/getting_started/tagging/unified_service_tagging/">統合サービスタグ付け</a>を構成します。</div>

{{% collapse-content title="デプロイメントスロットのインストルメンテーション" level="h4" %}}

メインの Web アプリケーションではなく[デプロイメントスロット][801]をインストルメントするには、以下のいずれかの方法を使用します。

[801]: https://learn.microsoft.com/en-us/azure/app-service/deploy-staging-slots

{{< tabs >}}
{{% tab "Datadog CLI" %}}

最新の [Datadog CLI][1]を使用して、`--slot`フラグを追加します。`--service`、`--env`、および `--version`を使用してスロットに個別の統合サービスタグ付けの値を設定し、`--apm-enabled`を追加してシングルステップインストルメンテーション (プレビュー)を使用します。

デプロイメントスロットの名前を確認するには、以下を実行します。

```shell
az webapp deployment slot list --query '[].name' -o tsv -g <resource-group> -n <web-app>
```

```shell
npx -y @datadog/datadog-ci@latest aas instrument -s <subscription-id> -g <resource-group-name> -n <app-service-name> \
  --slot <slot-name> \
  --service <service-name> --env <slot-env> --version <app-version> \
  --apm-enabled
```

または、`--resource-id`フラグを使用して完全なスロットリソース ID を指定します: 

```shell
npx -y @datadog/datadog-ci@latest aas instrument --resource-id /subscriptions/<subscription-id>/resourceGroups/<resource-group>/providers/Microsoft.Web/sites/<app-name>/slots/<slot-name> \
  --service <service-name> --env <slot-env> --version <app-version> \
  --apm-enabled
```

**注**: `--env`を渡すと、CLI は `DD_ENV`をスティッキー設定としてマークするため、`env`タグはスロットの入れ替え後も保持されます。`--apm-enabled`を使用すると、CLI は SDK インジェクションの環境変数もスティッキー設定としてマークします。これにより、スロットの入れ替え時に、あるスロットの SDK 構成が別のスロットにコピーされるのを防ぎます。

[1]: https://github.com/DataDog/datadog-ci#how-to-install-the-cli

{{% /tab %}}
{{% tab "Terraform" %}}

[Datadog Linux Web App Slotモジュール][1]を使用します。

```tf
module "my_web_app_slot" {
  source  = "DataDog/web-app-datadog/azurerm//modules/linux-slot"
  version = "~> 1.0"

  name                = "staging"             // Replace with your slot name
  app_service_id      = module.my_web_app.id  // Reference to your main web app
  resource_group_name = "my-resource-group"   // Replace with your resource group name

  datadog_api_key = var.datadog_api_key
  datadog_service = "my-service" // Replace with your service name
  datadog_env     = "staging"    // Set a distinct value for each slot
  datadog_version = "0.0.0"      // Replace with your application version

  site_config = {
    application_stack = {
      python_version = "3.13" // change for your specific runtime
    }
  }
  app_settings = {
    DD_TRACE_ENABLED = "true" // Example setting
  }
}
```

`terraform apply`を実行し、プロンプトに従ってください。

**注**: メインの Web アプリモジュールで `datadog_env`が設定されている場合、モジュールは `DD_ENV`をスティッキー設定としてマークするため、`env`タグはスロットの入れ替え後も保持されます。

[1]: https://registry.terraform.io/modules/DataDog/web-app-datadog/azurerm/latest/submodules/linux-slot

{{% /tab %}}
{{% tab "Bicep" %}}

メインの Web アプリではなく、デプロイメントスロットを対象とするようにテンプレートを更新します: 

```bicep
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
      appSettings: concat(datadogAppSettings, [
        //... Your existing app settings
      ])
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

@secure()
param datadogApiKey string

var datadogAppSettings = [
  { name: 'DD_API_KEY', value: datadogApiKey }
  { name: 'DD_SITE', value: 'datadoghq.com' }  // Replace with your Datadog site
  { name: 'DD_SERVICE', value: 'my-service' }  // Replace with your service name
  { name: 'DD_ENV', value: 'staging' }          // Set a distinct value for each slot
  { name: 'DD_VERSION', value: '0.0.0' }       // Replace with your application version
  { name: 'WEBSITES_ENABLE_APP_SERVICE_STORAGE', value: 'true' }
  // Uncomment for .NET applications
  // { name: 'DD_DOTNET_TRACER_HOME', value: '/datadog/tracer' }
  // { name: 'CORECLR_ENABLE_PROFILING', value: '1' }
  // { name: 'CORECLR_PROFILER', value: '{846F5F1C-F9AE-4B07-969E-05C26BC060D8}' }
  // { name: 'CORECLR_PROFILER_PATH', value: '/datadog/tracer/Datadog.Trace.ClrProfiler.Native.so' }
  { name: 'DD_LOGS_INJECTION', value: 'true' }
  { name: 'DD_TRACE_ENABLED', value: 'true' }
  // Add any additional options here
]

resource sidecar 'Microsoft.Web/sites/slots/sitecontainers@2025-03-01' = {
  parent: slot
  name: 'datadog-sidecar'
  properties: {
    image: 'index.docker.io/datadog/serverless-init:latest'
    isMain: false
    targetPort: '8126'
    environmentVariables: [for v in datadogAppSettings: { name: v.name, value: v.name }]
  }
}
```

更新したテンプレートを再デプロイします。

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

**注**: Azure アプリの設定は、デフォルトでスロット間で入れ替わります。上記の `slotConfigNames`リソースは `DD_ENV`をスティッキーとしてマークするため、`env`タグはスロットの入れ替え後も保持されます。

`slotConfigNames`リソースは、スティッキー設定リストを完全に置き換えます。`existingStickyAppSettingNames`ですでにスティッキーとしてマークされている設定、または新しいアプリの場合は `[]`を渡します。名前を省略した設定は、スティッキー設定が解除されます。

{{% /tab %}}
{{% tab "ARMテンプレート" %}}

メインの Web アプリではなく、デプロイメントスロットを対象とするようにテンプレートを更新します: 

```jsonc
{
  "$schema": "https://schema.management.azure.com/schemas/2019-04-01/deploymentTemplate.json#",
  "contentVersion": "1.0.0.0",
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
  "variables": {
    "datadogAppSettings": [
      { "name": "DD_API_KEY", "value": "[parameters('datadogApiKey')]" },
      { "name": "DD_SITE", "value": "datadoghq.com" }, // Replace with your Datadog site
      { "name": "DD_SERVICE", "value": "my-service" }, // Replace with your service name
      { "name": "DD_ENV", "value": "staging" },        // Set a distinct value for each slot
      { "name": "DD_VERSION", "value": "0.0.0" },      // Replace with your application version
      { "name": "WEBSITES_ENABLE_APP_SERVICE_STORAGE", "value": "true" },
      // Uncomment for .NET applications
      // { "name": "DD_DOTNET_TRACER_HOME", "value": "/datadog/tracer" }
      // { "name": "CORECLR_ENABLE_PROFILING", "value": "1" }
      // { "name": "CORECLR_PROFILER", "value": "{846F5F1C-F9AE-4B07-969E-05C26BC060D8}" }
      // { "name": "CORECLR_PROFILER_PATH", "value": "/datadog/tracer/Datadog.Trace.ClrProfiler.Native.so" }
      { "name": "DD_LOGS_INJECTION", "value": "true" },
      { "name": "DD_TRACE_ENABLED", "value": "true" }
      // Add any additional options here
    ],
    "yourAppSettings": [
      // Add your app settings here
    ]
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
          "appSettings": "[concat(variables('datadogAppSettings'), variables('yourAppSettings'))]"
        }
      }
    },
    "sidecar": {
      "type": "Microsoft.Web/sites/slots/sitecontainers",
      "apiVersion": "2025-03-01",
      "name": "[concat(parameters('webAppName'), '/', parameters('slotName'), '/datadog-sidecar')]",
      "properties": {
        "image": "index.docker.io/datadog/serverless-init:latest",
        "isMain": false,
        "targetPort": "8126",
        "copy": [{
          "name": "environmentVariables", "count": "[length(variables('datadogAppSettings'))]",
          "input": {
            "name": "[variables('datadogAppSettings')[copyIndex('environmentVariables')].name]",
            "value": "[variables('datadogAppSettings')[copyIndex('environmentVariables')].name]"
          }
        }]
      }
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

更新したテンプレートを再デプロイします。

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file <TEMPLATE FILE>
```

**注**: Azure アプリの設定は、デフォルトでスロット間で入れ替わります。上記の `slotConfigNames`リソースは `DD_ENV`をスティッキーとしてマークするため、`env`タグはスロットの入れ替え後も保持されます。

`slotConfigNames`リソースは、スティッキー設定リストを完全に置き換えます。`existingStickyAppSettingNames`ですでにスティッキーとしてマークされている設定、または新しいアプリの場合は `[]`を渡します。名前を省略した設定は、スティッキー設定が解除されます。

{{% /tab %}}
{{< /tabs >}}

{{% /collapse-content %}}

### Datadog でのトレースの表示 {#view-traces-in-datadog}

アプリケーションを変更した場合 (Datadog SDK の追加やログ記録の更新など)、再デプロイします。アプリケーションの再起動後、Datadog の [APM Service page][2]に移動し、アプリケーションに設定したサービス名 (`DD_SERVICE`)を検索します。

### カスタムメトリクス{#custom-metrics}

アプリケーションがカスタムメトリクスを送信するように構成するには、ランタイムに応じた手順に従います: 

- [Java][3]
- [Node.js][4]
- [.NET][5]
- [PHP][6]
- [Python][7]

### 継続的プロファイラー{#continuous-profiler}

<div class="alert alert-info">
Datadog の継続的プロファイラーは、Linux Azure App Service 上の Python および Node.js 向けにプレビュー版として提供されています。
</div>

継続的プロファイラーを有効にするには、環境変数 `DD_PROFILING_ENABLED=true`を設定します。詳細については、[継続的プロファイラーのドキュメント][8]を参照してください。

## デプロイ{#deployment}

{{% aas-workflow-linux %}}

## トラブルシューティング{#troubleshooting}

トレースやカスタムメトリクスデータが期待どおりに受信されない場合は、サイドカー設定オプションで `DD_LOG_LEVEL`を設定し、エージェントのデバッグログを有効にします。トレーサーのデバッグを行うには、`DD_TRACE_DEBUG`を true に設定します。これにより、サイドカーと SDK の追加のデバッグログが生成されます。

デバッグログを受信するには、必ず {{< ui >}}App Service logs{{< /ui >}}を有効にします。

{{< img src="serverless/azure_app_service/app-service-logs.png" alt="Azure App Service の設定: Azure UI の [Settings](設定) の [Monitoring](監視) セクションにある [App Service logs](App Service ログ)。[Application logging](アプリケーション ログ) オプションが [File System](ファイル システム) に設定されています。" style="width:100%;" >}}

{{< ui >}}Log stream{{< /ui >}} の内容を [Datadog Support][9] と共有してください。

App Service Plan で Automatic Scaling が有効になっており、関連のないトレースが結合されている場合、Azure プラットフォームのヘルスプローブ (`User-Agent: HttpScaleManager`) が古い W3C トレースコンテキストを保持している可能性があります。アプリへのすべての呼び出し元が Datadog でインスツルメントされている場合は、影響を受けるアプリに `DD_TRACE_PROPAGATION_STYLE_EXTRACT=datadog` を設定し、トレースコンテキストの抽出を Datadog の形式に制限します。Datadog でインスツルメントされていない呼び出し元があるアプリでは、この設定により、Datadog はそれらの呼び出し元の W3C トレースコンテキストを無視し、そのリクエストを親トレースに結合せず、切り離されたトレースにします。

## 参考資料 {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /ja/serverless/guide/azure_app_service_linux_code_wrapper_script
[2]: /ja/tracing/services/service_page/
[3]: /ja/extend/dogstatsd/?tab=java#dogstatsd-client
[4]: https://github.com/brightcove/hot-shots
[5]: /ja/extend/dogstatsd/?tab=dotnet#dogstatsd-client
[6]: /ja/extend/dogstatsd/?tab=php#dogstatsd-client
[7]: /ja/extend/dogstatsd/?tab=python#dogstatsd-client
[8]: /ja/profiler/
[9]: /ja/help
[10]: https://app.datadoghq.com/integrations/azure