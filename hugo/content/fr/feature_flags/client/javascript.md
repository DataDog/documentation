---
description: Configurez les Datadog Feature Flags pour les applications JavaScript
  pour navigateur.
further_reading:
- link: /feature_flags/client/
  tag: Documentation
  text: Feature Flags côté client
- link: https://openfeature.dev/docs/reference/sdks/client/web/
  tag: OpenFeature
  text: SDK Web OpenFeature
- link: /real_user_monitoring/application_monitoring/browser/
  tag: Documentation
  text: Surveillance Browser
- link: /feature_flags/browser_developer_extension/
  tag: Documentation
  text: Extension de développement pour navigateur
- link: /feature_flags/guide/proxy_sdk_traffic/
  tag: Guide
  text: Proxy du trafic du SDK Feature Flag
- link: /feature_flags/implementation_patterns/browser_rules_based_evaluation/
  tag: Documentation
  text: Évaluation basée sur les règles du navigateur
title: Feature Flags JavaScript
---
## Présentation {#overview}

Cette page décrit comment instrumenter votre application JavaScript de navigateur avec le SDK Datadog Feature Flags. Datadog Feature Flags offre un moyen unifié de contrôler à distance la disponibilité des fonctionnalités dans votre application, d'expérimenter en toute sécurité et de proposer de nouvelles expériences en toute confiance.

Le SDK Datadog Feature Flags pour JavaScript est basé sur [OpenFeature][1], un standard ouvert pour la gestion des Feature Flags. Ce guide explique comment installer le SDK, configurer le fournisseur Datadog et évaluer les indicateurs dans votre application.

## Installation {#installation}

Installez le fournisseur OpenFeature de Datadog et le SDK Web OpenFeature à l'aide de votre gestionnaire de paquets préféré :

{{< tabs >}}
{{% tab "npm" %}}
{{< code-block lang="bash" >}}
npm install @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "yarn" %}}
{{< code-block lang="bash" >}}
yarn add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}

{{% tab "pnpm" %}}
{{< code-block lang="bash" >}}
pnpm add @datadog/openfeature-browser @openfeature/web-sdk @openfeature/core
{{< /code-block >}}
{{% /tab %}}
{{< /tabs >}}

## Choisir un fournisseur {#choose-a-provider}

**Utilisez `DatadogProvider` pour la plupart des applications.** Il récupère les affectations précalculées, récupère les affectations mises à jour lorsque le contexte d'évaluation change et gère la télémétrie intégrée. La configuration et les exemples sur cette page utilisent ce fournisseur.

`DatadogCoreProvider` est une alternative avancée, compatible avec OpenFeature, pour la distribution et l'actualisation de la configuration gérées par l'application. Il prend également en charge l'évaluation locale des règles lors des changements de contexte, sans récupérer de nouvelles affectations. Il ne récupère pas la configuration et n'installe pas de hooks de suivi. Consultez [Avancé : configuration gérée par l'application](#advanced-application-managed-configuration).

Pour des changements de contexte répétés au cours d'une session, suivez [Charger les règles une seule fois, les évaluer dans différents contextes][6] avec `DatadogCoreProvider`. La récupération initiale des règles et les actualisations ultérieures sont comptabilisées dans les [Requêtes de configuration d'indicateur mensuelles (MFCR)][5] ; les changements de contexte locaux ne le sont pas.

`DatadogProvider` prend en charge un comportement de récupération personnalisé et des données de secours précalculées initiales ; ces cas d'utilisation seuls ne nécessitent pas le fournisseur avancé.

## Initialiser le fournisseur {#initialize-the-provider}

Créez une instance `DatadogProvider` avec vos identifiants Datadog. Pour la configuration en direct de Browser Feature Flags, `applicationId`, `clientToken`, `site` et `env` sont requis. Pour créer un jeton client, consultez [Jetons client][2].

