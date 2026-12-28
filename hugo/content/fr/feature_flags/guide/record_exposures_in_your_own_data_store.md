---
description: Utilisez le Datadog ExposureHook pour enregistrer les expositions aux
  indicateurs de fonctionnalité dans vos propres logs, votre entrepôt de données ou
  votre pipeline d'analyse et, si vous le souhaitez, pour cesser d'envoyer ces expositions
  à Datadog.
further_reading:
- link: /feature_flags/concepts/experiments/
  tag: Documentation
  text: Feature Flags et Experiments
- link: /experiments/concepts/exposure_sql/
  tag: Documentation
  text: Modèles SQL d'exposition
- link: /experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
  tag: Documentation
  text: Analyser les groupes témoins avec vos propres données d'exposition
title: Enregistrer les expositions aux Feature Flags dans votre propre magasin de
  données
---
## Présentation {#overview}

Les SDK Datadog Feature Flags envoient des _expositions_ à Datadog : des enregistrements indiquant quel sujet a reçu quelle variante d'un Feature Flag, et quand. Vous pouvez également enregistrer ces expositions dans votre propre système, comme vos logs, un entrepôt de données ou un pipeline d'analyse. Vous pouvez le faire au lieu d'envoyer les expositions à Datadog, ou en complément.

Chaque SDK pris en charge inclut un `ExposureHook`, un [hook OpenFeature][1] qui appelle votre code après chaque évaluation d'un indicateur de fonctionnalité. Ce hook vous indique si l'évaluation constitue une exposition et si cette exposition est nouvelle. Il utilise la même décision que celle utilisée par le SDK lorsqu'il envoie des expositions à Datadog, afin que vos enregistrements correspondent à ceux de Datadog.

## SDK pris en charge {#supported-sdks}

| SDK | version minimale |
| --- | --- |
| [.NET][12] | `Datadog.FeatureFlags.OpenFeature` 2.3.3, avec le traceur Datadog .NET 3.59.0 |
| [Android][14] | `dd-sdk-android-flags` et `dd-sdk-android-flags-openfeature` 3.17.0 |
| [Browser][4] (JavaScript, React, Angular) | `@datadog/openfeature-browser` 2.3.0 |
| [Flutter][13] (Dart) | `datadog_flags` 1.2.0 ou `datadog_flags_flutter` 1.2.0, avec `openfeature_dart_client_sdk` 0.0.1 |
| [Go][3] | `dd-trace-go` 2.12.0 |
| [Java][2] | `dd-java-agent` et `dd-openfeature` 1.68.0 |
| [Node.js][9] | `dd-trace` 6.24.0 (6.x) ou 5.135.0 (5.x) |
| [Python][11] | `ddtrace` 4.18.0 |
| [Ruby][10] | `datadog` 2.49.0, avec `openfeature-sdk` 0.5.1 |

## Comment le SDK identifie les expositions {#how-the-sdk-identifies-exposures}

Une évaluation est une exposition lorsqu'elle réussit et sélectionne une allocation qui enregistre les expositions, telle qu'une expérience ou un groupe témoin. Une évaluation ayant échoué n'est pas une exposition, y compris une évaluation qu'un hook ultérieur marque comme ayant échoué.

Le SDK déduplique les expositions pour chaque indicateur et sujet. Il n'enregistre à nouveau une exposition que lorsque l'allocation, la variante ou la répartition du sujet change. Une évaluation répétée avec le même résultat correspond à un _résultat trouvé dans le cache_.

## Enregistrer les expositions avec ExposureHook {#record-exposures-with-exposurehook}

Créez un `ExposureHook` avec un rappel et enregistrez-le auprès d'OpenFeature. Le rappel s'exécute pour chaque évaluation terminée, y compris les évaluations qui génèrent une erreur, les évaluations qui ne sont pas des expositions et les répétitions. Utilisez `shouldSend()` pour ne conserver que les nouvelles expositions.

