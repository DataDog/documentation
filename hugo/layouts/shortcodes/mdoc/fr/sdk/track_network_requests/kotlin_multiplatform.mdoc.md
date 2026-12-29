## Suivre automatiquement les requêtes réseau {% #automatically-track-network-requests %}

Pour suivre les requêtes réseau effectuées avec Ktor en tant que ressources RUM, utilisez le plugin Datadog Ktor :

1. Dans votre fichier `build.gradle.kts`, ajoutez la dépendance Gradle à `dd-sdk-kotlin-multiplatform-ktor` pour Ktor 2.x, ou `dd-sdk-kotlin-multiplatform-ktor3` pour Ktor 3.x :

   ```kotlin
   kotlin {
       // ...
       sourceSets {
           // ...
           commonMain.dependencies {
               // Use this line if you are using Ktor 2.x
               implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor:x.x.x")
               // Use this line if you are using Ktor 3.x
               // implementation("com.datadoghq:dd-sdk-kotlin-multiplatform-ktor3:x.x.x")
           }
       }
   }
   ```

2. Installez le [plugin Datadog Ktor][1] fourni dans votre `HttpClient` :

   ```kotlin
   val ktorClient = HttpClient {
       install(
           datadogKtorPlugin(
               tracedHosts = mapOf(
                   "example.com" to setOf(TracingHeaderType.DATADOG),
                   "example.eu" to setOf(TracingHeaderType.DATADOG)
               ),
               traceSampleRate = 100f
           )
       )
   }
   ```

Cela enregistre chaque requête traitée par le `HttpClient` en tant que ressource, avec l'URL, la méthode, le code de statut et l'erreur renseignés automatiquement. Seules les requêtes réseau qui démarrent alors qu'une vue est active sont suivies. Pour suivre les requêtes lorsque votre application est en arrière-plan, [créez une vue manuellement][2] ou [suivez les événements en arrière-plan][3].

### Ajouter des attributs de ressource personnalisés {% #add-custom-resource-attributes %}

Pour ajouter des attributs personnalisés à chaque requête ou réponse suivie, fournissez une implémentation `RumResourceAttributesProvider` et transmettez-la à `datadogKtorPlugin` avec l'argument `rumResourceAttributesProvider`. Par exemple, pour suivre les en-têtes d'une requête réseau :

```kotlin
class CustomRumResourceAttributesProvider : RumResourceAttributesProvider {
    override fun onRequest(request: HttpRequestSnapshot) =
        request.headers.names().associateWith { request.headers[it] }.mapKeys { "header.$it" }

    override fun onResponse(response: HttpResponse) = emptyMap<String, Any?>()

    override fun onError(request: HttpRequestSnapshot, throwable: Throwable) = emptyMap<String, Any?>()
}

val ktorClient = HttpClient {
    install(
        datadogKtorPlugin(
            tracedHosts = mapOf(
                "example.com" to setOf(TracingHeaderType.DATADOG),
                "example.eu" to setOf(TracingHeaderType.DATADOG)
            ),
            rumResourceAttributesProvider = CustomRumResourceAttributesProvider()
        )
    )
}
```

## Suivre manuellement les requêtes réseau {% #manually-track-network-requests %}

Pour suivre une ressource personnalisée (par exemple, une requête effectuée en dehors de Ktor), démarrez son suivi au début du chargement et arrêtez-le à la fin. Arrêtez le suivi avec `stopResource` lorsque la ressource est entièrement chargée, ou `stopResourceWithError` si une erreur survient pendant son chargement :

```kotlin
fun loadResource() {
    GlobalRumMonitor.get().startResource(resourceKey, method, url, resourceAttributes)
    try {
        // do load the resource
        GlobalRumMonitor.get().stopResource(resourceKey, resourceKind, additionalAttributes)
    } catch (e: Exception) {
        GlobalRumMonitor.get().stopResourceWithError(resourceKey, message, origin, e)
    }
}
```

Des surcharges de `stopResource` et de `stopResourceWithError` qui acceptent `NSURLConnection` et `NSError` sont également disponibles dans le jeu de sources iOS.

Pour les attributs collectés, consultez [Données collectées][4].

[1]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/integrations/ktor
[2]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#manually-track-views
[3]: /fr/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[4]: /fr/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
