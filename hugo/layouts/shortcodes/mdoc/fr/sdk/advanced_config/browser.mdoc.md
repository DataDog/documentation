<!--
Pages using this partial must declare these filters:

content_filters:
  - trait_id: lib_src
    option_group_id: rum_browser_sdk_source_options
  - trait_id: rum_browser_sdk_version
    option_group_id: rum_browser_sdk_version_for_advanced_config_options
-->

## Paramètres d'initialisation {% #initialization-parameters %}

Pour obtenir la liste complète des paramètres d'initialisation du SDK Browser, consultez la [référence de l'API du SDK Browser](https://datadoghq.dev/browser-sdk/interfaces/_datadog_browser-rum.RumInitConfiguration.html).

## Micro-frontend {% #micro-frontend %}

Le SDK RUM Browser prend en charge les architectures micro-frontend en attribuant les événements à des micro-frontends spécifiques à l'aide des attributs `service` et `version`. Une instance unique du SDK RUM s'exécute au niveau du shell. Les événements sont segmentés par `service` et `version` afin que les équipes puissent filtrer les dashboards, définir des alertes et suivre les performances par micro-frontend.

Datadog propose deux approches pour attribuer les événements RUM aux micro-frontends :

1. **Attribution automatique** : utilise un plugin de build qui injecte le contexte du code source, éliminant le parsing manuel des traces de pile
2. **Attribution manuelle** : utilise le callback `beforeSend` pour analyser les traces de pile et extraire les informations de service

### Attribution automatique du service et de la version {% #automatic-service-and-version-attribution %}

Cette approche utilise un plugin de build pour injecter le contexte du code source dans vos bundles, que le SDK RUM lit automatiquement pour enrichir les événements avec les valeurs `service` et `version` appropriées.

#### Prérequis et configurations prises en charge {% #prerequisites-and-supported-setups %}

-   **Bundles séparés** : Chaque micro-frontend possède son propre bundle avec des chemins de fichiers distincts, par exemple en utilisant [module federation][21].
-   **Bundler pris en charge** : Utilisez un bundler [pris en charge par les plugins de build Datadog][22].
-   **SDK Browser** : SDK Browser version v6.30.1 ou supérieure.

#### Guide de configuration {% #setup-guide %}

**Étape 1 - Configurer le [plugin de build][23] pour chaque micro-frontend**

Dans la configuration de build de chaque micro-frontend, activez l'injection du contexte du code source :

{% tabs %}
{% tab label="Webpack" %}

```javascript
const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

module.exports = {
    plugins: [
        new datadogWebpackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Vite" %}

```javascript
import { datadogVitePlugin } from '@datadog/vite-plugin';

export default {
    plugins: [
        datadogVitePlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="esbuild" %}

```javascript
const { datadogEsbuildPlugin } = require('@datadog/esbuild-plugin');

require('esbuild').build({
    plugins: [
        datadogEsbuildPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
});
```
{% /tab %}

{% tab label="Rollup" %}

```javascript
import { datadogRollupPlugin } from '@datadog/rollup-plugin';

export default {
    plugins: [
        datadogRollupPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}

{% tab label="Rspack" %}

```javascript
const { datadogRspackPlugin } = require('@datadog/rspack-plugin');

module.exports = {
    plugins: [
        new datadogRspackPlugin({
            rum: {
                enable: true,
                sourceCodeContext: {
                    service: 'foo-microfrontend',
                    version: process.env.APP_VERSION || '1.0.0'
                }
            }
        })
    ]
};
```
{% /tab %}
{% /tabs %}

**Étape 2 - Configurer le SDK Browser au niveau du shell**

[Configurez Browser Monitoring][4] dans votre application shell (point d'entrée principal). Le SDK Browser enrichit automatiquement les événements RUM (erreurs, actions personnalisées, ressources XHR/Fetch, tâches longues, indicateurs vitaux) avec `service` et `version` à partir de la carte de contexte.

{% alert level="warning" %}
Les événements qui ne correspondent à aucun micro-frontend se voient attribuer par défaut le service et la version du shell.
{% /alert %}

**Étape 3 - [Explorer les données des micro-frontends dans Datadog](#explore-micro-frontend-data-in-datadog)**

<!-- Version must meet 5.22 -->
{% if semverIsAtLeast($rum_browser_sdk_version, "5.22") %}

### Attribution manuelle du service et de la version {% #manual-service-and-version-attribution %}

Dans la propriété `beforeSend`, vous pouvez remplacer les propriétés de service et de version. Pour vous aider à identifier l'origine de l'événement, utilisez la propriété `context.handlingStack`.
<!-- NPM -->
{% if equals($lib_src, "npm") %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

datadogRum.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

<!-- CDN async -->
{% if equals($lib_src, "cdn_async") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM.onReady(function() {
    window.DD_RUM.init({
        ...,
        beforeSend: (event, context) => {
            const stack = context?.handlingStack || event?.error?.stack;
            const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

            if (service && version) {
                event.service = service;
                event.version = version;
            }

            return true;
        },
    });
});
```
{% /if %}

<!-- CDN sync -->
{% if equals($lib_src, "cdn_sync") %}

```javascript
const SERVICE_REGEX = /some-pathname\/(?<service>\w+)\/(?<version>\w+)\//;

window.DD_RUM && window.DD_RUM.init({
    ...,
    beforeSend: (event, context) => {
        const stack = context?.handlingStack || event?.error?.stack;
        const { service, version } = stack?.match(SERVICE_REGEX)?.groups;

        if (service && version) {
          event.service = service;
          event.version = version;
        }

        return true;
    },
});
```
{% /if %}

L'expression régulière doit correspondre à la structure du chemin de fichier de votre application. Ajustez le modèle pour extraire le service et la version de vos URL de bundle. Toute requête dans l'explorateur RUM peut utiliser l'attribut de service pour filtrer les événements.
<!-- ends  5.22 -->

{% /if %}

### Limitations {% #limitations %}

#### Événements sans origine attribuée {% #events-without-an-attributed-origin %}

Certains événements ne peuvent pas être attribués à une origine car ils n'ont pas de pile de traitement associée :

-   Événements d'action collectés automatiquement
-   Événements de ressource autres que XHR et Fetch
-   Événements de vue collectés automatiquement
-   Violations CORS et CSP

#### Résolution des maps source entre les micro-frontends {% #source-map-resolution-across-micro-frontends %}

Lorsqu'une trace de pile contient des frames provenant de plusieurs micro-frontends, l'événement reçoit un `service` et un `version` uniques provenant de la frame la plus haute (là où l'erreur a été générée). Les maps source sont résolues pour l'événement sous ce service unique, donc les frames provenant d'autres micro-frontends restent minifiées, même lorsque leurs maps source ont été correctement téléversées sous leur propre `service`.

Pour déterminer les maps source de quel micro-frontend utiliser, utilisez l'approche [d'attribution manuelle](#manual-service-and-version-attribution) avec `beforeSend` pour définir `event.service` et `event.version`. Seules les frames appartenant au micro-frontend choisi sont déminifiées.

### Explorer les données des micro-frontends dans Datadog {% #explore-micro-frontend-data-in-datadog %}

Après la configuration, les `service` et `version` sur les événements RUM identifient quel micro-frontend a généré chaque événement. Utilisez ces attributs à plusieurs endroits dans Datadog :

-   {% ui %}Panneaux latéraux{% /ui %} : Les attributs `service` et `version` apparaissent dans les panneaux latéraux de session, de vue, d'erreur, de ressource, d'action et de tâche longue dans l'explorateur RUM.
-   {% ui %}RUM Summary dashboard{% /ui %} : Utilisez les `service` et `version` pour filtrer les métriques de performance d'un micro-frontend spécifique dans le RUM Summary dashboard.
-   {% ui %}Dashboards personnalisés{% /ui %} : Créez des dashboards en utilisant les `service` et `version` pour surveiller chaque micro-frontend indépendamment.

Les tags `service` et `version` représentant chaque micro-frontend peuvent également être trouvés dans les métriques [RUM without Limits][24] suivantes :

- `rum.measure.error`
- `rum.measure.operation`
- `rum.measure.operation.duration`

## Enrichir les données RUM {% #enrich-rum-data %}

Pour ajouter du contexte, suivre les utilisateurs et les comptes, et modifier ou supprimer des événements RUM, consultez [Enrichir les données RUM](/real_user_monitoring/enrich_rum_data/).

[4]: /fr/real_user_monitoring/setup/install/?platform=browser
[21]: https://module-federation.io/
[22]: https://github.com/DataDog/build-plugins?tab=readme-ov-file#usage
[23]: https://github.com/DataDog/build-plugins
[24]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/
