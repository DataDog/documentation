---
description: Configurez Datadog Feature Flags pour les applications Go.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /tracing/trace_collection/dd_libraries/go/
  tag: Documentation
  text: Traçage Go
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guide
  text: Configurer les métriques d'évaluation des Feature Flags côté serveur
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guide
  text: Configurer l'enrichissement des traces APM pour les Feature Flags
- link: /feature_flags/concepts/flag_graphs/
  tag: Concept
  text: Graphiques des Feature Flags
title: Go Feature Flags
---
## Présentation {#overview}

Le SDK Go de Datadog reçoit la configuration des flags directement depuis Datadog par défaut et évalue les flags localement. Aucun Datadog Agent ni aucun démarrage de traceur n'est requis. Le fournisseur implémente [OpenFeature][1].

## Mise en route {#getting-started}

Utilisez `dd-trace-go` 2.12.0 ou une version ultérieure et un runtime Go pris en charge par cette version. Créez un flag booléen nommé `my-flag`. Activez son canal de distribution **Server** et activez-le dans l'environnement cible.

Installez le fournisseur et le SDK OpenFeature :

```bash
go get github.com/DataDog/dd-trace-go/v2/openfeature@v2.12.0
go get github.com/open-feature/go-sdk/openfeature
```

Définissez la [clé d'API][3] de l'application et l'environnement de flag avant le démarrage :

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`. Pour le site sélectionné, utilisez {{< region-param key="dd_site" code="true" >}}.

Enregistrez le fournisseur et évaluez le flag :

```go
package main

import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

func main() {
    provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
    if err != nil {
        log.Fatal(err)
    }
    defer openfeature.Shutdown()

    if err := openfeature.SetProviderAndWait(provider); err != nil {
        log.Print(err)
        return
    }
    client := openfeature.NewClient("my-service")
    enabled, err := client.BooleanValue(context.Background(), "my-flag", false,
        openfeature.NewEvaluationContext("user-123", nil))
    if err != nil {
        log.Print(err)
    }
    log.Println(enabled)
}
```

Aucun `tracer.Start()`, aucune activation de Feature Flags ni aucun paramètre de source n'est requis pour une nouvelle configuration. Conservez le fournisseur pendant toute la durée de vie de l'application et arrêtez-le lorsque l'application se ferme. Pour une configuration d'Agent existante, suivez [Migrer une configuration Remote Configuration existante][8].

## Options d'initialisation {#initialization-options}

`SetProviderAndWait` attend la première configuration. Le délai d'attente du fournisseur est de 10 secondes par défaut. Pour définir une échéance d'application, utilisez `SetProviderWithContextAndWait` :

```go
ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
defer cancel()
err := openfeature.SetProviderWithContextAndWait(ctx, provider)
```

Utilisez `openfeature.SetProvider(provider)` pour l'initialisation en arrière-plan. Les évaluations renvoient les valeurs par défaut fournies par l'appelant jusqu'à ce que la configuration arrive.

## Utilisez la distribution par l'Agent {#use-agent-delivery}

Pour conserver la distribution par l'Agent, configurez Datadog Agent 7.55 ou une version ultérieure avec [Remote Configuration][2] et une clé d'API. Définissez cette variable d'application avant le démarrage :

```bash
export DD_FEATURE_FLAGS_CONFIGURATION_SOURCE=remote_config
```

Enregistrez le fournisseur comme indiqué ci-dessus. Si l'application utilise l'APM, conservez le démarrage et l'arrêt de son traceur. Démarrez l'Agent avant l'application. Consultez [Disponibilité de l'Agent][6].

Avec la distribution sans agent, le SDK envoie les expositions aux expériences et les événements agrégés d'évaluation des flags via un relais local compatible lorsqu'il est disponible. Sinon, il utilise l'ingestion HTTPS directe avec la clé d'API de l'application. La métrique `feature_flag.evaluations` OTLP nécessite une [configuration des métriques][4] distincte.

## Créer un client {#create-a-client}

Créez un client OpenFeature pour évaluer les flags. Vous pouvez créer plusieurs clients avec des noms différents pour différentes parties de votre application :

{{< code-block lang="go" >}}
// Create a client for your application
client := openfeature.NewClient("my-service")
{{< /code-block >}}

## Définir le contexte d'évaluation {#set-the-evaluation-context}

Définissez un contexte d'évaluation qui identifie l'utilisateur ou l'entité pour le ciblage des Feature Flags. Le contexte d'évaluation inclut des attributs utilisés pour déterminer quelles variations de Feature Flags doivent être renvoyées :

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Ne transmettez pas d'objets ou de tableaux imbriqués ; ils ne sont pas pris en charge et peuvent entraîner la perte des données d'exposition.</div>

{{< code-block lang="go" >}}
evalCtx := openfeature.NewEvaluationContext(
    "user-123", // Targeting key (typically user ID)
    map[string]interface{}{
        "email":   "user@example.com",
        "country": "US",
        "tier":    "premium",
        "age":     25,
    },
)
{{< /code-block >}}

La clé de ciblage est utilisée pour une distribution cohérente du trafic (déploiements progressifs). Des attributs supplémentaires permettent de définir des règles de ciblage, telles que « activer pour les utilisateurs aux États-Unis » ou « activer pour les utilisateurs de niveau premium » dans l'exemple ci-dessus.

## Contrôlez la télémétrie d'évaluation des flags et la participation aux expériences {#control-flag-evaluation-telemetry-and-experiment-participation}

Les deux contrôles nécessitent la version `dd-trace-go/v2` `2.12.0` ou ultérieure. Ils sont indépendants et désactivés par défaut. Consultez [Désactivation de l'évaluation des flags et de l'Experimentation][10] pour le comportement partagé.

Définissez ces variables avant de construire le fournisseur :

```bash
export DD_FEATURE_FLAGS_EVALUATION_TELEMETRY_PER_SUBJECT_OPT_OUT_ENABLED=true
export DD_FEATURE_FLAGS_EXPERIMENTATION_OPT_OUT_MODE=immediate
```

Enregistrez le fournisseur au démarrage. Transmettez les deux préférences avec l'évaluation de chaque sujet :

```go
import (
    "context"
    "log"

    ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"
    "github.com/open-feature/go-sdk/openfeature"
)

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Printf("Feature Flags initialization failed: %v", err)
}
client := openfeature.NewClient("my-service")