Le rappel s'exécute sur le thread d'évaluation, au sein de votre requête. N'écrivez pas dans votre magasin de données et n'effectuez pas d'autres opérations d'E/S bloquantes dans le rappel. Copiez les valeurs dont vous avez besoin dans une file d'attente en arrière-plan et écrivez-les dans votre magasin de données à partir de cette file d'attente. Une erreur dans le rappel n'affecte pas l'évaluation de l'indicateur.

{{< tabs >}}
{{% tab ".NET" %}}

{{< code-block lang="csharp" >}}
using System.Collections.Concurrent;
using Datadog.FeatureFlags.OpenFeature;
using OpenFeature;

var exposures = new BlockingCollection<ExposureRecord>(10_000);

Api.Instance.AddHooks(new ExposureHook(evaluation =>
{
    if (!evaluation.ShouldSend)
    {
        return;
    }
    // ExposureRecord is your application's own type.
    // TryAdd drops the record when the queue is full, so the evaluation continues without waiting.
    exposures.TryAdd(new ExposureRecord(
        DateTimeOffset.UtcNow,
        evaluation.TargetingKey,
        evaluation.FlagKey,
        evaluation.AllocationKey,
        evaluation.Variant,
        evaluation.Features));
}));
// A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Évaluez les indicateurs via un client OpenFeature. Un appel direct à une méthode `Resolve...ValueAsync` du fournisseur n'exécute aucun hook, le SDK n'enregistre donc aucune exposition. Pour transmettre les erreurs de rappel à votre journalisation, fournissez au hook un `ILogger` comme second argument.

Pour recevoir les évaluations des méthodes synchrones expérimentales du fournisseur, ajoutez le hook avec `Api.Instance.AddHooks`.

{{% /tab %}}
{{% tab "Android" %}}

{{< code-block lang="kotlin" >}}
import com.datadog.android.flags.openfeature.ExposureHook
import dev.openfeature.kotlin.sdk.OpenFeatureAPI
import java.util.concurrent.ArrayBlockingQueue

val exposures = ArrayBlockingQueue<ExposureRecord>(10_000)

OpenFeatureAPI.addHooks(
    listOf(
        ExposureHook { evaluation ->
            if (evaluation.shouldSend()) {
                // ExposureRecord is your application's own type.
                // offer() drops the record when the queue is full, so the evaluation continues without waiting.
                exposures.offer(
                    ExposureRecord(
                        timestamp = System.currentTimeMillis(),
                        subject = evaluation.targetingKey,
                        flag = evaluation.flagKey,
                        allocation = evaluation.allocationKey,
                        variant = evaluation.variant,
                        features = evaluation.features
                    )
                )
            }
        }
    )
)
// A background worker takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Évaluez les indicateurs via un client OpenFeature. Un appel direct à une méthode `get...Evaluation` du fournisseur n'enregistre aucune exposition.

Le SDK conserve son cache d'exposition en mémoire. Le cache est réinitialisé au redémarrage de l'application et lorsque le consentement au suivi passe de `NOT_GRANTED` à `PENDING` ou `GRANTED`. Après une réinitialisation, l'évaluation suivante de chaque indicateur pour chaque sujet constitue une nouvelle exposition.

{{% /tab %}}
{{% tab "Browser" %}}

{{< code-block lang="javascript" >}}
import { ExposureHook } from '@datadog/openfeature-browser'
import { OpenFeature } from '@openfeature/web-sdk'

const MAX_QUEUED_EXPOSURES = 10_000
const exposures = []

OpenFeature.addHooks(
  new ExposureHook((evaluation) => {
    if (!evaluation.shouldSend()) return
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= MAX_QUEUED_EXPOSURES) return
    exposures.push({
      timestamp: new Date().toISOString(),
      subject: evaluation.targetingKey,
      flag: evaluation.flagKey,
      allocation: evaluation.allocation,
      variant: evaluation.variant,
      features: evaluation.getFeatures(),
    })
  })
)
// Send the records in `exposures` to your own endpoint in batches, outside the callback.
{{< /code-block >}}

Le SDK navigateur conserve son cache d'exposition entre les chargements de page. Lorsqu'un rechargement de page donne le même résultat à un sujet, l'évaluation correspond à un résultat trouvé dans le cache.

