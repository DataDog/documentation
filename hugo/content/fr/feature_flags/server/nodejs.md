---
description: Configurez les Datadog Feature Flags pour les applications Node.js.
further_reading:
- link: /feature_flags/server/
  tag: Documentation
  text: Feature Flags côté serveur
- link: /tracing/trace_collection/dd_libraries/nodejs/
  tag: Documentation
  text: Traçage Node.js
- link: /tracing/
  tag: Documentation
  text: Découvrez Application Performance Monitoring (APM)
- link: /feature_flags/guide/server_flag_evaluation_metrics/
  tag: Guide
  text: Configurer les métriques d'évaluation des Feature Flags côté serveur
- link: /feature_flags/guide/apm_trace_enrichment/
  tag: Guide
  text: Configurer l'enrichissement des traces APM pour les Feature Flags
- link: /feature_flags/concepts/flag_graphs/
  tag: Concept
  text: Graphiques des Feature Flags
- link: /feature_flags/concepts/configuration_sources/
  tag: Concept
  text: Sources de configuration des SDK côté serveur
title: Feature Flags Node.js
---
## Présentation {#overview}

Le SDK Node.js de Datadog reçoit la configuration des flags directement depuis Datadog par défaut et évalue les flags localement. Aucun Datadog Agent n'est requis. Le fournisseur implémente [OpenFeature][2].

## Mise en route {#getting-started}

Utilisez Node.js 22 ou une version ultérieure et `dd-trace` 6.24.0 ou une version ultérieure. Créez un flag booléen nommé `my-flag`. Activez son canal de distribution **Server** et activez le flag dans l'environnement cible.

Installez les SDK :

```bash
npm install dd-trace@^6.24.0 @openfeature/server-sdk@~1.23.0
```

Définissez la clé d'API de l'application et l'environnement de flag avant le démarrage :

```bash
export DD_API_KEY='<DATADOG_API_KEY>'
export DD_ENV='<YOUR_ENVIRONMENT>'
```

Si votre organisation utilise un site autre que `datadoghq.com`, définissez `DD_SITE`. Pour le site sélectionné, utilisez {{< region-param key="dd_site" code="true" >}}.

Enregistrez le fournisseur et évaluez le flag :

```javascript
import tracer from 'dd-trace';
import { OpenFeature } from '@openfeature/server-sdk';

tracer.init();
await OpenFeature.setProviderAndWait(tracer.openfeature);
const enabled = await OpenFeature.getClient().getBooleanValue(
  'my-flag', false, { targetingKey: 'user-123' }
);
console.log(enabled);
```

Exécutez cet exemple en tant que module ES, tel que `app.mjs`. En CommonJS, placez le code d'initialisation dans une fonction asynchrone.

L'accès à `tracer.openfeature` démarre l'interrogation de la configuration. Aucune activation des Feature Flags ni aucun paramètre de source n'est requis pour une nouvelle configuration. Pour une configuration d'Agent existante, suivez [Migrer une configuration Remote Configuration existante][8].

## Options d'initialisation {#initialization-options}

`setProviderAndWait` attend la configuration initiale. Si l'initialisation échoue, gérez l'erreur ou laissez le démarrage de l'application échouer. Les évaluations renvoient les valeurs par défaut fournies par l'appelant jusqu'à ce que la configuration arrive.

### Accepter les valeurs par défaut avant l'initialisation {#accepting-default-values-before-initialization}

Lorsque la réactivité pendant le démarrage est plus importante que le renvoi de valeurs réelles pour les premières requêtes, vous pouvez appeler `setProvider` sans attendre l'initialisation. `setProvider` est synchrone, le client renvoie donc des valeurs par défaut jusqu'à ce que la source de configuration sélectionnée se charge en arrière-plan.

```javascript
OpenFeature.setProvider(tracer.openfeature);
const client = OpenFeature.getClient();

app.get('/my-endpoint', async (req, res) => {

  const flagKey = 'my-flag';
  const defaultValue = false;
  const evaluationContext = {
    targetingKey: req.session?.userID ?? 'unknown', // targetingKey is required context
    companyID: req.session?.companyID
  };

  // Note: evaluations are synchronous, but return a Promise type
  //       to follow the OpenFeature provider specifications
  const value = await client.getBooleanValue(flagKey, defaultValue, evaluationContext);

  if (value) {
    res.send('feature enabled!');
  } else {
    res.send('feature disabled!');
  }

});
```

