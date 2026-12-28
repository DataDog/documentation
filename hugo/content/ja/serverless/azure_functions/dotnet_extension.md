---
title: Azure Functions .NET APM 拡張機能
---
## 概要 {#overview}

Datadog .NET APM 拡張機能は、Dedicated (App Service) または Premium プランで Windows 上で実行される .NET Azure Functions に対して、完全な APM トレースを提供します。

**要件**
- .NET ランタイム
- Windows OS
- Dedicated (App Service) または Premium ホスティングプラン
- デプロイメントスロット (強く推奨 — 信頼性の高いインストールとアップグレードに必要)

その他のすべての Azure Functions 構成 (異なるランタイム、OS、またはホスティングプラン) については、[Serverless Compatibility Layer][1] を使用します。

まだ設定していない場合は、先に [Datadog-Azure インテグレーション][2] をセットアップします。

## インストール {#installation}

<div class="alert alert-warning">初回インストールとアップグレードのいずれにおいても、アプリを完全に停止する必要があります。デプロイメントスロットを使用している場合は、スロットにインストールしてから本番環境にスワップします。<code>WEBSITE_PRIVATE_EXTENSIONS=0</code> スロットでは MoveDirectory の失敗を防ぐために必要ですが、ランタイムがプライベート拡張機能を読み込むことも妨げます。拡張機能は、スロットを本番環境にスワップした後に有効になります。設定しないでください <code>WEBSITE_PRIVATE_EXTENSIONS=0</code> 本番環境では。</div>

{{< tabs >}}
{{% tab "Bicep" %}}

[Function App スロット Bicep テンプレート](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.bicep)を使用します:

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

デプロイ:

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.bicep
```

**注:** `slotConfigNames` リソースはスティッキー設定のリスト全体を置き換えるため、既存のスロットのアプリ設定をすべて `appSettings` 配列に含める必要があります。既存のスロットスティッキー設定名を `existingStickyAppSettingNames` に渡すか、新しいアプリの場合は `[]` を渡します。`existingStickyAppSettingNames` から省略された名前の設定は、スロットへの固定が解除されます。

デプロイが完了したら、スロットを本番環境にスワップします:

```shell
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**拡張機能は入れ替え後にのみ読み込まれます。**`WEBSITE_PRIVATE_EXTENSIONS=0` を設定しているため、ランタイムはプライベート拡張機能を読み込みません。本番環境には `WEBSITE_PRIVATE_EXTENSIONS=0` を含めてはいけません。本番環境では拡張機能が読み込まれ、想定どおりにデータが送信されます。

{{% /tab %}}
{{% tab "ARM テンプレート" %}}

[Function App スロット ARM テンプレート](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.json)を使用します:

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

デプロイ:

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.json
```

**注:** `slotConfigNames` リソースはスティッキー設定のリスト全体を置き換えるため、既存のスロットのアプリ設定をすべて `appSettings` 配列に含める必要があります。既存のスロットスティッキー設定名を `existingStickyAppSettingNames` に渡すか、新しいアプリの場合は `[]` を渡します。`existingStickyAppSettingNames` から省略された名前の設定は、スティッキー設定ではなくなります。

デプロイが完了したら、スロットを本番環境にスワップします:

```bash
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**拡張機能は入れ替え後にのみ読み込まれます。**`WEBSITE_PRIVATE_EXTENSIONS=0` を設定しているため、ランタイムはプライベート拡張機能を読み込みません。本番環境には `WEBSITE_PRIVATE_EXTENSIONS=0` を含めてはいけません。本番環境では拡張機能が読み込まれ、想定どおりにデータが送信されます。

{{% /tab %}}
{{% tab "手動" %}}

1. [Azure ポータル][5] で、関数アプリに移動し、[{{< ui >}}Deployment slots{{< /ui >}}] を開きます。デプロイメントスロットを選択します。

