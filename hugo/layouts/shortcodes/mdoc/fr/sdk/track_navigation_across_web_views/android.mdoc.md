## Instrumentez vos vues web {% #instrument-your-web-views %}

1. Si vous souhaitez transférer des événements RUM provenant de pages web, téléchargez la [dernière version][1] du SDK RUM Android et configurez RUM en suivant le [guide dédié][2].
2. Si vous souhaitez transférer des événements de logs provenant de pages web, téléchargez la [dernière version][3] du SDK Logs Android et configurez Logs en suivant le [guide dédié][4].
3. Ajoutez la dépendance Gradle en déclarant la bibliothèque `dd-sdk-android-webview` comme dépendance dans votre fichier `build.gradle` au niveau du module :

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-webview:x.x.x"
   }
   ```

4. Activez le suivi pour les vues web avec l'extrait de code suivant :

   ```kotlin
   WebViewTracking.enable(webView, allowedHosts)
   ```

`allowedHosts` accepte les noms de host simples (par exemple, `"example.com"`, qui correspond également à ses sous-domaines) et les modèles génériques avec un seul `*` (par exemple, `"*.example.com"` ou `"preview-*.example.com"`). Les entrées non valides sont ignorées avec un avertissement.

**Remarque** : Pour que l'instrumentation fonctionne sur le composant WebView, JavaScript doit être activé sur la WebView. Pour l'activer, utilisez l'extrait de code suivant :

```kotlin
webView.settings.javaScriptEnabled = true
```

[1]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-rum
[2]: /fr/real_user_monitoring/setup/install/?platform=android
[3]: https://search.maven.org/artifact/com.datadoghq/dd-sdk-android-logs
[4]: /fr/logs/log_collection/android/?tab=kotlin#setup
