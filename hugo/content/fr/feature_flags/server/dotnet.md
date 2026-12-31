---
description: Configurez Datadog Feature Flags pour les applications .NET.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /tracing/trace_collection/dd_libraries/dotnet-core/
  tag: Documentation
  text: Traçage .NET
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guide
  text: Configurer les métriques d'évaluation des Feature Flags côté serveur
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guide
  text: Configurer l'enrichissement des traces APM pour les Feature Flags
- link: /feature_flags/concepts/flag_graphs/
  tag: Concept
  text: Graphiques des Feature Flags
title: .NET Feature Flags
---
## Présentation {#overview}

Par défaut, le SDK .NET Datadog reçoit la configuration des indicateurs directement de Datadog et évalue les indicateurs localement. Aucun Datadog Agent n'est requis. Le fournisseur implémente [OpenFeature][1].

## Mise en route {#getting-started}

Installez le traceur .NET Datadog 3.57.0 ou version ultérieure avec [l'instrumentation automatique][8]. Maintenez le profileur natif activé même si le traçage APM est désactivé. L'installation du package du fournisseur OpenFeature seul ne charge pas le traceur.

Créez un indicateur booléen nommé `my-flag`. Activez son canal de distribution **Server** et activez-le dans l'environnement cible.

Installez le fournisseur, qui inclut la dépendance du SDK OpenFeature :

```bash
dotnet add package Datadog.FeatureFlags.OpenFeature --version 2.3.2
```

Définissez la clé d'API de l'application et l'environnement des indicateurs avant le démarrage :

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`. Pour le site sélectionné, utilisez {{< region-param key="dd_site" code="true" >}}.

Enregistrez le fournisseur et évaluez l'indicateur :

```csharp
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature;

await Api.Instance.SetProviderAsync(new DatadogProvider());
var client = Api.Instance.GetClient();
bool enabled = await client.GetBooleanValueAsync("my-flag", false);
Console.WriteLine(enabled);
```

Aucune activation des Feature Flags ni aucun paramètre de source n'est requis pour une nouvelle configuration. L'initialisation du fournisseur démarre l'interrogation de la configuration et attend pendant 30 secondes au maximum la première configuration. Si le délai d'attente expire, l'interrogation se poursuit et les évaluations renvoient des valeurs par défaut jusqu'à ce que la configuration arrive. Pour une configuration d'Agent existante, suivez [Migrer une configuration Remote Configuration existante][11].

Avec la distribution Agentless, le SDK envoie les expositions d'expérimentation via un relais local compatible lorsqu'il est disponible. Sinon, il utilise l'ingestion HTTPS directe avec la clé d'API de l'application. La métrique OTLP `feature_flag.evaluations` nécessite une [configuration des métriques][6] distincte. Les versions du fournisseur jusqu'à 2.3.2 n'émettent pas d'événements agrégés d'évaluation d'indicateurs.

## Utiliser la distribution par Agent {#use-agent-delivery}

Pour conserver la distribution par Agent, configurez un Datadog Agent avec [Remote Configuration][2] et une clé d'API. Définissez cette variable d'application avant le démarrage :

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Maintenez l'instrumentation automatique chargée et enregistrez le fournisseur comme indiqué ci-dessus. Consultez [Sources de configuration du SDK serveur][9] pour connaître les exigences de l'Agent et les instructions de migration.

## Initialiser le SDK {#initialize-the-sdk}

Enregistrez le provider Datadog OpenFeature auprès de l'API OpenFeature. Le fournisseur active la source de configuration sélectionnée dans le traceur .NET de Datadog.

### Initialisation bloquante {#blocking-initialization}

Utilisez `SetProviderAsync` avec `await` pour attendre la configuration initiale de l'indicateur ou le délai d'expiration de l'initialisation. Le délai d'expiration par défaut est de 30 secondes. Si le délai d'attente expire, l'interrogation se poursuit et les évaluations renvoient des valeurs par défaut jusqu'à ce que la configuration arrive. Vérifiez les détails d'évaluation d'un indicateur connu avant de vous fier à sa valeur configurée.

{{< code-block lang="csharp" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Create and register the Datadog provider
var provider = new DatadogProvider();
await Api.Instance.SetProviderAsync(provider);

// Create an OpenFeature client
var client = Api.Instance.GetClient("my-service");

// Your application code here
{{< /code-block >}}

### Initialisation non bloquante {#non-blocking-initialization}

Lancez `SetProviderAsync` sans attendre sa fin pour enregistrer le fournisseur en arrière-plan. Les évaluations de flags renvoient des valeurs par défaut jusqu'à ce que la configuration soit reçue.

{{< code-block lang="csharp" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;

// Create and register the Datadog provider
var provider = new DatadogProvider();
_ = Api.Instance.SetProviderAsync(provider);

// Create an OpenFeature client
var client = Api.Instance.GetClient("my-service");

// Your application code here
// Flag evaluations return defaults until configuration is received
{{< /code-block >}}

## Créer un client {#create-a-client}

Créez un client OpenFeature pour évaluer les flags. Vous pouvez créer plusieurs clients avec des noms différents pour différentes parties de votre application :

{{< code-block lang="csharp" >}}
// Create a client for your application
var client = Api.Instance.GetClient("my-service");
{{< /code-block >}}

## Définir le contexte d'évaluation {#set-the-evaluation-context}

Définissez un contexte d'évaluation qui identifie l'utilisateur ou l'entité pour le ciblage des Feature Flags. Le contexte d'évaluation inclut des attributs utilisés pour déterminer quelles variations de Feature Flags doivent être renvoyées :

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Ne transmettez pas d'objets ou de tableaux imbriqués ; ils ne sont pas pris en charge et peuvent entraîner la perte des données d'exposition.</div>

{{< code-block lang="csharp" >}}
using OpenFeature.Model;

var evalCtx = EvaluationContext.Builder()
    .SetTargetingKey("user-123")  // Targeting key (typically user ID)
    .Set("email", "user@example.com")
    .Set("country", "US")
    .Set("tier", "premium")
    .Set("age", 25)
    .Build();
{{< /code-block >}}

**Remarque :** Dans les applications côté serveur, créez le contexte d'évaluation une fois par requête en fonction de l'utilisateur actuel, puis transmettez le même contexte à toutes les évaluations des flags au sein de cette requête. Ne reconstruisez le contexte que si les attributs de l'utilisateur changent.

La clé de ciblage est utilisée pour une distribution cohérente du trafic (déploiements progressifs). Des attributs supplémentaires permettent de définir des règles de ciblage, telles que « activer pour les utilisateurs aux États-Unis » ou « activer pour les utilisateurs de niveau premium » dans l'exemple ci-dessus.

## Évaluer les Feature Flags {#evaluate-flags}

Après avoir configuré le fournisseur et créé un client, vous pouvez évaluer les Feature Flags dans toute votre application. L'évaluation des Feature Flags est locale et rapide : le SDK utilise des données de configuration mises en cache localement, de sorte qu'aucune requête réseau n'est effectuée pendant l'évaluation.

Chaque Feature Flag est identifié par une clé (une chaîne unique) et peut être évalué avec une méthode typée qui renvoie une valeur du type attendu. Si le Feature Flag n'existe pas ou ne peut pas être évalué, le SDK renvoie la valeur par défaut fournie.

### Feature Flags booléens {#boolean-flags}

Utilisez `GetBooleanValueAsync` pour les Feature Flags qui représentent des conditions activées/désactivées ou vrai/faux :

{{< code-block lang="csharp" >}}
var enabled = await client.GetBooleanValueAsync("new-checkout-flow", false, evalCtx);

if (enabled)
{
    ShowNewCheckout();
}
else
{
    ShowLegacyCheckout();
}
{{< /code-block >}}

### Feature Flags de chaîne {#string-flags}

Utilisez `GetStringValueAsync` pour les Feature Flags qui permettent de choisir entre plusieurs variantes ou chaînes de configuration :

{{< code-block lang="csharp" >}}
var theme = await client.GetStringValueAsync("ui-theme", "light", evalCtx);

switch (theme)
{
    case "dark":
        SetDarkTheme();
        break;
    case "light":
        SetLightTheme();
        break;
    default:
        SetLightTheme();
        break;
}
{{< /code-block >}}

### Feature Flags numériques {#numeric-flags}

Pour les Feature Flags numériques, utilisez `GetIntegerValueAsync` ou `GetDoubleValueAsync` : Ils sont appropriés lorsqu'une fonctionnalité dépend d'un paramètre numérique tel qu'une limite, un pourcentage ou un multiplicateur :

{{< code-block lang="csharp" >}}
var maxItems = await client.GetIntegerValueAsync("cart-max-items", 20, evalCtx);

var discountRate = await client.GetDoubleValueAsync("discount-rate", 0.0, evalCtx);
{{< /code-block >}}

### Indicateurs d'objet {#object-flags}

Pour les données structurées, utilisez `GetObjectValueAsync`. Ceci renvoie une valeur qui peut être utilisée pour accéder à une configuration complexe :

{{< code-block lang="csharp" >}}
using OpenFeature.Model;

var defaultConfig = new Value(new Structure(new Dictionary<string, Value>
{
    ["maxRetries"] = new Value(3),
    ["timeout"] = new Value(30)
}));

var config = await client.GetObjectValueAsync("feature-config", defaultConfig, evalCtx);

// Access configuration values
var maxRetries = config.AsStructure?["maxRetries"].AsInteger ?? 3;
var timeout = config.AsStructure?["timeout"].AsInteger ?? 30;
{{< /code-block >}}

### Détails de l'évaluation des Feature Flags {#flag-evaluation-details}

Lorsque vous avez besoin de plus que la simple valeur du feature flag, utilisez les méthodes `*DetailsAsync`. Celles-ci renvoient à la fois la valeur évaluée et les métadonnées expliquant l'évaluation :

{{< code-block lang="csharp" >}}
var details = await client.GetBooleanDetailsAsync("new-feature", false, evalCtx);

Console.WriteLine($"Value: {details.Value}");
Console.WriteLine($"Variant: {details.Variant}");
Console.WriteLine($"Reason: {details.Reason}");
Console.WriteLine($"Error Type: {details.ErrorType}");
Console.WriteLine($"Error Message: {details.ErrorMessage}");
{{< /code-block >}}

Les détails des indicateurs vous aident à déboguer le comportement d'évaluation et à comprendre pourquoi un utilisateur a reçu une valeur donnée.

## Enregistrez les expositions dans votre propre magasin de données {#record-exposures-in-your-own-data-store}

Utilisez `ExposureHook` depuis `Datadog.FeatureFlags.OpenFeature` pour enregistrer les expositions dans vos propres logs, votre entrepôt de données ou votre pipeline d'analyse. Il appelle votre code après chaque évaluation d'indicateur avec la même décision d'exposition que celle utilisée par le fournisseur pour Datadog. Pour arrêter d'envoyer des expositions à Datadog, définissez `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. Consultez [Enregistrer les expositions aux Feature Flags dans votre propre magasin de données][13] pour connaître les exigences minimales du SDK et obtenir d'autres détails.

## Attendre l'initialisation du fournisseur {#waiting-for-provider-initialization}

Avec l'enregistrement non bloquant, les évaluations renvoient des valeurs par défaut jusqu'à ce que la première configuration d'indicateur soit reçue. Les gestionnaires d'événements peuvent signaler les changements de cycle de vie du fournisseur :

{{< code-block lang="csharp" >}}
using OpenFeature;
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature.Constant;

var taskCompletionSource = new TaskCompletionSource<bool>();

// Register event handler
Api.Instance.AddHandler(ProviderEventTypes.ProviderReady, (eventDetails) =>
{
    Console.WriteLine("Provider is ready");
    taskCompletionSource.SetResult(true);
});

Api.Instance.AddHandler(ProviderEventTypes.ProviderError, (eventDetails) =>
{
    Console.WriteLine($"Provider error: {eventDetails.Message}");
    taskCompletionSource.SetResult(false);
});

// Set provider
var provider = new DatadogProvider();
_ = Api.Instance.SetProviderAsync(provider);

// Wait for provider to be ready (with timeout)
var timeout = Task.Delay(TimeSpan.FromSeconds(30));
var completedTask = await Task.WhenAny(taskCompletionSource.Task, timeout);

if (completedTask == timeout)
{
    Console.WriteLine("Provider initialization timed out");
}

// Create client and evaluate flags
var client = Api.Instance.GetClient();
{{< /code-block >}}

L'initialisation peut se terminer après son délai d'expiration pendant que l'interrogation de la configuration se poursuit. Un événement indiquant que le fournisseur est prêt ne prouve pas à lui seul que la configuration est arrivée. Vérifiez les détails d'évaluation d'un indicateur connu et assurez-vous qu'il se résout sans `ProviderNotReady`.

## Nettoyage {#cleanup}

Lorsque votre application se ferme, arrêtez l'API OpenFeature pour libérer les ressources :

{{< code-block lang="csharp" >}}
await Api.Instance.ShutdownAsync();
{{< /code-block >}}

## Événements d'évaluation et confidentialité {#evaluation-events-and-privacy}

Avec le traceur 3.56.0 ou une version ultérieure et la source `agentless`, les expositions aux expériences privilégient un relais EVP local compatible. Si aucune route compatible n'est disponible, le traceur peut envoyer les expositions directement en utilisant les `DD_API_KEY` et `DD_SITE` de l'application. Remote Configuration conserve la distribution via l'Agent.

Les versions du fournisseur jusqu'à `Datadog.FeatureFlags.OpenFeature` 2.3.2 n'émettent pas d'événements agrégés d'évaluation d'indicateurs EVP. Les expositions aux expériences et la métrique OTLP `feature_flag.evaluations` sont des signaux distincts. Consultez [Événements d'évaluation côté serveur et confidentialité][12] pour la prise en charge des événements d'évaluation dans d'autres SDK serveur.