2. スロットで [{{< ui >}}Configuration{{< /ui >}}] を開き、以下のアプリケーション設定を追加します:

   `WEBSITE_PRIVATE_EXTENSIONS`
   : **値**: `0`<br>
   拡張機能のインストール中に、Functions ランタイムが `C:\home\SiteExtensions\` のファイルロックを保持しないようにします。ステップ 3 で {{< ui >}}Deployment slot setting{{< /ui >}} (スティッキー) としてマークする必要があります。<br>

   `DD_API_KEY`
   : **値**: 自分の [Datadog API キー][6]。<br>

   `DD_SITE`
   : **値**: 自分の [Datadog サイト][7]。デフォルトは `datadoghq.com` です。<br>

   `DD_SERVICE`
   : **値**: アプリケーションのサービス名。<br>

   `DD_ENV`
   : **値**: アプリケーションの環境 (例: `staging`)。<br>

   `DD_VERSION`
   : **値**: アプリケーションのバージョン。<br>

3. [{{< ui >}}Save{{< /ui >}}] をクリックします。次に、[{{< ui >}}Configuration{{< /ui >}}] → [{{< ui >}}General settings{{< /ui >}}] → [{{< ui >}}Deployment slot settings{{< /ui >}}] を開き、`WEBSITE_PRIVATE_EXTENSIONS` をスロット設定としてマークします。これにより、入れ替え後もこの設定はこのスロットに残り、本番環境には反映されません。

4. **スロットを停止**するには、スロットの [{{< ui >}}Overview{{< /ui >}}] ページに移動し、[{{< ui >}}Stop{{< /ui >}}] をクリックします。
   <div class="alert alert-danger">拡張機能をインストールする前に、スロットを停止する必要があります。</div>

5. [{{< ui >}}Extensions{{< /ui >}}] に移動し、ランタイム用の Datadog APM 拡張機能を追加します。

6. **スロットを開始**するには、スロットの [{{< ui >}}Overview{{< /ui >}}] ページで [{{< ui >}}Start{{< /ui >}}] をクリックします。

7. **スロットを本番環境と入れ替えます。**スロットの [{{< ui >}}Overview{{< /ui >}}] ページで [{{< ui >}}Swap{{< /ui >}}] をクリックしてターゲットに [`production`] を選択するか、以下を実行します:

   ```shell
   az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
   ```
**拡張機能は入れ替え後にのみ読み込まれます。**`WEBSITE_PRIVATE_EXTENSIONS=0` を設定しているため、ランタイムはプライベート拡張機能を読み込みません。本番環境には `WEBSITE_PRIVATE_EXTENSIONS=0` を含めてはいけません。本番環境では拡張機能が読み込まれ、想定どおりにデータが送信されます。

[5]: https://portal.azure.com/
[6]: /ja/account_management/api-app-keys/
[7]: /ja/getting_started/site/

{{% /tab %}}
{{< /tabs >}}

## カスタムメトリクス{#custom-metrics}

Azure App Service 拡張機能には、Datadog のメトリクス集約サービスである [DogStatsD][dogstatsd] のインスタンスが含まれています。これにより、拡張機能を使用して Azure Function Apps からカスタムメトリクス、サービスチェック、およびイベントを Datadog に直接送信できるようになります。

{{% aas-custom-metrics-dotnet %}}

**注**: トレーシングを無効にしてカスタムメトリクスのみを送信するには、アプリケーションの構成で以下の変数を設定します:
  - `DD_TRACE_ENABLED` を `false` に設定します。
  - `DD_AAS_ENABLE_CUSTOM_METRICS` を `true` に設定します。

[カスタムメトリクス][5] の詳細を参照してください。

## ログ記録{#logging}

### アプリケーションのログ記録{#application-logging}

{{% aas-logging-dotnet %}}

### ログ記録用の環境変数{#environment-variables-for-logging}

最適なログ収集のために、Azure App Service のアプリケーション設定でこれらの環境変数を構成します:

| 変数 | 説明 | 例 |
|----------|-------------|---------|
| `DD_SERVICE` | アプリケーションのサービス名 | `my-function-app` |
| `DD_ENV` | アプリケーションの環境 | `production`、`staging`、`development` |
| `DD_LOGS_INJECTION` | トレースとログの相関を有効にする | `true` |

### ログ記録のベストプラクティス{#logging-best-practices}

- **トレース相関を有効にする**: ログとトレースを関連付けるには、`DD_LOGS_INJECTION=true` を設定します
- **適切なサービス名を設定する**: `DD_SERVICE` を使用して、ログが正しいサービス名で表示されるようにします
- **構造化ログを使用する**: ログの解析を容易にするため、アプリケーションに構造化ログを実装します

**注**: トレース ID の挿入はアプリケーション内で行われます。Azure リソースログは管理プレーンで Azure によって生成されるため、トレース ID は含まれません。

**コード例**

ILogger を使用した .NET アプリケーションでのログ記録の設定例:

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

**Program.cs の設定**

```csharp
using Microsoft.Extensions.Hosting;