evalCtx := openfeature.NewEvaluationContext("user-123", map[string]any{
    "dd_evaluation_telemetry_opt_out": true,
    "dd_experimentation_opt_out_at": "2026-10-30T12:00:00Z",
})
enabled, err := client.BooleanValue(context.Background(), "new-checkout", false, evalCtx)
```

Placez l'initialisation dans la fonction de démarrage de l'application. Remplacez l'exemple d'horodatage par la préférence enregistrée du sujet.

Pour une configuration par programmation, définissez `ProviderConfig.EnableEvaluationTelemetryOptOutParameter` sur `*bool`. Définissez `ProviderConfig.ExperimentationOptOutMode` sur `ExperimentationOptOutImmediate`, `ExperimentationOptOutFutureExperimentsOnly` ou `ExperimentationOptOutDisabled`. Les valeurs explicites remplacent l'environnement. Un pointeur booléen nul et `ExperimentationOptOutDefault` utilisent l'environnement.

Utilisez `future_experiments_only` pour conserver les allocations activées strictement avant l'horodatage stocké. Le mode future-experiments-only vérifie l'activation de l'allocation, et non l'inscription préalable. Les horodatages de sujet non valides renvoient la valeur par défaut avec `INVALID_CONTEXT` dans l'un ou l'autre mode activé. Des métadonnées d'activation non valides renvoient `PARSE_ERROR` pour le flag concerné lorsqu'un sujet ayant choisi de se désinscrire utilise le mode future-experiments-only.

Le refus de télémétrie supprime les nouveaux événements d'évaluation, les métriques d'évaluation et les annotations automatiques des spans de flag. Les expositions restent activées pour les allocations éligibles. Fournissez un contexte distinct pour chaque requête. Pour reprendre la télémétrie, fournissez le booléen `false` ou supprimez l'attribut. Pour autoriser à nouveau l'expérimentation, supprimez l'horodatage. Consultez [Configure server SDKs][11] pour savoir comment les valeurs de contexte héritées s'appliquent.

## Évaluer les Feature Flags {#evaluate-flags}

Après avoir configuré le fournisseur et créé un client, vous pouvez évaluer les Feature Flags dans toute votre application. L'évaluation des Feature Flags est locale et rapide : le SDK utilise des données de configuration mises en cache localement, de sorte qu'aucune requête réseau n'est effectuée pendant l'évaluation.

Chaque Feature Flag est identifié par une clé (une chaîne unique) et peut être évalué avec une méthode typée qui renvoie une valeur du type attendu. Si le Feature Flag n'existe pas ou ne peut pas être évalué, le SDK renvoie la valeur par défaut fournie.

### Feature Flags booléens {#boolean-flags}

Utilisez `BooleanValue` pour les Feature Flags qui représentent des conditions activées/désactivées ou vrai/faux :

{{< code-block lang="go" >}}
ctx := context.Background()

enabled, err := client.BooleanValue(ctx, "new-checkout-flow", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

if enabled {
    showNewCheckout()
} else {
    showLegacyCheckout()
}
{{< /code-block >}}

### Feature Flags de chaîne {#string-flags}

Utilisez `StringValue` pour les Feature Flags qui permettent de choisir entre plusieurs variantes ou chaînes de configuration :

{{< code-block lang="go" >}}
theme, err := client.StringValue(ctx, "ui-theme", "light", evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

switch theme {
case "dark":
    setDarkTheme()
case "light":
    setLightTheme()
default:
    setLightTheme()
}
{{< /code-block >}}

### Feature Flags numériques {#numeric-flags}

Pour les Feature Flags numériques, utilisez `IntValue` ou `FloatValue` : Ils sont appropriés lorsqu'une fonctionnalité dépend d'un paramètre numérique tel qu'une limite, un pourcentage ou un multiplicateur :

{{< code-block lang="go" >}}
maxItems, err := client.IntValue(ctx, "cart-max-items", 20, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

discountRate, err := client.FloatValue(ctx, "discount-rate", 0.0, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}
{{< /code-block >}}

### Indicateurs d'objet {#object-flags}

Pour les données structurées, utilisez `ObjectValue`. Ceci renvoie une valeur qui peut être type-assertée en maps ou d'autres types complexes :

{{< code-block lang="go" >}}
config, err := client.ObjectValue(ctx, "feature-config", map[string]interface{}{
    "maxRetries": 3,
    "timeout":    30,
}, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

// Type assert to access the configuration
if configMap, ok := config.(map[string]interface{}); ok {
    maxRetries := configMap["maxRetries"]
    timeout := configMap["timeout"]
    // Use configuration values
}
{{< /code-block >}}

### Détails de l'évaluation des Feature Flags {#flag-evaluation-details}

Lorsque vous avez besoin de plus que la simple valeur du feature flag, utilisez les méthodes `*ValueDetails`. Celles-ci renvoient à la fois la valeur évaluée et les métadonnées expliquant l'évaluation :

{{< code-block lang="go" >}}
details, err := client.BooleanValueDetails(ctx, "new-feature", false, evalCtx)
if err != nil {
    log.Printf("Error evaluating flag: %v", err)
}

fmt.Printf("Value: %v\n", details.Value)
fmt.Printf("Variant: %s\n", details.Variant)
fmt.Printf("Reason: %s\n", details.Reason)
fmt.Printf("Error: %v\n", details.Error())
{{< /code-block >}}

Les détails des indicateurs vous aident à déboguer le comportement d'évaluation et à comprendre pourquoi un utilisateur a reçu une valeur donnée.

## Configurer les délais d'interrogation et d'initialisation {#configure-polling-and-initialization-timeouts}

Consultez [Server SDK Configuration Sources][12] pour les points de terminaison personnalisés, la sélection de la source et la migration. L'interrogation Agentless est réglée par défaut sur 30 secondes, avec un délai d'attente de requête de 5 secondes. Go revient à ces valeurs par défaut pour les valeurs non valides ; les limites supérieures prises en charge sont de 3600 secondes pour l'interrogation et de 300 secondes pour les requêtes.

Définissez `DD_EXPERIMENTAL_FLAGGING_PROVIDER_INITIALIZATION_TIMEOUT_MS` sur un nombre positif de millisecondes pour modifier le délai d'attente d'initialisation par défaut de 10 secondes. Une échéance transmise à `SetProviderWithContextAndWait` prévaut.

## Événements d'évaluation et confidentialité {#evaluation-events-and-privacy}

Go envoie par défaut des événements agrégés d'évaluation des flags EVP. Définissez `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` pour désactiver uniquement ces événements. En mode sans agent, les événements d'évaluation et les expositions aux expériences privilégient un relais local compatible. Ils peuvent revenir à une ingestion directe avec les `DD_API_KEY` et `DD_SITE` de l'application.

Consultez [Événements d'évaluation côté serveur et confidentialité][9] pour le hachage des clés de ciblage, la collecte de contexte et les limites de livraison directe. La livraison des événements est distincte de la métrique `feature_flag.evaluations` OTLP.

## Enregistrer les expositions dans votre propre magasin de données {#record-exposures-in-your-own-data-store}

Utilisez `ddopenfeature.NewExposureHook` pour enregistrer les expositions dans vos propres logs, entrepôt de données ou pipeline d'analyse. Il appelle votre code après chaque évaluation de flag avec la même décision d'exposition que celle utilisée par le fournisseur pour Datadog. Pour arrêter l'envoi d'expositions à Datadog, définissez `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. Consultez [Enregistrer les expositions aux Feature Flags dans votre propre magasin de données][7].

