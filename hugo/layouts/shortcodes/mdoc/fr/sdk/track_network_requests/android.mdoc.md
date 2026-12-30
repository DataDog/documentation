## Suivre automatiquement les requêtes réseau {% #automatically-track-network-requests %}

### OkHttp {% #okhttp %}

Pour suivre vos requêtes OkHttp en tant que ressources RUM :

1. Pour le traçage distribué, [ajoutez et activez la fonctionnalité Trace][1].
2. Ajoutez la dépendance Gradle à la bibliothèque `dd-sdk-android-okhttp` dans le fichier `build.gradle` au niveau du module :

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```

3. Ajoutez l'[intercepteur][2] fourni à votre `OkHttpClient` :

   {% tabs %}
   {% tab label="Kotlin" %}

   ```kotlin
   val tracedHostsWithHeaderType = mapOf(
       "example.com" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT),
       "example.eu" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT))
   val okHttpClient = OkHttpClient.Builder()
       .addInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
       .build()
   ```

   {% /tab %}
   {% tab label="Java" %}

   ```java
   Map<String, Set<TracingHeaderType>> tracedHostsWithHeaderType = new HashMap<>();
   Set<TracingHeaderType> datadogAndW3HeadersTypes = new HashSet<>(Arrays.asList(TracingHeaderType.DATADOG, TracingHeaderType.TRACECONTEXT));
   tracedHostsWithHeaderType.put("example.com", datadogAndW3HeadersTypes);
   tracedHostsWithHeaderType.put("example.eu", datadogAndW3HeadersTypes);
   OkHttpClient okHttpClient = new OkHttpClient.Builder()
       .addInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
       .build();
   ```

   {% /tab %}
   {% /tabs %}

Le `DatadogInterceptor` enregistre chaque requête traitée par le `OkHttpClient` en tant que ressource, avec l'URL, la méthode, le code de statut et l'erreur automatiquement renseignés. Seules les requêtes réseau ayant démarré lorsqu'une vue est active sont suivies. Pour suivre les requêtes lorsque votre application est en arrière-plan, [créez une vue manuellement][3] ou [suivez les événements en arrière-plan][4].

Pour surveiller les redirections ou les nouvelles tentatives de requêtes réseau, utilisez le `DatadogInterceptor` en tant qu'[intercepteur réseau][5] :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val okHttpClient = OkHttpClient.Builder()
    .addNetworkInterceptor(DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addNetworkInterceptor(new DatadogInterceptor.Builder(tracedHostsWithHeaderType).build())
    .build();
```

{% /tab %}
{% /tabs %}

**Remarques** :

- Pour utiliser des spans mais pas de ressources RUM, utilisez le `TracingInterceptor` au lieu du `DatadogInterceptor`.
- Si vous utilisez plusieurs intercepteurs, ajoutez `DatadogInterceptor` en premier.

Pour obtenir des informations temporelles sur les ressources (telles que le délai avant le premier octet ou la résolution DNS), ajoutez également la fabrique [EventListener][6] :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val tracedHosts = listOf("example.com")
val okHttpClient = OkHttpClient.Builder()
    .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
    .eventListenerFactory(DatadogEventListener.Factory())
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
List<String> tracedHosts = Arrays.asList("example.com");
OkHttpClient okHttpClient = new OkHttpClient.Builder()
    .addInterceptor(new DatadogInterceptor.Builder(tracedHosts).build())
    .eventListenerFactory(new DatadogEventListener.Factory())
    .build();
```

{% /tab %}
{% /tabs %}

Pour filtrer des erreurs spécifiques signalées par `DatadogInterceptor`, configurez un `EventMapper` personnalisé dans votre `RumConfiguration` :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val rumConfig = RumConfiguration.Builder(applicationId)
    .setErrorEventMapper { errorEvent ->
        if (errorEvent.shouldBeDiscarded()) {
            null
        } else {
            errorEvent
        }
    }
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
RumConfiguration rumConfig = new RumConfiguration.Builder("applicationId")
             .setErrorEventMapper(errorEvent -> {
                 if (errorEvent.shouldBeDiscarded()) {
                     return null;
                 } else {
                     return errorEvent;
                 }
             })
             .build();
```

{% /tab %}
{% /tabs %}

### Cronet {% #cronet %}

