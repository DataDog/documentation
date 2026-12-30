---
aliases:
- /es/tracing/trace_collection/custom_instrumentation/android/otel
code_lang: otel
code_lang_weight: 1
description: Instrumente su aplicación de Android y Android TV con la API de OpenTelemetry
  para enviar trazas a Datadog.
further_reading:
- link: tracing/glossary/
  tag: Documentación
  text: Explore sus servicios, recursos y trazas
- link: /opentelemetry/guide/otel_api_tracing_interoperability
  tag: Documentación
  text: Interoperabilidad de la API de OpenTelemetry y trazas instrumentadas por Datadog
title: Instrumentación personalizada de Android y Android TV mediante la API de OpenTelemetry
type: multi-code-lang
---
{{% otel-custom-instrumentation-lang %}}

## Requisitos y limitaciones {#requirements-and-limitations}

- Debe descargar las dependencias [dd-sdk-android-trace][1] y [dd-sdk-android-trace-otel][2] a partir de la versión
2.11.0+

## Configuración {#setup}

1. Agregue las dependencias [Android Trace][1] y [Android Trace OpenTelemetry][2] a su **módulo de aplicación** en el archivo `build.gradle`:


```groovy
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-trace:x.x.x"
    implementation "com.datadoghq:dd-sdk-android-trace-otel:x.x.x"
    //(...)
}
```

**Nota**: Si su objetivo es un nivel de API de Android inferior a 24, habilite desugaring agregando las siguientes líneas a su archivo `build.gradle`:

```groovy
android {
    compileOptions {
        isCoreLibraryDesugaringEnabled = true
        // ...
    }

    dependencies {
        coreLibraryDesugaring "com.android.tools:desugar_jdk_libs:[latest_version]"
        // ...
    }
}
```

2. Inicialice el SDK de Datadog con el contexto de su aplicación, el consentimiento de seguimiento y el [token de cliente de Datadog][4]. Por razones de seguridad, debe usar un token de cliente, no [claves de API de Datadog][5], para configurar el SDK de Datadog.


{{< site-region region="us" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                 clientToken = <CLIENT_TOKEN>,
                 env = <ENV_NAME>,
                 variant = <APP_VARIANT_NAME>
            ).build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="eu" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.EU1)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.EU1)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us3" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US3)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US3)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="us5" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US5)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US5)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="gov" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US1_FED)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US1_FED)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