{{% /tab %}}
{{% tab "Flutter" %}}

{{< code-block lang="dart" >}}
import 'package:datadog_flags/datadog_flags.dart';
import 'package:openfeature_dart_client_sdk/openfeature_dart_client_sdk.dart';

const maxQueuedExposures = 10000;
final exposures = <Map<String, Object?>>[];

OpenFeatureAPI.instance.addHooks([
  ExposureHook((evaluation) {
    if (!evaluation.shouldSend) return;
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= maxQueuedExposures) return;
    exposures.add({
      'timestamp': DateTime.now().toUtc().toIso8601String(),
      'subject': evaluation.targetingKey,
      'flag': evaluation.flagKey,
      'allocation': evaluation.allocationKey,
      'variant': evaluation.variant,
      'features': evaluation.features,
    });
  }),
]);
// Send the records in `exposures` to your own endpoint in batches, outside the callback.
{{< /code-block >}}

Avec `datadog_flags_flutter`, importez `package:datadog_flags_flutter/datadog_flags_flutter.dart`, qui exporte `ExposureHook`.

Le SDK conserve son cache d'exposition en mémoire. Après le redémarrage de l'application, la première évaluation de chaque affectation constitue une nouvelle exposition.

Le SDK intercepte les exceptions du rappel et les écrit dans le log des développeurs Dart sous le nom `datadog_flags`.

{{% /tab %}}
{{% tab "Go" %}}

{{< code-block lang="go" >}}
import ddopenfeature "github.com/DataDog/dd-trace-go/v2/openfeature"

exposures := make(chan ExposureRecord, 10000)

client.AddHooks(ddopenfeature.NewExposureHook(func(e ddopenfeature.ExposureEvaluation) {
    if !e.ShouldSend() {
        return
    }
    allocation, _ := e.AllocationKey()
    // ExposureRecord is your application's own type.
    record := ExposureRecord{
        Timestamp:  time.Now(),
        Subject:    e.Context.TargetingKey(),
        Flag:       e.Details.FlagKey,
        Allocation: allocation,
        Variant:    e.Details.Variant,
        Features:   e.Features(),
    }
    select {
    case exposures <- record:
    default:
        // The queue is full. Drop the record instead of blocking the evaluation.
    }
}))
// A background goroutine reads from `exposures` and writes the records to your data store.
{{< /code-block >}}

Créez le hook une fois et réutilisez-le. Le rappel peut s'exécuter simultanément ; assurez-vous donc qu'il peut être appelé en toute sécurité depuis plusieurs goroutines.

Ne modifiez pas `e.Details.Value`. Pour les indicateurs d'objet, la valeur peut partager des données avec le fournisseur. Copiez-la avant de la modifier ou de la traiter en arrière-plan.

{{% /tab %}}
{{% tab "Java" %}}

{{< code-block lang="java" >}}
import com.datadog.openfeature.ExposureHook;
import dev.openfeature.sdk.OpenFeatureAPI;

BlockingQueue<ExposureRecord> exposures = new LinkedBlockingQueue<>(10_000);

OpenFeatureAPI.getInstance().addHooks(new ExposureHook(evaluation -> {
    if (!evaluation.shouldSend()) {
        return;
    }
    // ExposureRecord is your application's own type.
    exposures.offer(new ExposureRecord(
        Instant.now(),
        evaluation.getTargetingKey(),
        evaluation.getFlagKey(),
        evaluation.getAllocationKey(),
        evaluation.getVariant(),
        evaluation.getFeatures()));
}));
// A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

<div class="alert alert-info">L'exemple nécessite la version 1.69.0 ou ultérieure. Dans la version 1.68.x, importez <code>datadog.trace.api.openfeature.ExposureHook</code>, lisez la clé d'indicateur, la variante et la clé de ciblage à partir de <code>getDetails()</code> et <code>getContext()</code>, et lisez la clé d'allocation avec <code>getDetails().getFlagMetadata().getString("allocationKey")</code>.</div>

