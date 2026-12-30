---
aliases:
- /fr/feature_flags/setup/ios/
description: Configurez les Datadog Feature Flags pour les applications iOS et tvOS.
further_reading:
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: /real_user_monitoring/ios/
  tag: Documentation
  text: Surveillance iOS et tvOS
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: Guide
  text: Proxy du trafic du SDK Feature Flag
title: Feature Flags iOS et tvOS
---
## Présentation {#overview}

Cette page décrit comment instrumenter votre application iOS ou tvOS avec le SDK Datadog Feature Flags. Datadog Feature Flags offre un moyen unifié de contrôler à distance la disponibilité des fonctionnalités dans votre application, d'expérimenter en toute sécurité et de proposer de nouvelles expériences en toute confiance.

Ce guide explique comment installer et activer le SDK, créer et utiliser un `FlagsClient` et configurer des options avancées.

## Installation {#installation}

Déclarez `DatadogFlags` comme dépendance dans votre projet. La méthode d'installation recommandée est Swift Package Manager (SPM).

{{< tabs >}}
{{% tab "Swift Package Manager (SPM)" %}}
Pour installer le SDK Datadog Feature Flags à l'aide de Swift Package Manager d'Apple, ajoutez ce qui suit en tant que dépendance à votre fichier `Package.swift` :

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/Datadog/dd-sdk-ios.git", .upToNextMajor(from: "3.0.0"))
{{< /code-block >}}

Dans votre projet, associez les bibliothèques suivantes :

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}
{{% /tab %}}

{{% tab "CocoaPods" %}}
Pour installer le SDK Datadog Feature Flags à l'aide de [CocoaPods][1], déclarez les pods suivants dans votre `Podfile` :

{{< code-block lang="swift" >}}
DatadogCore
DatadogFlags
{{< /code-block >}}

[1]: https://cocoapods.org/
{{% /tab %}}

{{% tab "Carthage" %}}
Pour installer le SDK Datadog Feature Flags à l'aide de [Carthage][1], ajoutez `dd-sdk-ios` à votre `Cartfile` :

{{< code-block lang="swift" >}}
github "DataDog/dd-sdk-ios"
{{< /code-block >}}

**Remarque** : Datadog ne fournit pas de binaires Carthage préconstruits. Cela signifie que Carthage compile le SDK à partir de la source. Pour compiler et intégrer le SDK, exécutez :

{{< code-block lang="bash" >}}
carthage bootstrap --use-xcframeworks --no-use-binaries
{{< /code-block >}}

Après la compilation, ajoutez les XCFrameworks suivants à votre projet Xcode (dans la section {{< ui >}}Frameworks, Libraries, and Embedded Content{{< /ui >}}) :

{{< code-block lang="swift" >}}
DatadogInternal.xcframework
DatadogCore.xcframework
DatadogFlags.xcframework
{{< /code-block >}}

[1]: https://github.com/Carthage/Carthage
{{% /tab %}}
{{< /tabs >}}

## Initialiser le SDK {#initialize-the-sdk}

Initialisez Datadog le plus tôt possible dans le cycle de vie de votre application, généralement dans `application(_:didFinishLaunchingWithOptions:)` (ou avec `@UIApplicationDelegateAdaptor` pour les applications SwiftUI). Cela permet de garantir que toutes les évaluations des indicateurs de fonctionnalité et la télémétrie sont correctement capturées. Pour créer un jeton client, consultez [Jetons client][2].

```swift
import DatadogCore

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)
```

## Activer les indicateurs de fonctionnalité {#enable-flags}

Après avoir initialisé Datadog, activez `Flags` pour l'attacher à l'instance actuelle du SDK Datadog iOS et préparer la création du client et l'évaluation des indicateurs de fonctionnalité :

{{< code-block lang="swift" >}}
import DatadogFlags

Flags.enable()
{{< /code-block >}}

Vous pouvez également transmettre un objet de configuration ; consultez [Configuration avancée](#advanced-configuration).

## Créer et récupérer un client {#create-and-retrieve-a-client}

Créez un client une seule fois, généralement au démarrage de l'application :

{{< code-block lang="swift" >}}
FlagsClient.create() // Creates the default client
{{< /code-block >}}

Récupérez le même client n'importe où dans votre application :

{{< code-block lang="swift" >}}
let flagsClient = FlagsClient.shared() // Retrieves the "default" client
{{< /code-block >}}

Vous pouvez également créer et récupérer plusieurs clients en fournissant le paramètre `name` :

{{< code-block lang="swift" >}}
FlagsClient.create(name: "checkout")
let flagsClient = FlagsClient.shared(named: "checkout")
{{< /code-block >}}

<div class="alert alert-info">Si un client avec le nom donné existe déjà, l'instance existante est réutilisée.</div>

## Définir le contexte d'évaluation {#set-the-evaluation-context}

Définissez à qui ou à quoi s'applique l'évaluation de l'indicateur de fonctionnalité en utilisant un `FlagsEvaluationContext`. Le contexte d'évaluation inclut des informations sur l'utilisateur ou la session utilisées pour déterminer quelles variantes d'indicateur doivent être renvoyées. Appelez cette méthode avant d'évaluer les indicateurs de fonctionnalité pour garantir un ciblage approprié.

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Ne transmettez pas d'objets ou de tableaux imbriqués. Si le contexte en contient un, la demande d'attribution d'un indicateur de fonctionnalité échoue et les indicateurs de fonctionnalité renvoient leurs valeurs par défaut. Pour les autres limites, consultez <a href="/feature_flags/concepts/evaluation_context/#attribute-limits">Limites des attributs</a>.</div>

{{< code-block lang="swift" >}}
flagsClient.setEvaluationContext(
    FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: [
            "email": .string("user@example.com"),
            "tier":  .string("premium")
        ]
    )
)
{{< /code-block >}}