## Tests {#testing}

Vous pouvez effectuer des tests sur un environnement de test Datadog dédié avec le `DatadogProvider` réel, ou le remplacer par le `InMemoryProvider` d'OpenFeature pour contrôler directement les valeurs des indicateurs dans le code de test. Cette section présente l'approche en mémoire, qui permet de garder les tests hermétiques et hors ligne. `InMemoryProvider` est fourni dans le package NuGet `OpenFeature` (espace de noms `OpenFeature.Providers.Memory`), donc aucune dépendance supplémentaire n'est requise au-delà de ce qui est déjà installé pour la production.

`Api.Instance` est un singleton. Utilisez `IAsyncLifetime` de xUnit pour définir le fournisseur par test et le supprimer dans `DisposeAsync`, ce qui évite les tests dépendants de l'ordre. Pour des suites plus rapides qui partagent la configuration, utilisez `InMemoryProvider.UpdateFlagsAsync(...)` pour modifier l'état du flag entre les tests sans réenregistrer le fournisseur.

{{< code-block lang="csharp" >}}
using OpenFeature;
using OpenFeature.Model;
using OpenFeature.Providers.Memory;
using Xunit;

public class CheckoutFlagTests : IAsyncLifetime
{
    private FeatureClient _client = null!;

    public async Task InitializeAsync()
    {
        var flags = new Dictionary<string, Flag>
        {
            ["new-checkout-flow"] = new Flag<bool>(
                variants: new Dictionary<string, bool> { ["on"] = true, ["off"] = false },
                defaultVariant: "on"),
            ["ui-theme"] = new Flag<string>(
                variants: new Dictionary<string, string> { ["dark"] = "dark", ["light"] = "light" },
                defaultVariant: "light",
                contextEvaluator: ctx =>
                    ctx.GetValue("tier")?.AsString == "premium" ? "dark" : "light"),
        };

        await Api.Instance.SetProviderAsync(new InMemoryProvider(flags));
        _client = Api.Instance.GetClient("test");
    }