{{< site-region region="gov,gov2" >}}<div class="alert alert-danger">Browser Feature Flags n'est pas pris en charge pour le <a href="/getting_started/site">site Datadog</a> sélectionné ({{< region-param key="dd_site_name" >}}).</div>{{< /site-region >}}

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  // Required
  // applicationId is a unique identifier to distinguish multiple frontend applications.
  // This should match the app ID you provide to your RUM SDK.
  applicationId: '<APPLICATION_ID>',
  // Required
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});
```

## Définir le contexte d'évaluation {#set-the-evaluation-context}

Définissez à qui ou à quoi l'évaluation de l'indicateur s'applique en utilisant un contexte d'évaluation. Le contexte d'évaluation inclut des informations sur l'utilisateur ou la session utilisées pour déterminer quelles variantes d'indicateur doivent être renvoyées. Référencez ces attributs dans vos règles de ciblage pour contrôler qui voit chaque variante.

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Ne transmettez pas d'objets ou de tableaux imbriqués ; ils ne sont pas pris en charge et peuvent entraîner la perte des données d'exposition.</div>

{{< code-block lang="javascript" >}}
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
  email: 'user@example.com',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);
{{< /code-block >}}

<div class="alert alert-info">Le <code>targetingKey</code> est utilisé comme sujet de randomisation pour le ciblage basé sur le pourcentage. Lorsqu'un indicateur cible un pourcentage de sujets (par exemple, 50 %), le <code>targetingKey</code> détermine dans quel « compartiment » un utilisateur se trouve. Les utilisateurs ayant le même <code>targetingKey</code> reçoivent toujours la même variante pour un indicateur donné.</div>

La plupart des applications exécutent plusieurs tâches asynchrones au démarrage, comme la récupération de données depuis un autre service ou le chargement de la configuration. Cet exemple montre uniquement l'initialisation des indicateurs de fonctionnalité. En guise de bonne pratique, lancez toutes vos promesses de démarrage ensemble et attendez-les en groupe (par exemple, avec `Promise.all`) juste avant que les résultats ne soient nécessaires, plutôt que d'attendre chacune d'elles séquentiellement. Cela permet de maintenir le temps de démarrage total proche de celui de la tâche la plus lente au lieu de la somme de toutes les tâches.

## Évaluer les Feature Flags {#evaluate-flags}

Une fois le fournisseur initialisé, vous pouvez évaluer les flags n'importe où dans votre application. L'évaluation des flags est _locale et instantanée_ : le SDK utilise des données mises en cache localement, donc aucune requête réseau n'est effectuée lors de l'évaluation des flags.

### Obtenez un client {#get-a-client}

Récupérez le client OpenFeature pour évaluer les indicateurs :

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
{{< /code-block >}}

### Feature Flags booléens {#boolean-flags}

Utilisez `getBooleanValue(key, defaultValue)` pour les Feature Flags qui représentent des conditions activées/désactivées ou vrai/faux :

{{< code-block lang="javascript" >}}
const isNewCheckoutEnabled = client.getBooleanValue('checkout_new', false);

if (isNewCheckoutEnabled) {
  showNewCheckoutFlow();
} else {
  showLegacyCheckout();
}
{{< /code-block >}}

### Feature Flags de chaîne {#string-flags}

Utilisez `getStringValue(key, defaultValue)` pour les Feature Flags qui permettent de choisir entre plusieurs variantes ou chaînes de configuration :

{{< code-block lang="javascript" >}}
const theme = client.getStringValue('ui_theme', 'light');

switch (theme) {
  case 'dark':
    setDarkTheme();
    break;
  case 'light':
  default:
    setLightTheme();
}
{{< /code-block >}}

### Indicateurs numériques {#number-flags}

Utilisez `getNumberValue(key, defaultValue)` pour les Feature Flags numériques tels que les limites, les pourcentages ou les multiplicateurs :

{{< code-block lang="javascript" >}}
const maxItems = client.getNumberValue('cart_items_max', 20);
const priceMultiplier = client.getNumberValue('pricing_multiplier', 1.0);
{{< /code-block >}}

### Indicateurs d'objet {#object-flags}

Utilisez `getObjectValue(key, defaultValue)` pour les données de configuration structurées :

{{< code-block lang="javascript" >}}
const config = client.getObjectValue('promo_banner_config', {
  color: '#00A3FF',
  message: 'Welcome!',
});
{{< /code-block >}}

### Détails de l'évaluation des Feature Flags {#flag-evaluation-details}

Lorsque vous avez besoin de plus que la simple valeur de l'indicateur, utilisez les méthodes de détail. Celles-ci renvoient à la fois la valeur évaluée et les métadonnées expliquant l'évaluation :

{{< code-block lang="javascript" >}}
const details = client.getBooleanDetails('checkout_new', false);

console.log(details.value);       // Evaluated value (true or false)
console.log(details.variant);     // Variant name, if applicable
console.log(details.reason);      // Why this value was chosen
console.log(details.errorCode);   // Error code, if evaluation failed
{{< /code-block >}}

## Exemple complet {#complete-example}

Voici un exemple complet montrant comment configurer et utiliser les Datadog Feature Flags dans une application JavaScript :

```javascript
import { DatadogProvider, withTimeout } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

// Initialize the Datadog provider
const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagConfigurationFetch: withTimeout(globalThis.fetch, 5_000),
});