### Attendre l'initialisation du fournisseur {#waiting-for-provider-initialization}

Lorsque vous souhaitez que le serveur commence à écouter immédiatement tout en effectuant l'évaluation par rapport à des données de configuration réelles, vous pouvez différer l'attente au moment de la requête. Stockez la promesse d'initialisation, puis attendez-la dans chaque gestionnaire de requêtes avant d'évaluer les flags. Les requêtes qui arrivent avant la fin de l'initialisation attendent qu'elle se termine.

```javascript
// Attach the catch once, at creation. This logs a failed initialization a
// single time and keeps the shared promise from rejecting on every request;
// evaluations return default values until the provider receives its first
// configuration.
const initializationPromise = OpenFeature.setProviderAndWait(tracer.openfeature)
  .catch((err) => {
    console.error('Datadog feature flag provider failed to initialize', err);
  });
const client = OpenFeature.getClient();

app.get('/my-endpoint', async (req, res) => {

  const flagKey = 'my-flag';
  const defaultValue = false;
  const evaluationContext = {
    targetingKey: req.session?.userID ?? 'unknown', // targetingKey is required context
    companyID: req.session?.companyID
  };

  // Wait for initialization if necessary. The promise is already handled
  // above, so awaiting it here never throws, even if initialization failed.
  await initializationPromise;

  // Note: evaluations are synchronous, but return a Promise type
  //       to follow the OpenFeature provider specifications
  const value = await client.getBooleanValue(flagKey, defaultValue, evaluationContext);

  if (value) {
    res.send('feature enabled!');
  } else {
    res.send('feature disabled!');
  }

});
```

## Définir le contexte d'évaluation {#set-the-evaluation-context}

Utilisez un contexte d'évaluation pour identifier l'utilisateur ou l'entité pour le ciblage des flags. Transmettez le contexte à une méthode client, ou définissez un contexte partagé avec `OpenFeature.setContext`.

<div class="alert alert-warning">Datadog Feature Flags nécessite que les attributs du contexte d'évaluation soient des valeurs primitives plates : chaînes de caractères, nombres et booléens. Ne transmettez pas d'objets ou de tableaux imbriqués ; ils ne sont pas pris en charge et peuvent entraîner la perte des données d'exposition.</div>

## Évaluer les Feature Flags {#evaluate-flags}

