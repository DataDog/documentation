Les plugins de build Datadog s'intègrent à votre bundler JavaScript pour automatiser les tâches RUM courantes pendant votre processus de build. Ils sont disponibles pour webpack, Vite, esbuild, Rollup et Rspack.

Les plugins de build sont complémentaires au SDK RUM Browser. Vous devez encore configurer le SDK comme décrit dans [Configuration côté client du navigateur RUM][1].

## Installation {% #installation %}

Installez le package du plugin de build Datadog pour votre bundler:

{% tabs %}

{% tab label="Webpack" %}

```bash
npm install --save-dev @datadog/webpack-plugin
```

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Vite" %}

```bash
npm install --save-dev @datadog/vite-plugin
```

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```bash
npm install --save-dev @datadog/esbuild-plugin
```

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      // configuration
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```bash
npm install --save-dev @datadog/rollup-plugin
```

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% tab label="Rspack" %}

```bash
npm install --save-dev @datadog/rspack-plugin
```

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      // configuration
    }),
  ],
};
```

{% /tab %}

{% /tabs %}

## Configuration {% #configuration %}

Les options de configuration partagées suivantes s'appliquent à tous les plugins :

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `auth.apiKey` | Chaîne | Oui (Source Maps uniquement) | Aucune | Votre clé d'API Datadog. Peut également être défini avec la variable d'environnement `DATADOG_API_KEY`. |
| `auth.site` | Chaîne | Non | `datadoghq.com` | Votre site Datadog. Peut également être défini avec la variable d'environnement `DATADOG_SITE` ou `DD_SITE`. |
| `logLevel` | Chaîne | Non | `warn` | Niveau de verbosité des logs. L'une des valeurs suivantes : `debug`, `info`, `warn`, `error` ou `none`. |

L'exemple suivant montre la structure de configuration complète :

```javascript
datadogWebpackPlugin({
  auth: {
    apiKey: process.env.DATADOG_API_KEY,
    site: 'datadoghq.com',
  },
  logLevel: 'warn',
  // Source map uploads by debug ID (see Source maps below)
  sourcemaps: { /* ... */ },
  // Source map uploads by service and version (see Source maps below)
  errorTracking: {
    sourcemaps: { /* ... */ },
  },
  // RUM build-time features (see individual plugin sections below)
  rum: {
    privacy: { /* ... */ },
    sourceCodeContext: { /* ... */ },
  },
})
```

`sourcemaps` et `errorTracking.sourcemaps` sont mutuellement exclusifs : définissez-en un, en fonction de la méthode de correspondance que vous choisissez. Consultez [Maps source](#source-maps) pour plus de détails.

## Plugins disponibles {% #available-plugins %}

### Maps source {% #source-maps %}

Le plugin de build des maps source téléverse automatiquement les maps source JavaScript vers Datadog pendant le build, ce qui permet d'obtenir des traces de pile désobfusquées dans [Error Tracking][2] et [RUM][3]. Cela évite d'avoir à exécuter manuellement `datadog-ci sourcemaps upload` ou à configurer des pipelines CI/CD pour les téléchargements de maps source.

Le plugin s'intègre au processus de build, détecte tous les fichiers `.js` avec les fichiers maps source `.map` correspondants à partir de la sortie de build, et les télécharge vers Datadog avec les métadonnées git. Il peut associer les maps source aux événements par ID de débogage ou par service et version.

#### Prérequis pour les maps source {% #source-maps-prerequisites %}

- Une clé d'API Datadog, définie avec `auth.apiKey` ou la variable d'environnement `DATADOG_API_KEY`.
- Maps source activées dans la configuration de votre bundler. Le plugin télécharge les maps source mais ne les génère pas. Consultez [Téléverser des maps source JavaScript][4] pour savoir comment configurer la génération des maps source pour votre bundler.
- Pour les téléversements d'ID de débogage, activez l'injection d'ID de débogage dans le plugin de build, et utilisez le [SDK RUM Browser version 7.6.0][7] ou une version ultérieure, ou le [SDK Browser Logs version 7.10.0][8] ou une version ultérieure. Les versions antérieures du SDK n'envoient pas d'ID de débogage.
- Pour les téléchargements par service et version, initialisez le SDK RUM avec les paramètres `service` et `version` qui correspondent à la configuration du plugin.
- Le plugin de build Datadog installé et enregistré auprès de votre bundler. Voir [Installation](#installation).

#### Configuration des maps source {% #source-maps-configuration %}

Les variables d'environnement suivantes remplacent les valeurs de configuration :

- `DATADOG_SITE` ou `DD_SITE` : Remplace `auth.site` pour l'URL d'ingestion.
- `DATADOG_SOURCEMAP_INTAKE_URL` : Remplace directement l'URL d'ingestion complète.

Choisissez une méthode de correspondance pour le téléchargement des maps source : ID de débogage ou service et version. Ces méthodes de téléchargement sont mutuellement exclusives.

##### ID de débogage (recommandé) {% #debug-id-recommended %}

Les ID de débogage associent chaque bundle JavaScript à sa map source sans dépendre de l'URL du bundle, du service ou de la version. Utilisez cette méthode pour les nouvelles configurations.

La prise en charge des ID de débogage nécessite [Datadog Build Plugins version 3.3.0][6] ou ultérieure.

Configurez les options suivantes dans `sourcemaps` :

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `sourcemaps.debugId` | Booléen | Oui | Aucun | Définissez sur `true` pour injecter un ID de débogage dans chaque bundle JavaScript. |
| `sourcemaps.upload` | Booléen | Oui, pour téléverser | `false` | Définissez sur `true` pour téléverser les maps source pendant le build. Si omis, le plugin injecte uniquement les ID de débogage. |
| `sourcemaps.bailOnError` | Booléen | Non | `false` | Si `true`, le build échoue lorsqu'une erreur de téléversement d'une map source se produit. |
| `sourcemaps.dryRun` | Booléen | Non | `false` | Si `true`, le plugin exécute le processus de téléversement sans envoyer de données à Datadog. Utilisez cette option pour vérifier votre configuration. |
| `sourcemaps.maxConcurrency` | Nombre | Non | `20` | Nombre maximal de téléversements simultanés de maps source. |

Définissez `debugId` et `upload` sur `true` pour injecter des ID de débogage et télécharger des maps source pendant la build :

{% tabs %}

{% tab label="Webpack" %}

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% tab label="Vite" %}

```javascript
// vite.config.js
import { datadogVitePlugin } from '@datadog/vite-plugin';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    datadogVitePlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="esbuild" %}