// Set the evaluation context
const evaluationContext = {
  targetingKey: 'user-123',
  user_id: '123',
  user_role: 'admin',
};

await OpenFeature.setProviderAndWait(provider, evaluationContext);

// Get the client and evaluate flags
const client = OpenFeature.getClient();
const showNewFeature = client.getBooleanValue('new_feature', false);

if (showNewFeature) {
  console.log('New feature is enabled!');
}
```

## Mettre à jour le contexte d'évaluation {#update-the-evaluation-context}

Pour mettre e0 jour le contexte d'e9valuation apre8s l'initialisation (par exemple, lorsqu'un utilisateur se connecte), utilisez `OpenFeature.setContext()` :

{{< code-block lang="javascript" >}}
await OpenFeature.setContext({
  targetingKey: user.id,
  user_id: user.id,
  email: user.email,
  plan: user.plan,
});
{{< /code-block >}}

## Configurer les options du fournisseur de navigateur {#configure-browser-provider-options}

Le fournisseur web prend e9galement en charge ces parame8tres optionnels :

| Option | Par défaut | Utilisation |
| --- | --- | --- |
| `trackExposures` | `true` | Envoyer les événements d'exposition vers l'ingestion d'expositions. Disponible dans la version 2.3.0 et ultérieure. Remplace l'option obsolète `enableExposureLogging`. Pour enregistrer les expositions dans votre propre magasin de données, consultez [Enregistrer les expositions aux Feature Flags dans votre propre magasin de données][7]. |
| `enableFlagEvaluationTracking` | `true` | Envoyer la télémétrie d'évaluation d'indicateur agrégée. |
| `enableRumFeatureFlagTracking` | `true` | Ajouter les évaluations d'indicateurs aux événements RUM lorsque le RUM Browser est disponible. L'activation de cette option peut augmenter le nombre d'événements facturés par RUM. |
| `enableEvaluationTelemetryOptOutParameter` | `false` | Dans la version `2.2.0` ou ultérieure, respectez l'attribut de contexte booléen `dd_evaluation_telemetry_opt_out`. Consultez [Désactivation de l'évaluation des indicateurs](#flag-evaluation-opt-out). |
| `experimentationOptOutMode` | `ExperimentationOptOutMode.Disabled` | Dans la version `2.2.0` ou ultérieure, sélectionnez comment respecter l'horodatage du contexte `dd_experimentation_opt_out_at`. Consultez [Désactivation de l'Experimentation](#experimentation-opt-out). |
| `flagEvaluationTrackingInterval` | `10000` ms | Intervalle de vidage pour la télémétrie d'évaluation des indicateurs. |
| `initialFlagsConfiguration` | non défini | Fournissez des données précalculées correspondant au contexte comme solution de secours en cas d'échec de récupération. Consultez [Fournir des données de secours précalculées initiales](#supply-initial-precomputed-fallback-data). |
| `flaggingProxy` | non défini | Récupérer les indicateurs via un proxy au lieu de `site`. |
| `customHeaders` | non défini | Ajouter des en-têtes aux requêtes de récupération d'indicateurs. |
| `overwriteRequestHeaders` | `false` | Remplacer les en-têtes de requête par défaut par `customHeaders`. |
| `flagConfigurationFetch` | `globalThis.fetch` | Fournissez une implémentation compatible Fetch pour les requêtes de configuration des indicateurs. |
| `flagSelection` | unset | Chargez uniquement les indicateurs qui correspondent à un ensemble de tags ou de modèles de clés. Consultez [Charger un sous-ensemble d'indicateurs](#load-a-subset-of-flags). |

### Fournir des données de secours précalculées initiales {#supply-initial-precomputed-fallback-data}

Utilisez `initialFlagsConfiguration` pour fournir des affectations précalculées, telles que la configuration fournie par votre application au démarrage. Dans le SDK pour navigateur 2.0.0, `DatadogProvider` tente toujours de récupérer la configuration lors de l'initialisation. Si la récupération échoue et que la configuration fournie correspond au contexte d'évaluation effectif, le fournisseur l'utilise et signale le statut `STALE`. Si le contexte ne correspond pas, le fournisseur vérifie plutôt son cache persistant ; sans solution de repli correspondante, l'initialisation échoue.

Pour une chaîne de configuration précalculée portable, analysez-la et restaurez son contexte associé :

```javascript
import {
  configurationFromString,
  DatadogProvider,
  getPrecomputedContext,
} from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const configuration = configurationFromString('<PRECOMPUTED_CONFIGURATION_WIRE>');
const context = getPrecomputedContext(configuration);
if (context === undefined) {
  throw new Error('Expected a precomputed configuration with an evaluation context');
}

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  initialFlagsConfiguration: configuration,
});