## Configurer la télémétrie d'évaluation et les expositions {#configure-evaluation-telemetry-and-exposures}

Les deux options sont activées par défaut et s'appliquent uniquement au fournisseur que vous configurez.

| Option de fournisseur | Lorsque définie sur `false` |
| --- | --- |
| `EvaluationTelemetryEnabled` | Le fournisseur n'envoie aucun événement d'évaluation de flag, n'enregistre aucune métrique `feature_flag.evaluations` et n'ajoute aucune donnée d'évaluation de flag aux spans APM. |
| `ExposuresEnabled` | Les évaluations via le fournisseur ne sont pas enregistrées en tant qu'expositions. Le fournisseur n'envoie aucune exposition à Datadog et n'en signale aucune aux hooks créés avec `ddopenfeature.NewExposureHook`. Ces évaluations ne comptent pas pour la déduplication des expositions pour d'autres fournisseurs. |

Les deux options sont indépendantes. Aucune des deux ne modifie les valeurs des flags ou l'affectation. Le fournisseur les lit lors de sa création.

Définissez les options dans `ProviderConfig`. Chacune prend un `*bool`. Un pointeur nul conserve la valeur par défaut :

```go
evaluationTelemetry := false
exposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &evaluationTelemetry,
    ExposuresEnabled:           &exposures,
})
if err != nil {
    log.Fatal(err)
}
```

