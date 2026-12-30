---
title: Extension APM .NET pour Azure Functions
---
## Présentation {#overview}

L'extension APM .NET de Datadog fournit un traçage APM complet pour les Azure Functions .NET s'exécutant sur Windows avec un plan Dedicated (App Service) ou Premium.

**Prérequis**
- Environnement d'exécution .NET
- Système d'exploitation Windows
- Plan d'hébergement Dedicated (App Service) ou Premium
- Un emplacement de déploiement (fortement recommandé — requis pour des installations et des mises à niveau fiables)

Pour toutes les autres configurations d'Azure Functions (environnement d'exécution, système d'exploitation ou plan d'hébergement différents), utilisez la [couche de compatibilité Serverless][1].

Si ce n'est pas déjà fait, configurez d'abord l'[intégration Datadog-Azure][2].

## Installation {#installation}

<div class="alert alert-warning">L'installation initiale et les mises à niveau nécessitent que l'application soit complètement arrêtée. Si vous utilisez un emplacement de déploiement, installez l'extension sur cet emplacement, puis permutez-le avec la production. <code>WEBSITE_PRIVATE_EXTENSIONS=0</code> est requis sur l'emplacement pour éviter les échecs de MoveDirectory, mais cela empêche également l'environnement d'exécution de charger des extensions privées. L'extension deviendra active après avoir basculé l'emplacement vers la production. Ne définissez pas <code>WEBSITE_PRIVATE_EXTENSIONS=0</code> sur la production.</div>

{{< tabs >}}
{{% tab "Bicep" %}}

