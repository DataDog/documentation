Le SDK Electron collecte les erreurs et les plantages du processus principal. Le SDK Browser collecte les erreurs des processus de rendu. Voir [Suivi des erreurs pour le SDK Browser][1].

## Signalement automatique des erreurs {% #automated-error-reporting %}

Une fois le SDK initialisé dans le processus principal, il collecte :

- Les erreurs non interceptées dans le processus principal.
- Les plantages natifs. Le SDK stocke un rapport de plantage localement et l'envoie lors du prochain lancement de l'application.

Les symboles Electron sont résolus automatiquement. Vous n'avez pas besoin de téléverser des symboles de débogage pour les plantages natifs.

## Signalement manuel des erreurs {% #manual-error-reporting %}

Utilisez `addError` pour signaler une erreur que votre code gère :

```typescript
import { addError } from '@datadog/electron-sdk';

try {
  riskyOperation();
} catch (error) {
  addError(error, { context: { component: 'sync' } });
}
```

## Téléverser les maps source {% #upload-source-maps %}

Téléversez vos maps source au moment de la compilation afin qu'Error Tracking puisse afficher le code source original dans les traces de pile.

Les traces de pile collectées dans une application Electron contiennent le chemin d'installation de l'application, qui diffère sur chaque machine. Le SDK réécrit le chemin de l'application, tel que renvoyé par `app.getAppPath()`, en `/` avant d'envoyer les événements. Par exemple, `/Users/alice/Applications/MyApp.app/Contents/Resources/app.asar/dist/main/index.js` devient `/dist/main/index.js`. Les autres chemins locaux sont envoyés inchangés. Les URL des processus de rendu chargés à partir d'un protocole personnalisé ou `http(s)://` ne contiennent aucun chemin d'installation et ne sont pas modifiées.

### Préparer les maps source {% #prepare-your-source-maps %}

1. Configurez votre outil de regroupement pour générer des maps source qui intègrent le code original (`sourcesContent`). Voir [Téléverser des maps source JavaScript][2]. Si vous compilez le processus principal avec `tsc` et sans outil de regroupement, définissez `sourceMap: true` et `inlineSources: true`. Sinon, les traces de pile sont résolues, mais n'affichent aucun extrait de code.
2. Utilisez un `service` différent pour le processus principal et pour les processus de rendu. Datadog recherche les maps source par service, version et chemin, et le processus principal ainsi qu'un processus de rendu peuvent signaler le même chemin (par exemple, `/dist/index.js`). Le processus principal signale le `service` transmis au SDK Electron `init()`. Les processus de rendu signalent le `service` transmis au SDK Browser `init()`.
3. Définissez un `version` dans le `init()` des deux SDK. Il n'est pas défini par défaut, et le `--release-version` du téléversement doit lui correspondre. Voir [Paramètres d'initialisation][3].

### Téléverser avec `datadog-ci` {% #upload-with-datadog-ci %}

Utilisez [`datadog-ci`][4] pour téléverser des maps source. Les valeurs `--service` et `--release-version` doivent correspondre à la configuration de votre SDK. La valeur `--minified-path-prefix` doit correspondre au chemin sous lequel les fichiers téléversés apparaissent dans les traces de pile. Exécutez `datadog-ci` depuis votre arborescence de travail Git. Il envoie l'URL du dépôt et le commit des sources téléversées afin qu'Error Tracking puisse relier les entrées des traces de pile à votre code.

Les exemples supposent une application packagée avec son dossier `dist/`.

{% tabs %}
{% tab label="Processus principal" %}

Processus principal compilé vers `dist/main/` :

```sh
datadog-ci sourcemaps upload ./dist/main \
  --service my-electron-app-main \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/main/
```

{% /tab %}
{% tab label="Processus de rendu (file://)" %}

Processus de rendu chargé depuis `file://` et compilé vers `dist/renderer/` :

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /dist/renderer/
```

{% /tab %}
{% tab label="Processus de rendu (protocole personnalisé)" %}

Processus de rendu chargé via un protocole personnalisé, par exemple `app://app/` qui sert les fichiers de `dist/renderer/`. Cela nécessite le SDK Browser 7.9.0 ou une version ultérieure.

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix app://app/
```

{% /tab %}
{% tab label="Processus de rendu (http ou https)" %}

Processus de rendu chargé depuis `http(s)://`, par exemple un serveur local qui sert les fichiers de `dist/renderer/` à sa racine :

```sh
datadog-ci sourcemaps upload ./dist/renderer \
  --service my-electron-app-renderer \
  --release-version "$VERSION" \
  --minified-path-prefix /
```

{% /tab %}
{% /tabs %}

## Limitations {% #limitations %}

Les symboles des extensions natives (modules et extensions Node.js natifs) ne sont pas pris en charge ; les entrées de pile issues de ces modules ne sont donc pas symbolisées dans les rapports de plantage natifs.

[1]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=browser
[2]: /fr/real_user_monitoring/guide/upload-javascript-source-maps/
[3]: /fr/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=electron#initialization-parameters
[4]: https://github.com/DataDog/datadog-ci