Cette méthode récupère les attributions des indicateurs depuis le serveur de manière asynchrone. En fournissant un rappel de fin optionnel ou en utilisant la variante async/await, vous pouvez gérer le résultat de l'évaluation du contexte :

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(evaluationContext)
    // Context set successfully
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

## Évaluer les Feature Flags {#evaluate-flags}

Après avoir créé le `FlagsClient` et défini son contexte d'évaluation, vous pouvez commencer à lire les valeurs des indicateurs dans toute votre application. L'évaluation des flags est _locale et instantanée_ : le SDK utilise des données mises en cache localement, donc aucune requête réseau n'est effectuée lors de l'évaluation des flags. Cela permet d'effectuer les évaluations en toute sécurité sur le thread principal.

Chaque indicateur est identifié par une _key_ (une chaîne unique) et peut être évalué avec un _typed getter_ qui renvoie une valeur du type attendu. Si le Feature Flag n'existe pas ou ne peut pas être évalué, le SDK renvoie la valeur par défaut fournie.

### Feature Flags booléens {#boolean-flags}

Utilisez `getBooleanValue(key:defaultValue:)` pour les indicateurs qui représentent des conditions de type activé/désactivé ou vrai/faux. Par exemple :

{{< code-block lang="swift" >}}
let isNewCheckoutEnabled = flagsClient.getBooleanValue(
    key: "checkout.new",
    defaultValue: false
)