```javascript
// esbuild.config.js
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
  plugins: [
    datadogEsbuildPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
});
```

{% /tab %}

{% tab label="Rollup" %}

```javascript
// rollup.config.js
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
  plugins: [
    datadogRollupPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% tab label="Rspack" %}

```javascript
// rspack.config.js
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
  plugins: [
    datadogRspackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      sourcemaps: {
        debugId: true,
        upload: true,
      },
    }),
  ],
};
```

{% /tab %}

{% /tabs %}

##### Service et version {% #service-and-version %}

Configurez l'objet `errorTracking.sourcemaps` pour télécharger des maps source en utilisant la correspondance de service et de version :

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `errorTracking.sourcemaps.service` | Chaîne | Oui | Aucun | Nom du service. Doit correspondre au paramètre d'initialisation `service` du SDK RUM. |
| `errorTracking.sourcemaps.releaseVersion` | Chaîne | Oui, sauf si `metadata.version` est défini | Aucun | Version de la publication. Doit correspondre au paramètre d'initialisation `version` du SDK RUM. |
| `errorTracking.sourcemaps.minifiedPathPrefix` | Chaîne | Oui | Aucun | URL ou préfixe de chemin relatif à la racine où vos fichiers JavaScript minifiés sont servis. Par exemple, `https://example.com/static/` ou `/static/`. |
| `errorTracking.sourcemaps.bailOnError` | Booléen | Non | `false` | Si `true`, la compilation échoue lorsqu'une erreur de téléversement d'une map source se produit. |
| `errorTracking.sourcemaps.dryRun` | Booléen | Non | `false` | Si `true`, le plugin exécute le processus de téléversement sans envoyer de données à Datadog. Utilisez cette option pour vérifier votre configuration. |
| `errorTracking.sourcemaps.maxConcurrency` | Nombre | Non | `20` | Nombre maximal de téléversements simultanés de maps source. |

```javascript
// webpack.config.js
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
        site: 'datadoghq.com', // Optional: defaults to datadoghq.com
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
    }),
  ],
};
```