Évaluez les indicateurs via un client OpenFeature. Si vous appelez directement le fournisseur Datadog, le SDK n'enregistre aucune exposition.

{{% /tab %}}
{{% tab "Node.js" %}}

{{< code-block lang="javascript" >}}
const tracer = require('dd-trace').init()
const { OpenFeature } = require('@openfeature/server-sdk')
const { ExposureHook } = require('dd-trace/openfeature/exposure-hook')

const MAX_QUEUED_EXPOSURES = 10_000
const exposures = []

OpenFeature.addHooks(
  new ExposureHook((evaluation) => {
    if (!evaluation.shouldSend()) return
    // The queue is full. Drop the record instead of letting memory grow.
    if (exposures.length >= MAX_QUEUED_EXPOSURES) return
    exposures.push({
      timestamp: new Date().toISOString(),
      subject: evaluation.targetingKey,
      flag: evaluation.flagKey,
      allocation: evaluation.allocation,
      variant: evaluation.variant,
      features: evaluation.getFeatures(),
    })
  })
)

await OpenFeature.setProviderAndWait(tracer.openfeature)
// A background task writes the records in `exposures` to your data store.
{{< /code-block >}}

{{% /tab %}}
{{% tab "Python" %}}

{{< code-block lang="python" >}}
import queue
import time

from openfeature import api

from ddtrace.openfeature import DataDogProvider
from ddtrace.openfeature import ExposureHook

exposures = queue.Queue(maxsize=10_000)

def record(evaluation):
    if not evaluation.should_send:
        return
    try:
        exposures.put_nowait({
            "timestamp": time.time(),
            "subject": evaluation.targeting_key,
            "flag": evaluation.flag_key,
            "allocation": evaluation.allocation_key,
            "variant": evaluation.variant,
            "features": dict(evaluation.features),
        })
    except queue.Full:
        # Drop the record instead of blocking the evaluation.
        pass

api.set_provider(DataDogProvider())
api.add_hooks([ExposureHook(record)])
# A background thread takes records from `exposures` and writes them to your data store.
{{< /code-block >}}

Évaluez les indicateurs via un client OpenFeature. Si vous appelez directement le fournisseur Datadog, aucun hook ne s'exécute et le SDK n'enregistre aucune exposition.

{{% /tab %}}
{{% tab "Ruby" %}}

{{< code-block lang="ruby" >}}
require 'datadog'
require 'open_feature/sdk'
require 'datadog/open_feature/provider'

exposure_hook = Datadog::OpenFeature::ExposureHook.new do |evaluation|
  next unless evaluation.should_send?

  # ExposureQueue is your application's own queue.
  ExposureQueue.push(
    timestamp: Time.now.utc,
    subject: evaluation.targeting_key,
    flag: evaluation.flag_key,
    allocation: evaluation.allocation_key,
    variant: evaluation.variant,
    features: evaluation.features,
  )
end

OpenFeature::SDK.configure do |config|
  config.set_provider(Datadog::OpenFeature::Provider.new)
  config.hooks << exposure_hook
end
# A background thread takes records from ExposureQueue and writes them to your data store.
{{< /code-block >}}

Enregistrez le hook sur l'API OpenFeature, un client ou une évaluation unique. Évaluez les indicateurs via un client OpenFeature. Un appel direct à une méthode `fetch_*_value` du fournisseur n'exécute aucun hook ; le SDK n'enregistre donc aucune exposition.

{{% /tab %}}
{{< /tabs >}}

### Ce que le rappel reçoit {#what-the-callback-receives}

Chaque évaluation reçue par le rappel comporte les membres suivants :

Est une exposition
: `true` lorsque l'évaluation a réussi et a sélectionné une allocation qui enregistre les expositions. Les répétitions sont incluses.

Résultat trouvé dans le cache
: `true` lorsque le sujet a déjà reçu la même allocation, la même variante et le même split pour cet indicateur.

Doit envoyer
: `true` pour une exposition nouvelle ou modifiée: une exposition qui ne correspond pas à un résultat trouvé dans le cache. Ce sont les expositions que le SDK envoie à Datadog.