if isNewCheckoutEnabled {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### Feature Flags de chaîne {#string-flags}

Utilisez `getStringValue(key:defaultValue:)` pour les indicateurs qui permettent de choisir entre plusieurs variantes ou chaînes de configuration. Par exemple :

{{< code-block lang="swift" >}}
let theme = flagsClient.getStringValue(
    key: "ui.theme",
    defaultValue: "light"
)

switch theme {
case "light":
    setLightTheme()
case "dark":
    setDarkTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### Feature Flags entiers et doubles {#integer-and-double-flags}

Pour les indicateurs numériques, utilisez `getIntegerValue(key:defaultValue:)` ou `getDoubleValue(key:defaultValue:)`. Ils sont appropriés lorsqu'une fonctionnalité dépend d'un paramètre numérique tel qu'une limite, un pourcentage ou un multiplicateur :

{{< code-block lang="swift" >}}
let maxItems = flagsClient.getIntegerValue(
    key: "cart.items.max",
    defaultValue: 20
)

let priceMultiplier = flagsClient.getDoubleValue(
    key: "pricing.multiplier",
    defaultValue: 1.0
)
{{< /code-block >}}

### Indicateurs d'objet {#object-flags}

Pour les données structurées ou de type JSON, utilisez `getObjectValue(key:defaultValue:)`. Cette méthode renvoie un `AnyValue`, qui peut représenter des primitives, des tableaux ou des dictionnaires. Les indicateurs de type objet sont utiles dans les scénarios de configuration à distance où plusieurs propriétés doivent être fournies ensemble. Par exemple :

{{< code-block lang="swift" >}}
let config = flagsClient.getObjectValue(
    key: "ui.config",
    defaultValue: .dictionary([
        "color": .string("#00A3FF"),
        "fontSize": .integer(14)
    ])
)
{{< /code-block >}}

### Détails de l'évaluation des Feature Flags {#flag-evaluation-details}

Lorsque vous avez besoin de plus que la simple valeur de l'indicateur, utilisez les API `get<Type>Details`. Ces méthodes renvoient à la fois la valeur évaluée et les métadonnées expliquant l'évaluation :

* `getBooleanDetails(key:defaultValue:) -> FlagDetails<Bool>`
* `getStringDetails(key:defaultValue:) -> FlagDetails<String>`
* `getIntegerDetails(key:defaultValue:) -> FlagDetails<Int>`
* `getDoubleDetails(key:defaultValue:) -> FlagDetails<Double>`
* `getObjectDetails(key:defaultValue:) -> FlagDetails<AnyValue>`

Par exemple :

{{< code-block lang="swift" >}}
let details = flagsClient.getStringDetails(
    key: "paywall.layout",
    defaultValue: "control"
)

print(details.value)    // Evaluated value (for example: "A", "B", or "control")
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Description of why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.error)    // The error that occurred during evaluation, if any
{{< /code-block >}}

Les détails des indicateurs peuvent vous aider à déboguer le comportement d'évaluation et à comprendre pourquoi un utilisateur a reçu une valeur donnée.

## Observer les changements d'état {#observe-state-changes}

<div class="alert alert-info">Observation d'état avec <code>FlagsClient.state</code> est disponible dans <code>dd-sdk-ios</code> 3.11.0 et versions ultérieures.</div>

Utilisez `flagsClient.state` pour vérifier si un `FlagsClient` est prêt à évaluer des indicateurs et pour réagir lorsque son état change. Les changements d'état se produisent lorsque vous appelez `setEvaluationContext` et que le SDK récupère les attributions pour ce contexte.

{{< code-block lang="swift" >}}
final class FeatureFlagStateObserver: FlagsStateListener {
    func flagsStateDidChange(_ newState: FlagsClientState) {
        switch newState {
        case .notReady:
            // The client has not loaded assignments yet.
            break
        case .reconciling:
            // The client is fetching assignments for a context change.
            break
        case .ready:
            // Assignments are loaded and available for evaluation.
            break
        case .stale:
            // Cached assignments are available, but the latest fetch failed.
            break
        case .error:
            // No assignments are available for evaluation.
            break
        }
    }
}

let observer = FeatureFlagStateObserver()
flagsClient.state.addListener(observer)

let currentState = flagsClient.state.currentState
{{< /code-block >}}

Gardez une référence forte vers l'écouteur aussi longtemps que vous souhaitez recevoir des mises à jour. L'écouteur reçoit l'état actuel lors de son enregistrement, puis reçoit les futurs changements d'état.

## Utilisation avec OpenFeature {#use-with-openfeature}

Les exemples ci-dessus utilisent directement l'API `FlagsClient` de Datadog. Si vous préférez l'API standard [OpenFeature](https://openfeature.dev/), Datadog fournit un fournisseur OpenFeature pour iOS qui encapsule `FlagsClient` et l'expose via `OpenFeatureAPI.shared`. Les mêmes données d'indicateur sont accessibles par les deux interfaces ; choisissez l'API qui convient à votre application.

<div class="alert alert-info">Le pont OpenFeature pour iOS (<a href="https://github.com/DataDog/dd-openfeature-provider-swift"><code>dd-openfeature-provider-swift</code></a>) est disponible pour une utilisation en tant que package pré-1.0. Tant qu'il n'atteint pas la version 1.0, les mises à jour peuvent inclure des ruptures de compatibilité. Utilisez cette section pour intégrer via OpenFeature ; utilisez <code>FlagsClient</code> directement pour bénéficier de l'interface d'API iOS la plus stable.</div>

### Installer le fournisseur OpenFeature {#install-the-openfeature-provider}

Installez le fournisseur avec Swift Package Manager. Ajoutez `dd-openfeature-provider-swift` à votre `Package.swift` :

{{< code-block lang="swift" filename="Package.swift" >}}
.package(url: "https://github.com/DataDog/dd-openfeature-provider-swift.git", "0.4.0"..<"0.5.0")
{{< /code-block >}}

Liez le produit `DatadogOpenFeatureProvider` à votre cible d'application. Le fournisseur 0.4.0 dépend du SDK Swift OpenFeature `>= 0.7.1, < 0.8.0` et du SDK Datadog `>= 3.24.0, < 4.0.0`, et nécessite Xcode 26 ou une version ultérieure. Si votre application déclare également directement l'un ou l'autre de ces SDK, sa contrainte de version doit être compatible avec ces plages de versions.

Pour installer le fournisseur avec CocoaPods, restez sur la version 0.3.0 du fournisseur et suivez le [guide d'installation du fournisseur 0.3.0][8].

### Initialiser OpenFeature {#initialize-openfeature}

Initialisez Datadog et activez Flags comme indiqué dans [Initialiser le SDK](#initialize-the-sdk). Créez ensuite un `DatadogProvider` et enregistrez-le avec `OpenFeatureAPI.shared` :

```swift
import DatadogCore
import DatadogFlags
import DatadogOpenFeatureProvider
import OpenFeature

Datadog.initialize(
    with: Datadog.Configuration(
        clientToken: "<client token>",
        env: "<environment>",
        site: .{{< region-param key="dd_datacenter_lowercase" code="true" >}},
        service: "<service name>"
    ),
    trackingConsent: .granted
)

let flagsConfiguration = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: flagsConfiguration)

let context = ImmutableContext(targetingKey: "user-123")
let provider = DatadogProvider()
await OpenFeatureAPI.shared.setProviderAndWait(provider: provider, initialContext: context)
```

`setProviderAndWait` est `async` et ne génère pas d'exception. Une fois cet appel terminé, le fournisseur est prêt et les évaluations des indicateurs de fonctionnalité utilisent les valeurs mises en cache.

### Définir le contexte d'évaluation {#set-the-evaluation-context-1}

Le contexte d'évaluation identifie à qui ou à quoi s'applique l'évaluation de l'indicateur de fonctionnalité. Transmettez-le lors de l'enregistrement du fournisseur, comme indiqué ci-dessus, ou mettez-le à jour ultérieurement :

{{< code-block lang="swift" >}}
let updatedContext = ImmutableContext(
    targetingKey: "user-123",
    structure: ImmutableStructure(attributes: [
        "email": Value.string("user@example.com"),
        "tier":  Value.string("premium")
    ])
)

await OpenFeatureAPI.shared.setEvaluationContextAndWait(evaluationContext: updatedContext)
{{< /code-block >}}

La `targetingKey` est le sujet de randomisation pour les déploiements progressifs — la même clé reçoit toujours la même variante pour un indicateur de fonctionnalité donné.

### Évaluer les indicateurs de fonctionnalité {#evaluate-flags-1}

Récupérez le client OpenFeature global et appelez les getters typés :

{{< code-block lang="swift" >}}
let client = OpenFeatureAPI.shared.getClient()

let isNewCheckoutEnabled = client.getBooleanValue(key: "checkout.new", defaultValue: false)

let theme = client.getStringValue(key: "ui.theme", defaultValue: "light")

let maxItems = client.getIntegerValue(key: "cart.items.max", defaultValue: 20)

let priceMultiplier = client.getDoubleValue(key: "pricing.multiplier", defaultValue: 1.0)

let config = client.getObjectValue(
    key: "ui.config",
    defaultValue: Value.structure([
        "color": Value.string("#00A3FF"),
        "fontSize": Value.integer(14)
    ])
)
{{< /code-block >}}

Les évaluations sont synchrones et peuvent être effectuées en toute sécurité sur le thread principal — elles lisent à partir du cache local du SDK et n'effectuent pas de requêtes réseau. Notez que `getIntegerValue` renvoie `Int64` ; effectuez un cast vers `Int` au niveau du site d'appel si nécessaire.

### Détails de l'évaluation des indicateurs de fonctionnalité {#flag-evaluation-details-1}

Utilisez les méthodes `get<Type>Details` lorsque vous avez besoin de la raison, de la variante ou de toute erreur d'évaluation en plus de la valeur :

{{< code-block lang="swift" >}}
let details = client.getStringDetails(key: "paywall.layout", defaultValue: "control")

print(details.value)    // Evaluated value
print(details.variant)  // Variant name, if applicable
print(details.reason)   // Reason (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode) // Error code, if evaluation failed
{{< /code-block >}}

### Observer les événements du fournisseur {#observe-provider-events}

<div class="alert alert-info">L'observation des événements du fournisseur pour le fournisseur Datadog OpenFeature est disponible dans <code>dd-openfeature-provider-swift</code> 0.2.0 et versions ultérieures. La version 0.2.0 dépend de <code>dd-sdk-ios</code> 3.13.0 ou une version ultérieure.</div>

Utilisez `OpenFeatureAPI.shared.observe()` pour réagir aux événements du fournisseur OpenFeature. Le fournisseur OpenFeature Datadog émet `.ready`, `.stale` et `.error` en fonction de l'état `FlagsClient` sous-jacent. Le SDK OpenFeature peut également émettre des événements de cycle de vie tels que `.reconciling` et `.contextChanged` lorsque le contexte d'évaluation change.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature

final class FeatureFlagEventObserver {
    private var cancellable: AnyCancellable?

    func startObserving() {
        cancellable = OpenFeatureAPI.shared.observe().sink { event in
            switch event {
            case .ready:
                // The provider is ready to evaluate flags.
                break
            case .stale:
                // Cached assignments are available, but they may be out of date.
                break
            case .error:
                // The provider cannot evaluate flags.
                break
            case .reconciling:
                // The provider is reconciling after a context change.
                break
            case .contextChanged:
                // The context change completed.
                break
            case .configurationChanged:
                // The provider configuration changed.
                break
            }
        }
    }
}
{{< /code-block >}}

### Enregistrer les expositions dans votre propre magasin de données {#record-exposures-in-your-own-data-store}

Utilisez `ExposureHook` de `DatadogOpenFeatureProvider` pour enregistrer les expositions dans votre propre magasin de données ou pipeline d'analyse. Il appelle votre code après chaque évaluation d'indicateur avec la même décision d'exposition que celle utilisée par le fournisseur pour Datadog. Pour arrêter l'envoi d'expositions à Datadog, définissez `trackExposures` sur `false` dans le `Flags.Configuration` que vous transmettez à `Flags.enable(with:)`. Consultez [Enregistrer les expositions aux Feature Flags dans votre propre magasin de données][7] pour connaître les exigences minimales du SDK et obtenir d'autres détails.

## Contrôler la télémétrie d'évaluation des indicateurs de fonctionnalité et la participation aux expériences {#control-flag-evaluation-telemetry-and-experiment-participation}

La désactivation de la télémétrie d'évaluation des indicateurs de fonctionnalité nécessite la version `3.21.0` de `dd-sdk-ios` ou une version ultérieure. La désactivation d'Experimentation nécessite la version `3.22.0` ou une version ultérieure. Les deux contrôles sont indépendants et désactivés par défaut. Consultez [Désactivation de la télémétrie d'évaluation des Feature Flags et d'Experimentation][3] pour connaître les concepts communs.

### Contrôler la télémétrie d'évaluation des indicateurs de fonctionnalité {#control-flag-evaluation-telemetry}

À partir de la version `3.21.0`, activez l'option de désactivation de la télémétrie lors de la création du client. Fournissez la préférence de l'utilisateur sous forme de booléen `true` :

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true
))
let context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "dd_evaluation_telemetry_opt_out": .bool(true)
])
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