await OpenFeature.setProviderAndWait(provider, context);
```

Fournissez des affectations précalculées générées pour le même contexte d'évaluation que celui utilisé par le fournisseur. Incluez tous les attributs utilisateur RUM ajoutés par le fournisseur. Les changements de contexte ultérieurs tentent toujours de récupérer les affectations ; les données initiales ne deviennent pas une configuration basée sur des règles.

Cette option **ne permet pas** d'ignorer la requête d'initialisation. Pour initialiser entièrement à partir de la configuration fournie, utilisez [configuration gérée par l'application](#advanced-application-managed-configuration).

### Définissez un délai d'attente et des nouvelles tentatives pour les demandes de configuration d'indicateurs {#set-a-timeout-and-retries-for-flag-configuration-requests}

Le fournisseur pour navigateur ne prévoit ni délai d'attente ni nouvelles tentatives par défaut. Dans les installations npm de `@datadog/openfeature-browser` 1.4.0 et versions ultérieures, utilisez `withTimeout` et `withRetry` pour limiter chaque tentative de demande et réessayer en cas d'échecs transitoires. Ces assistants ne sont pas disponibles dans le bundle CDN.

<div class="alert alert-info">Le <code>flagConfigurationFetch</code> l'option s'applique uniquement aux demandes de configuration d'indicateurs. Elle n'affecte pas les demandes d'exposition, d'évaluation agrégée des indicateurs ou de télémétrie RUM.</div>

{{< code-block lang="javascript" >}}
import { DatadogProvider, withRetry, withTimeout } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  // Other provider options...
  flagConfigurationFetch: withRetry(withTimeout(globalThis.fetch, 5_000), 1),
});
{{< /code-block >}}

`withTimeout(fetch, timeoutMs)`
: Définit le délai d'attente en millisecondes pour chaque tentative de demande, y compris le téléchargement complet du corps de la réponse. Définissez le délai d'attente sur `0` pour désactiver le minuteur. Les valeurs acceptées sont des entiers non négatifs allant jusqu'à `2_147_483_647`.

`withRetry(fetch, retryCount)`
: Définit le nombre de nouvelles tentatives après la demande initiale. Définissez le nombre de nouvelles tentatives sur `0` pour désactiver les nouvelles tentatives. Les valeurs acceptées sont des entiers compris entre `0` et `10`. Les nouvelles tentatives concernent les échecs de Fetch `TypeError`, les erreurs de délai d'attente, ainsi que les réponses HTTP 408 et HTTP 5xx. L'annulation par l'appelant et les réponses HTTP 429 ne font pas l'objet de nouvelles tentatives. Les nouvelles tentatives utilisent une temporisation exponentielle aléatoire plafonnée à 30 secondes. Pour les réponses HTTP 503, une valeur `Retry-After` valide allant jusqu'à 30 secondes constitue un délai minimal avant la temporisation exponentielle. Une réponse demandant un délai plus long ne fait pas l'objet d'une nouvelle tentative. Les navigateurs signalent les échecs réseau, CORS et CSP comme `TypeError`, de sorte que le wrapper ne peut pas distinguer ces causes.

Dans l'exemple, `withTimeout` se trouve à l'intérieur de `withRetry`. Par conséquent, chaque tentative a son propre délai d'expiration de cinq secondes, et `1` autorise une nouvelle tentative après la requête initiale.

### Charger un sous-ensemble d'indicateurs {#load-a-subset-of-flags}

Dans `@datadog/openfeature-browser` 2.2.0 et versions ultérieures, utilisez `flagSelection` pour charger uniquement les indicateurs dont votre application a besoin au lieu de tous les indicateurs de l'environnement. Le chargement d'un sous-ensemble réduit la taille de la configuration des indicateurs que le SDK télécharge et met en cache, ce qui est utile lorsqu'un environnement contient des indicateurs pour de nombreuses applications.

Passez `flagSelection` au fournisseur lors de sa création. La sélection est fixe pour toute la durée de vie du fournisseur. Pour charger un autre ensemble d'indicateurs, créez un nouveau fournisseur.

`flagSelection` accepte deux listes facultatives :

`tags`
: Tags d'indicateur à faire correspondre, tels que `app:checkout-web`. Un indicateur correspond s'il possède l'un des tags répertoriés. Les tags correspondent exactement et sont sensibles à la casse.

`keyPatterns`
: Modèles à faire correspondre à l'ensemble de la clé de l'indicateur. `*` correspond à toute séquence de caractères, y compris aucune, n'importe où dans le modèle. Tout autre caractère, y compris `?`, `[`, `]`, `{` et `}`, ne correspond qu'à lui-même. Par exemple, `checkout-*` correspond à `checkout-banner` mais pas à `new-checkout-banner`, et `*-checkout-*` correspond à `new-checkout-banner`.

Un indicateur est chargé s'il correspond à l'un des tags répertoriés **ou** à l'un des modèles de clé. Dans l'exemple suivant, le SDK charge tous les indicateurs portant le tag `app:checkout-web` et tous ceux dont la clé commence par `checkout-` :

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  flagSelection: {
    tags: ['app:checkout-web'],
    keyPatterns: ['checkout-*'],
  },
});
```

