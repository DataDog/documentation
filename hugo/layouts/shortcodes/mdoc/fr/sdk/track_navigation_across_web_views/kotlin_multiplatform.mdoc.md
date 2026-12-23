## Déclarer `DatadogWebViewTracking` comme dépendance {% #declare-datadogwebviewtracking-as-a-dependency %}

Ajoutez la bibliothèque `DatadogWebViewTracking` à votre application en suivant le guide [ici][1].

## Instrumenter vos vues Web {% #instrument-your-web-views %}

1. Si vous souhaitez transférer des événements RUM provenant de pages web, téléchargez la [dernière version][2] du SDK RUM Kotlin Multiplatform et configurez RUM en suivant le [guide dédié][3].
2. Si vous souhaitez transférer des événements de logs provenant de pages web, téléchargez la [dernière version][4] du SDK Logs Kotlin Multiplatform et configurez les logs en suivant le [guide dédié][5].
3. Ajoutez la dépendance Gradle pour le jeu de sources commun en déclarant la bibliothèque `dd-sdk-kotlin-multiplatform-webview` comme dépendance dans le fichier `build.gradle.kts` au niveau du module :

   ```kotlin
   kotlin {
     // ...
     sourceSets {
       commonMain.dependencies {
         implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-webview:x.x.x")
       }
     }
   }
   ```

4. Activez le suivi des vues Web avec l'extrait de code suivant :

   ```kotlin
   // call it in Android or iOS source set, not in the common one
   WebViewTracking.enable(webView, allowedHosts)
   ```

5. Désactivez le suivi des vues Web une fois que l'instance de vue Web peut être libérée (iOS uniquement) :

   ```kotlin
   // call it in iOS source set, not in the common one
   WebViewTracking.disable(webView, allowedHosts)
   ```

`allowedHosts` correspond aux hôtes indiqués et à leur sous-domaine. Aucune expression régulière n'est autorisée.

[1]: /fr/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[2]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-rum
[3]: /fr/real_user_monitoring/setup/install/?platform=kotlin_multiplatform
[4]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-kotlin-multiplatform-logs
[5]: /fr/logs/log_collection/kotlin_multiplatform/#setup