La dernière mise à jour du contexte supprime immédiatement la télémétrie, y compris lors d'un rafraîchissement d'affectation en attente ou ayant échoué. Le contrôle supprime également la télémétrie tant que la politique initiale mise en cache est inconnue. Il ne supprime pas les événements ou les annotations RUM précédemment enregistrés.

### Configurer le client {#configure-the-client}

Après avoir initialisé Datadog et activé Flags, configurez les deux contrôles lors de la première création du client. L'exemple suivant nécessite la version `3.22.0` ou ultérieure. Il supprime la télémétrie d'évaluation des indicateurs de fonctionnalité et exclut immédiatement l'utilisateur des allocations d'expérimentation :

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create(configuration: .init(
    enableEvaluationTelemetryOptOutParameter: true,
    experimentationOptOutMode: .immediate
))

let preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
var context = FlagsEvaluationContext(targetingKey: "user-123", attributes: [
    "tier": .string("premium"),
    "dd_evaluation_telemetry_opt_out": .bool(true),
    "dd_experimentation_opt_out_at": .string(preferenceTimestamp)
])

try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

Exécutez l'appel asynchrone depuis une fonction asynchrone et gérez les erreurs selon le comportement par défaut de l'application. Configurez un client existant à son emplacement de création initial ; le recréer avec le même nom conserve sa configuration d'origine.

