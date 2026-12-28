---
description: Configurez les Feature Flags de Datadog pour les applications Unity.
further_reading:
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: /real_user_monitoring/application_monitoring/unity/
  tag: Documentation
  text: Surveillance Unity
- link: https://github.com/DataDog/dd-sdk-unity
  tag: Code source
  text: code source dd-sdk-unity
title: Unity Feature Flags
---
## Présentation {#overview}

Cette page décrit comment instrumenter votre application Unity avec le SDK Datadog Feature Flags. Datadog Feature Flags offre un moyen unifié de contrôler à distance la disponibilité des fonctionnalités dans votre application, d'expérimenter en toute sécurité et de proposer de nouvelles expériences en toute confiance.

Ce guide explique comment installer et activer le SDK, créer et utiliser un `FlagsClient` et configurer des options avancées.

## Installation {#installation}

Déclarez le SDK Datadog Unity comme dépendance dans votre projet. Le SDK Datadog Unity prend en charge les indicateurs de fonctionnalité.

1. Installez [External Dependency Manager for Unity (EDM4U)][1]. Cela peut être fait en utilisant [Open UPM][2].

2. Ajoutez le [package du SDK Datadog Unity][3] en utilisant son URL Git `https://github.com/DataDog/unity-package.git`.

3. (Android uniquement) Configurez votre projet pour utiliser des [modèles Gradle][4] et activez {{< ui >}}Custom Main Template{{< /ui >}} et {{< ui >}}Custom Gradle Properties Template{{< /ui >}}.

4. (Android uniquement) Si vous compilez et recevez des erreurs `Duplicate class` (courantes dans Unity 2022.x), ajoutez le code suivant au bloc `dependencies` de votre `mainTemplate.gradle` :

   ```groovy
   constraints {
        implementation("org.jetbrains.kotlin:kotlin-stdlib-jdk8:1.8.0") {
            because("kotlin-stdlib-jdk8 is now a part of kotlin-stdlib")
        }
   }
   ```

## Initialiser le SDK {#initialize-the-sdk}

Initialisez Datadog le plus tôt possible dans le cycle de vie de votre application. Accédez à votre {{< ui >}}Project Settings{{< /ui >}} et cliquez sur la section {{< ui >}}Datadog{{< /ui >}} pour configurer votre jeton client, votre environnement et d'autres paramètres. Pour créer un jeton client, consultez [Jetons client][6].

Pour plus d'informations sur la configuration du SDK Unity, consultez [Configuration de la surveillance Unity][5].

## Activer les indicateurs {#enable-flags}

Après avoir initialisé Datadog, activez `Flags` pour l'attacher à l'instance actuelle du SDK Datadog Unity et préparer la création du client et l'évaluation des indicateurs :

{{< code-block lang="csharp" >}}
using Datadog.Unity.Flags;

DdFlags.Enable();
{{< /code-block >}}