var host = new HostBuilder()
    .ConfigureFunctionsWorkerDefaults()
    .Build();

await host.RunAsync();
```

[Agentless logging][6] を有効にすると、.NET トレーサーはストレージ設定やその他のパイプラインを必要とせずに、これらのログを Datadog に直接送信します。トレース相関を含めるには、`DD_LOGS_INJECTION=true` を設定します。

## プログラムによる管理 {#programmatic-management}

Datadog は、アプリごとに拡張機能をインストールまたは更新するための PowerShell スクリプトを提供しています。このスクリプトは、`DD_SERVICE` や `DD_ENV` などの変数の構成を処理できます。`-SlotName` が指定されている場合、スクリプトは停止およびインストールを行う前に、`WEBSITE_PRIVATE_EXTENSIONS=0` スティッキースロット設定を自動的に適用します。スクリプトによる拡張機能管理を使用すると、[リソースグループごとに拡張機能を一括更新](#powershell-resource-group)したり、[サイト拡張機能の特定のバージョンのインストールを指定](#powershell-specific-version)したりできます。スクリプトを使用して、CI/CD (継続的インテグレーション/継続的デリバリー) パイプラインにプログラムから拡張機能を追加したり、既にインストールされている拡張機能を検出して更新したりすることもできます。

### 前提条件 {#prerequisites}

- [Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) または [Azure Cloud Shell](https://docs.microsoft.com/en-us/azure/cloud-shell/overview)。
- Azure App Service [ユーザースコープの資格情報](https://docs.microsoft.com/en-us/azure/app-service/deploy-configure-credentials)。

### 拡張機能の初回インストール {#powershell-first-time}

インストールスクリプトは、拡張機能の最新バージョンを Azure Web App または Azure Function App に追加します。これはリソースグループ単位ではなく、アプリ単位で行われます。

1. Azure CLI または Azure Cloud Shell を開きます。
2. 次のコマンドを使用してインストールスクリプトをダウンロードします。

    ```
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. 必要に応じて必須およびオプションの引数を渡して、次のコマンドを実行します。

    ```
    .\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -DDSite <DATADOG_SITE> -DDEnv <DATADOG_ENV> -DDService <DATADOG_SERVICE> -DDVersion <DATADOG_VERSION> [-SlotName <SLOT_NAME>]
    ```

**注**: 上記のコマンドには、次の引数が必要です。