Lorsqu'elle est activée, la désactivation de la télémétrie d'évaluation des indicateurs de fonctionnalité supprime les nouveaux événements d'évaluation, les décomptes agrégés et les annotations automatiques d'indicateurs de fonctionnalité dans RUM. Seul le booléen `true` active l'attribut de contexte. Il ne modifie pas les valeurs des indicateurs de fonctionnalité et ne supprime pas les expositions aux expériences ni la télémétrie précédemment enregistrée.

La version `3.22.0` ajoute `FlagsError.invalidContext` et `FlagEvaluationError.invalidContext`. Mettez à jour les commutateurs d'erreur exhaustifs lors de la mise à niveau.

### Choisir une politique d'expérimentation {#choose-an-experimentation-policy}

| Mode | Comportement avec un horodatage de désinscription valide |
| --- | --- |
| `.disabled` | Ignorer l'horodatage. C'est le comportement par défaut. |
| `.immediate` | Exclure toutes les allocations d'expérimentation. Les allocations de fonctionnalités ordinaires restent disponibles. |
| `.futureExperimentsOnly` | Exclure les allocations activées à partir de l'horodatage ou dépourvues de métadonnées d'activation. Les allocations antérieures restent éligibles. |

Le mode réservé aux expériences futures vérifie l'heure d'activation de l'allocation, et non l'inscription précédente. Une allocation plus ancienne peut affecter un utilisateur pour la première fois. Les deux modes activés prennent effet immédiatement ; un horodatage futur ne planifie pas de changement de préférence.

Stockez l'horodatage lorsque l'utilisateur choisit de se désinscrire. Réutilisez-le lors des redémarrages de l'application et pour les clients qui partagent la préférence. Utilisez un horodatage valide avec un fuseau horaire, tel que `2026-10-30T12:00:00Z`. Les horodatages non valides dans un mode activé empêchent les demandes d'affectation et font en sorte que les évaluations renvoient la valeur par défaut de l'application avec une erreur de contexte non valide.

Les modes d'expérimentation activés nécessitent une prise en charge par le backend pour la politique sélectionnée. Lors des changements de contexte, les évaluations renvoient les valeurs par défaut de l'application jusqu'à ce que des affectations correspondantes soient disponibles. Cela s'applique également lorsque le contexte ne comporte pas d'horodatage de désinscription.

### Mettre à jour la préférence {#update-the-preference}

Mettez à jour le contexte sur le client existant au lieu de créer un autre client. Conservez la clé de ciblage et les autres attributs de l'application. Pour reprendre la télémétrie d'évaluation des indicateurs de fonctionnalité, réglez `dd_evaluation_telemetry_opt_out` sur le booléen `false`. Pour autoriser à nouveau l'expérimentation, supprimez `dd_experimentation_opt_out_at`.