{{< site-region region="gov2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.US2_FED)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.US2_FED)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.AP1)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.AP1)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="ap2" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.AP2)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.AP2)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   {{< site-region region="uk1" >}}
   {{< tabs >}}
   {{% tab "Kotlin" %}}
   ```kotlin
   class SampleApplication : Application() {
        override fun onCreate() {
            super.onCreate()
            val configuration = Configuration.Builder(
                  clientToken = <CLIENT_TOKEN>,
                  env = <ENV_NAME>,
                  variant = <APP_VARIANT_NAME>
                )
                .useSite(DatadogSite.UK1)
                .build()
            Datadog.initialize(this, configuration, trackingConsent)
        }
    }
   ```
   {{% /tab %}}
   {{% tab "Java" %}}
   ```java
   public class SampleApplication extends Application {
        @Override
        public void onCreate() {
            super.onCreate();
            Configuration configuration =
                    new Configuration.Builder(<CLIENT_TOKEN>, <ENV_NAME>, <APP_VARIANT_NAME>)
                            .useSite(DatadogSite.UK1)
                            .build();
            Datadog.initialize(this, configuration, trackingConsent);
        }
    }
   ```
   {{% /tab %}}
   {{< /tabs >}}
   {{< /site-region >}}

   Para cumplir con el GDPR, el SDK requiere el valor del consentimiento de seguimiento durante la inicialización.
   El consentimiento de seguimiento puede ser uno de los siguientes valores [consulte Consentimiento de seguimiento][6]:
   * `TrackingConsent.PENDING`: El SDK comienza a recopilar y agrupar los datos en lotes, pero no los envía al sistema de recopilación de datos
     punto de conexión de recopilación de datos. El SDK espera el nuevo valor de consentimiento de seguimiento para decidir qué hacer con los datos agrupados en lotes.
   * `TrackingConsent.GRANTED`: El SDK comienza a recopilar los datos y los envía al punto de conexión de recopilación de datos.
   * `TrackingConsent.NOT_GRANTED`: El SDK no recopila ningún dato. No podrá enviar manualmente ningún registro, traza o
     eventos RUM.

   Para actualizar el consentimiento de seguimiento después de que se inicialice el SDK, llame a `Datadog.setTrackingConsent(<NEW CONSENT>)`.
   El SDK cambia su comportamiento según el nuevo consentimiento. Por ejemplo, si el consentimiento de seguimiento actual es `TrackingConsent.PENDING` y lo actualiza a:
   * `TrackingConsent.GRANTED`: El SDK envía todos los datos ya agrupados en lotes y los datos futuros directamente al punto de conexión de recopilación de datos.
   * `TrackingConsent.NOT_GRANTED`: El SDK borra todos los datos agrupados en lotes y no recopila ningún dato futuro.

   Utilice el método de utilidad `isInitialized` para verificar si el SDK está inicializado correctamente:

   ```kotlin
   if (Datadog.isInitialized()) {
       // your code here
   }
   ```
   Al escribir su aplicación, puede habilitar los registros de desarrollo llamando al método `setVerbosity`. Todos los mensajes internos de la biblioteca con una prioridad igual o superior al nivel proporcionado se registran entonces en Logcat de Android:
   ```kotlin
   Datadog.setVerbosity(Log.INFO)
   ```

3. Configure y habilite la función traza:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val traceConfig = TraceConfiguration.Builder().build()
Trace.enable(traceConfig)
```
{{% /tab %}}

{{% tab "Java" %}}

```java
final TraceConfiguration traceConfig = TraceConfiguration.Builder().build();
Trace.enable(traceConfig);
```
{{% /tab %}}
{{< /tabs >}}

4. El SDK de Datadog implementa el [estándar OpenTelemetry][18]. Cree `OtelTracerProvider` y registre `OpenTelemetrySdk` en `GlobalOpenTelemetry` en su método `onCreate()`:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
GlobalOpenTelemetry.set(object : OpenTelemetry {
    private val tracerProvider = OtelTracerProvider.Builder()
        .setService([BuildConfig.APPLICATION_ID])
        .build()

    override fun getTracerProvider(): TracerProvider {
        return tracerProvider
    }

    override fun getPropagators(): ContextPropagators {
        return ContextPropagators.noop()
    }
})
// and later on if you want to access the tracer
val tracer = GlobalOpenTelemetry.get().getTracer(instrumentationName = "<instrumentation_name>")
```
{{% /tab %}}
{{% tab "Java" %}}

```java
GlobalOpenTelemetry.set(new OpenTelemetry() {
    private final TracerProvider tracerProvider = new OtelTracerProvider.Builder()
            .setService(BuildConfig.APPLICATION_ID)
            .build();

    @Override
    public TracerProvider getTracerProvider() {
        return tracerProvider;
    }

    @Override
    public ContextPropagators getPropagators() {
        return ContextPropagators.noop();
    }
});
// and later on if you want to access the tracer
final Tracer tracer = GlobalOpenTelemetry.get().getTracer("<instrumentation_name>");
```
{{% /tab %}}
{{< /tabs >}}

**Nota**: Asegúrese de que la API `GlobalOpenTelemetry.set` solo se llame una vez por proceso. De lo contrario, puede crear un `TracerProvider` y usarlo como singleton en su proyecto.

**Nota**: El método `setService` se utiliza para establecer el nombre del servicio para el proveedor de rastreadores. El nombre del servicio se utiliza para identificar la aplicación en la UI de Datadog. Puede usar el `GlobalOpenTelemetry` para mantener una única instancia del `TracerProvider` o crear su propia instancia y usarla en el código de su aplicación según sea necesario.

5. Instrumente su código con la API de OpenTelemetry:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val span = tracer.spanBuilder(spanName = "<span_name>").startSpan()
// do something you want to measure ...
// ... then, when the operation is finished:
span.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
final Span span = tracer.spanBuilder("<span_name>").startSpan();
// do something you want to measure ...
// ... then, when the operation is finished:
span.end();
```
{{% /tab %}}
{{< /tabs >}}

6. (Opcional) Establezca una relación padre-hijo entre sus tramos:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
val childSpan = tracer.spanBuilder(spanName = "response decoding")
    .setParent(Context.current().with(parentSpan)) // make it child of parent span
    .startSpan()

// ... do your logic here ...
childSpan.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
final Span childSpan = tracer.spanBuilder("<span_name>")
    .setParent(Context.current().with(parentSpan)) // make it child of parent span
    .startSpan();

// ... do your logic here ...
childSpan.end();
```
{{% /tab %}}
{{< /tabs >}}

7. (Opcional) Proporcione atributos adicionales junto con su tramo:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
tracer.spanBuilder(spanName = "<span_name>").setAttribute(key = "<key_name>", value = <key_value>).startSpan()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
tracer.spanBuilder("<span_name>").setAttribute("<key_name>", <key_value>).startSpan();
```
{{% /tab %}}
{{< /tabs >}}

8. (Opcional) Adjunte un error a un tramo:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
span.setStatus(StatusCode.ERROR, description = "<error_description>")

// or if you want to set an exception

span.recordException(exception)
```
{{% /tab %}}
{{% tab "Java" %}}

```java
span.setStatus(StatusCode.ERROR, "<error_description>");

// or if you want to set an exception

span.recordException(exception)
```
{{% /tab %}}
{{< /tabs >}}

9. (Opcional) Agregue enlaces de tramos a su tramo:

{{< tabs >}}
{{% tab "Kotlin" %}}

```swift
val linkedSpan = tracer.spanBuilder(spanName = "linked span").startSpan()
linkedSpan.end()

val spanWithLinks = tracer.spanBuilder(spanName = "span with links")
    .addLink(spanContext = linkedSpan.spanContext)
    .startSpan()
spanWithLinks.end()
```
{{% /tab %}}
{{% tab "Java" %}}

```Java
final Span linkedSpan = tracer.spanBuilder("linked span").startSpan();
linkedSpan.end();

final Span spanWithLinks = tracer.spanBuilder("span with links")
        .addLink(linkedSpan.getSpanContext())
        .startSpan();
spanWithLinks.end();
```
{{% /tab %}}
{{< /tabs >}}

10. (Opcional) Agregue un tramo padre local al tramo generado alrededor de la solicitud OkHttp en RUM:

Primero, debe agregar el módulo de extensión OpenTelemetry OkHttp a las dependencias de su proyecto:

```groovy
android {
    //(...)
}
dependencies {
    implementation "com.datadoghq:dd-sdk-android-okhttp:x.x.x"
    implementation "com.datadoghq:dd-sdk-android-okhttp-otel:x.x.x"
    //(...)
}
```

Después de crear un `OkHttp` `Request`, puede adjuntar un tramo padre a la solicitud:

{{< tabs >}}
{{% tab "Kotlin" %}}

```swift
val parentSpan = tracer.spanBuilder(spanName = "parent span").startSpan()
parentSpan.end()
val request = Request.Builder()
    .url("<URL>")
    .addParentSpan(parentSpan)
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```Java
final Span parentSpan = tracer.spanBuilder("parent span").startSpan();
parentSpan.end();
final Request request = new Request.Builder()
    .url("<URL>")
    .addParentSpan(parentSpan)
    .build();
```
{{% /tab %}}
{{< /tabs >}}

11. (Opcional) RxJava

Para proporcionar una traza continua dentro de un flujo de RxJava, debe seguir los pasos a continuación:
1. Agregue la dependencia [OpenTelemetry for RxJava][19] a su proyecto y siga el archivo **Readme**
   para obtener instrucciones. Por ejemplo, para una traza continua, agregaría:
   ```kotlin
   TracingAssembly.enable()
   ```
2. Luego, en su proyecto, abra un contexto cuando se suscriba al Observable y ciérrelo cuando se complete. Cualquier tramo
   creado dentro de los operadores del flujo se muestra dentro de este contexto (tramo padre):

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
var spanScope: Scope? = null
Single.fromSupplier { }
  .subscribeOn(Schedulers.io())
  .map {
    val span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
      .spanBuilder("<YOUR_OP_NAME>")
      .startSpan()
    // ...
    span.end()
  }
  .doOnSubscribe {
    val span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
      .spanBuilder("<YOUR_OP_NAME>")
      .startSpan()
    spanScope = span.makeCurrent()
  }
  .doFinally {
    Span.current()?.end()
    spanScope?.close()
  }
```
{{% /tab %}}
{{% tab "Java" %}}

```java
ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
// ...
Single.fromSupplier({})
  .subscribeOn(Schedulers.io())
  .map(data -> {
        final Span span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
            .spanBuilder("<YOUR_OP_NAME>")
            .startSpan();
        // ...
        span.end();
        // ...
  })
  .doOnSubscribe(disposable -> {
        final Span span = GlobalOpenTelemetry.get().getTracer("<TRACER_NAME>")
            .spanBuilder("<YOUR_OP_NAME>")
            .startSpan();
        Scope spanScope = span.makeCurrent();
        scopeStorage.set(spanScope);
  })
  .doFinally(() -> {
        final Span activeSpan = Span.current();
        if (activeSpan != null) {
            activeSpan.end();
        }
        Scope spanScope = scopeStorage.get();
        if (spanScope != null) {
            spanScope.close();
            scopeStorage.remove();
        }
  });
```
{{% /tab %}}
{{< /tabs >}}

12. (Opcional) RxJava + Retrofit
Para una traza continua dentro de un flujo de RxJava que utiliza Retrofit para las solicitudes de red:
    * Configure el [Datadog Interceptor](#okhttp)
    * Utilice los adaptadores [Retrofit RxJava][20] para usar Observables síncronos para las solicitudes de red:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
Retrofit.Builder()
    .baseUrl("<YOUR_URL>")
    .addCallAdapterFactory(RxJava3CallAdapterFactory.createSynchronous())
    .client(okHttpClient)
    .build()
```
{{% /tab %}}
{{% tab "Java" %}}

```java
new Retrofit.Builder()
    .baseUrl("<YOUR_URL>")
    .addCallAdapterFactory(RxJava3CallAdapterFactory.createSynchronous())
    .client(okHttpClient)
    .build();
```
{{% /tab %}}
{{< /tabs >}}

* Abra un contexto alrededor de su flujo Rx de la siguiente manera:

{{< tabs >}}
{{% tab "Kotlin" %}}

```kotlin
var spanScope: Scope? = null
remoteDataSource.getData(query)
    .subscribeOn(Schedulers.io())
    .map {
        // ...
    }
    .doOnSuccess {
        localDataSource.persistData(it)
    }
    .doOnSubscribe {
        val span = GlobalOpenTelemetry.get().getTracer("...")
          .spanBuilder("<YOUR_OP_NAME>")
          .startSpan()
        spanScope = span.makeCurrent()
    }
    .doFinally {
        Span.current()?.end()
        spanScope?.close()
    }
```
{{% /tab %}}
{{% tab "Java" %}}

```java
ThreadLocal<Scope> scopeStorage = new ThreadLocal<>();
// ...
remoteDataSource.getData(query)
    .subscribeOn(Schedulers.io())
    .map(data -> {
        // ...
    })
    .doOnSuccess(data -> {
        localDataSource.persistData(data);
    })
    .doOnSubscribe(disposable -> {
         final Span span = GlobalOpenTelemetry.get().getTracer("...")
           .spanBuilder("<YOUR_OP_NAME>")
           .startSpan();
         Scope spanScope = span.makeCurrent();
         scopeStorage.set(spanScope);
    })
    .doFinally(() -> {
        final Span activeSpan = Span.current();
        if (activeSpan != null) {
            activeSpan.end();
        }
        Scope spanScope = scopeStorage.get();
        if (spanScope != null) {
            spanScope.close();
            scopeStorage.remove();
        }
    });
```
{{% /tab %}}
{{< /tabs >}}

## Lecturas adicionales {#further-reading}

{{< partial name="whats-next/whats-next.html" >}}

[1]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace
[2]: https://github.com/DataDog/dd-sdk-android/tree/develop/features/dd-sdk-android-trace-otel
[3]: https://app.datadoghq.com/rum/application/create
[4]: /es/account_management/api-app-keys/#client-tokens
[5]: /es/account_management/api-app-keys/#api-keys
[6]: /es/real_user_monitoring/setup/install/?platform=android
[7]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[8]: https://opentelemetry.io/docs/concepts/signals/traces/#span-links
[9]: https://opentelemetry.io/docs/concepts/signals/traces/#attributes
[10]: https://opentelemetry.io/docs/concepts/signals/traces/#span-events
[11]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-processor
[12]: https://opentelemetry.io/docs/reference/specification/trace/sdk/#span-exporter
[13]: /es/real_user_monitoring/enrich_rum_data/track_frontend_to_backend_traces/?platform=browser#opentelemetry-support
[14]: /es/account_management/api-app-keys/#client-tokens
[15]: /es/account_management/api-app-keys/#api-keys
[16]: /es/real_user_monitoring/setup/install/?platform=android
[17]: /es/real_user_monitoring/setup/enable_rum/advanced_configuration/?platform=android#initialization-parameters
[18]: https://opentelemetry.io/docs/concepts/signals/traces/
[19]: https://github.com/open-telemetry/opentelemetry-java-instrumentation/tree/main/instrumentation/rxjava
[20]: https://github.com/square/retrofit/tree/master/retrofit-adapters/rxjava3