<div class="alert alert-warning">Les tags d'équipe peuvent changer lorsque la propriété des indicateurs change, ce qui modifie les indicateurs que votre application charge. Au lieu de sélectionner les indicateurs par tags d'équipe, ajoutez à vos indicateurs des tags spécialement destinés à la sélection, tels que <code>app:checkout-web</code>.</div>

#### Limites et validation {#limits-and-validation}

Avant d'envoyer la sélection, le SDK supprime les espaces blancs au début et à la fin de chaque valeur, supprime les valeurs vides et les doublons, et trie chaque liste. Après ce traitement, la sélection doit respecter ces limites :

- `tags` contient au maximum 31 valeurs.
- `keyPatterns` contient au maximum 31 valeurs.
- Chaque tag fait au maximum 200 octets (UTF-8).
- Chaque modèle de clé fait au maximum 200 octets (UTF-8).

Une sélection ne peut pas inclure de tag de plus de 200 octets ; veillez donc à ce que les tags que vous ajoutez aux indicateurs pour la sélection fassent 200 octets ou moins.

Si les deux listes sont vides après ce traitement, le SDK n'envoie aucune sélection et charge la configuration complète des indicateurs sans consigner d'erreur.

Si la sélection d'indicateurs est mal formée ou dépasse une limite, le SDK ne l'envoie pas dans la requête de configuration des indicateurs, consigne une erreur dans la console du navigateur et charge la configuration complète des indicateurs.

Comme le SDK vérifie ces limites en premier, les sélections qui ne les respectent pas n'atteignent jamais Datadog. Datadog peut toujours ignorer une sélection qui réussit ces vérifications, par exemple lorsque la sélection est trop longue pour être envoyée en une seule requête. Dans ce cas, Datadog renvoie la configuration complète des indicateurs avec un en-tête `DD-Flag-Selection-Ignored` qui indique l'une des raisons suivantes, et le SDK consigne une erreur dans la console du navigateur :

| Raison | Signification |
| --- | --- |
| `too_many_values` | Une liste contient plus de 31 valeurs, ou la sélection est trop longue pour être envoyée en une seule requête. |
| `invalid_tag` | Un tag dépasse 200 octets. |
| `invalid_key_pattern` | Un modèle de clé dépasse 200 octets. |
| `malformed_selection` | La sélection n'a pas pu être analysée. |
| `tag_load_failed` | Les tags d'indicateur n'ont pas pu être chargés pour cette requête. La configuration complète est renvoyée afin que l'évaluation puisse se poursuivre. |

Le SDK consigne ces erreurs dans la console du navigateur :

| Message | Cause |
| --- | --- |
| `Datadog Browser SDK: flagSelection was not sent (<REASON>: <DETAIL>). Loading the full flag configuration.` | La sélection est mal formée ou dépasse une limite. |
| `Datadog Browser SDK: flagSelection was ignored by the server (<REASON>). Loaded the full flag configuration.` | Datadog a ignoré la sélection. Consultez les raisons dans le tableau précédent. |

Si vous acheminez les requêtes de configuration des indicateurs via un proxy, consultez [Proxy Feature Flag SDK Traffic][8] pour connaître l'en-tête que votre proxy doit transmettre.

#### Évaluer les indicateurs en dehors de la sélection {#evaluate-flags-outside-the-selection}

Les indicateurs en dehors de la sélection ne sont pas chargés. L'évaluation de l'un de ces indicateurs renvoie la valeur par défaut que vous fournissez, avec le code d'erreur `FLAG_NOT_FOUND` :

{{< code-block lang="javascript" >}}
const client = OpenFeature.getClient();
// 'search-ranking' has no app:checkout-web tag and does not match checkout-*
const details = client.getBooleanDetails('search-ranking', false);

console.log(details.value);     // false (the supplied default)
console.log(details.errorCode); // 'FLAG_NOT_FOUND'
{{< /code-block >}}

#### La configuration initiale n'est pas filtrée {#initial-configuration-is-not-filtered}

