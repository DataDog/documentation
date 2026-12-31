<!--
This partial contains setup instructions for the iOS SDK.
It can be included directly in language-specific pages or wrapped in conditionals.
-->

Cette page décrit comment instrumenter vos applications sur plateforme Apple avec le SDK iOS de Datadog.

Le SDK iOS prend en charge l'écosystème Apple, notamment iOS, iPadOS, macOS, tvOS, watchOS et visionOS. Il prend en charge [Real User Monitoring (RUM)][1], [Error Tracking][2], [Product Analytics][3] et [Session Replay][4]. Pour les versions prises en charge par plateforme, consultez [Versions prises en charge](#supported-versions).

## Prérequis {% #prerequisites %}

Avant de commencer, vous avez besoin de :
- Xcode 26 ou version ultérieure
- Une cible de déploiement sur plateforme Apple prise en charge (consultez [Versions prises en charge](#supported-versions) pour les versions minimales de l'OS par plateforme)
- Un compte Datadog avec RUM ou Error Tracking activé

## Configuration {% #setup %}

**Choisissez votre méthode de configuration :**

- **[Agentic Onboarding (in Preview)][5]** : utilisez des agents de codage IA (Cursor, Claude Code) pour instrumenter automatiquement votre application iOS avec une seule invite. L'agent détecte la structure de votre projet et configure le SDK RUM pour vous.
- **Configuration manuelle** (ci-dessous) : suivez les instructions pour ajouter et configurer manuellement le SDK RUM dans votre application iOS.

### Configuration manuelle {% #manual-setup %}

Pour envoyer des données RUM depuis votre application sur plateforme Apple vers Datadog, effectuez les étapes suivantes.

{% stepper level="h4" %}

{% step title="Ajouter les dépendances" %}
Ajoutez le SDK iOS à votre projet en utilisant votre gestionnaire de paquets préféré. Datadog recommande d'utiliser Swift Package Manager (SPM).

**Remarque** : pour les applications macOS, utilisez Swift Package Manager avec la version 3.23.0 ou ultérieure du SDK. CocoaPods et Carthage ne sont pas pris en charge sur macOS.

{% tabs %}
{% tab label="Swift Package Manager (SPM)" %}

Pour effectuer l'intégration à l'aide de Swift Package Manager d'Apple, ajoutez ce qui suit en tant que dépendance à votre `Package.swift` :

```swift
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.17.0"))
```

Dans votre projet, associez les bibliothèques suivantes :

```
DatadogCore
DatadogRUM
```

{% /tab %}
{% tab label="CocoaPods" %}

Vous pouvez utiliser [CocoaPods][20] pour installer `dd-sdk-ios` :

```
pod 'DatadogCore'
pod 'DatadogRUM'
```


{% /tab %}
{% tab label="Carthage" %}

Vous pouvez utiliser [Carthage][21] pour installer `dd-sdk-ios` :

```
github "DataDog/dd-sdk-ios"
```

{% alert level="info" %}
Datadog ne fournit pas de binaires Carthage préconstruits. Cela signifie que Carthage compile le SDK à partir de la source.
{% /alert %}

Pour compiler et intégrer le SDK, exécutez :

```
carthage bootstrap --use-xcframeworks --no-use-binaries
```

Après la compilation, ajoutez les XCFrameworks suivants à votre projet Xcode (dans la section « Frameworks, Libraries, and Embedded Content ») :

```
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogRUM.xcframework
```


{% /tab %}
{% /tabs %}
{% /step %}

{% step title="Initialiser le SDK" %}

Dans l'extrait d'initialisation, définissez un nom d'environnement, un nom de service et un jeton client.

Le SDK doit être initialisé le plus tôt possible dans le cycle de vie de l'application, plus précisément dans le rappel `application(_:didFinishLaunchingWithOptions:)` de `AppDelegate`. Le `AppDelegate` est le point d'entrée principal de votre application qui gère les événements du cycle de vie de l'application. 

L'initialisation à cet endroit permet au SDK de capturer correctement toutes les mesures, y compris la durée de démarrage de l'application. Pour les applications créées avec SwiftUI, vous pouvez utiliser `@UIApplicationDelegateAdaptor` pour vous connecter au `AppDelegate`.

**Remarque** : sur macOS, initialisez le SDK dans votre `NSApplicationDelegate`, le plus tôt possible, par exemple dans `applicationWillFinishLaunching(_:)`. Pour les applications créées avec SwiftUI, utilisez `@NSApplicationDelegateAdaptor`.

{% alert level="warning" %}
L'initialisation du SDK ailleurs (par exemple plus tard lors du chargement de la vue) peut entraîner des données de télémétrie inexactes ou manquantes, en particulier concernant les performances de démarrage de l'application.
{% /alert %}

Pour gérer les paramètres du SDK pris en charge depuis Datadog sans déployer une nouvelle version de votre application, définissez le paramètre optionnel `remoteConfiguration` sur votre identifiant de Remote Configuration. Pour plus d'informations, consultez [Remote Configuration][9].

Utilisez un jeton client pour aider à protéger vos données. L'utilisation exclusive de [clés d'API Datadog][6] pour configurer la bibliothèque `dd-sdk-ios` les exposerait côté client dans le bytecode de votre application iOS. Pour plus d'informations sur la configuration d'un jeton client, consultez la [documentation sur les jetons clients][7].

{% site-region region="us" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

// Initialize Datadog SDK with your configuration
Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",  // From Datadog UI
    env: "<environment>",             // for example, "production", "staging"
    service: "<service name>",        // Your app's service name
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent  // GDPR compliance setting
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

// Initialize Datadog SDK with your configuration
DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";  // Your app's service name
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];  // GDPR compliance setting
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="eu" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .eu1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite eu1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us3" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us3,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us3];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="us5" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us5,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us5];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us1_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us1_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="gov2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .us2_fed,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite us2_fed];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="ap2" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .ap2,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite ap2];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