    public Task DisposeAsync() => Api.Instance.ShutdownAsync();

    [Fact]
    public async Task NewCheckoutEnabledByDefault()
    {
        Assert.True(await _client.GetBooleanValueAsync("new-checkout-flow", false));
    }

    [Fact]
    public async Task PremiumUserGetsDarkTheme()
    {
        var ctx = EvaluationContext.Builder()
            .SetTargetingKey("u1")
            .Set("tier", "premium")
            .Build();
        Assert.Equal("dark", await _client.GetStringValueAsync("ui-theme", "light", ctx));
    }
}
{{< /code-block >}}

Le même modèle s'applique à NUnit (`[SetUp]`/`[TearDown]`) et MSTest (`[TestInitialize]`/`[TestCleanup]`). Pour les tests d'intégration ASP.NET Core, enregistrez le `InMemoryProvider` dans `WebApplicationFactory.ConfigureTestServices` avant le démarrage de l'application.

Pour éviter de coupler les tests aux composants internes du SDK, préférez remplacer par `InMemoryProvider` plutôt que de simuler le fournisseur Datadog avec Moq ou des bibliothèques similaires.

## Dépannage {#troubleshooting}

### La distribution Agentless ne fonctionne pas {#agentless-delivery-not-working}

- Vérifiez que le traceur 3.57.0 ou une version ultérieure est chargé et que le fournisseur OpenFeature est initialisé.
- Vérifiez `DD_API_KEY`, `DD_SITE` et `DD_ENV` dans le processus de l'application.
- Confirmez que `DD_FEATURE_FLAGS_ENABLED` n'est pas `false`. Laissez `DD_FEATURE_FLAGS_CONFIGURATION_SOURCE` non défini pour une nouvelle configuration, ou définissez-le explicitement sur `agentless`. Supprimez le paramètre hérité `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED` lors de la migration.
- Autorisez le trafic HTTPS sortant vers `ufc-server.ff-cdn.<DD_SITE>`.
- Activez `DD_TRACE_DEBUG=true` et vérifiez les logs du traceur pour détecter les erreurs d'authentification, de délai d'attente ou de configuration incorrecte.

