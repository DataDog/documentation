---
aliases:
- /fr/feature_flags/setup/android/
description: Configurez les Datadog Feature Flags pour les applications Android et
  Android TV en utilisant l'API standard OpenFeature.
further_reading:
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: https://openfeature.dev/docs/reference/technologies/client/kotlin/
  tag: Externe
  text: OpenFeature Kotlin SDK
- link: /real_user_monitoring/android/
  tag: Documentation
  text: Surveillance Android et Android TV
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: Guide
  text: Proxy du trafic du SDK Feature Flag
title: Feature Flags Android et Android TV
---
## Présentation {#overview}

Cette page décrit comment instrumenter votre application Android ou Android TV avec le Datadog Feature Flags SDK. Datadog Feature Flags offre un moyen unifié de contrôler à distance la disponibilité des fonctionnalités dans votre application, d'expérimenter en toute sécurité et de proposer de nouvelles expériences en toute confiance.

Le Datadog Feature Flags SDK pour Android est basé sur [OpenFeature][1], une norme ouverte pour la gestion des indicateurs de fonctionnalité. Ce guide explique comment installer le SDK, configurer le fournisseur Datadog et évaluer les indicateurs dans votre application.

<div class="alert alert-info">Pour la plupart des applications, l'API OpenFeature est l'approche recommandée. Si vous avez besoin de plusieurs contextes d'évaluation indépendants dans la même application, consultez <a href="#direct-flagsclient-integration-advanced">l'intégration directe de FlagsClient</a>.</div>

## Mise en route {#getting-started}

Voici un exemple minimal pour faire fonctionner les indicateurs de fonctionnalité dans votre application Android :

```kotlin
// 1. Add dependencies (see Installation section)

// 2. Initialize the Datadog Android SDK (in Application.onCreate)
val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>",
    variant = "<APP_VARIANT_NAME>"
)
    .useSite(DatadogSite.{{< region-param key="dd_site_name" code="true" >}})
    .build()
Datadog.initialize(this, configuration, TrackingConsent.GRANTED)

// 3. Enable Feature Flags with a bounded initialization timeout
Flags.enable(
    FlagsConfiguration.Builder()
        .initializationTimeout(2_000L)
        .build()
)

// 4. Create and set up the OpenFeature provider
val provider = FlagsClient.Builder().build().asOpenFeatureProvider()
OpenFeatureAPI.setProviderAndWait(provider)

// 5. Set evaluation context (who is the user)
OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(
        targetingKey = "user-123",
        attributes = mapOf("tier" to Value.String("premium"))
    )
)

// 6. Evaluate flags anywhere in your app
val client = OpenFeatureAPI.getClient()
val isEnabled = client.getBooleanValue("my-feature", false)
```

Le reste de ce guide explique chaque étape en détail.

## Installation {#installation}

Ajoutez le Datadog Feature Flags SDK et le OpenFeature Provider en tant que dépendances Gradle dans le fichier `build.gradle` de votre module d'application :

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-flags:<latest-version>"
    implementation "com.datadoghq:dd-sdk-android-flags-openfeature:<latest-version>"

    // Recommended: RUM integration drives analysis and enriches RUM session data
    implementation "com.datadoghq:dd-sdk-android-rum:<latest-version>"
}
{{< /code-block >}}

## Initialiser le SDK {#initialize-the-sdk}

Initialisez Datadog le plus tôt possible dans le cycle de vie de votre application, généralement dans la méthode `onCreate()` de votre classe `Application`. Cela permet de garantir que toutes les évaluations des indicateurs de fonctionnalité et la télémétrie sont correctement capturées. Pour créer un jeton client, consultez [Jetons client][2].

```kotlin
val configuration = Configuration.Builder(
    clientToken = "<CLIENT_TOKEN>",
    env = "<ENV_NAME>",
    variant = "<APP_VARIANT_NAME>"
)
    .useSite(DatadogSite.{{< region-param key="dd_site_name" code="true" >}})
    .build()

Datadog.initialize(this, configuration, TrackingConsent.GRANTED)
```

## Activer les indicateurs de fonctionnalité {#enable-flags}

Après avoir initialisé Datadog, activez `Flags` pour l'attacher à l'instance actuelle du Datadog Android SDK et préparer la création du fournisseur et l'évaluation des Feature Flags :

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.Flags
Flags.enable()
{{< /code-block >}}