{% site-region region="uk1" %}
{% tabs %}
{% tab label="Swift" %}

```swift
import DatadogCore

Datadog.initialize(
  with: Datadog.Configuration(
    clientToken: "<client token>",
    env: "<environment>",
    site: .uk1,
    service: "<service name>",
    remoteConfiguration: .init(id: "<remote configuration id>")  // Optional
  ),
  trackingConsent: trackingConsent
)
```

{% /tab %}
{% tab label="Objective-C" %}

```objective-c
@import DatadogCore;

DDConfiguration *configuration = [[DDConfiguration alloc] initWithClientToken:@"<client token>" env:@"<environment>"];
configuration.service = @"<service name>";
[configuration setRemoteConfiguration:[[DDRemoteConfiguration alloc] initWithId:@"<remote configuration id>"]];  // Optional
configuration.site = [DDSite uk1];

[DDDatadog initializeWithConfiguration:configuration
                       trackingConsent:trackingConsent];
```

{% /tab %}
{% /tabs %}
{% /site-region %}

Le SDK iOS suit automatiquement les sessions utilisateur en fonction des options que vous fournissez lors de l'initialisation du SDK. Pour d'autres paramètres d'initialisation, consultez [Configuration avancée][10].

Vous pouvez ajuster le taux d'échantillonnage des sessions avec le paramètre `sessionSampleRate`, mais Datadog recommande d'utiliser des [filtres de rétention][18] pour contrôler le volume conservé. Pour plus de détails, consultez [Gérer les sessions][19].

{% /step %}

{% step title="Configurer le consentement au suivi (conformité RGPD)" %}

Pour être conforme au RGPD (requis pour les applications ciblant les utilisateurs européens), le SDK iOS nécessite la valeur du consentement au suivi lors de l'initialisation.

Le paramètre `trackingConsent` peut prendre l'une des valeurs suivantes :

1. `.pending` : Le SDK iOS commence à collecter et à regrouper les données, mais ne les envoie pas à Datadog. Le SDK iOS attend la nouvelle valeur du consentement au suivi pour décider quoi faire des données regroupées.
2. `.granted` : Le SDK iOS commence à collecter les données et les envoie à Datadog.
3. `.notGranted` : le SDK iOS ne collecte aucune donnée. Aucun log, trace ou événement n'est envoyé à Datadog.

Pour **modifier la valeur de consentement de suivi** après l'initialisation du SDK iOS, utilisez l'appel d'API `Datadog.set(trackingConsent:)`. Le SDK iOS modifie son comportement en fonction de la nouvelle valeur.

Par exemple, si le consentement de suivi actuel est `.pending` :

- Si vous modifiez la valeur pour `.granted`, le SDK iOS envoie toutes les données actuelles et futures à Datadog.
- Si vous modifiez la valeur pour `.notGranted`, le SDK iOS efface toutes les données actuelles et ne collecte pas les données futures.
{% /step %}

{% step title="Activer RUM pour commencer à envoyer des données" %}

Pour configurer et démarrer RUM, consultez [Activer le module Datadog RUM](/real_user_monitoring/setup/enable_rum/?platform=ios).
{% /step %}

{% /stepper %}

