## Rapports d'erreurs automatisés {% #automated-error-reporting %}

Activez les rapports de crash lors de l'initialisation du SDK dans votre ensemble de sources commun :

```kotlin
val configuration = Configuration.Builder(
        clientToken = appClientToken,
        env = appEnvironment,
        variant = appVariantName
    )
    .trackCrashes(true)
    .build()

Datadog.initialize(context, configuration, trackingConsent)
```

Cela signale les exceptions non interceptées et les ANR entraînant un crash sur Android et iOS.

- Sur **Android**, vous pouvez également activer [les rapports de crash NDK][1] et remplacer le signalement par défaut des ANR non fatals à l'aide de `trackNonFatalAnrs` (disponible uniquement dans l'ensemble de sources Android).
- Sur **iOS**, vous pouvez également activer [les rapports d'App Hang][2] avec `setAppHangThreshold` (disponible uniquement dans l'ensemble de sources iOS).

## Signaler manuellement les erreurs {% #manually-report-errors %}

Pour suivre des erreurs spécifiques, informez le moniteur lorsqu'une erreur se produit avec le message, la source, l'exception et des attributs supplémentaires :

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

Une surcharge `addError` qui accepte `NSError` est également disponible dans l'ensemble de sources iOS.

Pour les attributs collectés, consultez [Données collectées][3].

## Importer des symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Importez vos fichiers de mapping Android et vos fichiers `.dSYM` iOS afin que Datadog puisse désobfusquer vos traces de pile et en résoudre les symboles. Datadog utilise un ID de build généré pour chaque build afin de faire correspondre les traces de pile avec les fichiers corrects.

### Importer les fichiers de mapping (Android) {% #upload-mapping-files-android %}

1. Ajoutez le [plugin Gradle Datadog Android][4] à votre module d'application Android :

   ```kotlin
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Créez une clé d'API Datadog dédiée][5] et exportez-la en tant que variable d'environnement nommée `DD_API_KEY` ou `DATADOG_API_KEY`.
3. Si votre organisation n'est pas sur le site US1, définissez votre site dans la configuration du plugin (par exemple, `datadog { site = "EU1" }`).
4. Exécutez la tâche d'importation après la génération de vos APK obfusqués :

   ```bash
   ./gradlew uploadMappingRelease
   ```

### Importer les fichiers dSYM (iOS) {% #upload-dsym-files-ios %}

Utilisez l'outil de ligne de commande [@datadog/datadog-ci][6] pour importer vos fichiers `.dSYM`, soit sous forme d'archive zip, soit sous forme de dossier :

```bash
export DATADOG_API_KEY="<API KEY>"
npx @datadog/datadog-ci dsyms upload appDsyms.zip
```

Si votre organisation n'est pas sur le site US1, définissez également la variable d'environnement `DATADOG_SITE`.

Les fichiers de mapping sont limités à 800 Mo chacun. Les fichiers dSYM sont limités à 2 Go chacun, non compressés, et doivent être téléversés dans des archives ZIP de 800 Mo maximum. Pour plus d'options, consultez la documentation Error Tracking pour [Android][7] et [iOS][8].

[1]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=android#automated-error-reporting
[2]: /fr/real_user_monitoring/setup/enable_rum/track_errors/?platform=ios#automatically-report-errors
[3]: /fr/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
[4]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[5]: https://app.datadoghq.com/organization-settings/api-keys
[6]: https://www.npmjs.com/package/@datadog/datadog-ci
[7]: /fr/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
[8]: /fr/error_tracking/frontend/mobile/ios/#step-6---get-deobfuscated-stack-traces