`flagSelection` ne filtre pas la configuration que vous fournissez avec `initialFlagsConfiguration`. Le SDK utilise cette configuration telle quelle. Pour plus de détails, consultez la section [Fournir des données de secours précalculées initiales](#supply-initial-precomputed-fallback-data).

#### Configuration basée sur des règles {#rules-based-configuration}

`fetchRulesConfiguration()` depuis `@datadog/openfeature-browser/rules-based` accepte la même option `flagSelection`, avec les mêmes règles de correspondance et limites. L'URL de la requête, incluant la sélection encodée, doit être au maximum de 8 192 octets. Si elle devait être plus longue, le SDK n'envoie pas la sélection, enregistre une erreur `too_many_values` dans la console du navigateur et charge la configuration complète. Consultez [Évaluation basée sur des règles dans le navigateur][4].

Le SDK envoie la sélection sous forme de paramètres de requête `selected_flag_tags` et `selected_flag_key_patterns`, avec un paramètre pour chaque valeur. Si vous acheminez cette requête via un proxy ou une implémentation `fetch` personnalisée, transférez tous ces paramètres sans modification. Si vous mettez la réponse en cache, incluez ces paramètres dans la clé de cache afin que les requêtes avec des sélections différentes ne partagent pas une réponse mise en cache.

## Enregistrer les expositions dans votre propre magasin de données {#record-exposures-in-your-own-data-store}

Utilisez `ExposureHook` pour enregistrer les expositions dans vos propres logs, votre entrepôt de données ou votre pipeline d'analyse. Il appelle votre code après chaque évaluation d'indicateur avec la même décision d'exposition que celle utilisée par le fournisseur pour Datadog. Pour arrêter d'envoyer les expositions à Datadog, définissez `trackExposures: false`. Ceci nécessite `@datadog/openfeature-browser` 2.3.0 ou une version ultérieure. Consultez [Record Feature Flag Exposures in Your Own Data Store][7].

## Contrôler la télémétrie d'évaluation des indicateurs et la participation aux expériences {#control-flag-evaluation-telemetry-and-experiment-participation}

Dans `@datadog/openfeature-browser` version `2.2.0` ou ultérieure, utilisez des contrôles distincts pour gérer la télémétrie d'évaluation des indicateurs et la participation aux expériences pour chaque sujet. Les deux contrôles sont désactivés par défaut. Pour un comportement partagé et une sélection de politique entre les SDK clients, consultez [Flag Evaluation and Experimentation Opt-Out][9].

### Désactivation de l'évaluation des indicateurs {#flag-evaluation-opt-out}

Définissez `enableEvaluationTelemetryOptOutParameter` sur `true` lors de la création du fournisseur. Ensuite, définissez `dd_evaluation_telemetry_opt_out` sur le booléen `true` dans le contexte d'évaluation du sujet :

```javascript
import { DatadogProvider } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  enableEvaluationTelemetryOptOutParameter: true,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  dd_evaluation_telemetry_opt_out: true,
});
```

Lorsque vous définissez l'attribut sur `true`, les nouveaux événements d'évaluation des indicateurs, les décomptes agrégés des évaluations et les annotations automatiques des indicateurs RUM sont supprimés pour ce sujet. Seul le booléen `true` active la suppression. Un attribut manquant, `false`, ou un autre type, tel que la chaîne `'true'`, n'active pas la suppression.

Le contrôle ne modifie pas les résultats des indicateurs ni la participation aux expériences. Il ne supprime pas les expositions aux expériences, les hooks client ni la télémétrie d'application non liée. Il ne supprime pas les événements en file d'attente ni les annotations RUM existantes.

L'attribut demeure dans les demandes d'affectation et les attributs d'exposition. Les règles de ciblage peuvent l'utiliser, ce qui peut modifier les affectations. Sa modification suit le processus normal d'actualisation du contexte et peut produire une autre exposition selon les règles de déduplication existantes.

Pour reprendre la télémétrie d'évaluation des indicateurs, conservez les autres attributs de contexte et définissez la valeur sur `false` :

```javascript
await OpenFeature.setContext({
  ...OpenFeature.getContext(),
  dd_evaluation_telemetry_opt_out: false,
});
```

La désactivation de l'évaluation des indicateurs n'est pas un système général de gestion du consentement. Les demandes d'affectation et les expositions peuvent toujours contenir des données sur le sujet.

### Désactivation de l'Experimentation {#experimentation-opt-out}

Définissez `experimentationOptOutMode` lors de la création du fournisseur. Votre application enregistre et stocke l'horodatage de la préférence du sujet dans `dd_experimentation_opt_out_at`.

| Mode | Comportement lorsqu'un horodatage valide est présent |
| --- | --- |
| `ExperimentationOptOutMode.Disabled` | Ignorer l'attribut. Il s'agit de la valeur par défaut. |
| `ExperimentationOptOutMode.Immediate` | Exclure le sujet de toutes les allocations qui génèrent des logs d'exposition aux expérimentations, y compris les groupes témoins. |
| `ExperimentationOptOutMode.FutureExperimentsOnly` | Autoriser les allocations qui génèrent des logs d'exposition et qui ont été activées strictement avant l'horodatage. Ignorer les allocations activées à ce moment ou après, ou sans métadonnées d'activation. Les groupes témoins utilisent la même politique. |

Une allocation définit comment les règles de ciblage assignent les variantes d'indicateurs. L'exclusion s'applique aux variantes de contrôle et aux allocations d'expérience à 100 %, ainsi qu'aux autres variantes d'expérience. L'évaluation se poursuit via les allocations de fonctionnalités ordinaires dans leur ordre existant. Si aucune ne correspond, le SDK renvoie la valeur par défaut de l'application. Les allocations ignorées ne génèrent pas de logs d'exposition.

```javascript
import { DatadogProvider, ExperimentationOptOutMode } from '@datadog/openfeature-browser';
import { OpenFeature } from '@openfeature/web-sdk';

const provider = new DatadogProvider({
  applicationId: '<APPLICATION_ID>',
  clientToken: '<CLIENT_TOKEN>',
  site: '{{< region-param key="dd_site" code="true" >}}',
  env: '<ENV_NAME>',
  experimentationOptOutMode: ExperimentationOptOutMode.Immediate,
});

await OpenFeature.setProviderAndWait(provider, {
  targetingKey: 'user-123',
  // Use the subject's stored preference timestamp.
  dd_experimentation_opt_out_at: '2026-10-19T12:00:00Z',
});
```

Utilisez `ExperimentationOptOutMode.FutureExperimentsOnly` pour exclure les expériences en fonction de leur heure d'activation. Ce mode vérifie l'heure d'activation de l'allocation, et non l'historique d'inscription du sujet. Une allocation plus ancienne peut toujours assigner le sujet pour la première fois.

Fournissez un horodatage valide au format `YYYY-MM-DDTHH:mm:ss[.fraction]`, suivi de `Z` ou d'un décalage numérique tel que `-04:00`. Par exemple, `2026-10-19T12:00:00Z` et `2026-10-19T08:00:00-04:00` représentent le même instant. Les comparaisons conservent une précision à la nanoseconde ; les chiffres fractionnaires au-delà des nanosecondes sont tronqués. Les chaînes vides, les valeurs booléennes, `null`, les dates invalides et les horodatages sans fuseau horaire sont invalides.

Avec un mode activé, un horodatage invalide empêche les demandes d'affectation. Les évaluations d'indicateurs renvoient la valeur par défaut de l'application avec `INVALID_CONTEXT`.

Les deux modes activés s'appliquent immédiatement. Un horodatage futur ne planifie pas de changement de préférence. En mode `Immediate`, tout horodatage valide exclut immédiatement le sujet. En mode `FutureExperimentsOnly`, une date limite future autorise toujours les expériences activées avant cette date limite.

Pour mettre à jour la préférence, appelez `OpenFeature.setContext()` avec l'horodatage stocké et les autres attributs du sujet. Gardez `targetingKey` inchangé. Pour autoriser à nouveau l'expérimentation, supprimez l'attribut :

```javascript
const context = { ...OpenFeature.getContext() };
delete context.dd_experimentation_opt_out_at;
await OpenFeature.setContext(context);
```

Avec l'un ou l'autre mode activé, les changements de contexte suspendent les affectations précédentes jusqu'à l'arrivée d'affectations correspondantes. Cela s'applique également aux sujets sans horodatage de désinscription. Les évaluations renvoient la valeur par défaut de l'application avec `PROVIDER_NOT_READY` pendant l'attente, y compris après un échec d'actualisation. Le fournisseur rejette les réponses qui ne confirment pas la politique de désinscription demandée.

La désinscription d'Experimentation ne supprime pas la télémétrie d'évaluation des indicateurs. Activez la désinscription de l'évaluation des indicateurs séparément si les deux contrôles sont nécessaires. Un retrait immédiat peut modifier l'expérience d'un sujet pendant une expérience ; tenez-en compte lors de l'interprétation des résultats de l'expérience.

### Désinscription avec configuration gérée par l'application {#opt-out-with-application-managed-configuration}

`DatadogCoreProvider` accepte les deux contrôles et applique localement l'exclusion d'Experimentation à la configuration basée sur des règles. Les hooks d'évaluation Datadog et de suivi RUM respectent sa politique de télémétrie d'évaluation des indicateurs ; les hooks d'exposition restent activés.

Pour une configuration précalculée, transmettez le même `experimentationOptOutMode` à `fetchPrecomputedConfiguration` et au fournisseur. Transmettez le même contexte, y compris les attributs de désinscription, à la fonction de récupération et à OpenFeature. Votre application doit récupérer les affectations de remplacement lorsque le contexte change. La désinscription d'Experimentation avec une configuration précalculée nécessite une prise en charge côté serveur pour le mode sélectionné.

Voir [Évaluation basée sur les règles du navigateur][4] pour la configuration et la mise en place des hooks de suivi.

## Avancé : configuration gérée par l'application {#advanced-application-managed-configuration}

Utilisez `DatadogCoreProvider` de `@datadog/openfeature-browser/rules-based` dans le SDK 2.0.0 et les versions ultérieures uniquement lorsque votre application doit gérer la distribution de la configuration ou évaluer les règles localement lors des changements de contexte. Votre application fournit et actualise la configuration avec `setConfiguration()` et enregistre et gère explicitement tous les hooks de suivi.

Pour l'installation, les formats de configuration et le suivi optionnel, consultez [Évaluation basée sur les règles du navigateur][4]. Conservez `DatadogProvider` pour la configuration gérée décrite sur cette page.

## Remplacer les indicateurs dans votre navigateur {#override-flags-in-your-browser}

Pour parcourir les indicateurs de votre organisation et les remplacer localement pendant votre développement, intégrez le wrapper `DatadogDevtools` dans votre pile de fournisseurs et utilisez l'onglet **Feature Flags** dans l'[extension développeur du SDK Browser Datadog][3].

## Tests {#testing}

Vous pouvez effectuer des tests sur un environnement de test Datadog dédié avec le `DatadogProvider` réel, ou le remplacer par le `InMemoryProvider` d'OpenFeature pour contrôler directement les valeurs des indicateurs dans le code de test. Cette section présente l'approche en mémoire, qui permet de garder les tests hermétiques et hors ligne. `InMemoryProvider` est exporté directement depuis `@openfeature/web-sdk`, aucune dépendance supplémentaire n'est donc requise.

Contrairement au SDK côté serveur, le SDK Web évalue les indicateurs de manière synchrone après l'initialisation. Toujours `await` `setProviderAndWait` une fois dans `beforeEach` pour vous assurer que le fournisseur est prêt.

{{< code-block lang="javascript" >}}
import { beforeEach, afterAll, expect, test } from 'vitest';
import { OpenFeature, TypedInMemoryProvider } from '@openfeature/web-sdk';

const flags = {
  new_checkout_button: {
    variants: { on: true, off: false },
    defaultVariant: 'on',
    disabled: false,
  },
  ui_theme: {
    variants: { dark: 'dark', light: 'light' },
    defaultVariant: 'light',
    disabled: false,
  },
};

beforeEach(async () => {
  await OpenFeature.setProviderAndWait(new TypedInMemoryProvider(flags));
});

afterAll(async () => {
  await OpenFeature.close();
});

test('new checkout button is enabled by default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('new_checkout_button', false)).toBe(true);
});