Si vous utilisez Cronet au lieu d'OkHttp, vous pouvez instrumenter votre `CronetEngine` pour le suivi des ressources RUM et le traçage distribué.

1. Ajoutez la dépendance Gradle dans le fichier `build.gradle` au niveau du module :

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-cronet:x.x.x"
    }
    ```

2. Instrumentez le `CronetEngine.Builder` :

   {% tabs %}
   {% tab label="Kotlin" %}

   ```kotlin
   val tracedHostsWithHeaderType = mapOf(
       "example.com" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT),
       "example.eu" to setOf(
           TracingHeaderType.DATADOG,
           TracingHeaderType.TRACECONTEXT))
   val cronetEngine = CronetEngine.Builder(context)
       .configureDatadogInstrumentation(
           rumInstrumentationConfiguration = RumNetworkInstrumentationConfiguration(),
           apmInstrumentationConfiguration = ApmNetworkInstrumentationConfiguration(
               tracedHostsWithHeaderType
           )
       )
       .build()
   ```

   {% /tab %}
   {% tab label="Java" %}

   ```java
   Map<String, Set<TracingHeaderType>> tracedHostsWithHeaderType = new HashMap<>();
   Set<TracingHeaderType> headerTypes = new HashSet<>(Arrays.asList(
       TracingHeaderType.DATADOG, TracingHeaderType.TRACECONTEXT));
   tracedHostsWithHeaderType.put("example.com", headerTypes);
   tracedHostsWithHeaderType.put("example.eu", headerTypes);
   CronetEngine.Builder builder = new CronetEngine.Builder(context);
   CronetEngine cronetEngine = CronetIntegrationPluginKt
       .configureDatadogInstrumentation(
           builder,
           new RumNetworkInstrumentationConfiguration(),
           new ApmNetworkInstrumentationConfiguration(tracedHostsWithHeaderType)
       )
       .build();
   ```

   {% /tab %}
   {% /tabs %}

**Limitations connues** :

- Les en-têtes de traçage ne sont pas propagés pour les requêtes redirigées en raison des limitations de l'API Cronet.
- Les nouvelles tentatives ne peuvent pas être instrumentées.

### Apollo (GraphQL) {% #apollo-graphql %}

1. Configurez l'instrumentation OkHttp comme décrit dans [OkHttp](#okhttp).
2. Ajoutez ce qui suit au fichier `build.gradle` de votre application :

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-apollo:x.x.x"
   }
   ```

3. Ajoutez l'intercepteur Datadog à votre configuration Apollo Client :

   ```kotlin
   import com.apollographql.apollo.ApolloClient
   import com.apollographql.apollo.network.okHttpClient
   import com.datadog.android.apollo.DatadogApolloInterceptor

   val apolloClient = ApolloClient.Builder()
       .serverUrl("GraphQL endpoint")
       .addInterceptor(DatadogApolloInterceptor())
       .okHttpClient(okHttpClient)
       .build()
   ```

Cela ajoute automatiquement des en-têtes Datadog à vos requêtes GraphQL, leur permettant d'être suivies par Datadog.

{% alert level="danger" %}
- L'intégration ne prend en charge que la version `4` d'Apollo.
- Les opérations de type `query` et `mutation` sont suivies ; les opérations `subscription` ne le sont pas.
- L'envoi de la charge utile GraphQL est désactivé par défaut. Pour l'activer, définissez l'indicateur `sendGraphQLPayloads` dans le constructeur `DatadogApolloInterceptor` comme suit :

```kotlin
DatadogApolloInterceptor(sendGraphQLPayloads = true)
```
{% /alert %}

### Capturer les en-têtes de ressource {% #capture-resource-headers %}

Lors du suivi automatique des ressources, vous pouvez capturer les en-têtes de requête et de réponse HTTP sur les ressources RUM en appelant `trackResourceHeaders` sur le `DatadogInterceptor.Builder`.

Les en-têtes capturés apparaissent sur l'événement de ressource RUM sous `resource.request.headers` et `resource.response.headers`. Vous pouvez effectuer des requêtes sur ces données dans RUM Explorer.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
val interceptor = DatadogInterceptor.Builder(tracedHosts)
    .trackResourceHeaders()
    .build()
```

{% /tab %}
{% tab label="Java" %}

```java
DatadogInterceptor interceptor = new DatadogInterceptor.Builder(tracedHosts)
    .trackResourceHeaders()
    .build();