{{< code-block lang="swift" >}}
var updatedAttributes = context.attributes
updatedAttributes["dd_evaluation_telemetry_opt_out"] = .bool(false)
updatedAttributes.removeValue(forKey: "dd_experimentation_opt_out_at")
context = FlagsEvaluationContext(
    targetingKey: context.targetingKey,
    attributes: updatedAttributes
)
try await flagsClient.setEvaluationContext(context)
{{< /code-block >}}

Ces contrôles ne remplacent pas un système de consentement de l'application. Les demandes d'affectation et les expositions aux expériences autorisées peuvent toujours contenir des données utilisateur.

## Enregistrer l'exposition lors d'une évaluation ultérieure {#record-the-exposure-at-a-later-evaluation}

Certaines applications attribuent une variante avant que le sujet n'en fasse l'expérience. Par exemple, une application choisit la version d'une notification à afficher, et le sujet voit cette version lorsqu'il ouvre la notification. Pour enregistrer l'exposition uniquement lors de l'évaluation ultérieure, créez un second client avec les expositions et la télémétrie d'évaluation désactivées. Conservez le client par défaut pour toutes les autres évaluations :

{{< code-block lang="swift" >}}
import DatadogFlags

let flagsClient = FlagsClient.create()
let noExposuresClient = FlagsClient.create(
    configuration: .init(trackExposures: false, trackEvaluations: false),
    name: "no-exposures"
)

let context = FlagsEvaluationContext(targetingKey: "user-123")
try await flagsClient.setEvaluationContext(context)
try await noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
let planned = noExposuresClient.getStringValue(key: "notification-copy", defaultValue: "control")

// When the subject opens the notification: the same variant, and the exposure.
let seen = flagsClient.getStringValue(key: "notification-copy", defaultValue: "control")
{{< /code-block >}}

`trackExposures`
: Lorsque `false`, les évaluations via le client ne sont pas des expositions. Le client n'envoie aucun événement d'exposition et n'enregistre rien dans son cache d'exposition, et le `ExposureHook` du fournisseur Datadog OpenFeature ne reçoit aucune exposition pour ces évaluations. Une évaluation ultérieure du même indicateur de fonctionnalité et du même sujet via un autre client envoie toujours l'exposition.

`trackEvaluations`
: Lorsque `false`, les évaluations via le client n'envoient aucun événement d'évaluation et n'ajoutent aucune évaluation d'indicateur de fonctionnalité à RUM.

Les deux options sont définies par défaut sur `true` et ne s'appliquent qu'au client que vous créez avec elles. Elles ne peuvent que restreindre les paramètres `Flags.Configuration` `trackExposures`, `trackEvaluations` et `rumIntegrationEnabled`, et ne réactivent jamais le suivi. Aucune de ces options ne modifie les valeurs des indicateurs de fonctionnalité ni les affectations.

- Chaque client récupère ses propres affectations. Définissez le même contexte d'évaluation sur les deux clients afin qu'ils renvoient la même variante. Si les affectations changent entre les deux récupérations, les clients peuvent renvoyer des variantes différentes.
- Si un client portant le même nom existe déjà, `create` renvoie ce client avec sa configuration d'origine et consigne un avertissement.
- Les résultats de l'expérience ne comptabilisent que les expositions enregistrées. Si un sujet fait l'expérience d'une variante sans évaluation via le client par défaut, le sujet est absent des résultats. Utilisez le second client uniquement pour les évaluations qui précèdent une évaluation qui enregistre l'exposition.

## Autoriser les téléchargements d'affectations {#authorize-assignment-downloads}

Utilisez l'autorisation des sujets pour restreindre les téléchargements d'affectations aux utilisateurs ou comptes authentifiés. Suivez [Autorisation des sujets][6] pour enregistrer un fournisseur OIDC et configurer l'environnement.

Dans la version `dd-sdk-ios` `3.23.0` ou ultérieure, transmettez un JWT depuis votre backend dans l'attribut réservé `dd_assignment_token` de `FlagsEvaluationContext`.

Le jeton doit être une chaîne non vide de caractères ASCII imprimables sans caractères d'espacement. Les autres valeurs sont omises des demandes d'affectation.

{{< code-block lang="swift" >}}
// Obtain this token from your authenticated backend session.
let assignmentToken = "<SUBJECT_JWT>"
let flagsClient = FlagsClient.shared()

do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string(assignmentToken)
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

Le `sub` du jeton doit correspondre à `targetingKey`, et son `environment_id` doit identifier l'environnement sélectionné par `Datadog.Configuration.env`. Le SDK envoie le jeton dans l'en-tête de requête `DD-Assignment-Token`. Il n'analyse pas automatiquement les déclarations JWT ni ne rafraîchit les jetons.

Si une demande d'affectation renvoie `401 ASSIGNMENT_AUTHORIZATION_FAILED`, `setEvaluationContext` lève `FlagsError.assignmentAuthorizationFailed`. Consultez [Dépannage des téléchargements d'affectation][5] pour les vérifications de jeton et de fournisseur.

