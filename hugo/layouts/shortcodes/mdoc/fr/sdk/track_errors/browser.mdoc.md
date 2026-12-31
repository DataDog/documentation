Le SDK Browser collecte les erreurs frontend, y compris le message d'erreur et la trace de pile lorsqu'ils sont disponibles. Pour le tri et la gestion de ces erreurs dans le produit Error Tracking, consultez [Browser Error Tracking][1].

Lorsque le SDK Browser collecte une erreur :

* L'erreur est capturée en tant qu'[événement d'erreur][2] dans RUM.
* Les [Retention Filters][3] qui ciblent les sessions contenant un événement d'erreur conservent la session actuelle.
* Les [métriques RUM][4] `rum.measure.error`, `rum.measure.session.error` et `rum.measure.view.error_free` sont mises à jour, que la session soit conservée ou non.
* L'erreur est capturée dans [Error Tracking][5].

Les [règles Error Tracking][6] ne s'appliquent pas aux _événements d'erreur_, et RUM enregistre toujours les événements d'erreur qui correspondent aux [problèmes ignorés et exclus][7] dans Error Tracking. Pour empêcher l'enregistrement d'erreurs en tant qu'événements d'erreur, rejetez-les avant qu'elles ne soient envoyées à Datadog [à l'aide du rappel `beforeSend`][8].

## Signalement automatique d'erreurs {% #automated-error-reporting %}

Une fois RUM activé, le SDK Browser capture automatiquement les erreurs JavaScript non gérées, les rejets de promesses non gérés et les erreurs signalées (telles que les violations CSP et les dépréciations).

### Sources d'erreur {% #error-sources %}

Les erreurs frontend proviennent de plusieurs sources différentes :

- **agent** : De l'exécution du SDK
- **console** : Des appels d'API `console.error()`
- **custom** : Envoyé avec l'[`addError`API](#manual-error-reporting)
- **report** : De l'API `ReportingObserver`
- **source** : Des exceptions non gérées ou des rejets de promesse non gérés dans le code source

Pour les attributs collectés pour les erreurs, consultez [Data Collected][9].

### Configurer le suivi des erreurs WebAssembly {% #configure-webassembly-error-tracking %}

Pour suivre les erreurs WebAssembly (WASM), installez le plugin WASM du SDK Browser. Utilisez la même version pour le plugin et le SDK RUM Browser :

```shell
npm install --save-exact \
  @datadog/browser-rum@<VERSION> \
  @datadog/browser-plugin-wasm@<VERSION>
```

Enregistrez le plugin lors de l'initialisation de RUM :

```javascript
import { makeWasmPlugin } from '@datadog/browser-plugin-wasm';
import { datadogRum } from '@datadog/browser-rum';

datadogRum.init({
  // ...
  plugins: [makeWasmPlugin()],
});
```

Initialisez RUM avant de charger tout module WASM. Le plugin observe les modules créés avec les API `WebAssembly` du navigateur et ajoute leurs URL et build IDs aux erreurs contenant une trace de pile WASM. Cela permet à Datadog de sélectionner le bon ID de build lorsqu'une application charge plusieurs modules.

Les erreurs non gérées sont collectées automatiquement. Pour signaler une erreur WASM gérée, passez l'objet `Error` à [`addError()`](#manual-error-reporting).

Ensuite, [téléversez les symboles WebAssembly][10] pour symboliser les erreurs.

## Signalement manuel d'erreurs {% #manual-error-reporting %}

Surveillez les exceptions gérées, les rejets de promesses gérés et d'autres erreurs non suivies automatiquement par le SDK Browser avec l'API `addError()` :

```javascript
addError(
    error: unknown,
    context?: Context
);
```

**Remarque** : [Error Tracking][5] traite les erreurs envoyées avec la source définie sur `custom`, `source`, `report` ou `console` et contenant une trace de pile. Les erreurs envoyées avec toute autre source (telle que `network`) ou envoyées depuis des extensions de navigateur ne sont pas traitées par Error Tracking.

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

// Send a custom error with context
const error = new Error('Something wrong occurred.');

datadogRum.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    datadogRum.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    datadogRum.addError(error);
}
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM.onReady(function() {
    window.DD_RUM.addError(error, {
        pageStatus: 'beta',
    });
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    });
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM.onReady(function() {
        window.DD_RUM.addError(error);
    })
}
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
// Send a custom error with context
const error = new Error('Something wrong occurred.');