```

{% /tab %}
{% /tabs %}

Sans argument, `trackResourceHeaders` capture un ensemble prédéfini d'en-têtes courants :

| Direction | En-têtes |
|-----------|---------|
| Requête | `cache-control`, `content-type` |
| Réponse | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

Pour capturer des en-têtes supplémentaires en plus des valeurs par défaut, configurez un `ResourceHeadersExtractor` et transmettez-le à `trackResourceHeaders`. Pour ignorer les valeurs par défaut, définissez `includeDefaults = false`.

{% alert level="info" %}
Les en-têtes sensibles, tels que les jetons et les clés d'API, sont automatiquement filtrés, même si vous les listez explicitement.
{% /alert %}

### Ajouter des attributs de ressource personnalisés {% #add-custom-resource-attributes %}

Lors du suivi automatique des ressources, fournissez un `RumResourceAttributesProvider` personnalisé au `DatadogInterceptor.Builder` pour ajouter des attributs personnalisés à chaque requête réseau suivie.

Par exemple, si vous souhaitez faire apparaître un tag de requête OkHttp en tant qu'attribut personnalisé sur la ressource, créez une implémentation comme suit :

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
class CustomRumResourceAttributesProvider : RumResourceAttributesProvider {
    override fun onProvideAttributes(
        request: Request,
        response: Response?,
        throwable: Throwable?
    ): Map<String, Any?> {
        return mapOf("request.kind" to request.tag(String::class.java).orEmpty())
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public class CustomRumResourceAttributesProvider implements RumResourceAttributesProvider {
    @NonNull
    @Override
    public Map<String, Object> onProvideAttributes(
            @NonNull Request request,
            @Nullable Response response,
            @Nullable Throwable throwable
    ) {
        Map<String, Object> result = new HashMap<>();
        String kind = request.tag(String.class);
        result.put("request.kind", kind != null ? kind : "");
        return result;
    }
}
```

{% /tab %}
{% /tabs %}

## Suivre manuellement les requêtes réseau {% #manually-track-network-requests %}

Pour suivre des ressources personnalisées spécifiques (telles que les requêtes réseau et les API de fournisseurs tiers), appelez `RumMonitor#startResource` avec la méthode (telle que `GET` et `POST`) lorsque la ressource commence à se charger. Arrêtez le suivi avec `RumMonitor#stopResource` lorsqu'elle est entièrement chargée, ou `RumMonitor#stopResourceWithError` si une erreur survient lors du chargement de la ressource.

{% tabs %}
{% tab label="Kotlin" %}

```kotlin
fun loadResource() {
    GlobalRumMonitor.get().startResource(resourceKey, method, url, resourceAttributes)
    try {
        // do load the resource
        GlobalRumMonitor.get().stopResource(resourceKey, statusCode, size, resourceKind, additionalAttributes)
    } catch (e: Exception) {
        GlobalRumMonitor.get().stopResourceWithError(resourceKey, statusCode, message, origin, e)
    }
}
```

{% /tab %}
{% tab label="Java" %}

```java
public void loadResource() {
    GlobalRumMonitor.get().startResource(resourceKey, method, url, resourceAttributes);
    try {
        // do load the resource
        GlobalRumMonitor.get().stopResource(resourceKey, statusCode, size, resourceKind, additionalAttributes);
    } catch (Exception e) {
        GlobalRumMonitor.get().stopResourceWithError(resourceKey, statusCode, message, origin, e, additionalAttributes);
    }
}
```

{% /tab %}
{% /tabs %}

### Suivre les fichiers locaux en tant que ressources {% #track-local-assets-as-resources %}

Vous pouvez suivre l'accès aux fichiers locaux en utilisant la méthode d'extension `getAssetAsRumResource` :

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

Pour suivre l'utilisation des ressources locales, utilisez la méthode d'extension `getRawResAsRumResource` :

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

Pour les attributs collectés, consultez [Données collectées][7].

[1]: /fr/tracing/trace_collection/dd_libraries/android/
[2]: https://square.github.io/okhttp/features/interceptors/
[3]: /fr/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[4]: /fr/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[5]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[6]: https://square.github.io/okhttp/features/events/
[7]: /fr/real_user_monitoring/setup/data_collected/?platform=android#resource-attributes