Pour un contrôle à l'échelle du processus, utilisez ces variables d'environnement :

- `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false` cesse d'envoyer des expositions à Datadog. Contrairement à la définition de `ExposuresEnabled` sur `false`, cela continue d'enregistrer les expositions, et les hooks créés avec `ddopenfeature.NewExposureHook` continuent de les recevoir.
- `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` arrête uniquement les événements d'évaluation de flag.

### Enregistrer l'exposition lors d'une évaluation ultérieure {#record-the-exposure-at-a-later-evaluation}

Certaines applications affectent une variante avant que le sujet n'y soit exposé. Par exemple, une application choisit la version d'une notification à envoyer, et le sujet voit cette version lorsqu'il ouvre la notification. Pour enregistrer l'exposition uniquement lors de l'évaluation ultérieure, enregistrez un second fournisseur sous son propre domaine OpenFeature avec les deux options définies sur `false`. Conservez le fournisseur par défaut pour toutes les autres évaluations :

```go
noExposures := false

provider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{})
if err != nil {
    log.Fatal(err)
}
noExposuresProvider, err := ddopenfeature.NewDatadogProvider(ddopenfeature.ProviderConfig{
    EvaluationTelemetryEnabled: &noExposures,
    ExposuresEnabled:           &noExposures,
})
if err != nil {
    log.Fatal(err)
}

if err := openfeature.SetProviderAndWait(provider); err != nil {
    log.Fatal(err)
}
if err := openfeature.SetNamedProviderAndWait("no-exposures", noExposuresProvider); err != nil {
    log.Fatal(err)
}

client := openfeature.NewClient("my-service")
noExposuresClient := openfeature.NewClient("no-exposures")
evalCtx := openfeature.NewEvaluationContext("user-123", nil)

// When sending the notification: the variant, with no exposure or evaluation telemetry.
planned, err := noExposuresClient.StringValue(ctx, "digest-subject-line", "control", evalCtx)

// When the subject opens the notification: the same variant, and the exposure.
seen, err := client.StringValue(ctx, "digest-subject-line", "control", evalCtx)
```