window.DD_RUM && window.DD_RUM.addError(error, {
    pageStatus: 'beta',
});

// Send a network error
fetch('<SOME_URL>').catch(function(error) {
    window.DD_RUM && window.DD_RUM.addError(error);
})

// Send a handled exception error
try {
    //Some code logic
} catch (error) {
    window.DD_RUM && window.DD_RUM.addError(error);
}
```

{% /tab %}
{% /tabs %}

### Instrumentation des limites d'erreurs de React {% #react-error-boundaries-instrumentation %}

Vous pouvez instrumenter les [limites d'erreur de React][11] pour surveiller les erreurs de rendu React à l'aide de l'API `addError()` du SDK RUM Browser.

Les erreurs de rendu collectées contiennent une pile de composants, qui est déminifiée comme toute autre trace de pile d'erreurs une fois que vous avez [téléversé les maps source](#upload-debug-symbols-to-get-deobfuscated-stack-traces).

Pour instrumenter les limites d'erreur React à des fins de surveillance, procédez comme suit :

{% tabs %}
{% tab label="npm" %}

```javascript
import { datadogRum } from '@datadog/browser-rum';

class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    datadogRum.addError(renderingError);
  }

  ...
}
```

{% /tab %}
{% tab label="CDN async" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

    DD_RUM.onReady(function() {
       DD_RUM.addError(renderingError);
    });
  }

  ...
}
```

{% /tab %}
{% tab label="CDN sync" %}

```javascript
class ErrorBoundary extends React.Component {
  ...

  componentDidCatch(error, info) {
    const renderingError = new Error(error.message);
    renderingError.name = `ReactRenderingError`;
    renderingError.stack = info.componentStack;
    renderingError.cause = error;

     window.DD_RUM &&
       window.DD_RUM.addError(renderingError);

  }

  ...
}
```

{% /tab %}
{% /tabs %}

## Joindre un contexte d'erreur local avec dd_context {% #attach-local-error-context-with-dd-context %}

Lors de la capture d'erreurs, vous pouvez fournir un contexte supplémentaire au moment où une erreur est générée. Au lieu de transmettre des informations supplémentaires via l'API `addError()`, joignez une propriété `dd_context` directement à l'instance d'erreur. Le SDK RUM Browser détecte automatiquement cette propriété et la fusionne dans le contexte final de l'événement d'erreur.

```javascript
const error = new Error('Something went wrong')
error.dd_context = { component: 'Menu', param: 123, }
throw error
```

## Téléverser des symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Si votre code source JavaScript est minifié, téléversez vos maps source sur Datadog pour désobfusquer les traces de pile. Pour toute erreur donnée, vous pouvez ensuite accéder au chemin du fichier, au numéro de ligne et à l'extrait de code pour chaque élément de la trace de pile associée.