Vous pouvez également transmettre un objet de configuration ; consultez [Configuration avancée](#advanced-configuration).

## Créer et récupérer un client {#create-and-retrieve-a-client}

Créez un client une seule fois, généralement au démarrage de l'application :

{{< code-block lang="csharp" >}}
var client = DdFlags.Instance.CreateClient();
{{< /code-block >}}

Vous pouvez également créer plusieurs clients en fournissant le paramètre `name` :

{{< code-block lang="csharp" >}}
var checkoutClient = DdFlags.Instance.CreateClient("checkout");
{{< /code-block >}}

<div class="alert alert-info">Si un client avec le nom donné existe déjà, l'instance existante est réutilisée.</div>

## Définir le contexte d'évaluation {#set-the-evaluation-context}

Définissez à qui ou à quoi s'applique l'évaluation de l'indicateur à l'aide d'un `FlagsEvaluationContext`. Le contexte d'évaluation inclut des informations sur l'utilisateur ou la session utilisées pour déterminer quelles variantes d'indicateur doivent être renvoyées. Appelez cette méthode avant d'évaluer les indicateurs pour garantir un ciblage correct.

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Ne transmettez pas d'objets ou de tableaux imbriqués ; ils ne sont pas pris en charge et peuvent entraîner la perte des données d'exposition.</div>

{{< code-block lang="csharp" >}}
client.SetEvaluationContext(
    new FlagsEvaluationContext(
        targetingKey: "user-123",
        attributes: new Dictionary<string, object>
        {
            { "email", "user@example.com" },
            { "tier", "premium" },
        }
    ),
    onComplete: success =>
    {
        if (success)
        {
            // Flags are ready — begin evaluating
        }
        else
        {
            // Fetch failed — evaluations return default values
        }
    }
);
{{< /code-block >}}

Cette méthode récupère les attributions des Feature Flags depuis le serveur de manière asynchrone en arrière-plan. L'opération est non bloquante et sûre pour les threads. Les mises à jour des Feature Flags sont disponibles pour les évaluations ultérieures une fois l'opération en arrière-plan terminée.

## Évaluer les Feature Flags {#evaluate-flags}

Après avoir créé le `FlagsClient` et défini son contexte d'évaluation, vous pouvez commencer à lire les valeurs des indicateurs dans toute votre application. L'évaluation des flags est _locale et instantanée_ : le SDK utilise des données mises en cache localement, donc aucune requête réseau n'est effectuée lors de l'évaluation des flags. Cela permet d'effectuer les évaluations en toute sécurité sur le thread principal.

Chaque indicateur est identifié par une _key_ (une chaîne unique) et peut être évalué avec un _typed getter_ qui renvoie une valeur du type attendu. Si le Feature Flag n'existe pas ou ne peut pas être évalué, le SDK renvoie la valeur par défaut fournie.

### Feature Flags booléens {#boolean-flags}

Utilisez `GetBooleanValue(key, defaultValue)` pour les indicateurs qui représentent des états activé/désactivé ou vrai/faux. Par exemple :

{{< code-block lang="csharp" >}}
var isNewCheckoutEnabled = client.GetBooleanValue("checkout.new", false);

if (isNewCheckoutEnabled)
{
    ShowNewCheckoutFlow();
}
else
{
    ShowLegacyCheckout();
}
{{< /code-block >}}

### Feature Flags de chaîne {#string-flags}

Utilisez `GetStringValue(key, defaultValue)` pour les indicateurs qui permettent de choisir entre plusieurs variantes ou chaînes de configuration. Par exemple :

{{< code-block lang="csharp" >}}
var theme = client.GetStringValue("ui.theme", "light");

switch (theme)
{
    case "light": SetLightTheme(); break;
    case "dark":  SetDarkTheme();  break;
    default:      SetLightTheme(); break;
}
{{< /code-block >}}

### Feature Flags entiers et doubles {#integer-and-double-flags}

Pour les indicateurs numériques, utilisez `GetIntegerValue(key, defaultValue)` ou `GetDoubleValue(key, defaultValue)`. Ils sont appropriés lorsqu'une fonctionnalité dépend d'un paramètre numérique tel qu'une limite, un pourcentage ou un multiplicateur :

{{< code-block lang="csharp" >}}
var maxItems = client.GetIntegerValue("cart.items.max", 20);

var priceMultiplier = client.GetDoubleValue("pricing.multiplier", 1.0);
{{< /code-block >}}

### Indicateurs d'objet {#object-flags}

Pour les données structurées ou de type JSON, utilisez `GetObjectValue(key, defaultValue)`. Cette méthode renvoie un `object`, qui peut être converti dans le type approprié. Les indicateurs de type objet sont utiles dans les scénarios de configuration à distance où plusieurs propriétés doivent être fournies ensemble. Par exemple :

{{< code-block lang="csharp" >}}
var config = client.GetObjectValue(
    "ui.config",
    new Dictionary<string, object>
    {
        { "color", "#00A3FF" },
        { "fontSize", 14 },
    }
);

if (config is Dictionary<string, object> configDict)
{
    var color = configDict["color"] as string;
    var fontSize = (int)configDict["fontSize"];
}
{{< /code-block >}}

### Détails de l'évaluation des Feature Flags {#flag-evaluation-details}

Lorsque vous avez besoin de plus que la simple valeur de l'indicateur, utilisez les méthodes `Get<Type>Details`. Ces méthodes renvoient à la fois la valeur évaluée et les métadonnées expliquant l'évaluation :

* `GetBooleanDetails(key, defaultValue)` -> `FlagDetails<bool>`
* `GetStringDetails(key, defaultValue)` -> `FlagDetails<string>`
* `GetIntegerDetails(key, defaultValue)` -> `FlagDetails<int>`
* `GetDoubleDetails(key, defaultValue)` -> `FlagDetails<double>`
* `GetDetails<T>(key, defaultValue)` -> `FlagDetails<T>` pour les résultats détaillés de type objet ou personnalisés

Par exemple :

{{< code-block lang="csharp" >}}
var details = client.GetStringDetails("paywall.layout", "control");

Debug.Log($"Value: {details.Value}");           // Evaluated value (for example: "A", "B", or "control")
Debug.Log($"Variant: {details.Variant}");       // Variant name, if applicable
Debug.Log($"Reason: {details.Reason}");         // Why this value was chosen (for example: "TARGETING_MATCH" or "DEFAULT")
Debug.Log($"Error: {details.Error?.ToString()}"); // The error that occurred during evaluation, if any
{{< /code-block >}}

Les détails des indicateurs peuvent vous aider à déboguer le comportement d'évaluation et à comprendre pourquoi un utilisateur a reçu une valeur donnée.

## Configuration avancée {#advanced-configuration}

L'API `DdFlags.Enable()` accepte une configuration facultative avec les options listées ci-dessous.

{{< code-block lang="csharp" >}}
DdFlags.Enable(new FlagsConfiguration(
    trackExposures: true,
    trackEvaluations: true,
    evaluationFlushIntervalSeconds: 10.0f
));
{{< /code-block >}}

`trackExposures`
: Lorsque `true` (par défaut), le SDK enregistre automatiquement un _événement d'exposition_ lorsqu'un Feature Flag est évalué. Ces événements contiennent des métadonnées sur le Feature Flag auquel il a été accédé, la variante qui a été servie et dans quel contexte : Ils sont envoyés à Datadog afin que vous puissiez analyser ultérieurement l'adoption des Feature Flags. Définissez sur `false` pour désactiver le suivi de l'exposition.

`trackEvaluations`
: Lorsque `true` (par défaut), le SDK suit les évaluations des indicateurs et envoie la télémétrie d'évaluation agrégée à Datadog. Cela permet d'obtenir des analyses sur les modèles d'utilisation et les performances des indicateurs. Définissez sur `false` pour désactiver le suivi de l'évaluation.

`evaluationFlushIntervalSeconds`
: L'intervalle, en secondes, entre deux envois à Datadog des événements d'évaluation groupés. Les valeurs acceptées sont comprises entre `1` et `60`. La valeur par défaut est `10.0` secondes.

`customFlagsEndpoint`
: Configure une URL de serveur personnalisée pour la récupération des affectations d'indicateurs.

`customExposureEndpoint`
: Configure une URL de serveur personnalisée pour l'envoi des données d'exposition des indicateurs.

`customEvaluationEndpoint`
: Configure une URL de serveur personnalisée pour l'envoi de la télémétrie d'évaluation des indicateurs.

## Tests {#testing}

Vous pouvez effectuer des tests sur un environnement de test Datadog dédié avec le `IFlagsClient` réel, ou isoler la logique de jeu derrière une petite interface d'application et substituer une implémentation fictive dans les tests unitaires. Cette section présente l'approche fondée sur une implémentation fictive, qui permet de garder les tests hermétiques et hors ligne.

{{< code-block lang="csharp" >}}
public interface ICheckoutFlags
{
    bool NewCheckoutEnabled();
}

public sealed class DatadogCheckoutFlags : ICheckoutFlags
{
    private readonly IFlagsClient client;

    public DatadogCheckoutFlags(IFlagsClient client)
    {
        this.client = client;
    }

    public bool NewCheckoutEnabled()
    {
        return client.GetBooleanValue("new-checkout-flow", false);
    }
}

public sealed class TestCheckoutFlags : ICheckoutFlags
{
    public bool NewCheckoutEnabled()
    {
        return true;
    }
}

[Test]
public void FakeFlagValueCanDriveGameLogic()
{
    ICheckoutFlags flags = new TestCheckoutFlags();

    Assert.IsTrue(flags.NewCheckoutEnabled());
}
{{< /code-block >}}

Conservez les appels à `DdFlags.Instance.CreateClient()` à la frontière de votre application. Cela permet aux tests de remplacer les valeurs des indicateurs sans initialiser le SDK Datadog Unity.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/googlesamples/unity-jar-resolver
[2]: https://openupm.com/packages/com.google.external-dependency-manager/
[3]: https://github.com/DataDog/unity-package
[4]: https://docs.unity3d.com/Manual/gradle-templates.html
[5]: /fr/real_user_monitoring/setup/install/?platform=unity
[6]: /fr/account_management/api-app-keys/#client-tokens