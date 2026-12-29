## Rastree automáticamente las solicitudes de red {% #automatically-track-network-requests %}

Para rastrear las solicitudes de red realizadas con Ktor como recursos RUM, utilice el complemento de Datadog para Ktor:

1. En su archivo `build.gradle.kts`, agregue la dependencia de Gradle a `dd-sdk-kotlin-multiplatform-ktor` para Ktor 2.x, o `dd-sdk-kotlin-multiplatform-ktor3` para Ktor 3.x:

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

2. Instale el [complemento de Datadog para Ktor][1] proporcionado en su `HttpClient`:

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

Esto registra cada solicitud procesada por el `HttpClient` como un recurso, con la URL, el método, el código de estado y el error completados automáticamente. Solo se rastrean las solicitudes de red que comienzan mientras una vista está activa. Para rastrear solicitudes cuando su aplicación está en segundo plano, [cree una vista manualmente][2] o [rastree eventos en segundo plano][3].

### Agregue atributos de recurso personalizados {% #add-custom-resource-attributes %}

Para agregar atributos personalizados a cada solicitud o respuesta rastreada, proporcione una implementación de `RumResourceAttributesProvider` y pásela a `datadogKtorPlugin` con el argumento `rumResourceAttributesProvider`. Por ejemplo, para rastrear los encabezados de una solicitud de red:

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

## Rastree manualmente las solicitudes de red {% #manually-track-network-requests %}

Para rastrear un recurso personalizado (por ejemplo, una solicitud realizada fuera de Ktor), inicie el rastreo antes de la carga y deténgalo después. Detenga el rastreo con `stopResource` cuando el recurso esté completamente cargado, o `stopResourceWithError` si ocurre un error durante la carga:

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

Las sobrecargas de `stopResource` y `stopResourceWithError` que aceptan `NSURLConnection` y `NSError` también están disponibles en el conjunto de código fuente de iOS.

Para conocer los atributos recopilados, consulte [Datos recopilados][4].

[1]: https://github.com/DataDog/dd-sdk-kotlin-multiplatform/tree/develop/integrations/ktor
[2]: /es/real_user_monitoring/setup/enable_rum/track_navigation/?platform=kotlin_multiplatform#manually-track-views
[3]: /es/real_user_monitoring/setup/enable_rum/track_background_events/?platform=kotlin_multiplatform
[4]: /es/real_user_monitoring/setup/data_collected/?platform=kotlin_multiplatform