test('missing flag returns default', () => {
  const client = OpenFeature.getClient();
  expect(client.getBooleanValue('does-not-exist', false)).toBe(false);
});
{{< /code-block >}}

La structure des indicateurs du SDK Web nécessite `variants`, `defaultVariant` et `disabled`. L'omission de l'un de ces éléments entraîne l'échec de la compilation TypeScript ; au moment de l'exécution, l'évaluation d'une clé de drapeau inconnue renvoie la valeur par défaut fournie. Privilégiez `TypedInMemoryProvider` à `InMemoryProvider` , obsolète, pour des configurations d'indicateurs vérifiées par type. Le même modèle de test fonctionne avec Jest + jsdom ; remplacez les importations `vitest` par `@jest/globals` et ajoutez `jest-environment-jsdom` à votre projet.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://openfeature.dev/
[2]: /fr/account_management/api-app-keys/#client-tokens
[3]: /fr/feature_flags/browser_developer_extension/
[4]: /fr/feature_flags/implementation_patterns/browser_rules_based_evaluation/
[5]: /fr/feature_flags/concepts/monthly_flag_configuration_requests/
[6]: /fr/feature_flags/implementation_patterns/browser_rules_based_evaluation/#getting-started
[7]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/
[8]: /fr/feature_flags/guide/proxy_sdk_traffic/

[9]: /fr/feature_flags/concepts/opt_out/