Utilisez le [modèle Bicep d'emplacement de Function App](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.bicep) :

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

Déployez :

```shell
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.bicep
```

**Remarque :** La ressource `slotConfigNames` effectue un remplacement complet de la liste des paramètres persistants (sticky-settings), vous devez donc inclure tous les paramètres d'application d'emplacement existants dans le tableau `appSettings`. Transmettez les noms de vos paramètres persistants d'emplacement existants dans `existingStickyAppSettingNames` ou transmettez `[]` pour une nouvelle application. Tout nom omis de `existingStickyAppSettingNames` perdra son caractère persistant.

Une fois le déploiement terminé, permutez l'emplacement avec la production :

```shell
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**L'extension ne se charge qu'après la permutation.** Comme nous avons défini `WEBSITE_PRIVATE_EXTENSIONS=0`, l'environnement d'exécution ne charge pas les extensions privées. L'environnement de production ne doit pas avoir `WEBSITE_PRIVATE_EXTENSIONS=0`. La production chargera l'extension et enverra les données comme prévu.

{{% /tab %}}
{{% tab "Modèle ARM" %}}

Utilisez le [modèle ARM de l'emplacement de Function App](https://github.com/DataDog/datadog-aas-extension/tree/master/install-templates/install-function-app-slot.json) :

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

Déployez :

```bash
az deployment group create --resource-group <RESOURCE GROUP> --template-file install-function-app-slot.json
```

**Remarque :** La ressource `slotConfigNames` effectue un remplacement complet de la liste des paramètres persistants (sticky-settings), vous devez donc inclure tous les paramètres d'application d'emplacement existants dans le tableau `appSettings`. Transmettez les noms de vos paramètres persistants d'emplacement existants dans `existingStickyAppSettingNames` ou transmettez `[]` pour une nouvelle application. Tout nom omis de `existingStickyAppSettingNames` perdra son caractère persistant.

Une fois le déploiement terminé, permutez l'emplacement avec la production :

```bash
az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**L'extension ne se charge qu'après la permutation.** Comme nous avons défini `WEBSITE_PRIVATE_EXTENSIONS=0`, l'environnement d'exécution ne charge pas les extensions privées. La production ne doit pas avoir `WEBSITE_PRIVATE_EXTENSIONS=0`. La production chargera l'extension et enverra les données comme prévu.

{{% /tab %}}
{{% tab "Méthode manuelle" %}}

1. Dans le [portail Azure][5], accédez à votre Function App et ouvrez {{< ui >}}Deployment slots{{< /ui >}}. Sélectionnez votre emplacement de déploiement.

2. Dans l'emplacement, ouvrez {{< ui >}}Configuration{{< /ui >}} et ajoutez les paramètres d'application suivants :

   `WEBSITE_PRIVATE_EXTENSIONS`
   : **Valeur** : `0`<br>
   Empêche l'environnement d'exécution Functions de verrouiller les fichiers sur `C:\home\SiteExtensions\` pendant l'installation de l'extension. Doit être marqué comme {{< ui >}}Deployment slot setting{{< /ui >}} (persistant) à l'étape 3.<br>

   `DD_API_KEY`
   : **Valeur** : Votre [clé d'API Datadog][6].<br>

   `DD_SITE`
   : **Valeur** : Votre [site Datadog][7]. Par défaut `datadoghq.com`.<br>

   `DD_SERVICE`
   : **Valeur** : Le nom de service de votre application.<br>

   `DD_ENV`
   : **Valeur** : L'environnement de votre application (par exemple, `staging`).<br>

   `DD_VERSION`
   : **Valeur** : La version de votre application.<br>

3. Cliquez sur {{< ui >}}Save{{< /ui >}}. Ouvrez ensuite {{< ui >}}Configuration{{< /ui >}} → {{< ui >}}General settings{{< /ui >}} → {{< ui >}}Deployment slot settings{{< /ui >}} et marquez `WEBSITE_PRIVATE_EXTENSIONS` comme paramètre d'emplacement (slot setting). Cela garantit qu'il reste sur cet emplacement après les échanges et ne se propage jamais en production.

4. **Arrêtez l'emplacement** en accédant à la page {{< ui >}}Overview{{< /ui >}} de l'emplacement et en cliquant sur {{< ui >}}Stop{{< /ui >}}.
   <div class="alert alert-danger">Vous devez arrêter l'emplacement avant d'installer l'extension.</div>

5. Accédez à {{< ui >}}Extensions{{< /ui >}} et ajoutez l'extension Datadog APM pour votre environnement d'exécution.

6. **Démarrez l'emplacement** en cliquant sur {{< ui >}}Start{{< /ui >}} sur la page {{< ui >}}Overview{{< /ui >}} de l'emplacement.

7. **Permutez l'emplacement avec la production.** Sur la page {{< ui >}}Overview{{< /ui >}} de l'emplacement, cliquez sur {{< ui >}}Swap{{< /ui >}} et sélectionnez `production` comme cible, ou exécutez :

   ```shell
   az webapp deployment slot swap --resource-group <RESOURCE GROUP> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
   ```
**L'extension ne se charge qu'après la permutation.** Comme nous avons défini `WEBSITE_PRIVATE_EXTENSIONS=0`, l'environnement d'exécution ne charge pas les extensions privées. La production ne doit pas avoir `WEBSITE_PRIVATE_EXTENSIONS=0`. La production chargera l'extension et enverra les données comme prévu.

[5]: https://portal.azure.com/
[6]: /fr/account_management/api-app-keys/
[7]: /fr/getting_started/site/

{{% /tab %}}
{{< /tabs >}}

## Métriques personnalisées {#custom-metrics}

L'extension Azure App Service inclut une instance de [DogStatsD][dogstatsd], le service d'agrégation de métriques de Datadog. Cela vous permet de soumettre des métriques personnalisées, des checks de service et des événements directement à Datadog depuis Azure Function Apps avec l'extension.

{{% aas-custom-metrics-dotnet %}}

**Remarque** : Pour envoyer uniquement des métriques personnalisées (tout en désactivant le traçage), définissez les variables suivantes dans la configuration de votre application :
  - Définissez `DD_TRACE_ENABLED` sur `false`.
  - Définissez `DD_AAS_ENABLE_CUSTOM_METRICS` sur `true`.

En savoir plus sur les [métriques personnalisées][5].

## Journalisation {#logging}

### Journalisation des applications {#application-logging}

{{% aas-logging-dotnet %}}

### Variables d'environnement pour la journalisation {#environment-variables-for-logging}

Configurez ces variables d'environnement dans les paramètres de votre application Azure App Service pour une collecte optimale des logs :

| Variable | Description | Exemple |
|----------|-------------|---------|
| `DD_SERVICE` | Nom du service de votre application | `my-function-app` |
| `DD_ENV` | Environnement de votre application | `production`, `staging`, `development` |
| `DD_LOGS_INJECTION` | Activer la corrélation trace-log | `true` |

### Bonnes pratiques de journalisation {#logging-best-practices}

- **Activer la corrélation de trace** : Définissez `DD_LOGS_INJECTION=true` pour corréler les logs avec les traces
- **Définissez des noms de service appropriés** : utilisez `DD_SERVICE` pour vous assurer que les logs apparaissent avec le nom de service correct
- **Utilisez la journalisation structurée** : implémentez la journalisation structurée dans votre application pour un meilleur parsing des logs

**Remarque** : l'injection d'ID de trace se produit à l'intérieur de votre application. Les logs de ressources Azure sont générés par Azure dans le plan de gestion et n'incluent donc pas l'ID de trace.

**Exemple de code**

Un exemple de configuration de la journalisation dans une application .NET utilisant ILogger :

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

**Configuration de Program.cs**

```csharp
using Microsoft.Extensions.Hosting;

var host = new HostBuilder()
    .ConfigureFunctionsWorkerDefaults()
    .Build();

await host.RunAsync();
```

Avec la [journalisation Agentless][6] activée, le traceur .NET envoie ces logs directement à Datadog sans nécessiter de configuration de stockage ni d'autres pipelines. Définissez `DD_LOGS_INJECTION=true` pour inclure la corrélation de traces.

## Gestion programmatique {#programmatic-management}

Datadog fournit un script PowerShell pour installer ou mettre à jour l'extension application par application. Ce script peut gérer la configuration de variables telles que `DD_SERVICE` et `DD_ENV`. Lorsque `-SlotName` est fourni, le script applique automatiquement le paramètre d'emplacement persistant `WEBSITE_PRIVATE_EXTENSIONS=0` avant d'arrêter l'emplacement et d'installer l'extension. La gestion des extensions par script vous permet de [mettre à jour les extensions en masse par groupe de ressources](#powershell-resource-group) et de [désigner l'installation de versions spécifiques de l'extension de site](#powershell-specific-version). Vous pouvez également utiliser des scripts pour ajouter l'extension par programmation dans les pipelines CI/CD, ainsi que pour découvrir et mettre à jour les extensions déjà installées.

### Prérequis {#prerequisites}

- L'[Azure CLI](https://docs.microsoft.com/en-us/cli/azure/install-azure-cli) ou [Azure Cloud Shell](https://docs.microsoft.com/en-us/azure/cloud-shell/overview).
- Identifiants [au niveau de l'utilisateur](https://docs.microsoft.com/en-us/azure/app-service/deploy-configure-credentials) Azure App Service.

### Installation de l'extension pour la première fois {#powershell-first-time}

Le script d'installation ajoute la dernière version de l'extension à une application Azure Web App ou Azure Function App. Cela se produit par application, plutôt qu'au niveau du groupe de ressources.

1. Ouvrez l'interface de ligne de commande Azure (Azure CLI) ou Azure Cloud Shell.
2. Téléchargez le script d'installation à l'aide de la commande suivante :

    ```
    Invoke-WebRequest -Uri "https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. Exécutez la commande suivante en transmettant les arguments requis et facultatifs selon vos besoins.

    ```
    .\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -DDSite <DATADOG_SITE> -DDEnv <DATADOG_ENV> -DDService <DATADOG_SERVICE> -DDVersion <DATADOG_VERSION> [-SlotName <SLOT_NAME>]
    ```

**Remarque** : Les arguments suivants sont requis pour la commande ci-dessus :

- `<USERNAME>` : Votre nom d'utilisateur au niveau de l'utilisateur Azure.
- `<PASSWORD>` : Votre mot de passe au niveau de l'utilisateur Azure.
- `<SUBSCRIPTION_ID>` : Votre [ID d'abonnement Azure](https://docs.microsoft.com/en-us/azure/media-services/latest/setup-azure-subscription-how-to).
- `<RESOURCE_GROUP_NAME>` : Le nom de votre groupe de ressources Azure.
- `<SITE_NAME>` : Le nom de votre application.
- `<DATADOG_API_KEY>` : Votre [clé d'API Datadog](https://app.datadoghq.com/organization-settings/api-keys).

Définissez également `DATADOG_SITE` sur votre [site Datadog][32]. `DATADOG_SITE` a pour valeur par défaut `datadoghq.com`. Votre site est : {{< region-param key="dd_site" code="true" >}}.

Pour cibler un emplacement de déploiement au lieu de l'application principale, ajoutez `-SlotName <SLOT_NAME>`. Sur les Azure Function Apps, cela applique également automatiquement le paramètre d'emplacement fixe `WEBSITE_PRIVATE_EXTENSIONS=0` pour éviter les échecs d'installation de l'extension.

Une fois le script terminé, permutez l'emplacement avec la production :

```shell
az webapp deployment slot swap --resource-group <RESOURCE_GROUP_NAME> --name <SITE_NAME> --slot <SLOT_NAME> --target-slot production
```

**L'extension ne se charge qu'après la permutation.** Comme nous avons défini `WEBSITE_PRIVATE_EXTENSIONS=0`, l'environnement d'exécution ne charge pas les extensions privées. La production ne doit pas avoir `WEBSITE_PRIVATE_EXTENSIONS=0`. La production chargera l'extension et enverra les données comme prévu.

[32]: /fr/getting_started/site/

### Mise à jour de l'extension pour un groupe de ressources {#powershell-resource-group}

Le script de mise à jour s'applique à un groupe de ressources entier. Ce script met à jour chaque application sur laquelle l'extension est installée. Les applications sur lesquelles l'extension Datadog n'est pas installée ne sont pas affectées.

1. Ouvrez l'interface de ligne de commande Azure (Azure CLI) ou Azure Cloud Shell.
2. Téléchargez le script de mise à jour à l'aide de la commande suivante :

    ```
    $baseUri="https://raw.githubusercontent.com/DataDog/datadog-aas-extension/master/management-scripts/extension"; Invoke-WebRequest -Uri "$baseUri/update-all-site-extensions.ps1" -OutFile "update-all-site-extensions.ps1"; Invoke-WebRequest -Uri "$baseUri/install-latest-extension.ps1" -OutFile "install-latest-extension.ps1"
    ```

3. Exécutez la commande suivante. Tous les arguments sont obligatoires.

    ```
    .\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD>
    ```

### Installer une version spécifique de l'extension {#powershell-specific-version}

L'interface utilisateur d'Azure App Service ne prend pas en charge la possibilité d'installer une version spécifique d'une extension. Vous pouvez le faire avec le script d'installation ou de mise à jour.

#### Installer une version spécifique sur une ressource unique {#install-specific-version-on-a-single-resource}

Pour installer une version spécifique sur une instance unique, suivez les [instructions d'installation de l'extension pour la première fois](#powershell-first-time) et ajoutez le paramètre `-ExtensionVersion` à la commande d'installation.

```
.\install-latest-extension.ps1 -Username <USERNAME> -Password <PASSWORD> -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -SiteName <SITE_NAME> -DDApiKey <DATADOG_API_KEY> -ExtensionVersion <EXTENSION_VERSION>
```

Remplacez `<EXTENSION_VERSION>` par la version de l'extension que vous souhaitez installer. Par exemple, `1.4.0`.

#### Installer une version spécifique sur un groupe de ressources entier {#install-specific-version-on-an-entire-resource-group}

Pour installer une version spécifique pour un groupe de ressources, suivez les [instructions de mise à jour de l'extension pour un groupe de ressources](#powershell-resource-group) et ajoutez le paramètre `-ExtensionVersion` à la commande d'installation.

```
.\update-all-site-extensions.ps1 -SubscriptionId <SUBSCRIPTION_ID> -ResourceGroup <RESOURCE_GROUP_NAME> -Username <USERNAME> -Password <PASSWORD> -ExtensionVersion <EXTENSION_VERSION>
```

Remplacez `<EXTENSION_VERSION>` par la version de l'extension que vous souhaitez installer. Par exemple, `1.4.0`.

## Dépannage {#troubleshooting}

### L'installation de l'extension échoue avec « Could not execute MoveDirectory » {#extension-install-fails-with-could-not-execute-movedirectory}

Les Azure Function Apps peuvent échouer avec une erreur « Could not execute MoveDirectory » lors de l'installation de l'extension. Cela se produit parce que l'environnement d'exécution Functions maintient des verrous sur les fichiers de `C:\home\SiteExtensions\` après un déploiement de code, ce qui empêche Kudu de mettre en place l'extension préparée.

La solution consiste à définir `WEBSITE_PRIVATE_EXTENSIONS=0` comme **paramètre d'emplacement persistant** sur l'emplacement de déploiement. Si vous utilisez le script PowerShell avec `-SlotName`, la solution de contournement est appliquée automatiquement. Si vous utilisez ARM ou Bicep, vérifiez que les modèles ci-dessus sont déployés avant de tenter d'installer l'extension, et que le paramètre `WEBSITE_PRIVATE_EXTENSIONS` est présent sur votre emplacement et défini comme persistant.

Après l'installation, **permutez l'emplacement avec la production**. L'extension ne se chargera pas sur l'emplacement lui-même car `WEBSITE_PRIVATE_EXTENSIONS=0` empêche le chargement des extensions privées — c'est attendu. La télémétrie ne commence qu'après l'échange, lorsque la production installe l'extension.

**Sans emplacement (installations directes en production) :** Arrêtez complètement l'application Function avant l'installation, puis démarrez-la après. Ne définissez pas `WEBSITE_PRIVATE_EXTENSIONS=0` en production — l'extension se charge normalement après le démarrage de l'application.

### Les traces APM n'apparaissent pas {#apm-traces-are-not-appearing}

1. Vérifiez que `DD_SITE` et `DD_API_KEY` sont correctement configurés sur l'application de production.
2. Si vous avez effectué l'installation via un emplacement de déploiement, confirmez que vous avez permuté l'emplacement avec la production.
3. Effectuez un arrêt complet et un démarrage de l'application de production.
4. Si le problème n'est pas résolu, désinstallez et réinstallez l'extension, puis permutez à nouveau.

Besoin d'aide supplémentaire ? Contactez le [support Datadog][4].

### L'application Function ne démarre pas ou démarre lentement sur un plan de petite capacité {#function-app-fails-to-start-or-starts-slowly-on-a-small-plan}

Si votre application Function échoue au démarrage et enregistre `Exceeded language worker restart retry count`, l'application a peut-être dépassé la limite fixe de 60 secondes pour le démarrage du worker du host Functions. Malgré le message, aucune nouvelle tentative n'a lieu. 

Sur les plans Windows à 1 vCPU, tels que S1 ou B1, l'extension ajoute environ 15 à 20 secondes au démarrage du host Functions, et `DD_TRACE_DEBUG=true` ajoute environ 15 à 20 secondes supplémentaires. Cette surcharge s'ajoute au temps de démarrage de votre application ; les applications qui démarrent déjà lentement sont donc plus susceptibles de dépasser la limite.

Pour réduire le temps de démarrage :

- Utilisez un plan avec plus de vCPU, comme S2. Cela réduit le temps ajouté par l'extension, mais pas le temps ajouté par `DD_TRACE_DEBUG=true`.
- Ne tracez que le worker avec `DD_PROFILER_PROCESSES=dotnet.exe`. Avec ce paramètre, Datadog ne collecte pas les spans ou les métriques d'exécution du host Functions.
- Si vous avez activé `DD_TRACE_DEBUG` pour le dépannage, définissez `DD_TRACE_DEBUG=false` une fois terminé.

Si l'application ne démarre toujours pas, contactez le [support Datadog][4].

### L'application Function démarre normalement, mais n'envoie pas de traces ni de métriques {#function-app-starts-normally-but-does-not-send-traces-or-metrics}

Un redémarrage Azure, une augmentation ou une diminution de capacité, ou un déplacement d'instance peuvent parfois entraîner la perte des paramètres d'instance s'ils se produisent lorsque la mémoire et le CPU sont fortement sollicités. Contrairement à l'échec `Exceeded language worker restart retry count`, l'application démarre normalement, mais sans les paramètres nécessaires à l'instrumentation. Il s'agit d'un problème lié au processus d'installation de l'extension Azure, qui survient généralement 60 secondes après le début du processus. Azure ne réessaie pas et ne signale pas d'erreur dans ce cas.

Pour vérifier si cela s'est produit, téléchargez les logs de transformation depuis `%HOME%\LogFiles\Transform` dans Kudu. Les fichiers sont nommés par instance et par heure de début. Un log complet se termine par `sandboxproc.exe complete successfully`. Si un log se termine environ 60 secondes après son démarrage sans cette ligne, les paramètres n'ont pas été appliqués, même si le log inclut `Successful ... site extension transform`.

Pour réduire la fréquence à laquelle cela se produit :

- Mettez à niveau vers la version 3.58.000 ou ultérieure de l'extension. Cette version raccourcit l'étape d'installation, mais le délai imparti peut encore être dépassé en cas de charge CPU élevée.
- Augmentez la capacité du plan ou déplacez les applications gourmandes en CPU vers un plan distinct.
- Définissez l'App Setting expérimental `DD_AAS_DOTNET_ONE_STEP_XDT_ENABLED=true`, puis désinstallez et réinstallez la version 3.58.000 ou ultérieure de l'extension. Ce paramètre raccourcit davantage l'étape. **Remarque** : ce paramètre peut ne pas fonctionner correctement avec d'autres extensions Azure ou avec des modifications apportées aux runtimes sous-jacents d'Azure, il reste donc expérimental.

Si une application est déjà affectée, redémarrez-la lorsque la capacité CPU est disponible. Un redémarrage applique à nouveau les paramètres. Pour trouver les applications affectées, créez un [moniteur de métriques][7] qui vous alerte lorsque les métriques de trace d'une application tombent à zéro alors qu'Azure signale toujours du trafic.

Si l'application n'envoie toujours pas de traces, contactez le [support Datadog][4].

[1]: /fr/serverless/azure_functions/
[2]: /fr/integrations/azure/
[3]: /fr/getting_started/site/
[4]: /fr/help
[5]: /fr/metrics/custom_metrics/
[6]: /fr/logs/log_collection/csharp/#agentless-logging-with-apm
[7]: /fr/monitors/types/metric/
[dogstatsd]: /extend/dogstatsd/