- Les deux fournisseurs utilisent la même configuration de flag, donc pour le même flag, la même clé de ciblage et les mêmes attributs, ils renvoient la même variante.
- Les évaluations via le client `no-exposures` ne marquent pas le sujet comme exposé, donc l'évaluation ultérieure via le client par défaut enregistre toujours l'exposition.
- Les résultats de l'expérience ne comptabilisent que les expositions enregistrées. Si un sujet est exposé à une variante sans évaluation via le fournisseur par défaut, il n'apparaît pas dans les résultats. Utilisez le `no-exposures` client uniquement pour les évaluations précédant celle qui enregistre l'exposition.
- Avec Remote Configuration, les deux fournisseurs reçoivent les mêmes mises à jour de configuration. Avec la distribution sans agent, chaque fournisseur effectue ses interrogations selon son propre planning, si bien que les deux fournisseurs peuvent brièvement avoir des configurations différentes juste après un changement d'indicateur.

## Tests {#testing}

Vous pouvez effectuer des tests sur un environnement de test Datadog dédié avec le `DatadogProvider` réel, ou le remplacer par le fournisseur en mémoire d'OpenFeature pour contrôler directement les valeurs des flags dans le code de test. Cette section présente l'approche en mémoire, qui permet de garder les tests hermétiques et hors ligne. Le fournisseur en mémoire est fourni dans le module `go-sdk` en amont sous `github.com/open-feature/go-sdk/openfeature/memprovider`, aucune dépendance supplémentaire n'est donc requise.

Enregistrez le fournisseur en mémoire sous un **client nommé** plutôt que sous le fournisseur global par défaut. Le fournisseur par défaut est global au processus, ce qui interrompt `t.Parallel()` et entraîne des fuites d'état des flags entre les tests. Un client nommé limite le fournisseur à chaque test.

{{< code-block lang="go" >}}
package checkout

import (
    "context"
    "testing"

    "github.com/open-feature/go-sdk/openfeature"
    "github.com/open-feature/go-sdk/openfeature/memprovider"
)

func TestNewCheckoutFlow(t *testing.T) {
    cases := []struct {
        name string
        tier string
        want bool
    }{
        {"premium user sees new flow", "premium", true},
        {"free user sees legacy", "free", false},
    }

    for _, tc := range cases {
        t.Run(tc.name, func(t *testing.T) {
            evalByTier := func(flag memprovider.InMemoryFlag, flatCtx openfeature.FlattenedContext) (any, openfeature.ProviderResolutionDetail) {
                if flatCtx["tier"] == "premium" {
                    return flag.Variants["on"], openfeature.ProviderResolutionDetail{Reason: openfeature.TargetingMatchReason, Variant: "on"}
                }
                return flag.Variants[flag.DefaultVariant], openfeature.ProviderResolutionDetail{Reason: openfeature.DefaultReason, Variant: flag.DefaultVariant}
            }

            provider := memprovider.NewInMemoryProvider(map[string]memprovider.InMemoryFlag{
                "new-checkout-flow": {
                    State:            memprovider.Enabled,
                    DefaultVariant:   "off",
                    Variants:         map[string]any{"on": true, "off": false},
                    ContextEvaluator: &evalByTier,
                },
            })

            name := "test-" + t.Name()
            if err := openfeature.SetNamedProviderAndWait(name, provider); err != nil {
                t.Fatal(err)
            }
            t.Cleanup(func() {
                _ = openfeature.SetNamedProviderAndWait(name, openfeature.NoopProvider{})
            })

            client := openfeature.NewClient(name)
            got, err := client.BooleanValue(context.Background(), "new-checkout-flow", false, openfeature.NewEvaluationContext("user-1", map[string]any{"tier": tc.tier}))
            if err != nil {
                t.Fatal(err)
            }
            if got != tc.want {
                t.Errorf("got %v, want %v", got, tc.want)
            }
        })
    }
}
{{< /code-block >}}

`ContextEvaluator` est défini comme `*func(...)` — un pointeur vers une fonction. Définissez l'évaluateur dans une variable locale et transmettez son adresse avec `&`, comme indiqué ci-dessus. Omettez `ContextEvaluator` entièrement pour toujours renvoyer `DefaultVariant`.

[1]: https://openfeature.dev/
[2]: /fr/agent/remote_config/
[3]: /fr/account_management/api-app-keys/#api-keys
[4]: /fr/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /fr/feature_flags/concepts/flag_graphs/
[6]: /fr/feature_flags/concepts/configuration_sources/#agent-availability
[7]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[8]: /fr/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /fr/feature_flags/guide/server_evaluation_events/
[10]: /fr/feature_flags/concepts/opt_out/
[11]: /fr/feature_flags/concepts/opt_out/#configure-server-sdks
[12]: /fr/feature_flags/concepts/configuration_sources/