{% alert %}
Cet exemple utilise webpack. L'objet de configuration est identique pour tous les bundlers pris en charge. Seuls le nom de l'importation et le nom de la fonction du plugin diffèrent. Consultez [Installation](#installation) pour obtenir les instructions d'installation de votre outil de regroupement.
{% /alert %}

Pour afficher également le code source en ligne dans les traces de pile d'Error Tracking, associez les téléversements de maps source du service et de la version au plugin [Source code context](#source-code-context).

### Plugin de confidentialité {% #privacy-plugin %}

Le plugin de confidentialité génère une liste d'autorisation de chaînes statiques sûres lors de la compilation. Lorsque le niveau de confidentialité `mask-unless-allowlisted` est activé, le SDK RUM Browser utilise cette liste d'autorisation pour démasquer automatiquement ces chaînes statiques. Le texte dynamique, tel que les entrées utilisateur ou les données client récupérées à partir d'une API, reste masqué par défaut. L'utilisation d'une liste d'autorisation offre à `mask-unless-allowlisted` des avantages similaires à ceux du niveau de confidentialité `mask`, tout en conservant le texte de l'interface utilisateur qui rend les noms d'action et Session Replay plus utiles.

#### Fonctionnement du plugin de confidentialité {% #how-the-privacy-plugin-works %}

1. Lors de la compilation, le plugin extrait les chaînes statiques des artefacts de l'application compilée, notamment les bundles et les maps source, pour générer une liste d'autorisation. Seuls les littéraux de chaîne figurent dans la liste d'autorisation ; les valeurs d'exécution ne sont jamais incluses.
2. À l'exécution, le SDK RUM Browser compare le texte candidat à la liste d'autorisation avant de l'utiliser dans les noms d'action ou Session Replay. Il maintient le texte correspondant lisible et remplace le texte inconnu par un espace réservé de masquage fixe.

Par exemple, une étiquette `Order value` statique peut rester lisible dans un nom d'action tel que `Click on Order value`. Une valeur propre à un client calculée à l'exécution, telle que `$142.75`, reste masquée sauf si elle figure dans la liste d'autorisation.

{% alert %}
Les dérogations aux paramètres de confidentialité au niveau des éléments (par exemple, `data-dd-privacy="mask"`) restent prioritaires sur la liste d'autorisation générée lors de la compilation.
{% /alert %}

#### Prérequis du plugin de confidentialité {% #privacy-plugin-prerequisites %}

- RUM Browser SDK v7 ou version ultérieure.
- Le plugin de build Datadog installé et enregistré auprès de votre bundler. Voir [Installation](#installation).

Le suivi des actions ne prend pas en compte les niveaux de confidentialité lorsque l'option de configuration du SDK `enablePrivacyForActionName: false` est définie. Supprimez cette option pour permettre au plugin de confidentialité d'affecter les noms d'action. Voir [Suivi des actions utilisateur][5].

#### Configurer le SDK Browser {% #configure-the-browser-sdk %}

Définissez `defaultPrivacyLevel` sur `mask-unless-allowlisted` pour appliquer à l'ensemble de l'application la liste d'autorisation générée lors de la compilation. Le niveau de confidentialité `mask-unless-allowlisted` nécessite le RUM Browser SDK v7 ou version ultérieure.

```javascript
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  applicationId: '<DATADOG_APPLICATION_ID>',
  clientToken: '<DATADOG_CLIENT_TOKEN>',
  site: '<DATADOG_SITE>',
  defaultPrivacyLevel: 'mask-unless-allowlisted',
});
```

Pour appliquer `mask-unless-allowlisted` à une partie de l'application, définissez `data-dd-privacy="mask-unless-allowlisted"` sur l'élément HTML concerné. Voir [Options de confidentialité de Session Replay][9] pour en savoir plus sur les remplacements de confidentialité au niveau des éléments.

#### Configurer le plugin de build {% #configure-the-build-plugin %}

Activez le plugin de confidentialité en ajoutant un objet `rum.privacy` à vos options de plugin de build. Utilisez `include` et `exclude` pour contrôler les fichiers source que le plugin traite lors de la génération de la liste d'autorisation :

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `rum.privacy.include` | Tableau de RegExp ou de String | Non | Fichiers JS/TS (.js, .ts, .jsx, .tsx, .mjs, .cjs et variantes) | Modèles de fichiers à traiter lors de la génération de la liste d'autorisation. |
| `rum.privacy.exclude` | Tableau de RegExp ou de String | Non | `node_modules`, `.preval.` fichiers | Modèles de fichiers à ignorer. |

#### Exemples {% #examples %}

Activez le plugin de confidentialité avec les paramètres par défaut (traite les fichiers JS/TS et exclut les fichiers `node_modules` et `.preval.`) :

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {},
      },
    }),
  ],
};
```

Pour personnaliser les fichiers que le plugin traite, définissez les modèles `include` et `exclude` :

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      rum: {
        privacy: {
          include: [/\.jsx?$/, /\.tsx?$/],
          exclude: [/\/node_modules\//, /\/test\//],
        },
      },
    }),
  ],
};
```