Vous pouvez également transmettre un objet de configuration ; consultez [Configuration avancée](#advanced-configuration).

## Créer et configurer le fournisseur {#create-and-configure-the-provider}

Créez un `FlagsClient` et convertissez-le en fournisseur OpenFeature à l'aide de l'extension `asOpenFeatureProvider()`. Effectuez cette opération une fois au démarrage de l'application :

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.OpenFeatureAPI

// Create and configure the provider
val provider = FlagsClient.Builder().build().asOpenFeatureProvider()

// Set it as the OpenFeature provider
OpenFeatureAPI.setProviderAndWait(provider)
{{< /code-block >}}

<div class="alert alert-info">Le fournisseur OpenFeature enveloppe un Datadog <code>FlagsClient</code> en interne. Il s'agit d'un détail d'implémentation ; une fois configuré, vous interagissez exclusivement via l'API OpenFeature standard.</div>

<div class="alert alert-warning">Le SDK OpenFeature Kotlin utilise un fournisseur global unique et un contexte d'évaluation. Si vous avez besoin de plusieurs contextes d'évaluation indépendants dans la même application (par exemple, pour différents utilisateurs dans une application multi-utilisateurs), consultez <a href="#direct-flagsclient-integration-advanced">Intégration directe de FlagsClient</a>.</div>

## Définir le contexte d'évaluation {#set-the-evaluation-context}

Définissez à qui ou à quoi s'applique l'évaluation du flag en utilisant un `ImmutableContext`. Le contexte d'évaluation inclut des informations sur l'utilisateur ou la session utilisées pour déterminer quelles variantes d'indicateur doivent être renvoyées. Définissez ceci avant d'évaluer les Feature Flags pour aider à garantir un ciblage approprié.

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Ne transmettez pas d'objets ou de tableaux imbriqués ; ils ne sont pas pris en charge et peuvent entraîner la perte des données d'exposition. Pour les autres limites, consultez <a href="/feature_flags/concepts/evaluation_context/#attribute-limits">Limites d'attributs</a>.</div>

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.Value

OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(
        targetingKey = "user-123",
        attributes = mapOf(
            "email" to Value.String("user@example.com"),
            "tier" to Value.String("premium")
        )
    )
)
{{< /code-block >}}

<div class="alert alert-info">Les attributs OpenFeature doivent utiliser des <code>Value</code> des primitives telles que <code>Value.String()</code>, <code>Value.Integer()</code>, <code>Value.Double()</code>, ou <code>Value.Boolean()</code>. La clé de ciblage doit être cohérente pour le même utilisateur afin de garantir une évaluation cohérente des Feature Flags au fil des sessions. Pour les utilisateurs anonymes, utilisez un UUID persistant stocké, par exemple, dans <code>SharedPreferences</code>.</div>

## Évaluer les Feature Flags {#evaluate-flags}

Une fois votre fournisseur et votre contexte d'évaluation configurés, vous pouvez lire les valeurs des Feature Flags dans toute votre application. L'évaluation des flags est _locale et instantanée_ : le SDK utilise des données mises en cache localement, donc aucune requête réseau n'est effectuée lors de l'évaluation des flags. Cela permet d'effectuer les évaluations en toute sécurité sur le thread principal.

Chaque Feature Flag est identifié par une _clé_ (une chaîne unique) et peut être évalué avec une méthode typée qui renvoie une valeur du type attendu. Si le Feature Flag n'existe pas ou ne peut pas être évalué, le SDK renvoie la valeur par défaut fournie.

Tout d'abord, obtenez un client OpenFeature :

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.OpenFeatureAPI

val client = OpenFeatureAPI.getClient()
{{< /code-block >}}

### Feature Flags booléens {#boolean-flags}

Les Feature Flags booléens représentent des conditions d'activation/désactivation ou vrai/faux :

{{< code-block lang="kotlin" >}}
val isNewCheckoutEnabled = client.getBooleanValue(
    key = "checkout.new",
    defaultValue = false
)

