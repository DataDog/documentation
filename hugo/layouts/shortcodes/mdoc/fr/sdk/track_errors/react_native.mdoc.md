## Rapports d'erreurs automatisés {% #automated-error-reporting %}

Pour signaler les crashs et erreurs JavaScript, définissez `trackErrors` sur `true` dans votre configuration RUM. Pour signaler également les crashs provenant du code natif iOS ou Android, définissez `nativeCrashReportEnabled` sur `true` :

```javascript
const config = new DatadogProviderConfiguration(
    '<CLIENT_TOKEN>',
    '<ENVIRONMENT_NAME>',
    TrackingConsent.GRANTED,
    {
        rumConfiguration: {
            applicationId: '<APPLICATION_ID>',
            trackInteractions: true,
            trackResources: true,
            trackErrors: true, // Enable JavaScript Crash Reporting
            nativeCrashReportEnabled: true, // Optional: Enable Native Crash Reporting
        },
        logsConfiguration: {},
        traceConfiguration: {}
    }
);
```

## Suivi des erreurs personnalisées {% #track-custom-errors %}

Vous pouvez suivre manuellement les erreurs RUM :

```javascript
DdRum.addError('<message>', ErrorSource.SOURCE, '<stacktrace>', {}, Date.now());
```

Pour les attributs collectés pour les erreurs, consultez [Données collectées][1].

## Téléverser les symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Les builds de production sont minifiés. Pour lier les erreurs à votre code réel, téléversez les fichiers de symbolication suivants :

-   Maps source JavaScript pour votre bundle JavaScript iOS
-   Maps source JavaScript pour votre bundle JavaScript Android
-   dSYMs pour votre code natif iOS
-   Fichiers de mapping Proguard si vous avez activé l'obfuscation de code pour votre code natif Android

Datadog fait correspondre les traces de pile aux maps source à l'aide du `debug_id`. S'il n'est pas disponible, Datadog utilise une combinaison des champs `service`, `version`, `bundle_name` et `platform`, et choisit la map source dont le `build_number` est le plus élevé.

### React Native {% #react-native %}

1. Pour configurer votre projet afin d'envoyer automatiquement les fichiers de symbolication, exécutez l'assistant. Pour les options, consultez la [documentation][2] de l'assistant.

   ```shell
   npx datadog-react-native-wizard
   ```

2. Ajoutez le plugin Datadog Metro à votre `metro.config.js`. À partir de `@datadog/mobile-react-native@2.10.0` et `@datadog/datadog-ci@v3.13.0`, le plugin associe un identifiant de débogage unique au bundle de votre application et à sa map source pour une symbolication précise :

   ```js
   const {getDefaultConfig, mergeConfig} = require('@react-native/metro-config');
   const {withDatadogMetroConfig} = require('@datadog/mobile-react-native/metro');

   // Your configuration
   const config = mergeConfig(getDefaultConfig(__dirname), {});

   module.exports = withDatadogMetroConfig(config);
   ```

   Comme alternative au plugin Metro, utilisez la commande [`datadog-ci react-native inject-debug-id`][3].

### Expo {% #expo %}

1. Ajoutez `expo-datadog` à vos plugins dans le fichier `app.json`. Le plugin téléverse les dSYMs, les maps source et les fichiers de mapping Proguard à chaque build EAS :

   ```json
   {
       "expo": {
           "plugins": ["expo-datadog"]
       }
   }
   ```

2. Ajoutez `@datadog/datadog-ci` en tant que dépendance de développement. Ce package contient les scripts de téléversement :

   ```shell
   npm install @datadog/datadog-ci --save-dev
   ```

3. Exécutez `eas secret:create` pour définir `DATADOG_API_KEY` sur votre clé d'API Datadog, et `DATADOG_SITE` sur le host de votre site Datadog (par exemple, `datadoghq.com`).

4. Ajoutez le plugin Datadog Metro à votre `metro.config.js` :

   ```js
   const { getDatadogExpoConfig } = require("@datadog/mobile-react-native/metro");
   const config = getDatadogExpoConfig(__dirname);
   module.exports = config;
   ```

Lorsque vous publiez une [EAS update][4], téléversez les maps source générées dans le dossier `dist` pour chaque plateforme avec `datadog-ci react-native upload` :

```shell
npx datadog-ci react-native upload \
  --platform [ios OR android] \
  --service com.example.service \
  --bundle [BUNDLE_FILE] \
  --sourcemap [SOURCEMAP_FILE] \
  --release-version [YOUR_RELEASE_VERSION] \
  --build-version [YOUR_BUILD_VERSION]
```

Les maps source et les fichiers de mapping sont limités à 800 MB chacun. Les fichiers dSYM sont limités à 2 GB chacun, une fois décompressés, et doivent être téléversés dans des archives zip de 800 MB maximum. Pour les options de téléversement, les versions de publication personnalisées et les alternatives manuelles à l'assistant, consultez [React Native Crash Reporting and Error Tracking][5] et [Expo Crash Reporting and Error Tracking][6]. Pour voir les symboles téléversés, consultez la page [RUM Debug Symbols][7].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=react_native
[2]: https://github.com/DataDog/datadog-react-native-wizard
[3]: https://github.com/DataDog/datadog-ci/blob/master/packages/datadog-ci/src/commands/react-native/README.md#inject-debug-id
[4]: https://docs.expo.dev/eas-update/introduction/
[5]: /fr/error_tracking/frontend/mobile/reactnative/
[6]: /fr/error_tracking/frontend/mobile/expo/
[7]: https://app.datadoghq.com/source-code/setup/rum
