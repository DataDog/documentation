---
description: Collectez les logs de vos applications iOS.
further_reading:
- link: https://github.com/DataDog/dd-sdk-ios
  tag: Code source
  text: Code source de dd-sdk-ios
- link: logs/explorer
  tag: Documentation
  text: Apprendre à explorer vos logs
title: Log Collection iOS
---
## Présentation {#overview}

Envoyez des logs vers Datadog depuis vos applications iOS avec la [bibliothèque de journalisation côté client `dd-sdk-ios` de Datadog][1] et tirez parti des fonctionnalités suivantes :

* Envoyez des logs vers Datadog au format JSON nativement.
* Utilisez des attributs par défaut et ajoutez des attributs personnalisés à chaque log envoyé.
* Enregistrez les adresses IP réelles des clients et les agents utilisateurs.
* Tirez parti d'une utilisation réseau optimisée avec des envois groupés automatiques.

La bibliothèque `dd-sdk-ios` prend en charge iOS 15 ou version ultérieure.

**Remarque** : la bibliothèque prend également en charge macOS 12 ou version ultérieure, en version Preview. Sur macOS, installez-la avec Swift Package Manager. Pour plus de détails, consultez les [versions prises en charge][8].

## Configuration {#setup}

1. Déclarez la bibliothèque comme dépendance en fonction de votre gestionnaire de paquets. Swift Package Manager est recommandé.

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}

Pour effectuer l'intégration à l'aide de Swift Package Manager d'Apple, ajoutez ce qui suit en tant que dépendance à votre `Package.swift` :

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "2.0.0"))
```

Dans votre projet, associez les bibliothèques suivantes :

```
DatadogCore
DatadogLogs
```

{{% /tab %}}
{{% tab "CocoaPods" %}}

Vous pouvez utiliser [CocoaPods][6] pour installer `dd-sdk-ios` :

```
pod 'DatadogCore'
pod 'DatadogLogs'
```

[6]: https://cocoapods.org/

{{% /tab %}}
{{% tab "Carthage" %}}

Vous pouvez utiliser [Carthage][7] pour installer `dd-sdk-ios` :

```
github "DataDog/dd-sdk-ios"
```

Dans Xcode, associez les frameworks suivants :

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogLogs.xcframework
```

[7]: https://github.com/Carthage/Carthage

{{% /tab %}}
{{< /tabs >}}