if (isNewCheckoutEnabled) {
    showNewCheckoutFlow()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### Feature Flags de chaîne {#string-flags}

Les Feature Flags de type chaîne sélectionnent entre plusieurs variantes ou chaînes de configuration :

{{< code-block lang="kotlin" >}}
val theme = client.getStringValue(
    key = "ui.theme",
    defaultValue = "light"
)

when (theme) {
    "light" -> setLightTheme()
    "dark" -> setDarkTheme()
    else -> setLightTheme()
}
{{< /code-block >}}

### Feature Flags entiers et doubles {#integer-and-double-flags}

Les Feature Flags numériques sont appropriés lorsqu'une fonctionnalité dépend d'un paramètre numérique tel qu'une limite, un pourcentage ou un multiplicateur :

{{< code-block lang="kotlin" >}}
val maxItems = client.getIntegerValue(
    key = "cart.items.max",
    defaultValue = 20
)

val priceMultiplier = client.getDoubleValue(
    key = "pricing.multiplier",
    defaultValue = 1.0
)
{{< /code-block >}}

### Feature Flags structurés {#structured-flags}

Les Feature Flags structurés sont utiles pour les scénarios de configuration à distance où plusieurs propriétés doivent être fournies ensemble sous forme de données de type JSON :

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.Value

val config = client.getObjectValue(
    key = "ui.config",
    defaultValue = Value.Structure(mapOf(
        "color" to Value.String("#00A3FF"),
        "fontSize" to Value.Integer(14)
    ))
)

// Access nested values
val color = config.asStructure()?.get("color")?.asString()
val fontSize = config.asStructure()?.get("fontSize")?.asInteger()
{{< /code-block >}}

### Détails de l'évaluation des Feature Flags {#flag-evaluation-details}

Lorsque vous avez besoin de plus que la valeur du Feature Flag, vous pouvez obtenir des métadonnées d'évaluation détaillées, notamment la valeur évaluée, le nom de la variante, la raison et tout code d'erreur :

{{< code-block lang="kotlin" >}}
val details = client.getStringDetails(
    key = "paywall.layout",
    defaultValue = "control"
)

print(details.value)      // Evaluated value (for example: "A", "B", or "control")
print(details.variant)    // Variant name, if applicable
print(details.reason)     // Reason for this value (for example: "TARGETING_MATCH" or "DEFAULT")
print(details.errorCode)  // Error code, if any
{{< /code-block >}}

Des méthodes de détail similaires existent pour d'autres types : `getBooleanDetails()`, `getIntegerDetails()`, `getDoubleDetails()` et `getObjectDetails()`.

Les détails des indicateurs vous aident à déboguer le comportement d'évaluation et à comprendre pourquoi un utilisateur a reçu une valeur donnée.

## Enregistrer les expositions dans votre propre magasin de données {#record-exposures-in-your-own-data-store}

Utilisez `ExposureHook` depuis `dd-sdk-android-flags-openfeature` pour enregistrer les expositions dans votre propre magasin de données ou pipeline d'analyse. Il appelle votre code après chaque évaluation de flag avec la même décision d'exposition que celle utilisée par le fournisseur pour Datadog. Pour arrêter l'envoi des expositions à Datadog, définissez `trackExposures(false)` dans le `FlagsConfiguration` que vous transmettez à `Flags.enable()`. Consultez [Enregistrer les expositions aux Feature Flags dans votre propre magasin de données][5] pour connaître les exigences minimales du SDK et obtenir d'autres détails.

## Observer les événements du fournisseur{#observe-provider-events}

<div class="alert alert-info">L'observation des événements du fournisseur est disponible dans <code>dd-sdk-android-flags-openfeature</code> 3.6.0 et versions ultérieures. Utilisez la même version pour <code>dd-sdk-android-flags</code>.</div>

Utilisez `OpenFeatureAPI.observe()` pour réagir aux changements d'état du fournisseur. Le fournisseur OpenFeature Datadog émet `ProviderReady`, `ProviderStale` et `ProviderError` en fonction de l'état `FlagsClient` sous-jacent.

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.events.OpenFeatureProviderEvents
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.launch

val stateJob = lifecycleScope.launch {
    OpenFeatureAPI.observe<OpenFeatureProviderEvents>()
        .catch {
            // Handle Flow collection errors.
        }
        .collect { event ->
            when (event) {
                is OpenFeatureProviderEvents.ProviderReady -> {
                    // The provider is ready to evaluate flags.
                }
                is OpenFeatureProviderEvents.ProviderStale -> {
                    // Cached assignments are available, but they may be out of date.
                }
                is OpenFeatureProviderEvents.ProviderError -> {
                    // The provider cannot evaluate flags.
                }
                is OpenFeatureProviderEvents.ProviderConfigurationChanged -> {
                    // The provider configuration changed.
                }
                else -> {
                    // Handle other OpenFeature provider events as needed.
                }
            }
        }
}
{{< /code-block >}}

Annulez le job de collecte lorsque le composant d'observation s'arrête. Par exemple, effectuez la collecte à partir de `lifecycleScope` dans un `Activity` ou `Fragment` Android, ou à partir de `viewModelScope` dans un `ViewModel`.

## Contrôler la télémétrie d'évaluation des indicateurs de fonctionnalité et la participation aux expériences {#control-flag-evaluation-telemetry-and-experiment-participation}

La désactivation de la télémétrie d'évaluation des indicateurs de fonctionnalité nécessite la version `3.16.0` ou ultérieure. La désactivation d'Experimentation nécessite la version `3.17.0` ou ultérieure. Utilisez la même version de `dd-sdk-android-flags` et `dd-sdk-android-flags-openfeature`. Les deux contrôles sont indépendants et désactivés par défaut. Consultez [Désactivation de la télémétrie d'évaluation des indicateurs de fonctionnalité et d'Experimentation][4] pour connaître les concepts communs.

### Contrôler la télémétrie d'évaluation des indicateurs de fonctionnalité {#control-flag-evaluation-telemetry}

Dans la version `3.16.0` ou ultérieure, activez la désactivation de la télémétrie sur le client sous-jacent. Fournissez la préférence de l'utilisateur sous forme de booléen typé dans le contexte OpenFeature :

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.Value

val provider = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .build()
    .asOpenFeatureProvider()
val initialContext = ImmutableContext(
    targetingKey = "user-123",
    attributes = mapOf("dd_evaluation_telemetry_opt_out" to Value.Boolean(true))
)
OpenFeatureAPI.setProviderAndWait(provider, initialContext = initialContext)
{{< /code-block >}}

Exécutez `setProviderAndWait` à partir d'une coroutine. Mettez à jour la préférence avec `OpenFeatureAPI.setEvaluationContext`, tout en préservant la clé de ciblage et les autres attributs. La dernière préférence supprime immédiatement la télémétrie, y compris lors d'un rafraîchissement d'affectation en attente ou ayant échoué.

Pour le client Flags natif, utilisez la méthode de définition typée plutôt qu'un attribut de contexte de type chaîne :

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.setEvaluationTelemetryOptOut

val flagsClient = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .build()
flagsClient.setEvaluationTelemetryOptOut(true)
{{< /code-block >}}

Appelez `setEvaluationTelemetryOptOut(false)` pour reprendre la télémétrie. Mettez à jour cette décision lorsque l'utilisateur ou la préférence change. Le contexte de ciblage natif contient des chaînes ; une chaîne `"true"` n'active pas la suppression.

### Configurer le fournisseur {#configure-the-provider}

Après avoir initialisé Datadog et activé Flags, configurez les deux contrôles avant de construire le client. L'exemple suivant nécessite la version `3.17.0` ou ultérieure. Il supprime la télémétrie d'évaluation des indicateurs de fonctionnalité et exclut immédiatement l'utilisateur des allocations d'expériences :

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.ExperimentationOptOutMode
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.openfeature.asOpenFeatureProvider
import dev.openfeature.kotlin.sdk.ImmutableContext
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import dev.openfeature.kotlin.sdk.Value

val provider = FlagsClient.Builder()
    .enableEvaluationTelemetryOptOutParameter(true)
    .experimentationOptOutMode(ExperimentationOptOutMode.IMMEDIATE)
    .build()
    .asOpenFeatureProvider()

val preferenceTimestamp = "2026-10-30T12:00:00Z" // Use the user's stored preference.
val attributes = mapOf(
    "tier" to Value.String("premium"),
    "dd_evaluation_telemetry_opt_out" to Value.Boolean(true),
    "dd_experimentation_opt_out_at" to Value.String(preferenceTimestamp)
)
OpenFeatureAPI.setProviderAndWait(
    provider,
    initialContext = ImmutableContext(targetingKey = "user-123", attributes = attributes)
)
{{< /code-block >}}

Exécutez `setProviderAndWait` à partir d'une coroutine. Configurez le client sur son site de création d'origine ; ne créez pas un autre client avec le même nom pour modifier ces options.

Lorsqu'elle est activée, la désactivation de la télémétrie d'évaluation des indicateurs de fonctionnalité supprime les nouveaux événements d'évaluation, les décomptes agrégés et les annotations automatiques d'indicateurs de fonctionnalité dans RUM. Utilisez `Value.Boolean(true)`, pas la chaîne `"true"`. Cela ne modifie pas les valeurs des indicateurs de fonctionnalité ni ne supprime les expositions aux expériences, et cela ne supprime pas la télémétrie précédemment enregistrée.

### Choisissez une politique d'expérimentation {#choose-an-experimentation-policy}

| Mode | Comportement avec un horodatage de refus valide |
| --- | --- |
| `ExperimentationOptOutMode.DISABLED` | Ignorer l'horodatage. Ceci est la valeur par défaut. |
| `ExperimentationOptOutMode.IMMEDIATE` | Exclure toutes les allocations d'expériences. Les allocations de fonctionnalités ordinaires restent disponibles. |
| `ExperimentationOptOutMode.FUTURE_EXPERIMENTS_ONLY` | Exclure les allocations activées à l'horodatage ou après celui-ci, ainsi que celles sans métadonnées d'activation. Les allocations antérieures restent éligibles. |

Le mode « expériences futures uniquement » vérifie la date d'activation de l'allocation, et non une inscription antérieure. Une allocation plus ancienne peut affecter un utilisateur pour la première fois. Les deux modes activés prennent effet immédiatement ; un horodatage futur ne planifie pas de changement de préférence.

Stockez l'horodatage lorsque l'utilisateur choisit de ne plus participer. Réutilisez-le lors des redémarrages de l'application et pour les clients qui partagent la préférence. Utilisez un horodatage valide avec un fuseau horaire, tel que `2026-10-30T12:00:00Z`. Les horodatages invalides dans un mode activé empêchent les demandes d'attribution et provoquent le renvoi de la valeur par défaut de l'application par les évaluations avec une erreur de contexte invalide.

Les modes d'expérimentation activés nécessitent une prise en charge backend pour la politique sélectionnée. Lors des changements de contexte, les évaluations renvoient les valeurs par défaut de l'application jusqu'à ce que des attributions correspondantes soient disponibles. Cela s'applique également lorsque le contexte ne comporte pas d'horodatage de refus.

La version `3.17.0` ajoute `ErrorCode.INVALID_CONTEXT`. Mettez à jour les expressions Kotlin `when` exhaustives lors de la mise à niveau.

### Mettre à jour la préférence {#update-the-preference}

Mettez à jour le contexte sur le client existant au lieu de créer un autre client. Préservez la clé de ciblage et les autres attributs de l'application. Pour reprendre la télémétrie d'évaluation des indicateurs de fonctionnalité, définissez `dd_evaluation_telemetry_opt_out` sur le booléen `false`. Pour autoriser à nouveau l'expérimentation, supprimez `dd_experimentation_opt_out_at`.

{{< code-block lang="kotlin" >}}
val updatedAttributes = attributes.toMutableMap()
updatedAttributes["dd_evaluation_telemetry_opt_out"] = Value.Boolean(false)
updatedAttributes.remove("dd_experimentation_opt_out_at")
OpenFeatureAPI.setEvaluationContext(
    ImmutableContext(targetingKey = "user-123", attributes = updatedAttributes)
)
{{< /code-block >}}

Ces contrôles ne remplacent pas un système de consentement d'application. Les demandes d'attribution et les expositions aux expériences autorisées peuvent toujours contenir des données utilisateur.

## Enregistrer l'exposition lors d'une évaluation ultérieure {#record-the-exposure-at-a-later-evaluation}

Certaines applications attribuent une variante avant que le sujet ne l'expérimente. Par exemple, une application choisit quelle version d'une notification afficher, et le sujet voit cette version lorsqu'il ouvre la notification. Pour enregistrer l'exposition uniquement lors de l'évaluation ultérieure, créez un second client avec les expositions et la télémétrie d'évaluation désactivées. Conservez le client par défaut pour toutes les autres évaluations :

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsClient
import com.datadog.android.flags.model.EvaluationContext

val flagsClient = FlagsClient.Builder().build()
val noExposuresClient = FlagsClient.Builder("no-exposures")
    .trackExposures(false)
    .trackEvaluations(false)
    .build()

val context = EvaluationContext(targetingKey = "user-123")
flagsClient.setEvaluationContext(context)
noExposuresClient.setEvaluationContext(context)

// When preparing the notification: the variant, with no exposure or evaluation telemetry.
val planned = noExposuresClient.resolveStringValue(flagKey = "notification-copy", defaultValue = "control")

// When the subject opens the notification: the same variant, and the exposure.
val seen = flagsClient.resolveStringValue(flagKey = "notification-copy", defaultValue = "control")
{{< /code-block >}}

`trackExposures(false)`
: Les évaluations via le client ne sont pas des expositions. Elles n'envoient aucun événement d'exposition et ne sont pas enregistrées pour la déduplication. Avec le fournisseur OpenFeature, `ExposureHook` les signale avec `isExposure` défini sur `false`. Une évaluation ultérieure du même indicateur de fonctionnalité et du même sujet via un autre client envoie toujours l'exposition.

`trackEvaluations(false)`
: Les évaluations via le client n'envoient aucune télémétrie d'évaluation et n'ajoutent aucune évaluation d'indicateur de fonctionnalité à RUM.

Les deux options sont définies par défaut sur `true` et ne s'appliquent qu'au client que vous créez avec elles. Elles ne peuvent que restreindre les paramètres globaux `trackExposures()`, `trackEvaluations()` et `rumIntegrationEnabled()`, et ne réactivent jamais le suivi. Aucune de ces options ne modifie les valeurs ou l'attribution des indicateurs.

- L'exemple utilise `FlagsClient` directement car le SDK Kotlin OpenFeature utilise un fournisseur global unique. Voir [Intégration directe de FlagsClient](#direct-flagsclient-integration-advanced).
- Chaque client récupère ses propres attributions. Définissez le même contexte d'évaluation sur les deux clients afin qu'ils renvoient la même variante. Si les attributions changent entre les deux récupérations, les clients peuvent renvoyer des variantes différentes.
- Les résultats de l'expérience ne comptent que les expositions enregistrées. Si un sujet fait l'expérience d'une variante sans évaluation via le client par défaut, le sujet est absent des résultats. Utilisez le second client uniquement pour les évaluations qui précèdent une évaluation qui enregistre l'exposition.

## Configuration avancée {#advanced-configuration}

### Configuration globale {#global-configuration}

L'`Flags.enable()`API accepte une configuration facultative avec les options listées ci-dessous. Ces paramètres s'appliquent globalement à tous les fournisseurs :

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .initializationTimeout(2_000L)
    // configure additional options here
    .build()

Flags.enable(config)
{{< /code-block >}}

`initializationTimeout(timeoutMs)`
: Temps maximum, en millisecondes, à attendre pour que le premier contexte d'évaluation soit prêt. Le délai d'attente couvre le chargement des données mises en cache, la récupération des attributions, la lecture et le décodage de la réponse, le stockage des attributions et la publication de l'état prêt. Il ne modifie pas le délai d'attente du client HTTP. L'opération d'attribution se poursuit après le délai d'attente et peut faire passer le client à `Ready` lorsqu'elle se termine.

Le délai d'attente s'applique uniquement au premier appel `setEvaluationContext`. Cet appel consomme le délai d'attente même si l'opération échoue ou ne démarre jamais. Les appels ultérieurs n'ont pas de minuteur d'initialisation. La valeur par défaut est de `5_000` millisecondes. Définissez-la sur zéro ou sur une valeur négative pour désactiver le délai d'attente. Lorsque le délai d'attente expire, le client devient `Stale` si des attributions correspondantes mises en cache sont disponibles. Sinon, il devient `Error`.

<div class="alert alert-info"><code>initializationTimeout</code> est disponible dans <code>dd-sdk-android-flags</code> 3.14.0 et versions ultérieures.</div>

`trackExposures()`
: Lorsque `true` (par défaut), le SDK enregistre automatiquement un _événement d'exposition_ lorsqu'un Feature Flag est évalué. Ces événements contiennent des métadonnées sur le Feature Flag auquel il a été accédé, la variante qui a été servie et dans quel contexte : Ils sont envoyés à Datadog afin que vous puissiez analyser ultérieurement l'adoption des Feature Flags. Si vous n'avez besoin que d'une évaluation locale sans télémétrie, vous pouvez désactiver la télémétrie avec: `trackExposures(false)`.

`rumIntegrationEnabled()`
: Lorsque `true` (par défaut), les évaluations des Feature Flags sont suivies dans RUM, ce qui permet de les corréler avec les sessions utilisateur. Cela permet des analyses telles que _« Les utilisateurs de la variante B rencontrent-ils plus d'erreurs ? »_. Si votre application n'utilise pas RUM, ce Feature Flag n'a aucun effet et peut être laissé en toute sécurité à sa valeur par défaut. Utilisez `rumIntegrationEnabled(false)` pour désactiver l'intégration RUM.

`gracefulModeEnabled()`
: Contrôle la façon dont le SDK gère une utilisation incorrecte de l'API — par exemple, la création d'un client avant l'appel de `Flags.enable()`, la création d'un client en double avec le même nom, ou la récupération d'un client qui n'a pas encore été créé.

  Le comportement exact du mode Graceful dépend de votre configuration de build :

  * **Versions de production** : Le SDK applique toujours le mode Graceful : toute utilisation incorrecte est uniquement consignée en interne si `Datadog.setVerbosity()` est configuré.
  * **Versions de débogage** avec `gracefulModeEnabled = true` (par défaut) : Le SDK consigne toujours des avertissements dans la console.
  * **Versions de débogage** avec `gracefulModeEnabled = false` : Le SDK génère `IllegalStateException` en cas d'utilisation incorrecte de l'API, selon une approche d'échec immédiat qui aide à détecter rapidement les erreurs de configuration.

  Vous pouvez ajuster `gracefulModeEnabled()` en fonction de votre phase de développement ou de QA.

### Configuration par fournisseur {#per-provider-configuration}

Vous pouvez configurer des fournisseurs individuels avec des endpoints personnalisés avant de les créer :

{{< code-block lang="kotlin" >}}
val provider = FlagsClient.Builder()
    .useCustomFlagEndpoint("https://your-proxy.example.com/flags")
    .useCustomExposureEndpoint("https://your-proxy.example.com/exposure")
    .useCustomEvaluationEndpoint("https://your-proxy.example.com/evaluations")
    .build()
    .asOpenFeatureProvider()

OpenFeatureAPI.setProviderAndWait(provider)
{{< /code-block >}}

## Intégration directe de FlagsClient (avancée) {#direct-flagsclient-integration-advanced}

Pour la plupart des applications, l'API OpenFeature décrite ci-dessus est l'approche recommandée. Cependant, vous pouvez utiliser le `FlagsClient` Datadog directement si vous avez des besoins spécifiques que l'abstraction OpenFeature ne prend pas en charge.

**Utilisez FlagsClient directement uniquement si vous :**

- Avez besoin de **plusieurs contextes d'évaluation indépendants** dans la même application (par exemple, des contextes différents pour des utilisateurs différents dans une application multi-utilisateurs)
- Souhaitez travailler directement avec des **types Kotlin natifs** (`JSONObject` au lieu de `Value.Structure`)
- Avez besoin d'un **contrôle précis** sur le cycle de vie du client et sur la configuration de chaque instance

### Installation (FlagsClient) {#installation-flagsclient}

Si vous n'avez besoin que de l'API directe, vous pouvez omettre la dépendance OpenFeature :

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-flags:<latest-version>"

    // Recommended: RUM integration drives analysis and enriches RUM session data
    implementation "com.datadoghq:dd-sdk-android-rum:<latest-version>"
}
{{< /code-block >}}

