## Realizar un seguimiento automático de las solicitudes de red {% #automatically-track-network-requests %}

### OkHttp {% #okhttp %}

Para realizar un seguimiento de sus solicitudes de OkHttp como recursos RUM:

1. Para el rastreo distribuido, [agregue y habilite la función Trace][1].
2. Agregue la dependencia de Gradle a la biblioteca `dd-sdk-android-okhttp` en el archivo `build.gradle` a nivel de módulo:

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
   }
   ```

3. Agregue el [interceptor][2] proporcionado a su `OkHttpClient`:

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

El `DatadogInterceptor` registra cada solicitud procesada por el `OkHttpClient` como un recurso, con la URL, el método, el código de estado y el error completados automáticamente. Solo se realiza un seguimiento de las solicitudes de red que comenzaron cuando una vista estaba activa. Para realizar un seguimiento de las solicitudes cuando su aplicación está en segundo plano, [cree una vista manualmente][3] o [realice un seguimiento de los eventos en segundo plano][4].

Para monitorear redireccionamientos o reintentos de red, utilice el `DatadogInterceptor` como un [interceptor de red][5]:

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

**Notas**:

- Para usar spans pero no recursos RUM, utilice el `TracingInterceptor` en lugar del `DatadogInterceptor`.
- Si utiliza varios interceptores, agregue `DatadogInterceptor` primero.

Para obtener información de tiempo en los recursos (como el tiempo hasta el primer byte o la resolución DNS), agregue también la fábrica [EventListener][6]:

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

Para filtrar errores específicos reportados por `DatadogInterceptor`, configure un `EventMapper` personalizado en su `RumConfiguration`:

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

Si utiliza Cronet en lugar de OkHttp, puede instrumentar su `CronetEngine` para el seguimiento de recursos RUM y el rastreo distribuido.

1. Agregue la dependencia de Gradle en el archivo `build.gradle` a nivel de módulo:

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-cronet:x.x.x"
    }
    ```

2. Instrumente el `CronetEngine.Builder`:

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

**Limitaciones conocidas**:

- Los encabezados de traza no se propagan para las solicitudes redirigidas debido a las limitaciones de la API de Cronet.
- No se pueden instrumentar los reintentos.

### Apollo (GraphQL) {% #apollo-graphql %}

1. Configure la instrumentación de OkHttp como se describe en [OkHttp](#okhttp).
2. Agregue lo siguiente al archivo `build.gradle` de su aplicación:

   ```groovy
   dependencies {
       implementation "com.datadoghq:dd-sdk-android-apollo:x.x.x"
   }
   ```

3. Agregue el interceptor de Datadog a su configuración de Apollo Client:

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

Esto agrega automáticamente encabezados de Datadog a sus solicitudes GraphQL, lo que permite que Datadog les haga seguimiento.

{% alert level="danger" %}
- La integración solo es compatible con la versión `4` de Apollo.
- Se realiza un seguimiento de las operaciones de tipo `query` y `mutation`; no de las operaciones `subscription`.
- El envío de carga útil de GraphQL está deshabilitado de forma predeterminada. Para habilitarlo, establezca la opción `sendGraphQLPayloads` en el constructor `DatadogApolloInterceptor` de la siguiente manera:

```kotlin
DatadogApolloInterceptor(sendGraphQLPayloads = true)
```
{% /alert %}

### Capturar encabezados de recursos {% #capture-resource-headers %}

Al realizar el seguimiento automático de recursos, puede capturar encabezados de solicitud y respuesta HTTP en recursos RUM llamando a `trackResourceHeaders` en el `DatadogInterceptor.Builder`.

Los encabezados capturados aparecen en el evento de recurso RUM bajo `resource.request.headers` y `resource.response.headers`. Puede consultarlos en el RUM Explorer.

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

Sin argumentos, `trackResourceHeaders` captura un conjunto predefinido de encabezados comunes:

| Dirección | Encabezados |
|-----------|---------|
| Solicitud | `cache-control`, `content-type` |
| Respuesta | `age`, `cache-control`, `content-encoding`, `content-length`, `content-type`, `etag`, `expires`, `server-timing`, `vary`, `x-cache` |

Para capturar encabezados adicionales además de los predeterminados, configure un `ResourceHeadersExtractor` y páselo a `trackResourceHeaders`. Para omitir los predeterminados, establezca `includeDefaults = false`.

{% alert level="info" %}
Los encabezados confidenciales, como los tokens y las claves de API, se filtran automáticamente, incluso si los enumera explícitamente.
{% /alert %}

### Agregar atributos de recurso personalizados {% #add-custom-resource-attributes %}

Al realizar el seguimiento automático de recursos, proporcione un `RumResourceAttributesProvider` personalizado al `DatadogInterceptor.Builder` para agregar atributos personalizados a cada solicitud de red rastreada.

Por ejemplo, si desea mostrar una etiqueta de solicitud de OkHttp como un atributo personalizado en el recurso, cree una implementación de la siguiente manera:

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

## Rastrear manualmente las solicitudes de red {% #manually-track-network-requests %}

Para rastrear recursos personalizados específicos (como solicitudes de red y API de proveedores externos), llame a `RumMonitor#startResource` con el método (como `GET` y `POST`) cuando el recurso comience a cargarse. Detenga el rastreo con `RumMonitor#stopResource` cuando se haya cargado por completo, o con `RumMonitor#stopResourceWithError` si ocurre un error mientras se carga el recurso.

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

### Rastrear activos locales como recursos {% #track-local-assets-as-resources %}

Puede rastrear el acceso a los activos mediante el método de extensión `getAssetAsRumResource`:

```kotlin
val inputStream = context.getAssetAsRumResource(fileName)
```

Para rastrear el uso de recursos locales, utilice el método de extensión `getRawResAsRumResource`:

```kotlin
val inputStream = context.getRawResAsRumResource(id)
```

Para conocer los atributos recopilados, consulte [Datos recopilados][7].

[1]: /es/tracing/trace_collection/dd_libraries/android/
[2]: https://square.github.io/okhttp/features/interceptors/
[3]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=android#manually-track-views
[4]: /es/real_user_monitoring/setup/enable_rum/track_background_events/?platform=android
[5]: https://square.github.io/okhttp/features/interceptors/#network-interceptors
[6]: https://square.github.io/okhttp/features/events/
[7]: /es/real_user_monitoring/setup/data_collected/?platform=android#resource-attributes