1. Configurez votre bundler JavaScript pour générer des maps source qui incluent le code source associé dans l'attribut `sourcesContent`. La taille de chaque map source ajoutée à celle du fichier minifié associé ne doit pas dépasser **800 MB**.
2. Téléversez les maps source avec l'une des méthodes suivantes :

   {% tabs %}
   {% tab label="Plugin de build (recommandé)" %}

   Utilisez un [plugin de build Datadog][12] (webpack, Vite, Rollup, esbuild ou Rspack) pour injecter des ID de débogage et téléverser les maps source pendant votre build. Par exemple, avec webpack :

   ```javascript
   // webpack.config.js
   const { datadogWebpackPlugin } = require('@datadog/webpack-plugin');

   module.exports = {
     plugins: [
       datadogWebpackPlugin({
         auth: {
           apiKey: process.env.DATADOG_API_KEY,
           site: 'datadoghq.com',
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
   {% tab label="Datadog CLI" %}

   1. Ajoutez `@datadog/datadog-ci` à votre fichier `package.json`.
   2. [Créez une clé d'API Datadog dédiée][13] et exportez-la en tant que variable d'environnement nommée `DD_API_KEY`. Pour les sites autres que US1, exportez également `DD_SITE` avec votre [site Datadog][14].
   3. Après le build, injectez les ID de débogage et téléversez les maps source avec leurs bundles JavaScript :

      ```bash
      datadog-ci sourcemaps inject /path/to/dist
      datadog-ci sourcemaps upload /path/to/dist --debug-id
      ```

   {% /tab %}
   {% /tabs %}

3. Vérifiez les fichiers téléversés sur la page [Explore RUM Debug Symbols][15].

Vous pouvez également faire correspondre les maps source par service et par version, téléverser des symboles de débogage WebAssembly et lier les éléments des traces de pile à votre code source. Pour plus de détails, consultez [Upload JavaScript Source Maps][16].

## Dépannage {% #troubleshooting %}

### Erreur de script {% #script-error %}

Pour des raisons de sécurité, les navigateurs masquent les détails des erreurs déclenchées par des scripts inter-origines. Lorsque cela se produit, l'onglet {% ui %}Error Details{% /ui %} affiche une erreur avec le message minimal « Script error. »

{% img src="real_user_monitoring/browser/script-error.png" alt="Exemple d'erreur de script dans Real User Monitoring" style="width:75%;" /%}

Pour plus d'informations sur les scripts inter-origines et les raisons pour lesquelles les détails sont masqués, consultez [CORS][17] et [cette note sur les gestionnaires d'événements globaux][18]. Certaines raisons possibles pour cette erreur incluent :
- Vos fichiers JavaScript sont hébergés sur un nom de host différent (par exemple, `example.com` inclut des ressources provenant de `static.example.com`).
- Votre site web inclut des bibliothèques JavaScript hébergées sur un CDN.
- Votre site web inclut des bibliothèques JavaScript tierces hébergées sur les serveurs du fournisseur.

Pour gagner en visibilité sur les scripts interorigines, suivez les deux étapes ci-dessous :
1. Appelez les bibliothèques JavaScript avec [`crossorigin="anonymous"`][19].

    Avec `crossorigin="anonymous"`, la requête pour récupérer le script est effectuée de manière sécurisée. Aucune donnée sensible n'est transmise via des cookies ou une authentification HTTP.

2. Configurez l'en-tête de réponse HTTP [`Access-Control-Allow-Origin`][20] :

    - `Access-Control-Allow-Origin: *` pour autoriser toutes les origines à récupérer la ressource.
    - `Access-Control-Allow-Origin: example.com` pour spécifier une seule origine autorisée. Si le serveur prend en charge des clients provenant de plusieurs origines, il doit renvoyer l'origine pour le client spécifique effectuant la requête.

[1]: /fr/error_tracking/frontend/browser/
[2]: /fr/real_user_monitoring/investigate_problems/explore_retained_data/search/#event-types
[3]: /fr/real_user_monitoring/retain_and_recover_valuable_sessions/configure_retention_filters/
[4]: /fr/real_user_monitoring/measure_health_with_metrics/out_of_the_box_metrics/
[5]: /fr/real_user_monitoring/investigate_problems/triage_errors_and_crashes/
[6]: /fr/error_tracking/manage_data_collection
[7]: /fr/error_tracking/issue_states#excluding-an-issue
[8]: /fr/real_user_monitoring/enrich_rum_data/modify_or_drop_rum_events/?platform=browser
[9]: /fr/real_user_monitoring/setup/data_collected/?platform=browser#error-attributes
[10]: /fr/real_user_monitoring/guide/upload-webassembly-symbols/
[11]: https://legacy.reactjs.org/docs/error-boundaries.html
[12]: /fr/real_user_monitoring/setup/additional_plugins/?platform=browser#source-maps
[13]: https://app.datadoghq.com/organization-settings/api-keys
[14]: /fr/getting_started/site/
[15]: https://app.datadoghq.com/source-code/setup/rum
[16]: /fr/real_user_monitoring/guide/upload-javascript-source-maps/
[17]: https://developer.mozilla.org/en-US/docs/Web/HTTP/CORS
[18]: https://developer.mozilla.org/en-US/docs/Web/API/GlobalEventHandlers/onerror#notes
[19]: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/crossorigin
[20]: https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Access-Control-Allow-Origin