### Créer et récupérer un client (FlagsClient) {#create-and-retrieve-a-client-flagsclient}

Créez un client une seule fois, généralement au démarrage de l'application :

{{< code-block lang="kotlin" >}}
FlagsClient.Builder().build() // Creates the default client
{{< /code-block >}}

Récupérez le même client n'importe où dans votre application :

{{< code-block lang="kotlin" >}}
val flagsClient = FlagsClient.get() // Retrieves the "default" client
{{< /code-block >}}

Vous pouvez également créer et récupérer plusieurs clients en fournissant le paramètre `name` :

{{< code-block lang="kotlin" >}}
FlagsClient.Builder("checkout").build()
val flagsClient = FlagsClient.get("checkout")
{{< /code-block >}}

<div class="alert alert-info">Si un client portant le nom donné existe déjà, l'instance existante est réutilisée.</div>

### Définir le contexte d'évaluation (FlagsClient) {#set-the-evaluation-context-flagsclient}

{{< code-block lang="kotlin" >}}
flagsClient.setEvaluationContext(
    EvaluationContext(
        targetingKey = "user-123",
        attributes = mapOf(
            "email" to "user@example.com",
            "tier" to "premium"
        )
    )
)
{{< /code-block >}}

Cette méthode récupère les attributions des Feature Flags depuis le serveur de manière asynchrone en arrière-plan. L'opération est non bloquante et sûre pour les threads. Les mises à jour des Feature Flags sont disponibles pour les évaluations ultérieures une fois l'opération en arrière-plan terminée.