## Envoi de données lorsque l'appareil est hors ligne {% #sending-data-when-device-is-offline %}

Le SDK iOS maintient la disponibilité des données lorsque l'appareil de votre utilisateur est hors ligne. En cas de faible couverture réseau ou de batterie faible, tous les événements sont d'abord stockés par lots sur l'appareil local. Les lots sont envoyés lorsque le réseau est disponible et que la batterie est suffisante. Si un envoi via le réseau échoue, le lot est conservé jusqu'à ce qu'il puisse être envoyé avec succès.

Cela signifie que même si les utilisateurs ouvrent votre application en étant hors ligne, aucune donnée ne sera perdue.

**Remarque** : les données sur le disque sont automatiquement supprimées si elles deviennent trop anciennes, ce qui aide le SDK iOS à éviter d'utiliser trop d'espace disque.

## Versions prises en charge {% #supported-versions %}

Le SDK Datadog iOS est le SDK unique pour instrumenter le Real User Monitoring sur toutes les plateformes Apple : iOS, iPadOS, macOS, tvOS, watchOS et visionOS. Utilisez cette section pour confirmer la version minimale de l'OS, le gestionnaire de dépendances et les modules Datadog disponibles pour chaque plateforme.

Le SDK RUM iOS prend en charge les plateformes et versions suivantes :

