Le profilage Electron collecte des données de performance au niveau du code à partir des pages de rendu avec la [JS Self-Profiling API][1] et les corrèle avec vos données RUM.

{% alert level="info" %}
Le profilage n'est disponible que dans les processus de rendu. Il n'est pas pris en charge dans le processus principal.
{% /alert %}

### Configuration {% #setup %}

#### Étape 1 - Configurer RUM {% #step-1-set-up-rum %}

Pour commencer à collecter des données, configurez [RUM pour Electron][2], en incluant le Browser SDK dans vos processus de rendu.

#### Étape 2 - Configurer le taux d'échantillonnage du profilage {% #step-2-configure-the-profiling-sampling-rate %}

Dans l'appel `init` du processus principal, définissez `profilingSampleRate`, qui détermine le pourcentage de sessions échantillonnées qui sont profilées. Il est défini par défaut sur `0`, ce qui désactive le profilage.

```typescript
await init({
  // ...
  profilingSampleRate: 100, // percentage of sampled sessions that are profiled
});
```

Le processus principal décide quelles sessions sont profilées. `profilingSampleRate` défini dans l'appel `datadogRum.init` du processus de rendu n'a aucun effet.

#### Étape 3 - Servir les pages de rendu avec l'en-tête Document-Policy {% #step-3-serve-renderer-pages-with-the-document-policy-header %}

La JS Self-Profiling API n'est disponible que sur les pages servies avec l'en-tête de réponse HTTP `Document-Policy: js-profiling`.

Les pages chargées à partir de `file://` ne sont pas servies avec cet en-tête par défaut ; le profilage n'est donc pas disponible pour elles.

1. Servez les pages de rendu via un protocole dont vous contrôlez les en-têtes de réponse : un protocole personnalisé enregistré avec [`protocol.handle`][3], ou un serveur HTTP local.
2. Si vous utilisez un protocole personnalisé, enregistrez-le comme privilégié, avec `standard` et `secure`, avant que l'application ne soit prête :

    ```typescript
    import { protocol } from 'electron';

    protocol.registerSchemesAsPrivileged([
      { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true } },
    ]);
    ```

    If you skip this step, the JS Self-Profiling API stays unavailable even with the header, because Chromium does not treat the scheme as a secure context.

3. Ajoutez l'en-tête de réponse `Document-Policy: js-profiling` aux réponses qui servent vos pages de rendu.

#### Étape 4 - Importer vos source maps {% #step-4-upload-your-source-maps %}

Les profils de rendu contiennent des noms de fonctions minifiés et des emplacements. Datadog utilise des source maps JavaScript pour retrouver leurs noms et emplacements dans votre code source d'origine, dans les graphiques en flammes, les hiérarchies d'appels et les listes de fonctions. Importez les source maps de votre code de rendu avec [`datadog-ci`][6], comme décrit dans [Importer des source maps][5]. La correspondance par ID de débogage n'est pas prise en charge pour Electron ; importez donc vos source maps par service et par version. Les valeurs `--service` et `--release-version` doivent correspondre à la configuration de votre Browser SDK.

### Explorer le profilage {% #explore-profiling %}

Les données de profilage de rendu apparaissent aux mêmes endroits que les données de profilage de navigateur. Consultez [Explorer le profilage][4] pour le Browser SDK.

[1]: https://developer.mozilla.org/en-US/docs/Web/API/JS_Self-Profiling_API
[2]: /fr/real_user_monitoring/setup/install/?platform=electron
[3]: https://www.electronjs.org/docs/latest/api/protocol#protocolhandlescheme-handler
[4]: /fr/real_user_monitoring/enrich_rum_data/collect_frontend_profiles/?platform=browser#explore-profiling
[5]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=electron#upload-source-maps
[6]: /fr/real_user_monitoring/guide/upload-javascript-source-maps/