Après avoir créé le client `OpenFeature` dans [Prise en main](#getting-started), évaluez les flags dans toute l'application. L'évaluation des Feature Flags utilise des données mises en cache localement, de sorte qu'aucune requête réseau n'est effectuée lors de leur évaluation.

Chaque indicateur est identifié par une _key_ (une chaîne unique) et peut être évalué avec un _typed getter_ qui renvoie une valeur du type attendu. Si le Feature Flag n'existe pas ou ne peut pas être évalué, le SDK renvoie la valeur par défaut fournie.

### Feature Flags booléens {#boolean-flags}

Utilisez `getBooleanValue()` pour les indicateurs qui représentent des conditions activé/désactivé ou vrai/faux. Définissez éventuellement le contexte pour des règles de ciblage spécifiques.

```javascript
const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID
};

const isNewCheckoutEnabled = await client.getBooleanValue(
    'new-checkout-flow', // flag key
    false, // default value
    evaluationContext, // context
);

if (isNewCheckoutEnabled) {
    showNewCheckoutFlow();
} else {
    showLegacyCheckout();
}
```

### Feature Flags de chaîne {#string-flags}

Utilisez `getStringValue()` pour les indicateurs qui permettent de choisir entre plusieurs variantes ou chaînes de configuration. Par exemple :

```javascript
const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID
};

const searchAlgorithm = await client.getStringValue(
  'search-algorithm', // flag key
  'basic', // default value
  evaluationContext,
);

switch (searchAlgorithm) {
  case 'basic':
      return basicSearch(query);
  case 'fuzzy':
      return fuzzySearch(query);
  case 'semantic':
      return semanticSearch(query);
  default:
      return basicSearch(query);
}
```

### Indicateurs numériques {#number-flags}

Pour les indicateurs numériques, utilisez `getNumberValue()`. Ceci est approprié lorsqu'une fonctionnalité dépend d'un paramètre numérique tel qu'une limite, un pourcentage ou un multiplicateur :

```javascript
const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID,
};

const maxItems = await client.getNumberValue(
    'max-cart-items', // flag key
    20, // default value
    evaluationContext,
);

const priceMultiplier = await client.getNumberValue(
    'pricing-multiplier', // flag key
    1.3, // default value
    evaluationContext,
);
```

### Indicateurs d'objet {#object-flags}

Pour les données JSON structurées, utilisez `getObjectValue()`. Cette méthode renvoie un `object`, qui peut représenter des primitives, des tableaux ou des dictionnaires. Les indicateurs d'objet sont utiles lorsque plusieurs propriétés doivent être fournies ensemble.

```javascript
const defaultConfig = {
  color: '#00A3FF',
  fontSize: 14,
};

const evaluationContext = {
  targetingKey: req.session?.userID ?? 'unknown',
  companyID: req.session?.companyID,
};

const config = await client.getObjectValue('ui-config', defaultConfig, evaluationContext);
```

### Détails de l'évaluation des Feature Flags {#flag-evaluation-details}

Lorsque vous avez besoin de plus que la simple valeur de l'indicateur, utilisez les fonctions `get<Type>Details`. Ces méthodes renvoient à la fois la valeur évaluée et les métadonnées expliquant l'évaluation :

* `getBooleanDetails() -> Promise<EvaluationDetails<boolean>>`
* `getStringDetails() -> Promise<EvaluationDetails<string>>`
* `getNumberDetails() -> Promise<EvaluationDetails<number>>`
* `getObjectDetails() -> Promise<EvaluationDetails<JsonValue>>`

Par exemple :

```javascript
const details = await client.getStringDetails('paywall-layout', 'control', evaluationContext);

console.log(details.value);        // Evaluated value (for example: "A", "B", or "control")
console.log(details.variant);      // Variant name, if applicable
console.log(details.reason);       // Description of why this value was chosen (for example: "TARGETING_MATCH")
console.log(details.errorCode);    // The error that occurred during evaluation, if any
console.log(details.errorMessage); // A more detailed message of the error that occurred, if any
console.log(details.flagMetadata); // Additional information about the evaluation
```

## Enregistrer les expositions dans votre propre magasin de données {#record-exposures-in-your-own-data-store}

Utilisez `ExposureHook` depuis `dd-trace/openfeature/exposure-hook` pour enregistrer les expositions dans vos propres logs, votre entrepôt de données ou votre pipeline d'analyse. Il appelle votre code après chaque évaluation de flag avec la même décision d'exposition que celle utilisée par le fournisseur pour Datadog. Pour arrêter d'envoyer des expositions à Datadog, définissez `DD_FEATURE_FLAGS_EXPOSURES_DATADOG_LOGGING_ENABLED=false`. Consultez [Enregistrer les expositions des Feature Flags dans votre propre magasin de données][13] pour connaître les exigences minimales du SDK et obtenir d'autres détails.

## Configuration avancée {#advanced-configuration}

Utilisez [Server SDK Configuration Sources][6] comme référence canonique pour la sélection de la source et les paramètres opérationnels :

- [Configurer la livraison agentless][9], y compris l'interrogation, le délai d'expiration de la requête et les paramètres d'endpoints
- [Utiliser un endpoint agentless personnalisé][7] pour les tests avancés, le développement local ou un proxy géré par l'opérateur
- [Utiliser la distribution par Agent][10] pour recevoir la configuration via Remote Configuration
- [Démarrer l'Agent avant l'application][12] lorsque vous utilisez la distribution par Agent
- [Migrer une Remote Configuration existante][8] et supprimer le paramètre obsolète `DD_EXPERIMENTAL_FLAGGING_PROVIDER_ENABLED`

Avec la distribution sans agent, Node.js utilise un relais de télémétrie local compatible lorsqu'il est disponible. Il envoie directement les événements d'exposition aux expériences lorsqu'aucun relais compatible n'est disponible. Pour les environnements serverless sans agent, vous pouvez utiliser [`serverless-init`][11] comme relais de télémétrie local.

La métrique `feature_flag.evaluations` utilise la configuration OTLP distincte dans le guide [Métriques d'évaluation des flags côté serveur][4]. Cela nécessite un agent pris en charge ou un récepteur de télémétrie serverless. Pour plus d'informations sur les graphiques disponibles, consultez [Graphiques des Feature Flags][5].

## Événements d'évaluation et confidentialité {#evaluation-events-and-privacy}

Avec `dd-trace` 6.20.0 ou une version ultérieure de la branche 6.x, le fournisseur envoie par défaut des événements agrégés d'évaluation des flags. Pour la branche 5.x, utilisez la version 5.131.0 ou une version ultérieure. En mode sans agent, il utilise un relais local ou une solution de repli directe. Définissez `DD_FLAGGING_EVALUATION_COUNTS_ENABLED=false` pour désactiver uniquement ces événements. Consultez [Événements d'évaluation côté serveur et confidentialité][14] pour le hachage de la clé de ciblage, la collecte de contexte et les exigences de mise en bundle pour Node.js.

## Tests {#testing}

Vous pouvez effectuer des tests sur un environnement de test Datadog dédié avec le fournisseur `tracer.openfeature` réel, ou le remplacer par `TypedInMemoryProvider` d'OpenFeature pour contrôler directement les valeurs des flags dans le code de test. Cette section présente l'approche en mémoire, qui permet de garder les tests hermétiques et hors ligne. `TypedInMemoryProvider` est fourni avec `@openfeature/server-sdk`, donc aucune dépendance supplémentaire n'est requise.

Lorsque vous utilisez le fournisseur en mémoire, n'appelez pas `tracer.init()` et ne définissez pas `tracer.openfeature` comme fournisseur — c'est le comportement qui est remplacé.

L'API OpenFeature est un singleton par processus Node.js. Réinitialisez-le dans `afterAll` avec `OpenFeature.close()` ou `OpenFeature.clearProviders()` pour éviter que l'état d'un fichier de test ne se propage au suivant.

```javascript
// flags.test.js
import { beforeAll, beforeEach, afterAll, expect, test } from 'vitest';
import { OpenFeature, TypedInMemoryProvider } from '@openfeature/server-sdk';

const flags = {
  'new-checkout-flow': {
    variants: { on: true, off: false },
    defaultVariant: 'off',
    disabled: false,
    contextEvaluator: (ctx) => (ctx.companyID === 'beta-co' ? 'on' : 'off'),
  },
};

let provider;

beforeAll(async () => {
  provider = new TypedInMemoryProvider(flags);
  await OpenFeature.setProviderAndWait(provider);
});

beforeEach(() => {
  // Reset flag state between tests to prevent cross-test pollution.
  provider.putConfiguration(flags);
});

afterAll(async () => {
  await OpenFeature.close();
});

test('beta company sees new checkout', async () => {
  const client = OpenFeature.getClient();
  const value = await client.getBooleanValue('new-checkout-flow', false, {
    targetingKey: 'user-1',
    companyID: 'beta-co',
  });
  expect(value).toBe(true);
});

test('non-beta company falls back to default', async () => {
  const client = OpenFeature.getClient();
  const details = await client.getBooleanDetails('new-checkout-flow', false, {
    targetingKey: 'user-2',
    companyID: 'acme',
  });
  expect(details.value).toBe(false);
  expect(details.variant).toBe('off');
});
```

L'extrait ci-dessus utilise Vitest pour sa prise en charge ESM de premier ordre. Le même modèle fonctionne avec Jest ; les utilisateurs de Jest peuvent avoir besoin de `--experimental-vm-modules` si leur projet est en ESM. L'exportation non générique `InMemoryProvider` est obsolète — préférez `TypedInMemoryProvider`.

## Pour aller plus loin {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: /fr/tracing/trace_collection/automatic_instrumentation/dd_libraries/nodejs/
[2]: https://openfeature.dev/
[3]: /fr/account_management/api-app-keys/#api-keys
[4]: /fr/feature_flags/guide/server_flag_evaluation_metrics/
[5]: /fr/feature_flags/concepts/flag_graphs/
[6]: /fr/feature_flags/concepts/configuration_sources/
[7]: /fr/feature_flags/concepts/configuration_sources/#use-a-custom-agentless-endpoint
[8]: /fr/feature_flags/concepts/configuration_sources/#migrate-an-existing-remote-configuration-setup
[9]: /fr/feature_flags/concepts/configuration_sources/#configure-agentless-delivery
[10]: /fr/feature_flags/concepts/configuration_sources/#use-agent-remote-configuration
[11]: /fr/feature_flags/implementation_patterns/serverless/#send-feature-flag-telemetry
[12]: /fr/feature_flags/concepts/configuration_sources/#agent-availability
[13]: /fr/feature_flags/guide/record_exposures_in_your_own_data_store/
[14]: /fr/feature_flags/guide/server_evaluation_events/