### Observer directement les changements d'état du client {#observe-direct-client-state-changes}

<div class="alert alert-info">Observation directe de l'état du client avec <code>flagsClient.state</code> est disponible dans <code>dd-sdk-android-flags</code> 3.4.0 et versions ultérieures.</div>

Utilisez `flagsClient.state` pour vérifier l'état actuel du client direct ou enregistrer un écouteur pour les changements d'état :

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.FlagsStateListener
import com.datadog.android.flags.model.FlagsClientState

val listener = object : FlagsStateListener {
    override fun onStateChanged(newState: FlagsClientState) {
        when (newState) {
            FlagsClientState.NotReady -> {
                // The client has not loaded assignments yet.
            }
            FlagsClientState.Reconciling -> {
                // The client is fetching assignments for a context change.
            }
            FlagsClientState.Ready -> {
                // Assignments are loaded and available for evaluation.
            }
            FlagsClientState.Stale -> {
                // Cached assignments are available, but the latest fetch failed.
            }
            is FlagsClientState.Error -> {
                // No assignments are available for evaluation.
            }
        }
    }
}

flagsClient.state.addListener(listener)

val currentState = flagsClient.state.getCurrentState()
{{< /code-block >}}

L'écouteur reçoit l'état actuel lors de son enregistrement, puis reçoit les futurs changements d'état. Veillez à ce que le callback soit rapide et déléguez les tâches longues à un autre thread. Appelez `flagsClient.state.removeListener(listener)` lorsque le composant d'observation s'arrête.