### Rafraîchir les jetons et changer de sujet {#refresh-tokens-and-change-subjects}

Obtenez un jeton de remplacement auprès de votre backend avant l'expiration. Appelez `setEvaluationContext` à nouveau avec le contexte complet, y compris la clé de ciblage et les attributs de ciblage :

{{< code-block lang="swift" >}}
do {
    try await flagsClient.setEvaluationContext(
        FlagsEvaluationContext(
            targetingKey: "user-123",
            attributes: [
                "country": .string("US"),
                "dd_assignment_token": .string("<REPLACEMENT_SUBJECT_JWT>")
            ]
        )
    )
} catch FlagsError.assignmentAuthorizationFailed {
    print("Assignment authorization failed.")
} catch {
    print("Failed to set context: \(error)")
}
{{< /code-block >}}

Pour un sujet différent, mettez à jour `targetingKey` et fournissez un jeton émis pour ce sujet dans la même mise à jour de contexte. Si vous omettez `dd_assignment_token` ou si vous lui attribuez `.null` ou une chaîne vide, le jeton d'authentification est supprimé. La suppression d'un jeton ne désactive pas l'autorisation sur l'environnement. Chaque mise à jour de jeton déclenche un téléchargement d'affectation. L'expiration ou la suppression d'un jeton ne supprime pas les affectations déjà téléchargées par le SDK.

### Gestion des jetons et proxys {#token-handling-and-proxies}

Le SDK exclut `dd_assignment_token` des attributs de ciblage, du contexte stocké et de la télémétrie Datadog. Gardez les jetons hors des logs d'application et conservez la clé privée de signature sur votre backend.

Si vous utilisez un [proxy][4], transférez `DD-Assignment-Token` et définissez `customFlagsEndpoint` sur l'URL HTTPS finale pour éviter les redirections. Définissez l'information d'identification via le contexte d'évaluation. Le SDK ignore un en-tête `DD-Assignment-Token` personnalisé.

## Configuration avancée {#advanced-configuration}

L'API `Flags.enable()` accepte une configuration facultative avec les options listées ci-dessous.

{{< code-block lang="swift" >}}
let config = Flags.Configuration(initializationTimeout: 2)
Flags.enable(with: config)
{{< /code-block >}}

`initializationTimeout`
: Durée maximale d'attente, en secondes, pour que le premier contexte d'évaluation soit prêt. Le délai d'attente couvre le chargement des données en cache, la récupération des attributions, la lecture et le décodage de la réponse, ainsi que la publication de l'état prêt. Il ne modifie pas le délai d'attente du client HTTP. L'opération d'attribution se poursuit après le délai d'attente et peut faire passer le client à `ready` lorsqu'elle se termine.

Le délai d'attente s'applique uniquement au premier appel `setEvaluationContext`. Cet appel consomme le délai d'attente même si l'opération échoue ou ne démarre jamais. Les appels ultérieurs n'ont pas de minuteur d'initialisation. La valeur par défaut est de `5` secondes. Définissez-le sur `nil`, zéro, une valeur négative ou une valeur non finie pour désactiver le délai d'attente.

<div class="alert alert-info"><code>initializationTimeout</code> est disponible dans <code>dd-sdk-ios</code> 3.17.0 et versions ultérieures.</div>

`trackExposures`
: Lorsque `true` (par défaut), le SDK enregistre automatiquement un _événement d'exposition_ lorsqu'un Feature Flag est évalué. Ces événements contiennent des métadonnées sur le Feature Flag auquel il a été accédé, la variante qui a été servie et dans quel contexte : Ils sont envoyés à Datadog afin que vous puissiez analyser ultérieurement l'adoption des Feature Flags. Si vous avez uniquement besoin d'une évaluation locale sans télémétrie, vous pouvez désactiver cette option.

`rumIntegrationEnabled`
: Lorsque `true` (par défaut), les évaluations des Feature Flags sont suivies dans RUM, ce qui permet de les corréler avec les sessions utilisateur. Cela permet des analyses telles que _« Les utilisateurs de la variante B rencontrent-ils plus d'erreurs ? »_. Si votre application n'utilise pas RUM, ce Feature Flag n'a aucun effet et peut être laissé en toute sécurité à sa valeur par défaut.

`gracefulModeEnabled`
: Contrôle la façon dont le SDK gère une utilisation incorrecte de l'API `FlagsClient` — par exemple, la création d'un client avant l'appel de `Flags.enable()`, la création d'un client en double avec le même nom, ou la récupération d'un client qui n'a pas encore été créé.

  Le comportement exact du mode Graceful dépend de votre configuration de build :

  * **Versions de production**: Le SDK applique toujours Graceful Mode: toute utilisation incorrecte est uniquement consignée en interne si `Datadog.verbosityLevel` est configuré.
  * **Versions de débogage** avec `gracefulModeEnabled = true` (par défaut): Le SDK consigne toujours les avertissements dans la console.
  * **Versions de débogage** avec `gracefulModeEnabled = false`: Le SDK génère `fatalError` en cas d'utilisation incorrecte de l'API, appliquant une approche « fail-fast » qui aide à détecter rapidement les erreurs de configuration.

  Vous pouvez ajuster `gracefulModeEnabled` en fonction de votre phase de développement ou de QA.