- `<USERNAME>`: Azure ユーザースコープのユーザー名。
- `<PASSWORD>`: Azure ユーザースコープのパスワード。
- `<SUBSCRIPTION_ID>`: Azure [サブスクリプション ID](https://docs.microsoft.com/en-us/azure/media-services/latest/setup-azure-subscription-how-to)。
- `<RESOURCE_GROUP_NAME>`: Azure リソースグループ名。
- `<SITE_NAME>`: アプリの名前。
- `<DATADOG_API_KEY>`: [Datadog API キー](https://app.datadoghq.com/organization-settings/api-keys)。

また、`DATADOG_SITE` を [Datadog サイト][32] に設定します。`DATADOG_SITE` のデフォルトは `datadoghq.com` です。サイトは次のとおりです。{{< region-param key="dd_site" code="true" >}}.

メインアプリではなくデプロイメントスロットをターゲットにするには、`-SlotName <SLOT_NAME>` を追加します。Azure Function Apps では、拡張機能のインストール失敗を防ぐために、`WEBSITE_PRIVATE_EXTENSIONS=0` スティッキースロット設定も自動的に適用されます。

スクリプトが完了したら、スロットを本番環境にスワップします。

```shell
az webapp deployment slot swap --resource-group <RESOURCE_GROUP_NAME> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**拡張機能は入れ替え後にのみ読み込まれます。**`WEBSITE_PRIVATE_EXTENSIONS=0` を設定しているため、ランタイムはプライベート拡張機能を読み込みません。本番環境には `WEBSITE_PRIVATE_EXTENSIONS=0` を設定しないでください。本番環境は拡張機能を読み込み、期待通りにデータを送信します。

[32]: /ja/getting_started/site/

### リソースグループの拡張機能を更新する {#powershell-resource-group}

更新スクリプトはリソースグループ全体に適用されます。このスクリプトは、拡張機能がインストールされているすべてのアプリを更新します。Datadog 拡張機能がインストールされていないアプリは影響を受けません。

1. Azure CLI または Azure Cloud Shell を開きます。
2. 次のコマンドを使用して、更新スクリプトをダウンロードします。

    ```
    $baseUri="https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension"; Invoke-WebRequest -Uri "$baseUri/update-all-site-extensions.ps1" -OutFile "update-all-site-extensions.ps1"; Invoke-WebRequest -Uri "$baseUri/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. 次のコマンドを実行します。すべての引数が必要です。

    ```
    .\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD>
    ```

### 拡張機能の特定のバージョンをインストールする {#powershell-specific-version}

[Azure App Service UI] (Azure App Service のユーザーインターフェース) では、拡張機能の特定のバージョンをインストールできません。インストールスクリプトまたは更新スクリプトを使用してこれを行うことができます。

#### 単一のリソースに特定のバージョンをインストールする {#install-specific-version-on-a-single-resource}

単一のインスタンスに特定のバージョンをインストールするには、[拡張機能を初めてインストールするための手順](#powershell-first-time)に従い、インストールコマンドに `-ExtensionVersion` パラメータを追加します。

```
.\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -ExtensionVersion <EXTENSION_VERSION>
```

`<EXTENSION_VERSION>` を、インストールする拡張機能のバージョンに置き換えます。たとえば、`1.4.0`。

#### リソースグループ全体に特定のバージョンをインストールする {#install-specific-version-on-an-entire-resource-group}

リソースグループに特定のバージョンをインストールするには、[リソースグループの拡張機能を更新するための手順](#powershell-resource-group)に従い、インストールコマンドに `-ExtensionVersion` パラメータを追加します。

```
.\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD> -ExtensionVersion <EXTENSION_VERSION>
```

`<EXTENSION_VERSION>` を、インストールする拡張機能のバージョンに置き換えます。たとえば、`1.4.0`。

## トラブルシューティング {#troubleshooting}

### 拡張機能のインストールが「Could not execute MoveDirectory」で失敗する {#extension-install-fails-with-could-not-execute-movedirectory}

Azure Function Apps では、拡張機能のインストール中に「Could not execute MoveDirectory」エラーが発生することがあります。これは、コードのデプロイ後に Functions ランタイムが `C:\home\SiteExtensions\` のファイルロックを保持し、Kudu がステージングされた拡張機能を所定の場所に移動できなくなるために発生します。

修正方法は、デプロイスロットで `WEBSITE_PRIVATE_EXTENSIONS=0` を **スティッキースロット設定**として設定することです。PowerShell スクリプトを `-SlotName` で使用している場合、回避策は自動的に適用されます。ARM (Azure Resource Manager) または Bicep を使用している場合は、拡張機能のインストールを試みる前に上記のテンプレートがデプロイされていること、および `WEBSITE_PRIVATE_EXTENSIONS` 設定がスロットに存在し、スティッキー設定になっていることを確認してください。

インストール後、**スロットを本番環境にスワップします**。`WEBSITE_PRIVATE_EXTENSIONS=0` がプライベート拡張機能の読み込みを妨げるため、拡張機能はスロット自体では読み込まれません。これは想定された動作です。テレメトリは、スロットの入れ替え後、本番環境で拡張機能がインストールされて初めて開始されます。

**スロットを使用しない場合 (本番環境への直接インストール):** インストール前に Function App を完全に停止し、インストール後に起動します。本番環境で `WEBSITE_PRIVATE_EXTENSIONS=0` を設定しないでください。アプリの起動後、拡張機能は正常に読み込まれます。

### APM (アプリケーションパフォーマンスモニタリング) トレースが表示されない {#apm-traces-are-not-appearing}

1. `DD_SITE` と `DD_API_KEY` が本番アプリで正しく設定されていることを確認してください。
2. デプロイメントスロット経由でインストールした場合は、スロットを本番環境に入れ替えたことを確認してください。
3. 本番アプリを完全に停止してから起動します。
4. 解決しない場合は、拡張機能をアンインストールして再インストールしてから、再度スワップします。

まだサポートが必要ですか？[Datadog サポート][4]にお問い合わせください。

### Function App が起動しない、または小規模プランで起動が遅い {#function-app-fails-to-start-or-starts-slowly-on-a-small-plan}

Function App が起動せず、`Exceeded language worker restart retry count` というログが記録される場合、アプリが Functions ホストの固定の 60 秒のワーカー起動制限を超えている可能性があります。メッセージが表示されても、再試行は行われません。

S1 や B1 などの 1-vCPU Windows プランでは、拡張機能によって Functions ホストの起動時間が約 15～20 秒増え、`DD_TRACE_DEBUG=true` によってさらに約 15～20 秒増えます。このオーバーヘッドはアプリ自体の起動時間に追加されるため、起動が遅いアプリは制限を超える可能性が高くなります。

起動時間を短縮するには: 

- S2 などの vCPU 数が多いプランを使用します。これにより、拡張機能による起動時間の増加は抑えられますが、`DD_TRACE_DEBUG=true` による増加は抑えられません。
- `DD_PROFILER_PROCESSES=dotnet.exe` を使用してワーカーのみをトレースします。この設定では、Datadog は Functions ホストからスパンやランタイムメトリクスを収集しません。
- トラブルシューティングのために `DD_TRACE_DEBUG` を有効にした場合は、完了後に `DD_TRACE_DEBUG=false` を設定します。

それでもアプリが起動しない場合は、[Datadog サポート][4]にお問い合わせください。

### Function App は正常に起動するが、トレースやメトリクスを送信しない {#function-app-starts-normally-but-does-not-send-traces-or-metrics}

メモリと CPU に高い負荷がかかっている状況で Azure の再起動、スケールアップやスケールダウン、またはインスタンスの移動が行われると、インスタンス設定が失われることがあります。`Exceeded language worker restart retry count` の障害とは異なり、アプリは正常に起動しますが、インストルメンテーションに必要な設定がない状態になります。これは Azure 拡張機能のインストールプロセスにおける問題であり、通常はプロセス開始から 60 秒後に発生します。この場合、Azure は再試行を行わず、エラーも報告しません。

この問題が発生したかどうかを確認するには、Kudu の `%HOME%\LogFiles\Transform` から変換ログをダウンロードします。ファイルには、インスタンスと開始時刻によって名前が付けられます。完了したログは `sandboxproc.exe complete successfully` で終わります。ログが開始から約 60 秒後にその行がないまま終了する場合、ログに `Successful ... site extension transform` が含まれていても、設定は適用されていません。

これが発生する頻度を減らすには、次の手順を実行します。

- 拡張機能のバージョン 3.58.000 以降にアップグレードします。このバージョンではインストール手順が短縮されますが、CPU 負荷が高いとタイムアウトになる可能性があります。
- プランをスケールアップするか、CPU 負荷の高いアプリを別のプランに移動します。
- 実験的なアプリ設定 `DD_AAS_DOTNET_ONE_STEP_XDT_ENABLED=true` を設定してから、拡張機能のバージョン 3.58.000 以降をアンインストールして再インストールします。この設定により、インストール工程がさらに短縮されます。**注**: この設定は、他の Azure 拡張機能や Azure の基盤となるランタイムの変更と相性が悪い可能性があるため、実験的な設定のままとなっています。

アプリがすでに影響を受けている場合は、CPU の処理能力に余裕があるときに再起動します。再起動すると、設定が再度適用されます。影響を受けているアプリを見つけるには、アプリのトレースメトリクスが 0 に低下しても Azure がトラフィックを報告している場合にアラートを出す[メトリックモニター][7]を作成します。

それでもアプリがトレースを送信しない場合は、[Datadog サポート][4]にお問い合わせください。

[1]: /ja/serverless/azure_functions/
[2]: /ja/integrations/azure/
[3]: /ja/getting_started/site/
[4]: /ja/help
[5]: /ja/metrics/custom_metrics/
[6]: /ja/logs/log_collection/csharp/#agentless-logging-with-apm
[7]: /ja/monitors/types/metric/
[dogstatsd]: /extend/dogstatsd/