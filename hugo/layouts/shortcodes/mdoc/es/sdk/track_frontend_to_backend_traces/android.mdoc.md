### Configuración {% #setup %}

**Nota**: Configurar RUM y Traces utiliza datos de pago de APM en RUM, lo que puede afectar su facturación de APM.

1. Configure la [Supervisión de RUM para Android][1].
2. Configure la [Recopilación de rastreos de Android][2].
3. Agregue la dependencia de Gradle a la biblioteca `dd-sdk-android-okhttp` en el archivo `build.gradle` a nivel de módulo:

    ```groovy
    dependencies {
        implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    }
    ```

4. Configure el interceptor `OkHttpClient` con la lista de orígenes internos de primera parte a los que llama su aplicación de Android.
    ```kotlin
    val tracedHosts = listOf("example.com", "example.eu")

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
        .addNetworkInterceptor(TracingInterceptor.Builder(tracedHosts).build())
        .eventListenerFactory(DatadogEventListener.Factory())
        .build()
    ```

    By default, all subdomains of listed hosts are traced. For instance, if you add `example.com`, you also enable the tracing for `api.example.com` and `foo.example.com`.

5. _(Opcional)_ Configure el parámetro `traceSampleRate` para mantener un porcentaje definido de los rastreos de backend. Si no se configura, el 100% de los rastreos provenientes de las solicitudes de la aplicación se envían a Datadog. Para mantener el 20% de los rastreos de backend:

    ```kotlin
    val tracedHosts = listOf("example.com")

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(
          DatadogInterceptor.Builder(tracedHosts)
              .setTraceSampleRate(20f)
              .build()
        )
        .build()
    ```

**Nota**:
* `traceSampleRate` **no** afecta el muestreo de sesiones de RUM. Solo se excluyen los rastreos de backend mediante el muestreo.
* Si define tipos de encabezado de rastreo personalizados en la configuración de Datadog y utiliza un rastreador registrado con `GlobalTracer`, utilice los mismos tipos de encabezado de rastreo para el SDK en uso.

### Verificación de la configuración {% #verifying-setup %}

1. Ejecute su aplicación desde Android Studio.
2. Vaya a una pantalla en su aplicación.
3. Abra el [Network Inspector][3] de Android Studio.
4. Revise los encabezados de solicitud para un recurso RUM y verifique que los [encabezados requeridos estén configurados por el SDK](#how-rum-resources-are-linked-to-traces).

### Soporte para OpenTelemetry {% #opentelemetry-support %}

1. Configure RUM para conectarse con APM como se describe anteriormente.

2. Configure el interceptor `OkHttpClient` con la lista de orígenes internos de primera parte y el tipo de encabezado de rastreo que se utilizará de la siguiente manera:
    ```kotlin
    val tracedHosts = mapOf("example.com" to setOf(TracingHeaderType.TRACECONTEXT),
                          "example.eu" to setOf(TracingHeaderType.DATADOG))

    val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(DatadogInterceptor.Builder(tracedHosts).build())
        .addNetworkInterceptor(TracingInterceptor.Builder(tracedHosts).build())
        .eventListenerFactory(DatadogEventListener.Factory())
        .build()
    ```

    `TracingHeaderType` is an enum representing the following tracing header types:
      - `.DATADOG`: Datadog's propagator (`x-datadog-*`)
      - `.TRACECONTEXT`: [W3C Trace Context](https://www.w3.org/TR/trace-context/) (`traceparent`)
      - `.B3`: [B3 single header](https://github.com/openzipkin/b3-propagation#single-header) (`b3`)
      - `.B3MULTI`: [B3 multiple headers](https://github.com/openzipkin/b3-propagation#multiple-headers) (`X-B3-*`)

[1]: /es/real_user_monitoring/setup/install/?platform=android
[2]: /es/tracing/trace_collection/dd_libraries/android/?tab=kotlin
[3]: https://developer.android.com/studio/debug/network-profiler#network-inspector-overview