{% alert %}
Ces exemples utilisent webpack. L'objet de configuration est identique pour tous les bundlers pris en charge. Consultez [Installation](#installation) pour les instructions d'installation.
{% /alert %}

### Contexte du code source {% #source-code-context %}

Lors de la consultation des erreurs dans [Error Tracking][2], Datadog peut afficher les lignes de code source entourant chaque entrée de la trace de pile. Le plugin de build Contexte du code source active cette fonctionnalité en injectant un petit extrait d'exécution dans votre bundle qui associe les traces de pile à vos métadonnées `service` et `version`.

Au moment de la compilation, le plugin injecte un extrait qui écrit les métadonnées dans `window.DD_SOURCE_CODE_CONTEXT`. Au moment de l'exécution, le SDK RUM lit `window.DD_SOURCE_CODE_CONTEXT` pour taguer les erreurs avec le service et la version appropriés pour la résolution du code source. Cela fonctionne avec les [source maps importées][4] : les source maps fournissent le mappage des fichiers, et `window.DD_SOURCE_CODE_CONTEXT` fournit l'association au service et à la version.

#### Prérequis du contexte du code source {% #source-code-context-prerequisites %}

- Source maps importées dans Datadog, soit via le plugin de build [Source Maps](#source-maps), soit [manuellement][4].
- Le SDK RUM initialisé avec les paramètres `service` et `version` correspondants.
- Le plugin de build Datadog installé et enregistré auprès de votre bundler. Consultez [Installation](#installation).

#### Configuration du contexte du code source {% #source-code-context-configuration %}

Configurez l'objet `rum.sourceCodeContext` dans les options de votre plugin de build :

| Paramètre | Type | Requis | Par défaut | Description |
|-----------|------|----------|---------|-------------|
| `rum.sourceCodeContext.service` | Chaîne | Oui | Aucun | Nom du service. Doit correspondre au paramètre d'initialisation `service` du SDK RUM. |
| `rum.sourceCodeContext.version` | Chaîne | Non | Aucun | Version de publication. Si elle est omise, le contexte du code source n'est pas associé à une version spécifique. Si elle est définie, elle doit correspondre au paramètre d'initialisation `version` du SDK RUM. |

#### Exemple de contexte du code source {% #source-code-context-example %}

L'exemple suivant montre le contexte du code source combiné avec des source maps, une association courante :

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
  plugins: [
    datadogWebpackPlugin({
      auth: {
        apiKey: process.env.DATADOG_API_KEY,
      },
      errorTracking: {
        sourcemaps: {
          service: 'my-application',
          releaseVersion: '1.0.0',
          minifiedPathPrefix: 'https://example.com/static/',
        },
      },
      rum: {
        sourceCodeContext: {
          service: 'my-application',
          version: '1.0.0',
        },
      },
    }),
  ],
};
```

{% alert %}
Cet exemple utilise webpack. L'objet de configuration est identique pour tous les bundlers pris en charge. Consultez [Installation](#installation) pour obtenir les instructions d'installation pour votre bundler.
{% /alert %}

## Intégrations de frameworks et de plateformes {% #framework-and-platform-integrations %}

Datadog fournit également des intégrations pour les frameworks et plateformes frontend. Chaque page d'intégration explique comment la configurer avec le SDK RUM Browser :

- [React](/integrations/rum-react/)
- [Next.js](/integrations/rum-next-plugin/)
- [Angular](/integrations/rum-angular/)
- [Vue](/integrations/rum-vue/)
- [Nuxt](/integrations/rum-nuxt-plugin/)
- [Salesforce Lightning Web Components](/integrations/rum-salesforce-lwc/)
- [Shopify](/real_user_monitoring/guide/enable-rum-shopify-store/)

[1]: /fr/real_user_monitoring/setup/install/?platform=browser
[2]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[3]: /fr/real_user_monitoring/
[4]: /fr/real_user_monitoring/guide/upload-javascript-source-maps
[5]: /fr/real_user_monitoring/setup/enable_rum/track_user_interactions/?platform=browser
[6]: https://github.com/DataDog/build-plugins/releases/tag/v3.3.0
[7]: https://github.com/DataDog/browser-sdk/releases/tag/v7.6.0
[8]: https://github.com/DataDog/browser-sdk/releases/tag/v7.10.0
[9]: /fr/session_replay/privacy_options/#override-an-html-element