Avant la première configuration valide, les évaluations renvoient les valeurs par défaut de l'appelant. Après une initialisation réussie, les échecs de livraison transitoires conservent la dernière configuration valide.

### Remote Configuration ne fonctionne pas {#remote-configuration-not-working}

Vérifiez les points suivants pour vous assurer que Remote Configuration fonctionne :
- Datadog Agent est en version 7.55 ou ultérieure. Consultez [Sources de configuration du SDK serveur][9].
- Remote Configuration est activé sur l'Agent
- `DD_SERVICE` et `DD_ENV` variables d'environnement sont définies
- Le SDK peut communiquer avec l'Agent
- L'Agent était disponible au démarrage de l'application. Si les problèmes persistent après que l'Agent est devenu disponible, redémarrez l'application. Consultez [Disponibilité de l'Agent][10].

### Erreurs d'évaluation asynchrone {#async-evaluation-errors}

Le SDK OpenFeature .NET utilise des méthodes asynchrones pour toutes les évaluations des flags. Assurez-vous d'utiliser `await` ou de gérer correctement le `Task` renvoyé :

{{< code-block lang="csharp" >}}
// Correct: Using await
var enabled = await client.GetBooleanValueAsync("flag-key", false, context);

// Incorrect: Not awaiting (will not work as expected)
var enabled = client.GetBooleanValueAsync("flag-key", false, context);
{{< /code-block >}}

[1]: https://openfeature.dev/
[2]: /fr/agent/remote_config/
[3]: https://www.nuget.org/packages/Datadog.Trace
[4]: https://www.nuget.org/packages/Datadog.FeatureFlags.OpenFeature
[5]: /fr/account_management/api-app-keys/#api-keys
[6]: /fr/feature_flags/guide/server_flag_evaluation_metrics/
[7]: /fr/feature_flags/concepts/flag_graphs/
[8]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/dotnet-core/
[9]: /fr/feature_flags/concepts/configuration_sources/
[10]: /fr/feature_flags/concepts/configuration_sources/#agent-availability

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[11]: /fr/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[12]: /fr/feature_flags/guide/server_evaluation_events/
[13]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/