2. Initialisez la bibliothèque avec le contexte de votre application et votre [jeton client Datadog][2]. Pour des raisons de sécurité, vous devez utiliser un jeton client : vous ne pouvez pas utiliser de [clés d'API Datadog][3] pour configurer la bibliothèque `dd-sdk-ios`, car elles seraient exposées côté client dans le bytecode de l'IPA de l'application iOS.

Pour plus d'informations sur la configuration d'un jeton client, consultez la [documentation sur le jeton client][2].

{{< site-region region="us" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="eu" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .eu1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us3" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us3,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="us5" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us5,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us1_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="gov2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .us2_fed,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="ap2" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .ap2,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

{{< site-region region="uk1" >}}
{{< tabs >}}
{{% tab "Swift" %}}

```swift
import DatadogCore
import DatadogLogs

Datadog.initialize(
	with: Datadog.Configuration(
		clientToken: "<client token>",
		env: "<environment>",
		site: .uk1,
		service: "<service name>"
	),
	trackingConsent: trackingConsent
)

Logs.enable()
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
@import DatadogLogs;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];

DDLogsConfiguration *logsConfiguration = [[DDLogsConfiguration alloc] initWithCustomEndpoint:nil];
[DDLogs enableWith:logsConfiguration];
```
{{% /tab %}}
{{< /tabs >}}
{{< /site-region >}}

Pour être conforme au RGPD, le SDK nécessite la valeur `trackingConsent` lors de l'initialisation.
Le `trackingConsent` peut prendre l'une des valeurs suivantes :

- `.pending` : le SDK commence à collecter et à regrouper les données, mais ne les envoie pas à Datadog. Le SDK attend la nouvelle valeur de consentement de suivi pour décider quoi faire des données regroupées.
- `.granted` : le SDK commence à collecter les données et les envoie à Datadog.
- `.notGranted` : le SDK ne collecte aucune donnée : les logs, les traces et les événements RUM ne sont pas envoyés à Datadog.

Pour modifier la valeur de consentement de suivi après l'initialisation du SDK, utilisez l'appel d'API `Datadog.set(trackingConsent:)`.

Le SDK modifie son comportement en fonction de la nouvelle valeur. Par exemple, si le consentement de suivi actuel est `.pending` :

- Si la valeur est remplacée par `.granted`, le SDK envoie toutes les données actuelles et futures à Datadog ;
- Si la valeur est remplacée par `.notGranted`, le SDK efface toutes les données actuelles et cesse de collecter toute donnée future.

Avant que les données ne soient envoyées à Datadog, elles sont stockées en texte clair dans le répertoire de cache (`Library/Caches`) de votre [bac à sable d'application][6]. Le répertoire de cache ne peut être lu par aucune autre application installée sur l'appareil.

Lorsque vous développez votre application, activez les logs de développement pour consigner dans la console tous les messages internes du SDK dont la priorité est égale ou supérieure au niveau indiqué.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
Datadog.verbosityLevel = .debug
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDDatadog.verbosityLevel = DDSDKVerbosityLevelDebug;
```
{{% /tab %}}
{{< /tabs >}}

3. Configurez le `Logger` : <br>
**Remarque** : vous devez créer le logger *après* avoir appelé `Logs.enable()`.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
let logger = Logger.create(
	with: Logger.Configuration(
		name: "<logger name>",
		networkInfoEnabled: true,
		remoteLogThreshold: .info,
		consoleLogFormat: .shortWith(prefix: "[iOS App] ")
	)
)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
DDLoggerConfiguration *configuration = [[DDLoggerConfiguration alloc] init];
configuration.networkInfoEnabled = YES;
configuration.remoteLogThreshold = [DDLogLevel info];
configuration.printLogsToConsole = YES;

DDLogger *logger = [DDLogger createWithConfiguration:configuration];
```
{{% /tab %}}
{{< /tabs >}}

4. Envoyez une entrée de log personnalisée directement à Datadog avec l'une des méthodes suivantes :

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.debug("A debug message.")
logger.info("Some relevant information?")
logger.notice("Have you noticed?")
logger.warn("An important warning…")
logger.error("An error was met!")
logger.critical("Something critical happened!")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger debug:@"A debug message."];
[logger info:@"Some relevant information?"];
[logger notice:@"Have you noticed?"];
[logger warn:@"An important warning…"];
[logger error:@"An error was met!"];
[logger critical:@"Something critical happened!"];
```
{{% /tab %}}
{{< /tabs >}}

**Remarque :** pour ajouter un log iOS personnalisé à une vue RUM nouvellement créée, associez-le à cette vue à l'aide de la méthode `viewDidAppear`. Si le log est appliqué avant que `viewDidAppear` ne se produise, par exemple à `viewDidLoad`, le log est appliqué à la vue RUM précédente, qui est encore techniquement la vue active.

5. (Facultatif) Fournissez une carte de `attributes` avec votre message de log pour ajouter des attributs au log émis. Chaque entrée de la carte est ajoutée en tant qu'attribut.

{{< tabs >}}
{{% tab "Swift" %}}

```swift
logger.info("Clicked OK", attributes: ["context": "onboarding flow"])
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger info:@"Clicked OK" attributes:@{@"context": @"onboarding flow"}];
```
{{% /tab %}}
{{< /tabs >}}

## Journalisation avancée {#advanced-logging}

### Initialisation {#initialization}

Les méthodes suivantes dans `Logger.Configuration` peuvent être utilisées lors de l'initialisation du logger pour envoyer des logs à Datadog :

| Méthode | Description |
|---|---|
| `Logger.Configuration.networkInfoEnabled` | Ajoutez des attributs `network.client.*` à tous les logs. Les données journalisées par défaut sont : `reachability` (`yes`, `no`, `maybe`), `available_interfaces` (`wifi`, `cellular` et d'autres), `sim_carrier.name` (par exemple : `AT&T - US`), `sim_carrier.technology` (`3G`, `LTE` et d'autres) et `sim_carrier.iso_country` (par exemple : `US`). |
| `Logger.Configuration.service` | Définissez la valeur de `service`, l'[attribut standard][4] associé à tous les logs envoyés à Datadog. |
| `Logger.Configuration.consoleLogFormat` | Envoyez les logs à la console du débogueur. |
| `Logger.Configuration.remoteSampleRate` | Définissez le taux d'échantillonnage des logs envoyés à Datadog. |
| `Logger.Configuration.name` | Définissez la valeur de l'attribut `logger.name` joint à tous les logs envoyés à Datadog. |

### Configuration globale {#global-configuration}

Utilisez les méthodes ci-dessous pour ajouter ou supprimer des tags et des attributs à tous les logs envoyés par un logger donné.

#### Tags globaux {#global-tags}

##### Ajouter des tags {#add-tags}

Utilisez la méthode `addTag(withKey:value:)` pour ajouter des tags à tous les logs envoyés par un logger spécifique :

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds a tag "build_configuration:debug"
logger.addTag(withKey: "build_configuration", value: "debug")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addTagWithKey:@"build_configuration" value:@"debug"];
```
{{% /tab %}}
{{< /tabs >}}

Le `<TAG_VALUE>` doit être un `String`.

##### Supprimer des tags {#remove-tags}

Utilisez la méthode `removeTag(withKey:)` pour supprimer des tags de tous les logs envoyés par un logger spécifique :

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes any tag starting with "build_configuration"
logger.removeTag(withKey: "build_configuration")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeTagWithKey:@"build_configuration"];
```
{{% /tab %}}
{{< /tabs >}}

Pour plus d'informations, consultez [Débuter avec les tags][5].

#### Attributs globaux {#global-attributes}

##### Ajouter des attributs {#add-attributes}

Par défaut, les attributs suivants sont ajoutés à tous les logs envoyés par un logger :

* `http.useragent` et ses propriétés `device` et `OS` extraites
* `network.client.ip` et ses propriétés géographiques extraites (`country`, `city`)
* `logger.version`, version du SDK Datadog
* `logger.thread_name`, (`main`, `background`)
* `version`, version de l'application du client extraite de `Info.plist`
* `environment`, le nom de l'environnement utilisé pour initialiser le SDK

Utilisez la méthode `addAttribute(forKey:value:)` pour ajouter un attribut personnalisé à tous les logs envoyés par un logger spécifique :

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value for this logger instance.
logger.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

Les attributs peuvent être ajoutés globalement à toutes les instances de Logs (par exemple : nom du service, environnement) à l'aide de :

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This adds an attribute "device-model" with a string value in all Logs instances.
Logs.addAttribute(forKey: "device-model", value: UIDevice.current.model)
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs addAttributeForKey:@"device-model" value:UIDevice.currentDevice.model];
```
{{% /tab %}}
{{< /tabs >}}

Le `<ATTRIBUTE_VALUE>` peut être toute valeur conforme à `Encodable`, comme `String`, `Date` ou un modèle de données `Codable` personnalisé, entre autres.

##### Supprimer des attributs {#remove-attributes}

Utilisez la méthode `removeAttribute(forKey:)` pour supprimer un attribut personnalisé de tous les logs envoyés par un logger spécifique :

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from this logger instance.
logger.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[logger removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

Pour supprimer un attribut global de toutes les instances de Logs :

{{< tabs >}}
{{% tab "Swift" %}}

```swift
// This removes the attribute "device-model" from all further logs sent from all logger instances.
Logs.removeAttribute(forKey: "device-model")
```
{{% /tab %}}
{{% tab "Objective-C" %}}

```objective-c
[Logs removeAttributeForKey:@"device-model"];
```
{{% /tab %}}
{{< /tabs >}}

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-ios
[2]: /fr/account_management/api-app-keys/#client-tokens
[3]: /fr/account_management/api-app-keys/#api-keys
[4]: /fr/logs/processing/attributes_naming_convention/
[5]: /fr/getting_started/tagging/
[6]: https://support.apple.com/guide/security/security-of-runtime-process-sec15bfe098e/web
[8]: /fr/real_user_monitoring/setup/install/?platform=ios#supported-versions