Fonctionnalités de split
: Les fonctionnalités de split associées au split sélectionné, telles que les [champs de holdout](#holdout-fields). Vide lorsque le split n'en possède aucun.

Évaluation
: La clé d'indicateur, la variante, la clé d'allocation et le contexte d'évaluation, y compris la clé de ciblage.

Détails de l'évaluation
: Les détails de l'évaluation OpenFeature, y compris les métadonnées de l'indicateur. Disponible dans les SDK qui listent un membre dans le tableau suivant.

Le tableau suivant liste les noms des membres pour chaque SDK :

| SDK | Est une exposition | Résultat trouvé dans le cache | Doit envoyer | Fonctionnalités de split | Évaluation | Détails de l'évaluation |
| --- | --- | --- | --- | --- | --- | --- |
| .NET | `IsExposure` | `IsCacheHit` | `ShouldSend` | `Features` | `FlagKey`, `Variant`, `AllocationKey`, `TargetingKey` et `Context` | Non disponible |
| Android | `isExposure` | `isCacheHit` | `shouldSend()` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey` et `evaluationContext` | Non disponible |
| Navigateur | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey` et `context` | `details` |
| Flutter | `isExposure` | `isCacheHit` | `shouldSend` | `features` | `flagKey`, `variant`, `allocationKey`, `targetingKey` et `evaluationContext` | Non disponible |
| Go | `IsExposure()` | `IsCacheHit()` | `ShouldSend()` | `Features()` | `Details.FlagKey`, `Details.Variant`, `AllocationKey()` et `Context` | `Details` |
| Java | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `getFlagKey()`, `getVariant()`, `getAllocationKey()`, `getTargetingKey()` et `getContext()` | `getDetails()` |
| Node.js | `isExposure()` | `isCacheHit()` | `shouldSend()` | `getFeatures()` | `flagKey`, `variant`, `allocation`, `targetingKey` et `context` | `details` |
| Python | `is_exposure` | `is_cache_hit` | `should_send` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key` et `evaluation_context` | `details` |
| Ruby | `exposure?` | `cache_hit?` | `should_send?` | `features` | `flag_key`, `variant`, `allocation_key`, `targeting_key` et `evaluation_context` | `evaluation_details` |

En Java, `getFlagKey()`, `getVariant()`, `getAllocationKey()` et `getTargetingKey()` nécessitent la version 1.69.0 ou ultérieure.

Si vous utilisez `isExposure()` au lieu de `shouldSend()`, dédupliquez vous-même les enregistrements.

## Fonctionnalités de fractionnement {#split-features}

Les fonctionnalités de fractionnement sont des valeurs que Datadog associe à un fractionnement d'un flag. Le hook les renvoie sous forme de carte en lecture seule. Les valeurs sont des chaînes, des nombres ou des booléens.

Les mêmes valeurs se trouvent également dans les métadonnées du flag de l'évaluation, sous des clés commençant par `__dd_feature.` suivies de la clé de fonctionnalité, telles que `__dd_feature.holdout.key`. Un hook qui utilise uniquement l'API OpenFeature peut les y lire. Lisez-les dans la phase `finally` du hook et ignorez les évaluations qui comportent un code d'erreur.

<div class="alert alert-warning">Le <code>__dd_feature.&lt;key&gt;</code> Les entrées sont les seules métadonnées de flag destinées à votre code. Les autres clés de métadonnées de flag commençant par <code>__dd_</code> sont internes au SDK et peuvent changer sans préavis.</div>

### Champs du groupe de réserve {#holdout-fields}

Lorsqu'un flag fait partie d'un [groupe de réserve][5], le fractionnement sélectionné comporte les fonctionnalités de fractionnement suivantes :

| Fonctionnalité | Valeur |
| --- | --- |
| `holdout.key` | La clé du groupe de réserve. |
| `holdout.assignment_group` | `status_quo` ou `all_shipped`. |
| `holdout.should_include_in_holdout_analysis` | `true` lorsque l'exposition est prise en compte dans l'analyse principale du groupe de réserve. `false` avant qu'une [expérience couverte][5] ne déploie une variante autre que celle du groupe de contrôle. |

## Champs à enregistrer {#fields-to-record}

Pour analyser les expositions dans Datadog Experiments avec un [Exposure SQL Model][6], enregistrez au moins ces champs pour chaque exposition :

| Champ | Source |
| --- | --- |
| Horodatage | L'heure de l'évaluation. |
| Sujet | La clé de ciblage du contexte d'évaluation. |
| Clé du flag | Les détails de l'évaluation. |
| Clé d'allocation | Java : `getAllocationKey()`, ou la clé de métadonnées de flag `allocationKey` dans 1.68.x. Go : `AllocationKey()`. Node.js et navigateur : `allocation`. Ruby et Python : `allocation_key`. .NET : `AllocationKey`. Android et Flutter : `allocationKey`. |
| Variante | Les détails de l'évaluation. |
| `holdout.key`, `holdout.assignment_group`, `holdout.should_include_in_holdout_analysis` | Les fonctionnalités de fractionnement, pour les flags d'un groupe de réserve. |

Pour mapper ces colonnes pour un groupe de réserve, consultez [Analyser les groupes de réserve avec vos propres données d'exposition][7].

## Arrêter l'envoi de données à Datadog {#stop-sending-data-to-datadog}

Vous pouvez arrêter l'envoi d'expositions à Datadog tout en continuant à les enregistrer vous-même. Le cache d'exposition et `ExposureHook` continuent de fonctionner, et `shouldSend()` donne les mêmes résultats.

### SDK serveur {#server-sdks}

Définissez cette variable d'environnement pour votre application avant qu'elle ne démarre :

{{< code-block lang="bash" >}}
DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false
{{< /code-block >}}

Ce paramètre s'applique aux SDK Java, Go, Node.js, Ruby, Python et .NET. En Ruby, vous pouvez également définir `c.feature_flags.exposures_datadog_logging_enabled = false` dans un bloc `Datadog.configure`.

Ce paramètre arrête uniquement les expositions envoyées à Datadog. Il n'arrête pas les événements agrégés d'évaluation des flags. Pour arrêter également ces événements, définissez :

{{< code-block lang="bash" >}}
DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false
{{< /code-block >}}

Les fournisseurs Java, Go et Ruby acceptent également une option qui empêche un seul fournisseur d'enregistrer des expositions, de sorte que `ExposureHook` n'en reçoit aucune. Consultez les pages des SDK [Java][15], [Go][16] et [Ruby][17].

### SDK Android {#android-sdk}

Définissez `trackExposures(false)` dans le `FlagsConfiguration` que vous transmettez à `Flags.enable()` :

{{< code-block lang="kotlin" >}}
val config = FlagsConfiguration.Builder()
    .trackExposures(false)
    .build()
Flags.enable(config)
{{< /code-block >}}

`FlagsClient.Builder` possède également `trackExposures(false)`. Il désactive les expositions pour ce client : ses évaluations ne sont pas des expositions, donc `ExposureHook` signale `isExposure` comme `false` pour ces évaluations.

### SDK navigateur {#browser-sdk}

Définissez `trackExposures` sur `false` lorsque vous créez le fournisseur :

{{< code-block lang="javascript" >}}
const provider = new DatadogProvider({
  // ...
  trackExposures: false,
})
{{< /code-block >}}

`trackExposures` remplace l'option obsolète `enableExposureLogging`. Lorsque les deux sont définis, `trackExposures` a la priorité. Pour arrêter également la télémétrie agrégée d'évaluation des flags, définissez `enableFlagEvaluationTracking` sur `false`.

### SDK Flutter {#flutter-sdk}

Définissez `trackExposures` sur `false` dans la configuration que vous transmettez à `DatadogProvider.fromConfiguration()` :

{{< code-block lang="dart" >}}
final provider = DatadogProvider.fromConfiguration(
  DatadogFlagsConfiguration(
    datadogConfig: datadogConfig,
    trackExposures: false,
  ),
);
{{< /code-block >}}

Pour arrêter également la télémétrie agrégée d'évaluation des flags, définissez `trackEvaluations` sur `false`.

## Limitations {#limitations}

- **OpenFeature MultiProvider** :
  - Java : utilisez le SDK OpenFeature 1.23.0 ou une version ultérieure. Avec un SDK antérieur, un fournisseur Datadog à l'intérieur d'un `MultiProvider` n'envoie aucune exposition à Datadog, et `shouldSend()` est `true` pour chaque exposition.
  - Go et navigateur : sous un `MultiProvider`, le SDK n'enregistre aucune exposition et n'appelle pas le rappel `ExposureHook`. L'évaluation des flags n'est pas affectée. Enregistrez le fournisseur Datadog directement auprès d'OpenFeature. Dans le navigateur, vous pouvez également l'envelopper dans `DatadogDevtools`, le wrapper de fournisseur pour l'[extension développeur du SDK Datadog Browser][8].
- **Ruby** :
  - Sous un fournisseur composé, tel que `OpenFeature::MetaProvider`, le SDK n'enregistre aucune exposition. `ExposureHook` ignore le rappel et enregistre un avertissement. Enregistrez le fournisseur Datadog directement auprès d'OpenFeature.
  - Avec une version `openfeature-sdk` antérieure à 0.5.1, les flags sont évalués et aucun hook n'est exécuté. Le SDK n'enregistre aucune exposition et n'appelle pas le rappel `ExposureHook`.
- **.NET** :
  - Au sein d'un `MultiProvider` OpenFeature, les hooks du fournisseur s'exécutent avant les hooks `after` de votre client. Lorsqu'un de ces hooks fait échouer l'évaluation, le SDK a déjà enregistré l'exposition et l'a mise en file d'attente pour Datadog, et `ExposureHook` signale l'échec de l'évaluation. Avec une stratégie capable de renvoyer le résultat d'un autre fournisseur, tel que `ComparisonStrategy`, le SDK peut enregistrer une exposition pour une valeur que votre application ne reçoit pas.
  - Si vous encapsulez `DatadogProvider` dans votre propre fournisseur, renvoyez son `GetProviderHooks()` depuis votre wrapper et transmettez son `FlagMetadata` sans modification. Sinon, le SDK n'envoie aucune exposition et les décisions d'exposition `ExposureHook` ne sont pas fiables.
- **Android** : Avec un fournisseur composé, tel que `MultiProvider`, le SDK n'enregistre aucune exposition. Enregistrez le fournisseur Datadog directement auprès d'OpenFeature.
- **Flutter** : `ExposureHook` gère les évaluations provenant de `DatadogProvider`, ou d'un fournisseur qui l'encapsule et renvoie ses `hooks` et `metadata`. Il ignore les évaluations provenant d'autres fournisseurs et consigne un avertissement. Enregistrez `DatadogProvider` directement auprès d'OpenFeature.
- **Version de l'Agent Java** : Les fonctionnalités Split nécessitent `dd-java-agent` 1.68.0 ou une version ultérieure. Avec une version antérieure de l'Agent, `getFeatures()` est vide.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/docs/reference/concepts/hooks
[2]: /fr/feature_flags/server/java/
[3]: /fr/feature_flags/server/go/
[4]: /fr/feature_flags/client/javascript/
[5]: /fr/experiments/holdouts/
[6]: /fr/experiments/concepts/exposure_sql/
[7]: /fr/experiments/holdouts/#analyze-holdouts-with-your-own-exposure-data
[8]: /fr/feature_flags/browser_developer_extension/
[9]: /fr/feature_flags/server/nodejs/
[10]: /fr/feature_flags/server/ruby/
[11]: /fr/feature_flags/server/python/
[12]: /fr/feature_flags/server/dotnet/
[13]: /fr/feature_flags/client/flutter/
[14]: /fr/feature_flags/client/android/
[15]: /fr/feature_flags/server/java/#configure-evaluation-telemetry-and-exposures
[16]: /fr/feature_flags/server/go/#configure-evaluation-telemetry-and-exposures
[17]: /fr/feature_flags/server/ruby/#configure-evaluation-telemetry-and-exposures