| Plateforme | Prise en charge | Version | Notes |
|--------|-------------|---------|-------|
| iOS | {% x/ %} | 15+ | |
| iPadOS | {% x/ %} | 15+ | |
| tvOS | {% x/ %} | 15+ | |
| visionOS | {% x/ %} | 1.0+ | |
| watchOS | {% x/ %} | 9+ | |
| macOS (Designed for iPad) | {% x/ %} | 15+ | |
| macOS (Catalyst) | partiellement pris en charge | 12+ | Catalyst est pris en charge uniquement en mode compilation, ce qui signifie que les cibles macOS peuvent être compilées, mais que les fonctionnalités du SDK pourraient ne pas fonctionner pour cette cible. |
| macOS | {% x/ %} | 12+ | En préversion. Nécessite le SDK 3.23.0 ou une version ultérieure et Swift Package Manager. Consultez la section [prise en charge de macOS](#macos-support). |
| Linux | | n/a | |

### Prise en charge des modules par plateforme {% #module-support-by-platform %}

| Module | iOS | macOS | tvOS | watchOS | visionOS | Notes |
|--------|-----|-------|------|---------|----------|-------|
| DatadogCore | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogLogs | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogTrace | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogCrashReporting | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogRUM | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | watchOS : le suivi automatique des vues/actions, la surveillance de la fréquence d'images et la détection des avertissements de mémoire ne sont pas disponibles. macOS : consultez la section [prise en charge de macOS](#macos-support) pour connaître les différences. |
| DatadogFlags | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | {% x/ %} | |
| DatadogProfiling | {% x/ %} | | {% x/ %} | | {% x/ %} | Non disponible sur watchOS et macOS. |
| DatadogSessionReplay | {% x/ %} | | | | | Non disponible sur macOS, tvOS, watchOS et visionOS. |
| DatadogWebViewTracking | {% x/ %} | {% x/ %} | | | {% x/ %} | Non disponible sur tvOS et watchOS. WebViewTracking nécessite des capacités de rendu de navigateur qui ne sont pas disponibles sur ces plateformes. |

### Prise en charge de macOS {% #macos-support %}

{% alert level="info" %}
La prise en charge de macOS est en préversion.
{% /alert %}

Le SDK iOS prend en charge les applications macOS natives créées avec AppKit ou SwiftUI, à partir de la version 3.23.0 du SDK. La plupart des fonctionnalités fonctionnent de la même manière que sur iOS. Les principales différences sont :

- Installez le SDK avec Swift Package Manager. CocoaPods et Carthage ne sont pas pris en charge sur macOS.
- Session Replay et le profilage ne sont pas disponibles.
- Pour suivre automatiquement les vues et les actions, définissez `appKitViewsPredicate` et `macOSActionsPredicate` lorsque vous activez RUM. Pour plus de détails, consultez [Suivi de la navigation][23] et [Suivi des interactions utilisateur][24].
- Les actions suivies automatiquement sont signalées avec le type `click`, et non `tap`.
- Une fois la première vue démarrée, les événements tels que les erreurs, les ressources et les actions suivis alors qu'aucune vue n'est active sont conservés dans une vue nommée `NoActiveView`. L'option `trackBackgroundEvents` n'existe pas sur macOS. Pour plus de détails, consultez [Suivi des événements en arrière-plan][25].
- Les arrêts par Watchdog, les avertissements de mémoire, les images lentes et les tâches d'envoi en arrière-plan ne sont pas disponibles.
- Les exceptions interceptées par AppKit ne sont pas signalées comme des plantages. Pour plus de détails, consultez [Rapports de plantages et de blocages d'applications sur macOS][26].

Ces options n'existent pas sur macOS :

- `uiKitViewsPredicate`
- `uiKitActionsPredicate`
- `swiftUIActionsPredicate`
- `trackBackgroundEvents`
- `trackWatchdogTerminations`
- `trackMemoryWarnings`
- `trackSlowFrames`
- `backgroundTasksEnabled`

Si vous les utilisez dans du code qui est également compilé pour macOS, la compilation échoue. Swift n'autorise pas `#if` dans une liste d'arguments ; définissez donc ces options en tant que propriétés dans un bloc `#if !os(macOS)` au lieu de les transmettre à l'initialiseur, par exemple `configuration.trackBackgroundEvents = true`.

**Note** : Les applications Mac Catalyst et les applications iPad fonctionnant sur un Mac sont couvertes par les lignes macOS (Catalyst) et macOS (Designed for iPad) dans le tableau ci-dessus, et non par la prise en charge native de macOS.

### Xcode {% #xcode %}

Le SDK est compilé avec la version la plus récente de [Xcode][11], mais il reste compatible avec la [version de Xcode la plus ancienne prise en charge][12] pour la soumission sur l'App Store.

### Gestionnaires de dépendances {% #dependency-managers %}

Le SDK iOS prend en charge les gestionnaires de dépendances suivants :

- Swift Package Manager
- CocoaPods
- Carthage

**Note** : Sur macOS, seul Swift Package Manager est pris en charge.

### Langages {% #languages %}

| Langage | Version |
|----------|---------|
| Swift | 6 |
| Objective-C | 2.0 |

### Instrumentation du framework d'interface utilisateur {% #ui-framework-instrumentation %}

| Framework | Automatique | Manuel |
|--------|-------|-------|
| UIKit | {% x/ %} | {% x/ %} |
| AppKit (macOS) | {% x/ %} | {% x/ %} |
| SwiftUI | {% x/ %} | {% x/ %} |

### Compatibilité réseau {% #network-compatibility %}

| Framework | Automatique | Manuel |
|--------|-------|-------|
| URLSession | {% x/ %} | {% x/ %} |
| [Alamofire][13] | {% x/ %} | {% x/ %} |
| [Apollo GraphQL][14] | {% x/ %} | {% x/ %} |
| [SDWebImage][15] | {% x/ %} | {% x/ %} |
| [OpenAPI Generator][16] | {% x/ %} | {% x/ %} |
| SwiftNIO | | |

### Dépendances {% #dependencies %}

Le SDK iOS de Datadog dépend des bibliothèques tierces suivantes :

- [KSCrash][17] 2.5.1, utilisé par `DatadogCrashReporting`
- [opentelemetry-swift-core][22] 2.5.0, utilisé par `DatadogTrace`

[1]: /fr/real_user_monitoring/
[2]: /fr/error_tracking/
[3]: /fr/product_analytics/
[4]: /fr/session_replay/
[5]: /fr/agentic_onboarding/?tab=realusermonitoring
[6]: /fr/account_management/api-app-keys/#api-keys
[7]: /fr/account_management/api-app-keys/#client-tokens
[9]: /fr/real_user_monitoring/remote_configuration/
[10]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=ios#initialization-parameters
[11]: https://developer.apple.com/xcode/
[12]: https://developer.apple.com/news/?id=fxu2qp7b
[13]: /fr/real_user_monitoring/setup/additional_plugins/?platform=ios#alamofire
[14]: /fr/real_user_monitoring/setup/additional_plugins/?platform=ios#apollo-graphql
[15]: /fr/real_user_monitoring/setup/additional_plugins/?platform=ios#sdwebimage
[16]: /fr/real_user_monitoring/setup/additional_plugins/?platform=ios#openapi-generator
[17]: https://github.com/kstenerud/KSCrash
[18]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[19]: /fr/real_user_monitoring/setup/enable_rum/manage_sessions/?platform=ios
[20]: https://cocoapods.org/
[21]: https://github.com/Carthage/Carthage
[22]: https://github.com/open-telemetry/opentelemetry-swift-core
[23]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=ios#appkit
[24]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=ios#appkit
[25]: /fr/real_user_monitoring/setup/enable_rum/track_background_events/?platform=ios
[26]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#crash-and-app-hang-reporting-on-macos