### Évaluer les flags (FlagsClient) {#evaluate-flags-flagsclient}

{{% collapse-content title="Feature Flags booléens" level="h4" %}}
{{< code-block lang="kotlin" >}}
val isNewCheckoutEnabled = flagsClient.resolveBooleanValue(
    flagKey = "checkout.new",
    defaultValue = false
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Feature Flags de type chaîne" level="h4" %}}
{{< code-block lang="kotlin" >}}
val theme = flagsClient.resolveStringValue(
    flagKey = "ui.theme",
    defaultValue = "light"
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Feature Flags entiers et doubles" level="h4" %}}
{{< code-block lang="kotlin" >}}
val maxItems = flagsClient.resolveIntValue(
    flagKey = "cart.items.max",
    defaultValue = 20
)

val priceMultiplier = flagsClient.resolveDoubleValue(
    flagKey = "pricing.multiplier",
    defaultValue = 1.0
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Feature Flags structurés" level="h4" %}}
{{< code-block lang="kotlin" >}}
import org.json.JSONObject

val config = flagsClient.resolveStructureValue(
    flagKey = "ui.config",
    defaultValue = JSONObject().apply {
        put("color", "#00A3FF")
        put("fontSize", 14)
    }
)
{{< /code-block >}}
{{% /collapse-content %}}

{{% collapse-content title="Détails de l'évaluation des Feature Flags" level="h4" %}}
{{< code-block lang="kotlin" >}}
val details = flagsClient.resolve(
    flagKey = "paywall.layout",
    defaultValue = "control"
)

print(details.value)      // Evaluated value (for example: "A", "B", or "control")
print(details.variant)    // Variant name, if applicable
print(details.reason)     // Description of why this value was chosen
print(details.errorCode)  // The error that occurred during evaluation, if any
{{< /code-block >}}
{{% /collapse-content %}}

### Comparaison des API {#api-comparison}

Ce tableau met en évidence les différences clés entre les API OpenFeature et `FlagsClient` pour vous aider à choisir l'intégration qui correspond à vos besoins.

| Fonctionnalité | **OpenFeature** | **FlagsClient** |
|---------|----------------|-----------------|
| **Norme d'API** | OpenFeature (neutre vis-à-vis du fournisseur) | Spécifique à Datadog |
| **Contexte d'évaluation** | Global/statique | Par instance de client |
| **Flags structurés** | `Value.Structure` | `JSONObject` |
| **Sécurité des types** | Types OpenFeature `Value` | Types natifs Kotlin |
| **Dépendance vis-à-vis du fournisseur** | Faible (neutre vis-à-vis du fournisseur) | Plus élevée (spécifique à Datadog) |
| **Gestion de l'état** | Observation basée sur les flux | Enregistrement manuel des écouteurs |

## Tests {#testing}

Vous pouvez effectuer des tests sur un environnement de test Datadog dédié avec le fournisseur Datadog réel, ou le remplacer par un `FeatureProvider` en mémoire pour contrôler directement les valeurs des flags dans le code de test. Cette section présente l'approche en mémoire, qui permet de garder les tests hermétiques et hors ligne. Le SDK Kotlin OpenFeature en amont ne fournit pas de [`InMemoryProvider`][3] ; les tests utilisent donc un petit `FeatureProvider` personnalisé. L'exemple ci-dessous remplace le fournisseur de `OpenFeatureAPI` — si votre code de production utilise directement le wrapper `FlagsClient` de Datadog, votre test doit effectuer des assertions via le même client `OpenFeatureAPI` que celui utilisé par le wrapper, et non `FlagsClient`.

Ajoutez `kotlinx-coroutines-test` à votre configuration de test (le `initialize` du SDK est une fonction `suspend`) :

{{< code-block lang="groovy" filename="build.gradle" >}}
dependencies {
    testImplementation 'org.jetbrains.kotlinx:kotlinx-coroutines-test:1.8.1'
}
{{< /code-block >}}

{{< code-block lang="kotlin" >}}
import dev.openfeature.kotlin.sdk.*
import dev.openfeature.kotlin.sdk.events.OpenFeatureProviderEvents
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.test.runTest
import org.junit.Before
import org.junit.Test
import kotlin.test.assertTrue

class FakeProvider(private val flags: Map<String, Any>) : FeatureProvider {
    override val hooks = emptyList<Hook<*>>()
    override val metadata = object : ProviderMetadata { override val name = "fake" }
    private val events = MutableSharedFlow<OpenFeatureProviderEvents>(replay = 1)

    override suspend fun initialize(initialContext: EvaluationContext?) {
        // No-op. The SDK emits ProviderReady after initialize returns.
    }
    override fun shutdown() {}
    override suspend fun onContextSet(old: EvaluationContext?, new: EvaluationContext) {}

    override fun getBooleanEvaluation(key: String, defaultValue: Boolean, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Boolean) ?: defaultValue)
    override fun getStringEvaluation(key: String, defaultValue: String, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? String) ?: defaultValue)
    override fun getIntegerEvaluation(key: String, defaultValue: Int, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Int) ?: defaultValue)
    override fun getDoubleEvaluation(key: String, defaultValue: Double, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Double) ?: defaultValue)
    override fun getObjectEvaluation(key: String, defaultValue: Value, context: EvaluationContext?) =
        ProviderEvaluation(value = (flags[key] as? Value) ?: defaultValue)

    override fun observe(): Flow<OpenFeatureProviderEvents> = events
}

class CheckoutFlagsTest {
    private lateinit var client: Client

    @Before
    fun setUp() = runTest {
        OpenFeatureAPI.setProviderAndWait(
            FakeProvider(mapOf("new-checkout-flow" to true))
        )
        client = OpenFeatureAPI.getClient()
    }

    @Test
    fun newCheckoutEnabled() {
        assertTrue(client.getBooleanValue("new-checkout-flow", false))
    }
}
{{< /code-block >}}

`OpenFeatureAPI` est un singleton à l'échelle du processus ; réinitialisez-le donc entre les classes de test si les tests partagent une JVM. Placez `setProviderAndWait` dans `runTest { ... }` — il ne peut pas être appelé depuis une méthode `@Before` simple car il est `suspend`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /fr/account_management/api-app-keys/#client-tokens
[3]: https://github.com/open-feature/kotlin-sdk/pull/226

[4]: /fr/feature_flags/concepts/opt_out/
[5]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/