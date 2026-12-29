## Signalement automatique des erreurs {% #automated-error-reporting %}

Une fois RUM activé, le SDK Android signale automatiquement les exceptions non interceptées et les plantages.

Pour signaler également les **ANR** (erreurs Application Not Responding), ajoutez `trackNonFatalAnrs(true)` à votre configuration RUM :

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .trackNonFatalAnrs(true) // Enable non-fatal ANR reporting
    .build()
Rum.enable(rumConfig)
```

Les ANR fatals sont signalés par défaut sur Android 30+. Les ANR non fatals sont désactivés par défaut sur Android 30+ (pour réduire le bruit) mais activés par défaut sur Android 29 et versions antérieures.

Pour signaler également les plantages natifs survenus via le NDK Android, ajoutez la bibliothèque NDK Datadog et activez-la après l'initialisation du SDK :

```kotlin
NdkCrashReports.enable()
```

## Signalement manuel des erreurs {% #manually-report-errors %}

Pour suivre des erreurs spécifiques, informez le moniteur lorsqu'une erreur se produit avec le message, la source, l'exception et des attributs supplémentaires :

```kotlin
GlobalRumMonitor.get().addError(message, source, throwable, attributes)
```

### Surveillance de l'utilisation de `Closeable` {% #monitor-closeable-usage %}

Vous pouvez surveiller l'utilisation des instances `Closeable` avec la méthode d'extension `useMonitored`, qui signale les erreurs à Datadog et ferme la ressource par la suite :

```kotlin
val closeable: Closeable = ...
closeable.useMonitored {
    // Your code here
}
```

Pour les attributs collectés, consultez [Données collectées][1].

## Téléverser des symboles de débogage pour obtenir des traces de pile désobfusquées {% #upload-debug-symbols-to-get-deobfuscated-stack-traces %}

Lorsque votre application Android est compilée pour la production, le code est généralement obfusqué avec ProGuard ou R8, ce qui rend les traces de pile illisibles. Téléversez vos fichiers de mappage (et les fichiers de symboles NDK, si vous utilisez du code natif) afin que Datadog puisse désobfusquer vos traces de pile. Datadog utilise un ID de build généré pour chaque build afin de faire correspondre les traces de pile avec le fichier de mappage correct.

1. Ajoutez le [plugin Gradle Datadog Android][2] à votre projet Gradle :

   ```kotlin
   // In your app's build.gradle script
   plugins {
       id("com.datadoghq.dd-sdk-android-gradle-plugin") version "x.y.z"
   }
   ```

2. [Créez une clé d'API Datadog dédiée][3] et exportez-la en tant que variable d'environnement nommée `DD_API_KEY` ou `DATADOG_API_KEY`. Vous pouvez également la transmettre en tant que propriété de tâche ou définir une propriété `apiKey` dans un fichier `datadog-ci.json` à la racine de votre projet.
3. Si votre organisation n'est pas sur le site US1, configurez le plugin avec votre site dans le script `build.gradle` de votre application. Par exemple :

   ```kotlin
   datadog {
       site = "EU1"
   }
   ```

4. Exécutez la tâche de téléversement après la génération de vos APK obfusqués :

   ```bash
   ./gradlew uploadMappingRelease
   ```

5. Si votre application exécute du code natif, téléversez également les fichiers de symboles NDK :

   ```bash
   ./gradlew uploadNdkSymbolFilesRelease
   ```

Si votre projet utilise des déclinaisons supplémentaires, le plugin fournit une tâche de téléversement pour chaque variante avec obfuscation activée. Dans ce cas, initialisez le SDK Android avec le nom de variante correspondant.

Pour la correspondance des ID de build, les limites de taille des fichiers et la façon de lister les fichiers de mappage téléversés, consultez [Android Crash Reporting and Error Tracking][4].

[1]: /fr/real_user_monitoring/setup/data_collected/?platform=android#error-attributes
[2]: https://github.com/DataDog/dd-sdk-android-gradle-plugin
[3]: https://app.datadoghq.com/organization-settings/api-keys
[4]: /fr/error_tracking/frontend/mobile/android/#step-6---get-deobfuscated-stack-traces