`customFlagsEndpoint`
: Configure une URL de serveur personnalisée pour la récupération des attributions de flags.

`customExposureEndpoint`
: Configure une URL de serveur personnalisée pour l'envoi des données d'exposition des flags.

`customEvaluationEndpoint`
: Configure une URL de serveur personnalisée pour l'envoi de la télémétrie d'évaluation des flags.

`customFlagsHeaders`
: Définit des en-têtes HTTP supplémentaires à joindre aux requêtes envoyées à `customFlagsEndpoint`. Cela peut être utile pour l'authentification ou le routage si vous utilisez votre propre service de flags.

## Tests {#testing}

Les exemples ci-dessus utilisent directement l'API `FlagsClient` de Datadog. Si vous utilisez le pont [OpenFeature](https://openfeature.dev/) ou si vous écrivez des tests autour de l'API OpenFeature, remplacez le fournisseur par un fournisseur en mémoire pour contrôler les valeurs des flags dans le code.

Vous pouvez effectuer des tests sur un environnement de test Datadog dédié avec le `DatadogProvider` réel, ou le remplacer par un `FeatureProvider` en mémoire pour contrôler directement les valeurs des flags dans le code de test. Cette section présente l'approche en mémoire avec un petit `FeatureProvider` personnalisé, qui permet de garder les tests hermétiques et hors ligne.

{{< code-block lang="swift" >}}
import Combine
import OpenFeature
import XCTest
@testable import MyApp

// Minimal in-memory provider for tests. Copy into your test target.
final class InMemoryTestProvider: FeatureProvider {
    var hooks: [any Hook] = []
    var metadata: ProviderMetadata = Metadata(name: "in-memory-test")
    private let statusTracker = ProviderStatusTracker()
    private let bools: [String: Bool]
    private let strings: [String: String]

    init(bools: [String: Bool] = [:], strings: [String: String] = [:]) {
        self.bools = bools
        self.strings = strings
    }

    var status: ProviderStatus { statusTracker.status }

    func observe() -> AnyPublisher<ProviderEvent, Never> { statusTracker.observe() }

    func initialize(initialContext: EvaluationContext?) -> Future<Void, Never> {
        Future { promise in
            self.statusTracker.send(.ready(nil))
            promise(.success(()))
        }
    }

    func onContextSet(oldContext: EvaluationContext?, newContext: EvaluationContext) -> Future<Void, Never> {
        Future { promise in promise(.success(())) }
    }

    func getBooleanEvaluation(key: String, defaultValue: Bool, context: EvaluationContext?) throws -> ProviderEvaluation<Bool> {
        ProviderEvaluation(value: bools[key] ?? defaultValue, variant: bools[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) throws -> ProviderEvaluation<String> {
        ProviderEvaluation(value: strings[key] ?? defaultValue, variant: strings[key] == nil ? "default" : "static", reason: Reason.staticReason.rawValue)
    }

    func getIntegerEvaluation(key: String, defaultValue: Int64, context: EvaluationContext?) throws -> ProviderEvaluation<Int64> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) throws -> ProviderEvaluation<Double> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    func getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) throws -> ProviderEvaluation<Value> {
        ProviderEvaluation(value: defaultValue, variant: "default", reason: Reason.staticReason.rawValue)
    }

    private struct Metadata: ProviderMetadata { var name: String? }
}

final class CheckoutFlagTests: XCTestCase {
    override func tearDown() {
        OpenFeatureAPI.shared.clearProvider()
    }

    func testNewCheckoutEnabled() async throws {
        let provider = InMemoryTestProvider(bools: ["new-checkout-flow": true])
        await OpenFeatureAPI.shared.setProviderAndWait(provider: provider)

        let client = OpenFeatureAPI.shared.getClient()
        XCTAssertTrue(client.getBooleanValue(key: "new-checkout-flow", defaultValue: false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI.shared` est un singleton global, donc appelez `clearProvider()` dans `tearDown` pour éviter que les flags d'un test ne se répercutent sur un autre. `setProviderAndWait(provider:)` est `async` et ne génère pas d'exception, donc aucun `try` n'est requis.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[2]: /fr/account_management/api-app-keys/#client-tokens
[3]: /fr/feature_flags/concepts/opt_out/
[4]: /fr/feature_flags/guide/proxy_sdk_traffic/
[5]: /fr/feature_flags/concepts/subject_authorization/#troubleshoot-assignment-downloads
[6]: /fr/feature_flags/concepts/subject_authorization/
[7]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: https://github.com/DataDog/dd-openfeature-provider-swift/blob/0.3.0/INSTALLATION.md